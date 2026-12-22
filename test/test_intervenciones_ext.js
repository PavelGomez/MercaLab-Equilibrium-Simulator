// Intervenciones: asignación bajo un precio regulado (§7.3), a quién le cobra
// la ley (§7.4) y la apuesta de los dos mercados. Modelo y página (jsdom).

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const M = require('../shared/mercalab-model.js');
const A = require('../shared/mercalab-areas.js');
const R = require('../shared/mercalab-routes.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { cifrasMalEscritas } = require('./helpers/cifras.js');

const CAJAS = { a: 90, b: 3, c: -6, d: 3 };
const casi = (x, y, m) => assert.ok(Math.abs(x - y) < 1e-7 * Math.max(1, Math.abs(y)), `${m || ''} ${x} ≠ ${y}`);
const techo = (o) => M.precioRegulado(CAJAS, { tipo: 'max', P: 14, ...o });

// Generador reproducible, sin dependencias (mulberry32).
function azar(semilla) {
  let s = semilla;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

describe('precio máximo · quién se queda con las unidades', () => {
  test('Cajas Retorno con techo 14: cantidades y cada regla', () => {
    const e = techo({ regla: 'eficiente' });
    assert.deepEqual([e.Qd, e.ventas, e.faltan, e.comprasPerdidas, e.Pn], [48, 36, 12, 6, 18]);
    assert.deepEqual([e.EC, e.EP, e.BS, e.dEC], [360, 216, 576, 66]);
    const f = techo({ regla: 'fila' }), s = techo({ regla: 'sorteo' }), v = techo({ regla: 'reventa' });
    assert.deepEqual([f.EC, f.tiempo, f.BS], [216, 144, 432]);
    assert.deepEqual([s.EC, s.malaAsignacion, s.BS], [288, 72, 504]);
    assert.deepEqual([v.EC, v.EP, v.revendedores, v.BS], [216, 216, 144, 576]);
  });

  test('sorteo: el EC esperado coincide con repartir de verdad entre los interesados', () => {
    // 48.000 interesados ordenados por disposición a pagar; en promedio cada uno recibe con probabilidad 36/48.
    const n = 48000; let suma = 0;
    for (let i = 0; i < n; i++) suma += ((90 - (i + 0.5) * 48 / n) / 3 - 14) * (48 / n) * (36 / 48);
    assert.ok(Math.abs(suma - techo({ regla: 'sorteo' }).EC) < 1e-6);
  });

  test('sanción: frena solo si la sanción esperada alcanza la diferencia de precio', () => {
    const s = (o) => techo({ regla: 'sancion', ...o });
    const pasa = s({ prob: 0.5, multa: 6 });            // k = 3 < 4
    assert.equal(pasa.hayReventa, true);
    assert.deepEqual([pasa.revendedores, pasa.estado, pasa.BS], [36, 108, 576], 'la multa cambia de manos');
    const real = s({ prob: 0.5, multa: 6, sancion: 'costo' });
    assert.deepEqual([real.revendedores, real.costoSancion, real.BS], [36, 108, 468], 'el costo real se pierde');
    for (const multa of [8, 20]) {                      // k = 4 empata: no hay ganancia en revender
      const no = s({ prob: 0.5, multa });
      assert.deepEqual([no.hayReventa, no.asignacion, no.EC, no.BS], [false, 'sorteo', 288, 504]);
      assert.equal(s({ prob: 0.5, multa, respaldo: 'eficiente' }).BS, 576);
    }
    assert.equal(s({ prob: 1.2, multa: 1 }).ok, false);
    assert.equal(s({ prob: 0.5, multa: NaN }).ok, false);
  });

  test('límites: techo que no restringe y techo sin ventas', () => {
    const libre = M.precioRegulado(CAJAS, { tipo: 'max', P: 20, regla: 'fila' });
    assert.deepEqual([libre.vincula, libre.BS, libre.tiempo, libre.dEC], [false, 588, 0, 0]);
    const cero = M.precioRegulado(CAJAS, { tipo: 'max', P: 1, regla: 'reventa' });
    assert.deepEqual([cero.ventas, cero.BS, cero.hayReventa, cero.perdida], [0, 0, false, 588]);
    assert.equal(M.precioRegulado(CAJAS, { tipo: 'max', P: -1 }).ok, false);
  });

  test('el segundo mercado invierte el signo del cambio en el EC', () => {
    const x = M.precioRegulado({ a: 10000, b: 0.5, c: -1500, d: 0.75 }, { tipo: 'max', P: 5000 });
    assert.deepEqual([x.equilibrio.P, x.equilibrio.Q, x.Qd, x.ventas, x.faltan, x.Pn], [9200, 5400, 7500, 2250, 5250, 15500]);
    assert.equal((x.equilibrio.P - 5000) * x.ventas, 9450000);
    assert.equal(x.dEC, -472500);
    assert.equal(x.perdida, 16537500);
  });
});

describe('precio mínimo · preparación y mercado laboral', () => {
  test('piso 18: contra pedido y preparado antes; el costo se descuenta una sola vez', () => {
    const p = (conoce) => M.precioRegulado(CAJAS, { tipo: 'min', P: 18, conoce });
    assert.deepEqual([p(true).EC, p(true).EP, p(true).BS, p(true).preparadas], [216, 360, 576, 36]);
    assert.deepEqual([p(false).EC, p(false).EP, p(false).BS, p(false).costoExtra, p(false).preparadas], [216, 168, 384, 192, 48]);
  });

  test('jornadas con piso 24', () => {
    const x = M.precioRegulado({ a: 100, b: 2, c: 20, d: 2 }, { tipo: 'min', P: 24, conoce: true });
    assert.deepEqual([x.equilibrio.P, x.equilibrio.Q, x.ventas, x.Qo, x.sobran, x.sinVentaPorDemanda, x.sinVentaPorOferta], [20, 60, 52, 68, 16, 8, 8]);
    assert.deepEqual([x.gastoInicial, x.gasto], [1200, 1248]);
  });
});

describe('cuña · vendedores y compradores', () => {
  test('60 mercados al azar, con impuesto y con subsidio: mismos resultados e incidencia', () => {
    const u = azar(20270518); let n = 0;
    while (n < 60) {
      const r = { a: 40 + 200 * u(), b: 0.2 + 5 * u(), c: -40 + 60 * u(), d: 0.2 + 5 * u() };
      const eq = M.equilibrio(r);
      if (!(eq.P > 1 && eq.Q > 1)) continue;
      const monto = u() * Math.min(eq.P, (r.b + r.d) * eq.Q / (r.b * r.d)) * 0.9;
      for (const tipo of ['impuesto', 'subsidio']) {
        const x = M.cuna(r, { tipo, monto, recaeEn: 'oferta' }), y = M.cuna(r, { tipo, monto, recaeEn: 'demanda' });
        assert.equal(x.ok && y.ok, true, x.motivo || y.motivo);
        for (const k of ['Pc', 'Pv', 'Q', 'G', 'EC', 'EP', 'BS', 'perdida']) casi(x[k], y[k], `${tipo} ${k}`);
        const s = tipo === 'subsidio' ? -1 : 1;
        casi(x.Pc - x.Pv, s * monto);
        casi((x.Pc - eq.P) * (r.b + r.d), s * r.d * monto); casi((eq.P - x.Pv) * (r.b + r.d), s * r.b * monto);
        casi(x.perdida, 0.5 * monto * Math.abs(eq.Q - x.Q), 'triángulo');
        casi(x.Q, r.a - r.b * x.Pc); casi(x.Q, r.c + r.d * x.Pv);
      }
      n++;
    }
  });

  test('b = 1,5 y d = 3: el comprador absorbe 8/3 de una cuña de 4', () => {
    for (const recaeEn of ['oferta', 'demanda']) {
      const x = M.cuna({ a: 90, b: 1.5, c: -6, d: 3 }, { tipo: 'impuesto', monto: 4, recaeEn });
      casi(x.Pc - x.equilibrio.P, 8 / 3); casi(x.parteComprador, 2 / 3);
    }
  });

  test('impuesto que cierra el mercado y subsidio con precio negativo: explican por qué', () => {
    assert.match(M.cuna(CAJAS, { tipo: 'impuesto', monto: 28 }).motivo, /no se vende ninguna unidad/);
    assert.match(M.cuna(CAJAS, { tipo: 'subsidio', monto: 40 }).motivo, /precios sería negativo/);
    assert.equal(M.cuna(CAJAS, { tipo: 'impuesto', monto: 0 }).perdida, 0);
  });
});

describe('Intervenciones · la página', () => {
  let ml;
  const $ = (id) => ml.document.getElementById(id);
  const texto = (id) => $(id).textContent.replace(/\s+/g, ' ').trim();
  const filas = (id) => [...$(id).rows].map((tr) => [...tr.cells].map((c) => c.textContent));
  const ir = (h) => { ml.window.location.hash = h; ml.window.MercaLabRutasUI.aplicarDesdeHash(); };
  const elegir = (id, v) => { $(id).value = String(v); $(id).dispatchEvent(new ml.window.Event($(id).tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); };
  const TECHO = '#/intervenciones?panel=precios&a=90&b=3&c=-6&d=3&Preg=14&tipo=max';
  before(async () => { ml = await abrirMercaLab({ hash: TECHO, silenciar: true }); });
  after(() => ml && ml.cerrar());

  test('cada regla cambia la tabla y las áreas dibujadas miden lo que dicen', () => {
    assert.deepEqual(ml.errores.map((e) => e.message), []);
    const esperado = {
      eficiente: { EC: 360, EP: 216, D: 12 }, fila: { EC: 216, T: 144, EP: 216, D: 12 },
      sorteo: { EC: 288, S: 72, EP: 216, D: 12 }, reventa: { EC: 216, R: 144, EP: 216, D: 12 },
    };
    for (const [regla, areas] of Object.entries(esperado)) {
      elegir('asg_regla', regla);
      const real = {};
      for (const p of $('asgChart').querySelectorAll('[data-area]')) real[p.dataset.area] = A.shoelace(p.dataset.vertices.split(' ').map((q) => q.split(',').map(Number)));
      assert.deepEqual(real, areas, regla);
    }
    assert.deepEqual(filas('asgCuentas').at(-1), ['Bienestar total', '588', '576', '−12']);
    assert.match(texto('asgLectura'), /La renta de 144 cambia de manos, no se gasta/);
    assert.deepEqual(cifrasMalEscritas(ml.document), []);
  });

  test('la sanción inicial es la ganancia de revender en ese mercado, hasta que se escribe otra', () => {
    const MILES = '#/intervenciones?panel=precios&a=10000&b=0.5&c=-1500&d=0.75&Preg=5000&tipo=max&asigna=sancion';
    ir(TECHO);
    assert.equal($('asg_multa').value, '4', 'Pn − Pmáx = 18 − 14');
    ir(MILES);
    assert.equal($('asg_multa').value, '10500', 'Pn − Pmáx = 15.500 − 5.000');
    assert.match(texto('asgLectura'), /11\.812\.500 quedan en los revendedores y 11\.812\.500 son multas/);
    elegir('preg_Preg', 6000);
    assert.equal($('asg_multa').value, '8000', 'sigue al precio máximo: Qo = 3.000, Pn = 14.000');
    elegir('asg_multa', 30000); elegir('preg_Preg', 5000);
    assert.equal($('asg_multa').value, '30000', 'lo escrito no se pisa');
    assert.match(texto('asgLectura'), /nadie revende/);
    ir(MILES + '&prob=50&multa=700');
    assert.equal($('asg_multa').value, '700', 'el monto del enlace manda');
    ir(TECHO);
    assert.equal($('asg_multa').value, '4');
  });

  test('los campos de la sanción aparecen solo con esa regla, y su enlace va y vuelve', () => {
    assert.ok([...ml.document.querySelectorAll('[data-asg="sancion"]')].every((e) => e.hidden));
    elegir('asg_regla', 'sancion'); elegir('asg_prob', 25); elegir('asg_multa', 20); elegir('asg_sancion', 'costo');
    assert.ok([...ml.document.querySelectorAll('[data-asg="sancion"]')].every((e) => !e.hidden));
    assert.match(texto('asgLectura'), /La sanción esperada, 5 por unidad, alcanza/);
    const boton = ml.document.querySelector('.ml-enlace[data-panel="precios"]'), v = ml.window.MercaLabRutasUI.valoresDe('intervenciones', boton);
    assert.deepEqual([v.asigna, v.prob, v.multa, v.sancion, v.respaldo], ['sancion', 25, 20, 'costo', 'sorteo']);
    const url = R.escribir('intervenciones', v), antes = texto('asgLectura');
    ir(TECHO);
    assert.equal($('asg_regla').value, 'eficiente', 'un enlace sin regla vuelve al caso base');
    ir(url);
    assert.equal(texto('asgLectura'), antes);
  });

  test('mercado laboral: contratos, ofertas y «desempleo» entre comillas', () => {
    ir('#/intervenciones?panel=precios&a=100&b=2&c=20&d=2&Preg=24&tipo=min&conoce=si&mercado=laboral');
    assert.equal(texto('asgTitulo'), '¿Quién consigue contrato?');
    assert.match(texto('asgLectura'), /^Se contratan 52 y se ofrecen a trabajar 68\. De los 16 sin contrato, 8 son .* 8 son .*«desempleo».*1\.200 a 1\.248\.$/);
    elegir('asg_mercado', 'bienes');
    $('preg_knows_no').click();
    assert.match(texto('asgLectura'), /costaron/);
  });

  test('la ley sobre un lado o el otro: columnas idénticas y se mueve la curva correcta', () => {
    ir('#/intervenciones?panel=impuestos&a=90&b=3&c=-6&d=3&t=4');
    assert.deepEqual(filas('ladoCuentas').map((f) => f.slice(1)), [['16', '18', '18'], ['16', '14', '14'], ['42', '36', '36'], ['294', '216', '216'], ['294', '216', '216'], ['0', '144', '144'], ['588', '576', '576']]);
    assert.match(texto('ladoLectura'), /los vendedores: se mueve la oferta/);
    elegir('lado_recae', 'compradores');
    assert.match(texto('ladoLectura'), /los compradores: se mueve la demanda/);
    const v = ml.window.MercaLabRutasUI.valoresDe('intervenciones', ml.document.querySelector('.ml-enlace[data-panel="impuestos"]'));
    assert.equal(v.recae, 'compradores');
    $('imp_type_sub').click();
    assert.deepEqual(filas('ladoCuentas').map((f) => f[3]), ['14', '18', '48', '384', '384', '−192', '576']);
  });

  test('la apuesta pide elegir antes de mostrar el segundo mercado', () => {
    assert.equal($('apuRes').hidden, true);
    assert.equal($('apuVer').disabled, true);
    assert.doesNotMatch(texto('apuesta'), /472/);
    ml.document.querySelector('input[name="apuesta"][value="sube"]').click();
    assert.equal($('apuRes').hidden, true, 'elegir no revela');
    $('apuVer').click();
    assert.match(texto('apuLectura'), /^Apostaste que sube\. En este mercado baja: .*9\.450\.000 .*9\.922\.500.*−472\.500 .*16\.537\.500/);
    // En file:// jsdom no da localStorage: se comprueba que el código no lo toque.
    assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', 'shared', 'mercalab-intervenciones.js'), 'utf8'), /localStorage|sessionStorage|cookie/);
    ml.document.querySelector('input[name="apuesta"][value="baja"]').click();
    assert.equal($('apuRes').hidden, true, 'cambiar la apuesta vuelve a cubrir el resultado');
  });

  test('el enlace del piloto U4-1 sigue abriendo su mercado', () => {
    ir('#/intervenciones?a=10000&b=0.5&c=-1500&d=0.75&Preg=5000&panel=precios&tipo=max&conoce=si');
    assert.match(texto('pregWelfareRow'), /472\.500/);
    assert.match(texto('asgLectura'), /baja 472\.500/);
  });
});
