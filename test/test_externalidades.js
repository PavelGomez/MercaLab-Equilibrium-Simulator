// L6 · Externalidades y bienes públicos: modelo y página (jsdom).

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const M = require('../shared/mercalab-model.js');
const A = require('../shared/mercalab-areas.js');
const R = require('../shared/mercalab-routes.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { cifrasMalEscritas } = require('./helpers/cifras.js');

const GEN = { a: 100, b: 1, c: -20, d: 1 };          // beneficio marginal 100 − Q, costo marginal 20 + Q
const casi = (x, y, m) => assert.ok(Math.abs(x - y) < 1e-7 * Math.max(1, Math.abs(y)), `${m || ''} ${x} ≠ ${y}`);
const ext = (o, r = GEN) => M.externalidad(r, { efecto: 'dano', medida: 'ninguna', ...o });

/** Bienestar por otra vía: suma, unidad por unidad, de lo que vale menos lo que cuesta a todos. */
function bienestarNumerico(r, x, q, n = 20000) {
  let s = 0; const h = q / n;
  for (let i = 0; i < n; i++) { const m = (i + 0.5) * h; s += ((r.a - m) / r.b - Math.max(0, (m - r.c) / r.d) - x) * h; }
  return s;
}

describe('externalidad · modelo', () => {
  test('daño 12: el impuesto igual al daño recupera 36', () => {
    const r = ext({ e: 12, medida: 'corrige' });
    assert.deepEqual([r.mercado.Q, r.mercado.BS, r.optimo.Q], [40, 1120, 34]);
    assert.deepEqual([r.final.Pc, r.final.Pv, r.final.EC, r.final.EP, r.final.G, r.final.externo, r.final.BS], [66, 54, 578, 578, 408, -408, 1156]);
    assert.deepEqual([r.mejora, r.perdidaFinal], [36, 0]);
    casi(A.shoelace(r.areaMercado), 36);
  });

  test('taller y descargas: la unidad 14 vale 32, cuesta 26 y le cuesta a todos 35', () => {
    const r = ext({ e: 9, q: 14 }, { a: 30, b: 0.5, c: -12, d: 1 });
    assert.deepEqual([r.mercado.Q, r.optimo.Q, r.perdidaMercado], [16, 13, 13.5]);
    assert.deepEqual([r.unidad.beneficio, r.unidad.privado, r.unidad.social, r.unidad.neto], [32, 26, 35, -3]);
  });

  test('beneficio 12: faltan unidades; cobrar en vez de subsidiar pierde 144', () => {
    const s = ext({ efecto: 'beneficio', e: 12, medida: 'corrige' });
    assert.deepEqual([s.optimo.Q, s.final.G, s.mejora], [46, -552, 36]);
    const i = ext({ efecto: 'beneficio', e: 12, medida: 'impuesto', monto: 12 });
    assert.deepEqual([i.final.Q, i.perdidaFinal], [34, 144]);
    casi(A.shoelace(i.areaFinal), 144);
  });

  test('sin efecto, el mercado ya es eficiente', () => {
    const r = ext({ e: 0, medida: 'corrige' });
    assert.deepEqual([r.mercado.Q, r.optimo.Q, r.perdidaMercado, r.mejora, r.areaMercado], [40, 40, 0, 0, []]);
  });

  test('esquina: un daño mayor que toda la ganancia deja la cantidad eficiente en cero', () => {
    const r = ext({ e: 90, medida: 'corrige' });
    assert.deepEqual([r.esquina, r.optimo.Q, r.final.BS, r.final.Pc], [true, 0, 0, null]);
    casi(A.shoelace(r.areaMercado), r.perdidaMercado);
    casi(r.perdidaMercado, -bienestarNumerico(GEN, 90, 40));
  });

  test('áreas y cuentas contra una suma unidad por unidad, también con oferta a precio cero', () => {
    for (const r of [GEN, { a: 100, b: 1, c: 20, d: 1 }, { a: 30, b: 0.5, c: -12, d: 1 }, { a: 60, b: 1.5, c: 5, d: 2 }]) {
      for (const [efecto, e] of [['dano', 3], ['dano', 11], ['dano', 39], ['beneficio', 4]]) {
        const x = efecto === 'dano' ? e : -e;
        for (const [medida, monto] of [['ninguna'], ['corrige'], ['impuesto', 6], ['subsidio', 5]]) {
          const k = M.externalidad(r, { efecto, e, medida, monto });
          assert.ok(k.ok, k.motivo);
          casi(k.final.BS, k.final.EC + k.final.EP + k.final.G + k.final.externo);
          assert.ok(Math.abs(k.final.BS - bienestarNumerico(r, x, k.final.Q)) < 1e-2, `${JSON.stringify(r)} ${efecto} ${e} ${medida}`);
          casi(k.areaFinal.length ? A.shoelace(k.areaFinal) : 0, k.perdidaFinal, 'área que queda');
          assert.ok(k.perdidaFinal >= -1e-9, 'nada supera al óptimo');
        }
      }
    }
  });

  test('entradas no válidas y subsidio enorme: explican por qué', () => {
    assert.match(ext({ e: -1 }).motivo, /mayor o igual que cero/);
    assert.match(ext({ e: 5, medida: 'impuesto', monto: null }).motivo, /monto/);
    assert.match(ext({ efecto: 'beneficio', e: 300 }).motivo, /pagarle al comprador/);
    assert.match(ext({ e: 5, q: -1 }).motivo, /unidad que se evalúa/);
    assert.equal(ext({ e: 5 }, { a: 10, b: 0, c: 0, d: 1 }).ok, false);
  });
});

describe('bien público · modelo', () => {
  const T = (...l) => l.map(([n, alfa, beta]) => ({ n, alfa, beta }));
  const LOCALES = T([1, 9, 1], [1, 7, 1], [1, 5, 1]);

  test('tres locales: cuatro horas, aportes 5, 3 y 1, mejora 24', () => {
    const r = M.bienPublico({ tipos: LOCALES, k: 9 });
    assert.deepEqual([r.Q, r.voluntaria, r.mejora, r.costo], [4, 0, 24, 36]);
    assert.deepEqual(r.aportes.map((a) => [a.porUnidad, a.total]), [[5, 20], [3, 12], [1, 4]]);
    assert.deepEqual([0, 4, 5, 7].map(r.suma), [21, 9, 6, 2]);
    assert.equal(M.bienPublico({ tipos: LOCALES, k: 9, h: 7 }).enH.sinTruncar, 0, 'el error de restar valores negativos');
    casi(A.shoelace(r.area), 24);
  });

  test('cambios del taller: costo 12 y un local menos', () => {
    const caro = M.bienPublico({ tipos: LOCALES, k: 12 });
    assert.deepEqual([caro.Q, ...caro.aportes.map((a) => a.porUnidad)], [3, 6, 4, 2]);
    const dos = M.bienPublico({ tipos: LOCALES.slice(0, 2), k: 9 });
    assert.deepEqual([dos.Q, ...dos.aportes.map((a) => a.porUnidad)], [3.5, 5.5, 3.5]);
  });

  test('de dos a cinco tipos con varios usuarios: óptimo contra una búsqueda fina', () => {
    const casos = [
      { tipos: T([10, 6, 1], [5, 10, 2], [4, 3, 0.25]), k: 30 }, { tipos: T([1, 12, 2], [3, 2, 0.5]), k: 5 },
      { tipos: T([2, 9, 3], [1, 4, 0.2], [6, 1, 0.5], [3, 8, 1], [1, 20, 4]), k: 3.5 }, { tipos: T([1, 30, 1], [1, 2, 1]), k: 10 },
    ];
    for (const c of casos) {
      const r = M.bienPublico(c), N = 60000, h = r.hMax / N;
      const suma = (x) => c.tipos.reduce((s, t) => s + t.n * Math.max(0, t.alfa - t.beta * x), 0);
      let neto = 0, mejor = 0, q = 0;
      for (let i = 0; i < N; i++) { neto += (suma((i + 0.5) * h) - c.k) * h; if (neto > mejor) { mejor = neto; q = (i + 1) * h; } }
      assert.ok(Math.abs(q - r.Q) <= 2 * h, `${q} ≠ ${r.Q}`);
      assert.ok(Math.abs(mejor - r.neto) < 1e-5 * mejor);
      casi(r.aportes.reduce((s, a) => s + a.n * a.porUnidad, 0), c.k, 'los aportes cubren el costo');
      casi(r.area.length ? A.shoelace(r.area) : 0, r.mejora, 'área de la mejora');
      assert.ok(r.voluntaria <= r.Q + 1e-9);
    }
    assert.equal(M.bienPublico(casos[3]).voluntaria, 20, 'quien más lo valora paga hasta 20 por su cuenta');
  });

  test('si ni la suma cubre el costo, no se provee', () => {
    for (const k of [21, 40]) assert.deepEqual([M.bienPublico({ tipos: LOCALES, k }).Q, M.bienPublico({ tipos: LOCALES, k }).mejora], [0, 0]);
  });

  test('entradas no válidas', () => {
    assert.match(M.bienPublico({ tipos: LOCALES.slice(0, 1), k: 9 }).motivo, /entre dos y cinco/);
    assert.match(M.bienPublico({ tipos: T([1.5, 9, 1], [1, 7, 1]), k: 9 }).motivo, /Tipo 1: .*entero/);
    assert.match(M.bienPublico({ tipos: T([1, 9, 1], [1, 7, 0]), k: 9 }).motivo, /Tipo 2: .*mayor que cero/);
    assert.match(M.bienPublico({ tipos: LOCALES, k: 0 }).motivo, /costo por unidad/);
  });

  test('rivalidad y exclusión: la capacidad cambia la clase', () => {
    const c = (...a) => M.clasificarBien(...a).clase;
    assert.deepEqual([c(false, 3, 40), c(false, 60, 40), c(true, 3, 40), c(true, 60, 40), c(true, 40, 40)], ['publico', 'comun', 'club', 'privado', 'club']);
    assert.equal(M.clasificarBien(true, 3, 0).ok, false);
  });
});

describe('L6 · la página', () => {
  let ml;
  const $ = (id) => ml.document.getElementById(id);
  const texto = (id) => $(id).textContent.replace(/\s+/g, ' ').trim();
  const filas = (id) => [...$(id).rows].map((tr) => [...tr.cells].map((c) => c.textContent));
  const ir = (h) => { ml.window.location.hash = h; ml.window.MercaLabRutasUI.aplicarDesdeHash(); };
  const poner = (id, v) => { $(id).value = String(v); $(id).dispatchEvent(new ml.window.Event($(id).tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); };
  const area = (svg, n) => { const p = $(svg).querySelector(`[data-area="${n}"]`); return p ? A.shoelace(p.dataset.vertices.split(' ').map((q) => q.split(',').map(Number))) : null; };
  const enlace = (panel) => R.escribir('externalidades', ml.window.MercaLabRutasUI.valoresDe('externalidades', ml.document.querySelector(`.ml-enlace[data-ruta="externalidades"][data-panel="${panel}"]`)));
  before(async () => { ml = await abrirMercaLab({ hash: '#/externalidades', silenciar: true }); });
  after(() => ml && ml.cerrar());

  test('abre sin errores y con cifras bien escritas', () => {
    assert.ok(ml.document.querySelector('#externalidades.section.active'));
    assert.deepEqual(ml.errores.map((e) => e.message), []);
    assert.match(texto('extCurvas'), /100 − Q\. Costo marginal privado: 20 \+ Q\./);
    assert.deepEqual(cifrasMalEscritas(ml.document), []);
  });

  test('tabla, gráfico y lectura separan recaudación, daño y mejora', () => {
    ir('#/externalidades?e=12&medida=corrige');
    assert.deepEqual(filas('extCuentas').map((f) => f[3]), ['34', '66', '54', '578', '578', '408', '−408', '1.156']);
    casi(area('extChart', 'M'), 36); casi(area('extChart', 'G'), 408);
    assert.equal(area('extChart', 'D'), null);
    assert.match(texto('extLectura'), /una mejora de 36\. La recaudación de 408 cambia de manos: no es la mejora ni una compensación/);
    poner('ext_medida', 'impuesto'); poner('ext_monto', 4);
    casi(area('extChart', 'D'), 16);
  });

  test('el enlace va y vuelve, y no resucita la unidad que se borró', () => {
    ml.document.querySelector('#ext-panel [data-ejemplo="descargas"]').click();
    assert.match(texto('extUnidad'), /^Unidad 14: vale 32 .* cuesta 26 .* 35 al contar al tercero\. Producirla resta 3/);
    poner('ext_q', '');
    const url = enlace('terceros'), antes = filas('extCuentas');
    ir('#/externalidades'); ir(url);
    assert.deepEqual(filas('extCuentas'), antes);
    assert.equal($('ext_q').value, '');
  });

  test('bien público: cuentas, aportes, diagnósticos y clasificación', () => {
    ir('#/externalidades?panel=publico&h=7');
    assert.ok($('bp-panel').classList.contains('active'));
    assert.deepEqual(filas('bpCuentas')[0], ['Cantidad', '0', '4']);
    assert.deepEqual(filas('bpAportes').at(-1), ['Suma', '9', '', '36']);
    assert.match(texto('bpUnidad'), /vale 2 entre todos .* Si te dio 0, restaste/);
    assert.match(texto('bpRevisa'), /Si te dio 12 en vez de 4, sumaste cantidades/);
    casi(area('bpChart', 'M'), 24);
    const activa = () => [...ml.document.querySelectorAll('#bpMatriz td.activa')].map((t) => t.dataset.clase);
    assert.deepEqual(activa(), ['publico']);
    poner('bp_usuarios', 80); assert.deepEqual(activa(), ['comun']);
    poner('bp_excluye', 'si'); assert.deepEqual(activa(), ['privado']);
  });

  test('borrar un tipo se conserva en el enlace; con uno solo se explica', () => {
    ir('#/externalidades?panel=publico');
    for (const c of ['n3', 'alfa3', 'beta3']) poner('bp_' + c, '');
    assert.equal(filas('bpCuentas')[0][2], '3,5');
    const url = enlace('publico');
    ir('#/externalidades?panel=publico'); assert.equal(filas('bpCuentas')[0][2], '4');
    ir(url); assert.equal(filas('bpCuentas')[0][2], '3,5');
    for (const c of ['n2', 'alfa2', 'beta2']) poner('bp_' + c, '');
    assert.match(texto('bpAviso'), /entre dos y cinco tipos/);
    assert.equal(filas('bpCuentas').length, 0);
    ml.document.querySelector('#bp-panel [data-restablecer]').click();
    assert.equal(filas('bpCuentas')[0][2], '4');
  });

  test('una URL fuera de rango no se aplica a medias', () => {
    assert.equal(R.leer('#/externalidades?e=-5').usarDefectos, true);
    assert.equal(R.leer('#/externalidades?panel=publico&n1=0').usarDefectos, true);
  });
});
