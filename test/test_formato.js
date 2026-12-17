// Pruebas de shared/mercalab-formato.js y de la escritura de cifras en la
// interfaz (§7.6.4 del encargo y regla 7 de su sección 0).

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const F = require('../shared/mercalab-formato.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { cifrasConPuntoDecimal, cifrasMalEscritas } = require('./helpers/cifras.js');

const NBSP = '\u00a0';

// El fmt de index.html hasta la v1.1.0, copiado tal cual. Sirve para comprobar
// que el formato nuevo cambia la escritura y nunca el valor.
const fmtAnterior = (n, d = 2) => {
  if (!Number.isFinite(n)) return '—';
  const s = Number(n).toFixed(d).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  return /^-0(\.0*)?$/.test(s) ? s.slice(1) : s;
};

// Lleva la escritura chilena de vuelta a la de JavaScript: quita los puntos de
// miles y cambia la coma decimal por punto.
const aPunto = (s) => s.replace(/\./g, '').replace(',', '.');

describe('numero(): los ejemplos del encargo', () => {
  test('coma decimal', () => {
    assert.equal(F.numero(39.8), '39,8');
    assert.equal(F.numero(0.75), '0,75');
    assert.equal(F.numero(-0.85), '-0,85');
  });

  test('punto de miles desde las cuatro cifras', () => {
    assert.equal(F.numero(1500), '1.500');
    assert.equal(F.numero(999), '999');
    assert.equal(F.numero(10000), '10.000');
    assert.equal(F.numero(1234567.5), '1.234.567,5');
    assert.equal(F.numero(-1500), '-1.500');
    assert.equal(F.numero(-1234.56), '-1.234,56');
  });

  test('recorta los ceros finales como el fmt anterior', () => {
    assert.equal(F.numero(40), '40');
    assert.equal(F.numero(40.0001), '40');
    assert.equal(F.numero(39.80), '39,8');
    assert.equal(F.numero(10000, 1), '10.000,0', 'con un decimal el fmt anterior no recortaba');
    assert.equal(F.numero(5, 0), '5');
  });

  test('nunca «-0»', () => {
    assert.equal(F.numero(-0), '0');
    assert.equal(F.numero(-0.001), '0');
    assert.equal(F.numero(-0.01, 1), '0,0');
  });

  test('sin número, una raya', () => {
    for (const x of [NaN, Infinity, -Infinity, undefined, null, '12', {}]) {
      assert.equal(F.numero(x), '—', `numero(${String(x)})`);
    }
  });
});

describe('numero(): cambia la escritura, nunca el valor', () => {
  test('5.000 números al azar dan lo mismo que el fmt anterior, leídos con punto', () => {
    let semilla = 20261217;
    const azar = () => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla / 2147483648; };
    for (let i = 0; i < 5000; i++) {
      const escala = [1, 10, 100, 1e4, 1e6][i % 5];
      const x = (azar() - 0.5) * 2 * escala;
      const d = [0, 1, 2, 3][i % 4];
      assert.equal(aPunto(F.numero(x, d)), fmtAnterior(x, d), `x = ${x}, d = ${d}`);
    }
  });
});

describe('fijo() y porcentaje()', () => {
  test('fijo no recorta ceros', () => {
    assert.equal(F.fijo(80, 1), '80,0');
    assert.equal(F.fijo(1500, 0), '1.500');
    assert.equal(F.fijo(57.5, 2), '57,50');
    assert.equal(F.fijo(-0.00000000001, 1), '0,0');
    assert.equal(F.fijo(-0.04, 1), '0,0');
    assert.equal(F.fijo(NaN), '—');
  });

  test('porcentaje con coma y espacio duro antes del signo', () => {
    assert.equal(F.porcentaje(80), '80,0' + NBSP + '%');
    assert.equal(F.porcentaje(66.6666), '66,7' + NBSP + '%');
    assert.equal(F.porcentaje(100, 0), '100' + NBSP + '%');
    assert.equal(F.porcentaje(NaN), '—', 'sin número no hay signo de porcentaje suelto');
  });
});

describe('detector de cifras con punto decimal', () => {
  test('reconoce el punto decimal y deja pasar los miles', () => {
    assert.deepEqual(cifrasConPuntoDecimal('P* = 39.8, Q* = 99.4'), ['39.8', '99.4']);
    assert.deepEqual(cifrasConPuntoDecimal('ΔP* = +1.0'), ['1.0']);
    assert.deepEqual(cifrasConPuntoDecimal('Qd = 10.000 − 0,5·P'), []);
    assert.deepEqual(cifrasConPuntoDecimal('1.234.567,5 y Ley 19.628'), []);
    assert.deepEqual(cifrasConPuntoDecimal('1.50'), ['1.50'], 'dos cifras tras el punto no son miles');
    assert.deepEqual(cifrasConPuntoDecimal('CC BY-NC-SA 4.0'), [], 'nombre de la licencia');
  });
});

describe('la página no muestra ninguna cifra con punto decimal', () => {
  test('al cargar, en todas las pestañas', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const malas = cifrasMalEscritas(ml.document);
      assert.deepEqual(malas, [], 'cifras con punto decimal:\n  ' + malas.join('\n  '));
    } finally {
      ml.cerrar();
    }
  });
  // Lo mismo se comprueba en cada uno de los ejemplos precargados, dentro de
  // test_caracterizacion.js, que ya abre la página en cada uno.
});
