// L7 · Empresa y costos: modelo y página (jsdom).

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const M = require('../shared/mercalab-model.js');
const A = require('../shared/mercalab-areas.js');
const R = require('../shared/mercalab-routes.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { cifrasMalEscritas } = require('./helpers/cifras.js');

const casi = (x, y, m) => assert.ok(Math.abs(x - y) < 1e-7 * Math.max(1, Math.abs(y)), `${m || ''} ${x} ≠ ${y}`);
const vina = (o) => M.empresa({ A: 3, B: 0.05, P: 1000, CF: 400000, ...o });

describe('empresa · modelo', () => {
  test('viña: máximos, contratación entera y cuentas de los tres jornales', () => {
    for (const [w, L, Q, CV, contable] of [[38400, 32, 1433.6, 1228800, -195200], [30600, 34, 1502.8, 1040400, 62400], [21600, 36, 1555.2, 777600, 377600]]) {
      const r = vina({ w });
      assert.deepEqual([r.LpmgMax, r.LpmeMax, r.Lmax].map((x) => Math.round(x * 1e6) / 1e6), [20, 30, 40]);
      assert.equal(r.optimo.L, L); casi(r.optimo.Q, Q); casi(r.optimo.CV, CV); casi(r.optimo.contable, contable);
      casi(vina({ w, jornadas: 'divisibles' }).optimo.L, L);
      casi(vina({ w, cupo: 1350 }).optimo.L, 30);
    }
    casi(vina({ w: 30600 }).en(34).dQ, 32.65); casi(vina({ w: 30600 }).en(35).dQ, 28.45);
  });

  test('óptimo entero contra todas las contrataciones, también con tope de ventas', () => {
    let n = 0;
    for (const [a, b] of [[3, 0.05], [1.2, 0.1], [0.7, 0.013], [5, 0.4], [0.9, 0.6]]) {
      for (const P of [0, 80, 700, 1000, 5000]) for (const w of [0, 900, 12000, 38400]) for (const cupo of [null, 5, 300]) {
        const r = M.empresa({ A: a, B: b, P, w, CF: 1000, cupo });
        assert.ok(r.ok, r.motivo);
        const aporte = (L) => { const q = a * L * L - b * L ** 3; return P * (cupo === null ? q : Math.min(q, cupo)) - w * L; };
        let mejor = 0;
        for (let L = 0; L <= r.Lmax + 1e-9; L++) mejor = Math.max(mejor, aporte(L));
        casi(r.optimo.contribucion, mejor, `A=${a} B=${b} P=${P} w=${w} cupo=${cupo}`);
        const d = M.empresa({ A: a, B: b, P, w, CF: 1000, cupo, jornadas: 'divisibles' });
        for (let i = 0; i <= 2000; i++) assert.ok(d.optimo.contribucion >= aporte(d.Lmax * i / 2000) - 1e-6 * Math.max(1, mejor), 'nada supera al óptimo divisible');
        n++;
      }
    }
    assert.equal(n, 300);
  });

  test('la raíz menor de la igualdad es un mal punto', () => {
    const r = vina({ w: 38400 });                    // 6L − 0,15L² = 38,4 en 8 y en 32
    casi(r.pmg(8), 38.4); casi(r.pmg(32), 38.4);
    assert.ok(r.en(8).contribucion < r.en(7).contribucion && r.en(8).contribucion < r.en(9).contribucion);
  });

  test('panadería: hoy se abre; al vencer solo se renueva con el arriendo bajo', () => {
    const p = (CF) => M.empresa({ A: 3, B: 0.05, P: 1000, w: 38400, CF, sueldo: 120000 });
    for (const [CF, abrir, renovar, vence] of [[50000, 154800, 34800, 'renovar'], [150000, 54800, -65200, 'salir'], [300000, -95200, -215200, 'salir']]) {
      const r = p(CF);
      assert.deepEqual([r.parar, r.hoy, r.vence, r.optimo.L], [-CF, 'abrir', vence, 32]);
      casi(r.optimo.contable, abrir); casi(r.optimo.economico, renovar); casi(r.fijoUmbral, 84800);
    }
    assert.equal(p(84800).vence, 'indiferente');
  });

  test('cierre: bajo el mínimo del costo variable medio se suspende; en el mínimo, da lo mismo', () => {
    const p = (P) => M.empresa({ A: 3, B: 0.05, P, w: 38400, CF: 50000 });
    casi(p(1000).minCVMe, 2560 / 3); casi(p(1000).optimo.CVMe, 6000 / 7);
    assert.deepEqual([p(800).hoy, p(800).optimo.L], ['suspender', 0]);
    assert.deepEqual([p(2560 / 3).hoy, p(2560 / 3).elegida.L], ['indiferente', 30]);
    assert.equal(p(860).hoy, 'abrir');
  });

  test('donde no hay unidades o producto marginal no se inventa un número', () => {
    const r = vina({ w: 38400 }), cero = r.en(0);
    for (const k of ['PMe', 'dQ', 'CFMe', 'CVMe', 'CMe', 'CMg']) assert.equal(cero[k], null, k);
    assert.equal(cero.contable, -400000);
    assert.equal(r.en(40).CMg, null, 'CMg con PMg = 0');
    casi(r.en(32).CMg, 1000);
  });

  test('entradas no válidas: explican por qué', () => {
    assert.match(vina({ w: null }).motivo, /no supone uno/);
    assert.match(vina({ w: 1, L: 41 }).motivo, /entre 0 y 40/);
    assert.match(vina({ w: 1, L: 3.5 }).motivo, /entera/);
    assert.equal(vina({ w: 1, L: 3.5, jornadas: 'divisibles' }).elegida.L, 3.5);
    assert.match(M.empresa({ A: 1, B: 1, P: 1, w: 1, CF: 1 }).motivo, /jornadas divisibles/);
    assert.match(M.empresa({ A: 1, B: 0, P: 1, w: 1, CF: 1 }).motivo, /mayores que cero/);
  });
});

describe('L7 · la página', () => {
  let ml;
  const $ = (id) => ml.document.getElementById(id);
  const texto = (id) => $(id).textContent.replace(/\s+/g, ' ').trim();
  const filas = (id) => [...$(id).rows].map((tr) => [...tr.cells].map((c) => c.textContent));
  const ir = (h) => { ml.window.location.hash = h; ml.window.MercaLabRutasUI.aplicarDesdeHash(); };
  const poner = (id, v) => { $(id).value = String(v); $(id).dispatchEvent(new ml.window.Event($(id).tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); };
  before(async () => { ml = await abrirMercaLab({ hash: '#/empresa', silenciar: true }); });
  after(() => ml && ml.cerrar());

  test('abre sin errores, con tres ejemplos y cifras bien escritas', () => {
    assert.deepEqual(ml.errores.map((e) => e.message), []);
    for (const [e, nombre] of [['taller', 'reparación'], ['panaderia', 'kilo'], ['vina', 'caja de 20 kg']]) {
      ml.document.querySelector(`#empresa [data-ejemplo="${e}"]`).click();
      assert.equal(texto('emp_P_r'), 'Precio por ' + nombre);
      assert.equal($('empAviso').style.display, 'none');
      assert.deepEqual(cifrasMalEscritas(ml.document), []);
    }
  });

  test('las dos decisiones, las cuentas y el área que se dibuja', () => {
    ir('#/empresa?ejemplo=panaderia&A=3&B=0.05&P=1000&w=38400&CF=150000&sueldo=120000');
    assert.deepEqual(filas('empDecision'), [['Hoy: ¿abrir?', '−150.000', '54.800', 'abrir'], ['Al vencer: ¿renovar?', '0', '−65.200', 'salir']]);
    assert.match(texto('empLectura'), /32 jornadas .*1\.433,6 kilos.*conviene salir.*aunque la contabilidad muestre ganancia\..*84\.800/);
    const p = $('empChartC').querySelector('[data-area="N"]');
    casi(A.shoelace(p.dataset.vertices.split(' ').map((q) => q.split(',').map(Number))), 204800);
  });

  test('tabla: 41 filas, rayas donde no hay número', () => {
    const t = filas('empTabla');
    assert.equal(t.length, 41);
    assert.deepEqual(t[0], ['0', '0', '—', '0', '—', '0', '150.000', '—', '—', '—', '—']);
    assert.deepEqual(t[32].slice(0, 6), ['32', '1.433,6', '40,15', '38,4', '44,8', '1.228.800']);
    assert.equal(t[40].at(-1), '—');
  });

  test('evaluar otra contratación y poner un tope; el enlace va y vuelve', () => {
    poner('emp_L', 40);
    assert.match(texto('empLectura'), /Con 40 jornadas quedarían 64\.000: 140\.800 menos que lo mejor/);
    poner('emp_L', ''); poner('emp_cupo', 1350);
    assert.equal(filas('empCuentas')[0][1], '30');
    const url = R.escribir('empresa', ml.window.MercaLabRutasUI.valoresDe('empresa', ml.document.querySelector('.ml-enlace[data-ruta="empresa"]')));
    const antes = filas('empCuentas');
    ir('#/empresa'); ir(url);
    assert.deepEqual(filas('empCuentas'), antes);
    assert.equal($('emp_nota').textContent.includes('pan'), true);
  });

  test('sin pago por jornada lo pide y limpia los tres gráficos', () => {
    poner('emp_w', '');
    assert.match(texto('empAviso'), /Escribe el pago por jornada/);
    for (const id of ['empChartQ', 'empChartP', 'empChartC']) assert.equal($(id).querySelectorAll('polyline').length, 0, id);
    assert.equal(filas('empTabla').length, 0);
    ml.document.querySelector('#empresa [data-restablecer]').click();
    assert.equal(filas('empCuentas')[0][1], '35');
  });

  test('una URL fuera de rango no se aplica a medias', () => {
    assert.equal(R.leer('#/empresa?w=-5').usarDefectos, true);
    assert.equal(R.leer('#/empresa?B=0').usarDefectos, true);
  });
});
