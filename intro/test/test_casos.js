// intro/data/casos-chile-2027.json (§8.10): datos chilenos con fuente y fecha.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const C = require('../casos.js');
const F = require('../../shared/mercalab-formato.js');
const { INTRO_ROUTES, W_HORA } = require('../rutas-ciclos.js');

const DATA = path.join(__dirname, '..', 'data');
const json = JSON.parse(fs.readFileSync(path.join(DATA, 'casos-chile-2027.json'), 'utf8'));
const ciclo = (j, n) => j.ciclos.find((c) => c.ciclo === n);
const copia = () => JSON.parse(JSON.stringify(json));

test('el archivo pasa la validación', () => {
  assert.deepEqual(C.validar(json), []);
});

test('la copia .js que lee la página es la del JSON (si falla: npm run casos)', () => {
  const js = fs.readFileSync(path.join(DATA, 'casos-chile-2027.js'), 'utf8');
  assert.equal(js, C.comoScript(json));
  const caja = {};
  vm.runInNewContext(js, { self: caja });
  assert.deepEqual(JSON.parse(JSON.stringify(caja.MercaLabCasosChile)), json);
});

const { PUBLICADAS } = require('../../test/helpers/publicadas.js');
const FUENTES_CONTEXTO = {
  7: /^https:\/\/www\.odepa\.gob\.cl\//,
  8: /^https:\/\/www\.subrei\.gob\.cl\/.*#page=45$/,
  9: /^https:\/\/www\.bcn\.cl\/leychile\/.*idNorma=1202817/,
  10: /^https:\/\/www\.dt\.gob\.cl\//,
  11: /^https:\/\/mma\.gob\.cl\//,
  12: /^https:\/\/www\.sag\.gob\.cl\//,
  13: /^https:\/\/www\.ine\.gob\.cl\//,
};

test('un registro por ciclo; 1 a 6 verificados, 7 a 13 por verificar y sin valor ni cifra', () => {
  assert.deepEqual(json.ciclos.map((c) => c.ciclo), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  for (const c of json.ciclos) {
    assert.equal(c.titulo, INTRO_ROUTES[c.ciclo].titulo, 'título del Ciclo ' + c.ciclo);
    if (c.ciclo <= 6) {
      assert.equal(c.estado, 'verificado');
      assert.equal(c.laboratorio, INTRO_ROUTES[c.ciclo].laboratorio.tab);
      assert.ok(C.visible(json, c.ciclo));
      assert.equal(c.dato.url, '', 'ningún enlace inventado: se completa cuando el profesor lo entregue');
    } else {
      assert.equal(c.estado, 'por_verificar');
      assert.equal(c.dato.valor, null);
      assert.equal(C.visible(json, c.ciclo), null);
      // Publicado: muestra la fuente que cita el Volumen II v2.0, sin cifra.
      const p = C.pendiente(json, c.ciclo);
      assert.equal(!!p, PUBLICADAS.includes(c.ciclo), 'Ciclo ' + c.ciclo);
      if (p) {
        assert.equal(c.laboratorio, INTRO_ROUTES[c.ciclo].laboratorio.tab);
        assert.match(p.dato.url, FUENTES_CONTEXTO[c.ciclo]);
        assert.doesNotMatch(p.dato.descripcion, /%|\$|\d[.,]\d/, 'una cifra sin verificar no se publica');
        assert.equal(p.dato.verificado_en, null);
      }
    }
  }
});

test('las cifras son las del Anexo A, con su fuente', () => {
  const esperado = {
    1: [553553, /Ley 21\.830/], 2: [3000, /Ley 21\.830 y la Ley 21\.561/], 3: [1028.39, /Banco Central de Chile/],
    4: [20000, /ODEPA/], 5: [1.4, /INE/], 6: [2076726, /Junta de Aeronáutica Civil/],
  };
  for (const [n, [valor, fuente]] of Object.entries(esperado)) {
    const d = ciclo(json, +n).dato;
    assert.equal(d.valor, valor, 'Ciclo ' + n);
    assert.match(d.fuente, fuente, 'Ciclo ' + n);
  }
  assert.deepEqual(ciclo(json, 6).calibracion, { a: 3300, b: 30 });
});

test('el w del Ciclo 2 es el dato del costo del tiempo', () => {
  assert.equal(ciclo(json, 2).dato.valor / 1000, Number(W_HORA.valueOf ? W_HORA.valueOf() : W_HORA));
});

test('la validación rechaza datos sin fuente, valores sin verificar y enlaces dudosos', () => {
  const casos = [
    [(j) => { ciclo(j, 4).dato.fuente = ''; }, /Ciclo 4: un dato verificado necesita «fuente»/],
    [(j) => { ciclo(j, 4).dato.fecha_dato = null; ciclo(j, 4).dato.publicado_en = null; }, /Ciclo 4: un dato verificado necesita fecha_dato o publicado_en/],
    [(j) => { ciclo(j, 4).dato.valor = '20.000'; }, /Ciclo 4: un dato verificado necesita un valor numérico/],
    [(j) => { ciclo(j, 8).dato.valor = 12; }, /Ciclo 8: un dato que no está verificado va sin valor/],
    [(j) => { ciclo(j, 3).dato.url = 'http://ejemplo.cl'; }, /Ciclo 3: url debe empezar con https:\/\//],
    [(j) => { ciclo(j, 5).dato.fecha_dato = '30-11-2026'; }, /Ciclo 5: fecha_dato debe ser/],
    [(j) => { j.ciclos.push(copia().ciclos[0]); }, /Ciclo 1: aparece dos veces/],
    [(j) => { ciclo(j, 6).estado = 'listo'; }, /Ciclo 6: estado debe ser/],
    [(j) => { j.schema = 'otro'; }, /schema debe ser/],
  ];
  for (const [romper, error] of casos) {
    const j = copia();
    romper(j);
    assert.match(C.validar(j).join('\n'), error);
  }
});

test('un dato que deja de estar verificado no se muestra', () => {
  const j = copia();
  ciclo(j, 4).estado = 'por_verificar';
  assert.equal(C.visible(j, 4), null);
  assert.equal(C.visible(null, 4), null);
});

test('textos de la tarjeta: cifra con formato chileno y fechas legibles', () => {
  assert.equal(C.fecha('2026-05-01'), '01-05-2026');
  assert.equal(C.fecha('2026-10'), 'octubre de 2026');
  assert.equal(C.fecha('2024'), '2024');
  const t3 = C.textos(ciclo(json, 3), F.numero);
  assert.equal(t3.cifra, '1.028,39 pesos por dólar');
  assert.equal(t3.fuente, 'Fuente: Banco Central de Chile, dólar observado, publicado por el SII. Dato de 09-12-2026. Verificado el 17-12-2026.');
  assert.equal(C.textos(ciclo(json, 5), F.numero).cifra, '1,4 % anual');
  assert.equal(C.textos(ciclo(json, 6), F.numero).cifra, '2.076.726 pasajeros');
  assert.match(C.textos(ciclo(json, 6), F.numero).fuente, /Dato de 2024\. Publicado el 20-01-2025\./);
});
