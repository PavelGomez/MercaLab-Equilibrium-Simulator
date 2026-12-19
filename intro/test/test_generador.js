// Generador de parámetros personales (§8.4 y Anexo B del encargo).
//
// Fija tres cosas:
//   1. SHA-256 propio, igual al de Node en textos de todo tipo.
//   2. Los vectores del Anexo B, exactamente: normalización, semilla y cada
//      respuesta esperada, como fracción exacta cuando no es entera.
//   3. Cada combinación posible de parámetros de los Ciclos 1 a 6 da lo mismo
//      en JavaScript y en tools/consolidador/ciclos_referencia.py.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const G = require('../generador.js');
const Fr = require('../fraccion.js');
const R = require('../rutas-ciclos.js');
const M = require('../../shared/mercalab-model.js');
const VECTORES = require('./fixtures/vectores_referencia_C01-C06.json');

const RAIZ = path.resolve(__dirname, '..', '..');
const sha = (t) => crypto.createHash('sha256').update(t, 'utf8').digest('hex');

// ¿Hay Python 3 para comparar con la implementación de referencia?
const PY = (() => {
  const r = spawnSync('python3', ['--version'], { encoding: 'utf8' });
  return r.status === 0 ? 'python3' : null;
})();

function python(codigo, entrada) {
  const r = spawnSync(PY, ['-c', codigo], {
    cwd: path.join(RAIZ, 'tools', 'consolidador'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    input: entrada === undefined ? '' : JSON.stringify(entrada),
  });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

describe('SHA-256 propio', () => {
  test('vectores de FIPS 180-4', () => {
    assert.equal(G.sha256Hex(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    assert.equal(G.sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    assert.equal(G.sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'),
      '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  });

  test('igual al de Node con tildes, eñes, emojis y bordes de bloque', () => {
    const textos = ['ñandú', 'Sin sesión', '¿Ó?', '🙂 pan', 'a'.repeat(1000)];
    for (let n = 0; n <= 130; n++) textos.push('x'.repeat(n));   // 55, 56, 63, 64, 119, 120…
    for (const t of textos) assert.equal(G.sha256Hex(t), sha(t), JSON.stringify(t.slice(0, 20)));
  });
});

describe('semillas de control del Anexo B', () => {
  const CONTROL = {
    'IE27-7KQM-4RTD|C01|K7P2': 'e8f8e4baa1a9230ee018318bd874becbee77b9454d3a65325fdebf2613586a45',
    'IE27-7KQM-4RTD|C04|K7P2': 'd667a6e2dc6739a011693f88b830746a724693b48ae588d65c663ed4fa6a2965',
    'IE27-7KQM-4RTD|C04|SIN-SESION': 'f838c0c89a7bd5bb02c770b41ff3bcfcafc957bddbb2891643ebb61efbc8b259',
    'IE27-B3XW-9HNC|C04|M4T8': 'e0e4ec5d32ec11cf20c02c4eea67b7431725da677d49f83b90de1c5c17b3348e',
  };
  for (const [texto, esperado] of Object.entries(CONTROL)) {
    test(texto, () => {
      const [codigo, ciclo, sesion] = texto.split('|');
      assert.equal(G.semilla(codigo, Number(ciclo.slice(1)), sesion), esperado);
    });
  }
});

describe('vectores del Anexo B (intro/test/fixtures)', () => {
  test('P0 y Q0 del Ciclo 4 son el equilibrio inicial en los cuatro casos', () => {
    const c4 = VECTORES.casos.filter((c) => c.ciclo === 4);
    assert.equal(c4.length, 4);
    for (const c of c4) {
      assert.equal(c.resultado.P0, c.resultado.Pstar);
      assert.equal(c.resultado.Q0, c.resultado.Qstar);
    }
    assert.deepEqual(c4.map((c) => [c.resultado.P0, c.resultado.Q0]), [[24, 300], [20, 480], [22, 480], [22, 480]]);
  });

  test('el archivo trae los 24 casos', () => {
    assert.equal(VECTORES.schema, 'mercalab-intro-vectores/1.0');
    assert.equal(VECTORES.casos.length, 24);
  });

  for (const c of VECTORES.casos) {
    const nombre = `${c.codigo_ingresado} · ${c.sesion_ingresada} · C${c.ciclo}`;
    test(nombre, async () => {
      assert.equal(G.textoSemilla(c.codigo_ingresado, c.ciclo, c.sesion_ingresada), c.texto_semilla);
      assert.equal(G.semilla(c.codigo_ingresado, c.ciclo, c.sesion_ingresada), c.semilla_sha256);
      assert.equal(await G.semillaAsync(c.codigo_ingresado, c.ciclo, c.sesion_ingresada), c.semilla_sha256,
        'crypto.subtle y la implementación propia deben coincidir');
      const r = R.parametrosPersonales(c.codigo_ingresado, c.ciclo, c.sesion_ingresada);
      assert.deepStrictEqual(Fr.guardar(r), c.resultado);
    });
  }

  test('minúsculas y espacios dan la misma semilla (ie27 b3xw 9hnc · m4t8)', () => {
    for (let ciclo = 1; ciclo <= 6; ciclo++) {
      assert.equal(G.semilla('ie27 b3xw 9hnc', ciclo, 'm4t8'), G.semilla('IE27-B3XW-9HNC', ciclo, 'M4T8'));
    }
  });

  test('ejemplo resuelto de la Ruta 4 (criterio 8): P1 = 27, Q1 = 288, pedidos 12 y 11,52', () => {
    const r = R.parametrosPersonales('IE27-7KQM-4RTD', 4, 'K7P2');
    assert.equal(String(r.P0), '24');
    assert.equal(String(r.Q0), '300');
    assert.equal(String(r.P1), '27');
    assert.equal(String(r.Q1), '288');
    assert.equal(String(r.pedido0), '12');
    assert.deepEqual(r.pedido1.aGuardado(), { num: 288, den: 25, aprox: 11.52 });
  });
});

describe('normalización igual a la del Anexo B', () => {
  const CODIGOS = ['IE27-7KQM-4RTD', 'ie27 7kqm 4rtd', ' ie27.7kqm_4rtd ', 'IE277KQM4RTD', 'IE27-7KQM-4RT',
    'ie27-ñkqm-4rtd', 'IE27-DEMO-0000', '', 'IE27–7KQM–4RTD'];
  const SESIONES = ['K7P2', 'k7p2', ' k 7 p 2 ', 'sin sesion', 'Sin Sesión', 'SIN-SESIÓN', 'sin-sesion',
    'sinsesion', 'sin\u00a0sesion', 'sin\u2003sesion', 'k7p2\u001c', 'k7p2\u0085', 'k7p2\ufeff', ''];

  test('casos conocidos', () => {
    assert.equal(G.normCodigo('ie27 7kqm 4rtd'), 'IE27-7KQM-4RTD');
    assert.equal(G.normCodigo('IE27-7KQM-4RT'), 'IE277KQM4RT', 'un código inválido queda sin guiones');
    assert.equal(G.normSesion(' sin  sesión '), 'SIN-SESION');
    assert.equal(G.normSesion('k7p2'), 'K7P2');
  });

  test('cada entrada se normaliza igual en Python', { skip: !PY && 'no hay python3' }, () => {
    const py = python(`
import json, ciclos_referencia as r
print(json.dumps({'c': [r.norm_codigo(x) for x in ${JSON.stringify(CODIGOS)}],
                  's': [r.norm_sesion(x) for x in ${JSON.stringify(SESIONES)}]}))`);
    assert.deepEqual(CODIGOS.map(G.normCodigo), py.c);
    assert.deepEqual(SESIONES.map(G.normSesion), py.s);
  });
});

describe('todas las combinaciones de los Ciclos 1 a 6, contra Python', () => {
  // Como el __main__ de ciclos_referencia.py: una semilla falsa cuyo u(i) es
  // el índice de cada lista fuerza cada combinación.
  function semillaFalsa(indices) {
    return indices.map((i) => i.toString(16).padStart(8, '0')).join('').padEnd(64, '0');
  }
  function combinaciones(listas, orden) {
    let fuera = [[]];
    for (const k of orden) {
      fuera = fuera.flatMap((pre) => listas[k].map((_, i) => pre.concat(i)));
    }
    return fuera;
  }

  test('las listas de JavaScript son las del Anexo B', { skip: !PY && 'no hay python3' }, () => {
    const py = python(`
import json, ciclos_referencia as r
def v(x): return [str(e) for e in x]
print(json.dumps({k: {n: v(l) for n, l in s.items()} for k, s in r.SETS.items()}))`);
    for (let ciclo = 1; ciclo <= 6; ciclo++) {
      const { listas, orden } = R.INTRO_ROUTES[ciclo].parametros;
      assert.deepEqual(orden, Object.keys(py[ciclo]), `orden del ciclo ${ciclo}`);
      for (const k of orden) {
        assert.deepEqual(listas[k].map((x) => String(Fr.F(x))), py[ciclo][k], `C${ciclo}.${k}`);
      }
    }
  });

  test('9.664 combinaciones: mismas respuestas en los dos lenguajes', { skip: !PY && 'no hay python3' }, () => {
    const pedidos = {};
    for (let ciclo = 1; ciclo <= 6; ciclo++) {
      const { listas, orden } = R.INTRO_ROUTES[ciclo].parametros;
      pedidos[ciclo] = combinaciones(listas, orden).map(semillaFalsa);
    }
    const py = python(`
import json, sys
from fractions import Fraction
import ciclos_referencia as r
pedidos = json.loads(sys.stdin.read())
def g(v):
    if isinstance(v, Fraction):
        return int(v) if v.denominator == 1 else {'num': v.numerator, 'den': v.denominator, 'aprox': round(float(v), 6)}
    return v
print(json.dumps({k: [{kk: g(vv) for kk, vv in r.CICLOS[int(k)](h).items()} for h in hs] for k, hs in pedidos.items()}, ensure_ascii=False))`, pedidos);
    let total = 0;
    for (let ciclo = 1; ciclo <= 6; ciclo++) {
      const ruta = R.INTRO_ROUTES[ciclo];
      pedidos[ciclo].forEach((h, j) => {
        const js = Fr.guardar(ruta.derivar(G.elegirParametros(h, ruta.parametros)));
        assert.deepStrictEqual(js, py[ciclo][j], `ciclo ${ciclo}, combinación ${j}`);
        total++;
      });
    }
    assert.equal(total, 4096 + 192 + 2048 + 3072 + 192 + 64);
  });
});

describe('las respuestas esperadas coinciden con el modelo compartido', () => {
  // §8.4: los valores derivados se calculan «con el modelo compartido». Aquí
  // se calculan exactos y se comprueba que el modelo (en coma flotante) da lo
  // mismo en cada combinación de los ciclos de mercado.
  const cerca = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));
  function cadaCombinacion(ciclo, fn) {
    const { listas, orden } = R.INTRO_ROUTES[ciclo].parametros;
    let combos = [{}];
    for (const k of orden) combos = combos.flatMap((p) => listas[k].map((v) => ({ ...p, [k]: v })));
    combos.forEach((p) => fn(R.INTRO_ROUTES[ciclo].derivar(p)));
    return combos.length;
  }
  const n = (f) => f.valor();

  test('Ciclos 3 y 4: equilibrio antes y después del shock', () => {
    for (const ciclo of [3, 4]) {
      cadaCombinacion(ciclo, (r) => {
        const e0 = M.equilibrio({ a: n(r.a), b: n(r.b), c: n(r.c), d: n(r.d) });
        const e1 = M.equilibrio({ a: n(r.a), b: n(r.b), c: n(r.c1), d: n(r.d) });
        assert.ok(cerca(e0.P, n(r.Pstar)) && cerca(e0.Q, n(r.Qstar)));
        assert.ok(cerca(e1.P, n(r.P1)) && cerca(e1.Q, n(r.Q1)));
      });
    }
  });

  test('Ciclo 5: excedentes antes y después de la baja de costos', () => {
    cadaCombinacion(5, (r) => {
      const x0 = M.excedentes({ a: n(r.a), b: n(r.b), c: n(r.c), d: n(r.d) });
      const x1 = M.excedentes({ a: n(r.a), b: n(r.b), c: n(r.c1), d: n(r.d) });
      assert.ok(cerca(x0.EC, n(r.EC0)) && cerca(x0.EP, n(r.EP0)), 'EC0/EP0');
      assert.ok(cerca(x1.EC, n(r.EC1)) && cerca(x1.EP, n(r.EP1)), 'EC1/EP1');
    });
  });

  test('Ciclo 6: elasticidad e ingreso total en la tarifa actual', () => {
    cadaCombinacion(6, (r) => {
      const P0 = n(r.P0), Q0 = n(r.a) - n(r.b) * P0;
      assert.ok(cerca(Q0, n(r.Q0)));
      assert.ok(cerca(-n(r.b) * P0 / Q0, n(r.eps0)));
      assert.ok(cerca(P0 * Q0, n(r.IT0)));
    });
  });
});

describe('fracciones', () => {
  const { F } = Fr;
  test('irreducibles, con signo en el numerador y sin −0', () => {
    assert.equal(String(F(6, -4)), '-3/2');
    assert.equal(String(F(2.5)), '5/2');
    assert.equal(Object.is(F(0).neg().num, -0), false);
  });
  test('no aproximan en silencio fuera del rango exacto', () => {
    assert.throws(() => F(2 ** 40).por(2 ** 40), RangeError);
    assert.throws(() => F(0.1 + 0.2), RangeError);
    assert.throws(() => F(1).entre(0), RangeError);
  });
});
