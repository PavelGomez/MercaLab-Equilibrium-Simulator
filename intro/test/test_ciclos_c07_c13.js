// Ciclos 7 a 13: las tres variantes de cada ruta, calculadas aquí por otro
// camino que derivar(), contra JavaScript y Python; y la variante que le toca
// a cada estudiante con el selector del Volumen II v2.0.
//
// El anexo docente con las respuestas no está en el repositorio. Para
// contrastar también con él, desde un equipo que lo tenga:
//   MERCALAB_ANEXO=/ruta/al/anexo.json node --test intro/test/test_ciclos_c07_c13.js

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const { INTRO_ROUTES, parametrosPersonales } = require('../rutas-ciclos.js');
const B = require('../bitacora.js');
const G = require('../generador.js');
const Fr = require('../fraccion.js');
const { PUBLICADAS } = require('../../test/helpers/publicadas.js');

const NUEVAS = PUBLICADAS.filter((k) => k > 6);
const RAIZ = path.join(__dirname, '..', '..');
const PY = spawnSync('python3', ['--version']).status === 0;

// Parámetro y lista en orden A, B, C (selector de la guía).
const LISTAS = {
  7: ['x', [600, 800, 1000]],
  8: ['arancel_pct', [4, 6, 10]],
  9: ['t', [6, 10, 14]],
  10: ['magnitud', [2, 4, 6]],
  11: ['e', [8, 12, 16]],
  12: ['jornal_pesos', [38400, 30600, 21600]],
  13: ['fijo_miles', [50, 150, 300]],
};

// Otra manera de llegar a cada número. Cada función recibe el parámetro.
const CUENTA = {
  7: (x) => {
    // Balance físico: lo que queda en cada predio menos lo que tendría solo con esa cereza.
    const norteSolo = (cereza) => (400 - cereza / 10) * 8, surSolo = (cereza) => (400 - cereza / 4) * 6;
    return { co_norte: 8 / 10, co_sur: 6 / 4, quiebre_x: 4000, quiebre_y: 2400,
      extra_norte: x - norteSolo(4000 - x), extra_sur: 2400 - x - surSolo(x), saldo_norte_flete: x * 0.75 - norteSolo(4000 - x),
      limite_inferior: 0.8 + 0.25, limite_superior: 1.5 };
  },
  8: (pct) => {
    // Cuenta de pagos: lo que gastan los compradores va a fábricas, proveedores y Estado.
    const P = 100 * (1 + pct / 100), qd = 400 - 2 * P, qo = -80 + 2 * P, gasto = P * qd;
    const fisco = gasto - P * qo - 100 * (qd - qo), perdida = 2 * (P - 100) ** 2;   // dos triángulos iguales
    return { p_autarquia: 120, m_libre: 80, precio: P, qd, qo, importaciones: qd - qo, fisco, bs: 13600 - perdida,
      ec: (200 - P) * qd / 2, ep: (P - 40) * qo / 2, ahorro_neto: 10 * pct - 45 };
  },
  9: (t) => {
    const cuota = 40 - 2 * t, renta = 200 - 2 * (t - 10) ** 2;   // parábola de la renta, máxima en 10
    return { precio: 40 + t, qd: 60 - t, qo: 20 + t, cuota, renta, perdida_renta_nacional: t * t, perdida_renta_extranjera: t * t + renta,
      p_exportacion: 70, exportaciones: 20, fisco_exportacion: 200, perdida_exportacion: 100 };
  },
  10: (m) => {
    // Desde 1.176 de bienestar, el comprador cede 3/4 de la cuña y el vendedor 1/4; la pérdida es el triángulo.
    const bs = 1176 - 0.375 * m * m, imp = 42 - 0.75 * m, sub = 42 + 0.75 * m;
    return { contratos: 52, sin_contrato: 16, pc_imp: 16 + 0.75 * m, pv_imp: 16 - 0.25 * m, q_imp: imp, g_imp: m * imp, bs_imp: bs,
      pc_sub: 16 - 0.75 * m, pv_sub: 16 + 0.25 * m, q_sub: sub, g_sub: -m * sub, bs_sub: bs, precio_reventa: 22, renta_reventa: 288, bs_reventa: 1152 };
  },
  11: (e) => {
    // La mejora se obtiene restando bienestares completos, no con el triángulo.
    const bs = (q) => (100 * q - q * q / 2) - (20 * q + q * q / 2) - e * q;
    let qs = 0; for (let q = 0; q <= 60; q += 0.5) if (bs(q) > bs(qs)) qs = q;
    const con12 = (q) => 80 * q - q * q + 12 * q;
    return { qm: 40, qs, pc: 100 - qs, pv: 20 + qs, fisco: e * qs, dano_final: e * qs, mejora: bs(qs) - bs(40), horas: 4, aporte1: 5, aporte2: 3, aporte3: 1,
      qs_beneficio: 46, gasto_subsidio: 552, perdida_con_impuesto: con12(46) - con12(34) };
  },
  12: (w) => {
    // En centésimas de caja y pesos enteros, para no arrastrar decimales.
    const q100 = (L) => 300 * L * L - 5 * L * L * L, L = [...Array(41).keys()];
    const mayor = (f) => L.slice(1).reduce((m, x) => (f(x) > f(m) ? x : m), 1);
    const aporte = (x) => 10 * q100(x) - w * x, conTope = (x) => 10 * Math.min(q100(x), 135000) - w * x;
    const o = mayor(aporte), t = mayor(conTope);
    return { L_pmg_max: mayor((x) => 600 * x - 15 * x * x), L_pme_max: mayor((x) => q100(x) / x), L_q_max: mayor(q100), L_opt: o, q_opt: q100(o) / 100, cv: w * o / 1000,
      aporte: aporte(o) / 1000, resultado: aporte(o) / 1000 - 400, L_cupo: t, resultado_cupo: conTope(t) / 1000 - 400 };
  },
  13: (f) => ({ resultado_parar: -f, resultado_abrir: 204.8 - f, resultado_renovar: 84.8 - f, arriendo_umbral: 84.8, min_cvme_pesos: 38400 / 45, decision_800: 'suspender' }),
};

const num = (v) => (v && typeof v === 'object' ? v.valor() : v);
function calza(real, esperado, donde) {
  for (const [k, e] of Object.entries(esperado)) {
    assert.ok(k in real, `${donde}: falta ${k}`);
    if (typeof e === 'string') assert.equal(real[k], e, `${donde}: ${k}`);
    else assert.ok(Math.abs(num(real[k]) - e) < 1e-6 * Math.max(1, Math.abs(e)), `${donde}: ${k} = ${num(real[k])}, se esperaba ${e}`);
  }
}

describe('Ciclos 7 a 13 · variantes', () => {
  for (const k of NUEVAS) {
    test(`ciclo ${k}: un solo parámetro, con su lista en orden A, B, C`, () => {
      const [clave, lista] = LISTAS[k], p = INTRO_ROUTES[k].parametros;
      assert.deepEqual(p, { listas: { [clave]: lista }, orden: [clave] });
    });
    test(`ciclo ${k}: las tres variantes, por otro camino`, () => {
      const [clave, lista] = LISTAS[k];
      for (const x of lista) {
        const v = INTRO_ROUTES[k].derivar({ [clave]: x });
        calza(v, CUENTA[k](x), `C${k} ${clave}=${x}`);
        assert.ok(!('letra' in v) && !('variante' in v), 'la letra no se guarda');
      }
    });
    test(`ciclo ${k}: la predicción ofrece «no sé» y la explicación usa sus variables`, () => {
      const r = INTRO_ROUTES[k];
      for (const v of r.prediccion.variables) assert.equal(v.opciones.at(-1), 'no sé', v.id);
      for (const x of LISTAS[k][1]) {
        const e = B.ESPERADA[k](r.derivar({ [LISTAS[k][0]]: x }));
        assert.ok(e.explicacion.length > 150);
        for (const [id, d] of Object.entries(e.direcciones || {})) {
          assert.ok(r.prediccion.variables.find((q) => q.id === id).opciones.includes(d), `${id}: ${d}`);
        }
      }
    });
    test(`ciclo ${k}: lo que se ve antes del paso 3 no trae la variante ni una solución`, () => {
      const r = INTRO_ROUTES[k];
      const previo = [r.situacion, r.situacion_titulo, r.nota_parametros, JSON.stringify(r.prediccion)].join(' ');
      const resp = [...r.preguntas, ...r.transferencia.preguntas].map((q) => q.esperado);
      const [clave, lista] = LISTAS[k];
      for (const x of lista) {
        const v = r.derivar({ [clave]: x });
        for (const n of [x, ...resp.map((id) => num(v[id])).filter((y) => typeof y === 'number' && Math.abs(y) >= 10)]) {
          assert.ok(!new RegExp(`(^|[^\\d.,])${patron(n)}(?![\\d])`).test(previo), `C${k}: aparece ${n}`);
        }
      }
    });
  }

  const LETRAS = {
    'IE27-7KQM-4RTD|K7P2': 'CCAAAAC', 'IE27-B3XW-9HNC|M4T8': 'BAACABA', 'IE27-7KQM-4RTD|SIN-SESION': 'CABCCAB',
  };
  test('asignación del selector de la guía para tres estudiantes', () => {
    for (const [quien, letras] of Object.entries(LETRAS)) {
      const [codigo, sesion] = quien.split('|');
      for (const k of NUEVAS) {
        const [clave, lista] = LISTAS[k];
        assert.equal(num(parametrosPersonales(codigo, k, sesion)[clave]), lista['ABC'.indexOf(letras[k - 7])], `${quien} C${k}`);
      }
    }
  });
});

function patron(n) { return String(n).replace('.', '[.,]'); }

describe('Ciclos 7 a 13 · Python', { skip: !PY && 'no hay python3' }, () => {
  test('mismas listas y mismos resultados exactos en los dos lenguajes', () => {
    const out = spawnSync('python3', ['-c', `
import json, ciclos_referencia as r
from generar_vectores import a_json
print(json.dumps({k: {'lista': {n: [str(x) for x in l] for n, l in r.SETS[k].items()},
  'v': [{a: a_json(b) for a, b in r.CICLOS[k](f'{i:08x}' + '0' * 56).items()} for i in range(3)]} for k in ${JSON.stringify(NUEVAS)}}, ensure_ascii=False))`],
    { cwd: path.join(RAIZ, 'tools', 'consolidador'), encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    assert.equal(out.status, 0, out.stderr);
    const py = JSON.parse(out.stdout);
    for (const k of NUEVAS) {
      const [clave, lista] = LISTAS[k];
      assert.deepEqual(py[k].lista, { [clave]: lista.map(String) });
      lista.forEach((x, i) => {
        const h = i.toString(16).padStart(8, '0') + '0'.repeat(56), r = INTRO_ROUTES[k];
        assert.deepStrictEqual(Fr.guardar(r.derivar(G.elegirParametros(h, r.parametros))), py[k].v[i], `C${k} ${x}`);
      });
    }
  });
});

test('ciclo 10: la carga del impuesto no se reparte en mitades', () => {
  for (const x of LISTAS[10][1]) {
    const v = INTRO_ROUTES[10].derivar({ magnitud: x });
    assert.equal(num(v.pc_imp) - 16, 3 * (16 - num(v.pv_imp)), 'el comprador carga el triple que el vendedor');
  }
});

const ANEXO = process.env.MERCALAB_ANEXO;
// El anexo 1.0 trae el Ciclo 10 con pendientes iguales (3 y 3). El profesor las cambió el 21-12-2026:
// ese ciclo se vuelve a contrastar cuando el anexo tenga una versión nueva.
const SIN_CONTRASTE = { 'C07-C13/1.0': [10] };
test('anexo docente (solo en el equipo que lo tiene)', { skip: !ANEXO && 'define MERCALAB_ANEXO para contrastarlo' }, () => {
  const d = JSON.parse(fs.readFileSync(ANEXO, 'utf8'));
  const fuera = SIN_CONTRASTE[d.version] || [];
  let n = 0;
  for (const r of d.rutas.filter((x) => NUEVAS.includes(x.ciclo) && !fuera.includes(x.ciclo))) for (const v of r.variantes) {
    calza(INTRO_ROUTES[r.ciclo].derivar({ [r.parametro]: v.valor }), { ...v.formalizacion, ...v.transferencia }, `C${r.ciclo} ${v.letra}`);
    n++;
  }
  for (const a of d.asignaciones.filter((x) => NUEVAS.includes(x.ciclo))) {
    assert.equal(num(parametrosPersonales(a.codigo, a.ciclo, a.sesion)[LISTAS[a.ciclo][0]]), a.valor);
  }
  assert.equal(n, 3 * (NUEVAS.length - fuera.length));
});
