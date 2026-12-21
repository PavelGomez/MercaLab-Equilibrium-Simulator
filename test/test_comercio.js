// Comercio con distintos instrumentos: modelo (L5) y panel #ins-panel (jsdom).

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const M = require('../shared/mercalab-model.js');
const A = require('../shared/mercalab-areas.js');
const R = require('../shared/mercalab-routes.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { cifrasMalEscritas } = require('./helpers/cifras.js');

const ACERO = { a: 100, b: 1, c: -20, d: 1 };
const casi = (x, y, m) => assert.ok(Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)), `${m || ''} ${x} ≠ ${y}`);
const inst = (tipo, valor, titular) => ({ tipo, valor, titular });

// Bienestar por otra vía: integral numérica de (valor − costo) más el saldo externo.
function bienestarExterno(r, Pw, x) {
  const n = 20000, dem = (q) => (r.a - q) / r.b, ofe = (q) => Math.max(0, (q - r.c) / r.d);
  let s = 0;
  for (let i = 0; i < n; i++) s += dem((i + 0.5) * x.Qd / n) * x.Qd / n - ofe((i + 0.5) * x.Qo / n) * x.Qo / n;
  return s - Pw * (x.Qd - x.Qo) - x.rentaExterior;
}

describe('comercio() · contra cuentas hechas a mano', () => {
  test('sobretasa de 10 y cuota equivalente de 20 dejan el mismo mercado', () => {
    const t = M.comercio(ACERO, 40, inst('arancel', 10)), k = M.comercio(ACERO, 40, inst('cuota', 20, 'estado'));
    for (const r of [t, k]) {
      assert.deepEqual([r.final.P, r.final.Qd, r.final.Qo, r.final.flujo], [50, 50, 30, 20]);
      assert.deepEqual([r.final.EC, r.final.EP, r.final.G, r.final.BS], [1250, 450, 200, 1900]);
      assert.deepEqual([r.perdidaProduccion, r.perdidaConsumo], [50, 50]);
    }
    assert.equal(t.libre.BS, 2000);
    assert.equal(t.autarquia.P, 60);
  });

  test('el titular cambia el bienestar nacional, no la pérdida mundial; la renta entra una sola vez', () => {
    const de = (x) => M.comercio(ACERO, 40, inst('cuota', 20, x));
    assert.deepEqual(['estado', 'nacional', 'extranjero'].map((x) => de(x).final.BS), [1900, 1900, 1700]);
    for (const x of ['estado', 'nacional', 'extranjero']) {
      const r = de(x), f = r.final;
      assert.equal(r.perdidaMundial, 100);
      assert.equal(f.G + f.rentaNacional + f.rentaExterior, 200);
      assert.equal([f.G, f.rentaNacional, f.rentaExterior].filter(Boolean).length, 1);
    }
    assert.equal(de('extranjero').perdidaNacional, 300);
    assert.equal(M.comercio(ACERO, 40, inst('arancel', 10, 'extranjero')).final.G, 200, 'un gravamen siempre lo cobra el Estado');
  });

  test('exportación: impuesto y cuota', () => {
    const x = M.comercio(ACERO, 80, inst('impuesto_exp', 10));
    assert.deepEqual([x.final.P, x.final.Qd, x.final.Qo, x.final.flujo, x.final.G, x.perdidaNacional], [70, 30, 50, 20, 200, 100]);
    assert.equal(M.comercio(ACERO, 80, inst('cuota_exp', 20, 'nacional')).final.P, 70);
    const u = { a: 108, b: 4, c: -20, d: 4 }, k = M.comercio(u, 20, inst('cuota_exp', 24)), t = M.comercio(u, 20, inst('impuesto_exp', 2));
    assert.deepEqual([k.final.P, k.cobra], [19, 24]);
    assert.deepEqual([t.final.P, t.final.flujo, t.final.G, t.libre.flujo], [18, 16, 32, 32]);
  });

  test('bicicletas: tasa en porcentaje, monto equivalente y prohibitivo; a 140 exporta 80', () => {
    const b = { a: 400, b: 2, c: -80, d: 2 };
    for (const [pct, bs, g] of [[4, 13568, 256], [6, 13528, 336], [10, 13400, 400]]) {
      const p = M.comercio(b, 100, inst('arancel_pct', pct)), m = M.comercio(b, 100, inst('arancel', pct));
      casi(p.final.BS, bs); casi(p.final.G, g); casi(m.final.BS, bs);
    }
    const seis = M.comercio(b, 100, inst('arancel_pct', 6));
    casi(seis.perdidaProduccion, 36); casi(seis.perdidaConsumo, 36);
    for (const v of [20, 50]) {
      const r = M.comercio(b, 100, inst('arancel_pct', v));
      assert.deepEqual([r.efecto, r.final.P, r.final.flujo, r.final.G], ['cierra', 120, 0, 0]);
    }
    assert.deepEqual([M.comercio(b, 140).sentido, M.comercio(b, 140).libre.flujo], ['exportar', 80]);
  });

  test('límites: cuota holgada, cuota nula, sentido equivocado, sin comercio', () => {
    for (const k of [40, 41, 500]) {
      const r = M.comercio(ACERO, 40, inst('cuota', k));
      assert.deepEqual([r.efecto, r.final.P, r.cobra, r.perdidaMundial], ['holgada', 40, 0, 0]);
    }
    assert.deepEqual([0].map((k) => { const r = M.comercio(ACERO, 40, inst('cuota', k)); return [r.final.P, r.final.flujo, r.cobra]; }), [[60, 0, 0]]);
    assert.equal(M.comercio(ACERO, 40, inst('cuota_exp', 5)).efecto, 'otro_sentido');
    assert.equal(M.comercio(ACERO, 80, inst('arancel', 5)).efecto, 'otro_sentido');
    assert.equal(M.comercio(ACERO, 60, inst('arancel', 5)).sentido, 'ninguno');
    assert.equal(M.comercio(ACERO, 40, inst('cuota', -1)).ok, false);
    assert.equal(M.comercio(ACERO, NaN).ok, false);
    assert.equal(M.comercio({ a: 10, b: 1, c: -90, d: 1 }, 5).ok, false, 'sin mercado interno');
  });

  test('esquinas: una de las dos cantidades es cero', () => {
    // A Pw = 5 nadie produce adentro (precio mínimo 20): con cuota 90 la brecha es toda demanda.
    const r = M.comercio(ACERO, 5, inst('cuota', 90));
    assert.deepEqual([r.final.P, r.final.Qo, r.final.Qd, r.final.flujo], [10, 0, 90, 90]);
    // A Pw = 130 nadie compra adentro (precio máximo 100): cuota exportadora 85.
    const x = M.comercio(ACERO, 130, inst('cuota_exp', 85));
    assert.deepEqual([x.final.P, x.final.Qd, x.final.Qo, x.final.flujo], [105, 0, 85, 85]);
  });

  test('todas las cuentas cierran: excedentes, polígonos y pérdidas, con oferta de intercepto positivo y negativo', () => {
    let n = 0;
    for (const r of [ACERO, { a: 120, b: 2, c: 15, d: 1 }, { a: 90, b: 0.5, c: -10, d: 3 }]) {
      const pe = M.equilibrio(r).P;
      for (const f of [0.1, 0.4, 0.8, 1.2, 1.6, 2.5]) for (const tipo of ['arancel', 'arancel_pct', 'cuota', 'impuesto_exp', 'impuesto_exp_pct', 'cuota_exp']) for (const v of [0, 3, 12, 60]) {
        const x = M.comercio(r, pe * f, inst(tipo, v, 'extranjero')), z = x.final;
        assert.equal(x.ok, true);
        casi(A.shoelace(z.poligonoEC), z.EC); casi(A.shoelace(z.poligonoEP), z.EP);
        if (x.rectangulo.length) casi(A.shoelace(x.rectangulo), x.cobra);
        casi(x.perdidaMundial, x.libre.BS - z.EC - z.EP - x.cobra, `${tipo} ${v}`);
        casi(x.perdidaNacional, x.perdidaMundial + z.rentaExterior);
        const [lo, hi] = [Math.min(x.Pw, pe), Math.max(x.Pw, pe)];
        assert.ok(z.P >= lo - 1e-9 && z.P <= hi + 1e-9, 'el precio no cruza ninguno de los dos extremos');
        n++;
      }
    }
    assert.equal(n, 3 * 6 * 6 * 4);
    for (const x of [M.comercio(ACERO, 40, inst('cuota', 12, 'extranjero')), M.comercio(ACERO, 80, inst('impuesto_exp_pct', 20))]) {
      assert.ok(Math.abs(bienestarExterno(ACERO, x.Pw, x.final) - x.final.BS) < 0.01);
    }
  });
});

describe('L5 · el panel', () => {
  let ml;
  const $ = (id) => ml.document.getElementById(id);
  const texto = (id) => $(id).textContent.replace(/\s+/g, ' ').trim();
  const filas = (id) => [...$(id).rows].map((tr) => [...tr.cells].map((c) => c.textContent));
  const ir = (h) => { ml.window.location.hash = h; ml.window.MercaLabRutasUI.aplicarDesdeHash(); };
  before(async () => { ml = await abrirMercaLab({ hash: '#/comercio?panel=instrumentos&instrumento=cuota&titular=extranjero&a=100&b=1&c=-20&d=1&Pw=40&valor=20', silenciar: true }); });
  after(() => ml && ml.cerrar());

  test('el enlace abre el subpanel con sus valores y las cuentas', () => {
    assert.deepEqual(ml.errores.map((e) => e.message), []);
    assert.ok($('ins-panel').classList.contains('active'));
    assert.ok(!$('ci-panel').classList.contains('active'));
    assert.deepEqual(filas('insFlujos')[2], ['Con el instrumento', '50', '50', '30', '20']);
    assert.deepEqual(filas('insCuentas')[4], ['Bienestar del país', '1.600', '2.000', '1.700', '−300']);
    assert.match(texto('insPerdida'), /^Pérdida de eficiencia: 100 .*Pérdida del país frente al comercio libre: 300\.$/);
    assert.match(texto('insLectura'), /La renta de 200 sale del país/);
    assert.deepEqual(cifrasMalEscritas(ml.document), []);
  });

  test('las áreas dibujadas miden lo que dicen las cuentas', () => {
    const areas = {};
    for (const p of $('insChart').querySelectorAll('[data-area]')) {
      areas[p.dataset.area] = A.shoelace(p.dataset.vertices.split(' ').map((v) => v.split(',').map(Number)));
    }
    assert.deepEqual(areas, { EC: 1250, EP: 450, R: 200, D: 50, F: 50 });
  });

  test('enlace de ida y vuelta, también con porcentaje', () => {
    const boton = ml.document.querySelector('.ml-enlace[data-panel="instrumentos"]');
    for (const h of ['#/comercio?panel=instrumentos&instrumento=arancel_pct&a=400&b=2&c=-80&d=2&Pw=100&valor=6', '#/comercio?panel=instrumentos&ejemplo=bolas', '#/comercio?panel=instrumentos&ejemplo=soja']) {
      ir(h);
      const antes = texto('insLectura'), v = ml.window.MercaLabRutasUI.valoresDe('comercio', boton);
      assert.equal(v.panel, 'instrumentos');
      ir(R.escribir('comercio', v));
      assert.equal(texto('insLectura'), antes, h);
    }
  });

  test('un enlace sin panel abre Comercio y aranceles, sin tocar L5', () => {
    ir('#/comercio?a=400&b=2&c=-80&d=2&Pw=100&t=6');
    assert.ok($('ci-panel').classList.contains('active'));
    assert.match(texto('ci_kPd'), /106/);
    assert.match(texto('ci_kFlow'), /56/);
    assert.match(texto('ci_kRev'), /336/);
  });

  test('los ejemplos con tasa real avisan que son provisionales e ilustrativos; la soja, que es inventada', () => {
    for (const [e, p] of [['bolas', /provisional.*20-04-2024.*ilustrativas/], ['barras', /provisional.*20-04-2024.*ilustrativas/], ['soja', /inventada.*por verificar/]]) {
      ml.document.querySelector(`#ins-panel [data-ejemplo="${e}"]`).click();
      assert.match(texto('ins_nota'), p);
      assert.equal($('insAviso').style.display, 'none');
      assert.equal($('ins_titular_g').hidden, true, 'un gravamen no tiene titular de permisos');
    }
  });

  test('valores imposibles: aviso y nada más en pantalla', () => {
    $('ins_b').value = '0';
    $('ins_b').dispatchEvent(new ml.window.Event('input', { bubbles: true }));
    assert.equal($('insAviso').style.display, 'block');
    assert.equal(filas('insCuentas').length, 0);
    assert.equal($('insChart').querySelectorAll('polygon, polyline').length, 0);
  });
});
