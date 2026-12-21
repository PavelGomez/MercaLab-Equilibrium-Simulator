// L4 · Ventaja comparativa: modelo y pestaña (jsdom).

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const M = require('../shared/mercalab-model.js');
const R = require('../shared/mercalab-routes.js');
const { INTRO_ROUTES } = require('../intro/rutas-ciclos.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { cifrasMalEscritas } = require('./helpers/cifras.js');

const NORTE = { nombre: 'Norte', H: 400, x: 10, y: 8 }, SUR = { nombre: 'Sur', H: 400, x: 4, y: 6 };
const dos = (o) => M.ventajaComparativa({ partes: [NORTE, SUR], ...o });
const casi = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m || ''} ${a} ≠ ${b}`);

describe('ventajaComparativa', () => {
  test('dos predios: fronteras, ventajas y costos recíprocos', () => {
    const r = dos();
    assert.deepEqual(r.conjunta.vertices, [[0, 5600], [4000, 2400], [5600, 0]]);
    assert.deepEqual(r.partes.map((p) => [p.Xmax, p.Ymax]), [[4000, 3200], [1600, 2400]]);
    assert.deepEqual(r.absoluta, { x: 0, y: 0 });
    assert.deepEqual(r.comparativa, { x: 0, y: 1 });
    for (const p of r.partes) casi(p.coX * p.coY, 1);
    assert.equal(r.trato, null, 'sin precio ni entrega no hay trato');
  });

  test('conservación: lo consumido más el flete suma lo producido, también con especialización parcial', () => {
    for (const envio of [0, 1, 600, 800, 1000, 1200]) for (const flete of [0, 0.1, 0.25]) for (const paga of ['vende', 'compra']) {
      for (const produccion of [undefined, [3500, 0], [4000, 200], [3000, 400]]) {
        const r = dos({ precio: 1.1, envio, flete, paga, produccion });
        assert.equal(r.ok, true, r.motivo);
        const [a, b] = r.trato.consumo, [p, q] = r.produccion;
        casi(a.X + b.X, p.X + q.X); casi(a.Y + b.Y + r.trato.gastoFlete, p.Y + q.Y);
        for (const c of [a, b]) assert.ok(c.X >= 0 && c.Y >= 0);
      }
    }
  });

  test('con especialización completa, la mejora de cada parte es entrega por margen', () => {
    for (const envio of [600, 800, 1000]) {
      const t = dos({ precio: 1, envio }).trato;
      casi(t.extra[0], envio * (1 - 0.8)); casi(t.extra[1], envio * (1.5 - 1));
      assert.equal(t.ambosGanan, true);
      casi(dos({ precio: 1, envio, flete: 0.25 }).trato.extra[0], envio * (1 - 0.25 - 0.8));
    }
  });

  test('extremos del intervalo: una parte empata; fuera, una pierde', () => {
    const e = (precio) => dos({ precio, envio: 500 }).trato.estado;
    assert.deepEqual(e(0.8), ['empata', 'gana']);
    assert.deepEqual(e(1.5), ['gana', 'empata']);
    assert.deepEqual(e(0.7), ['pierde', 'gana']);
    assert.deepEqual(e(1.6), ['gana', 'pierde']);
    assert.deepEqual([dos().minimo, dos().maximo], [0.8, 1.5]);
    casi(dos({ flete: 0.25 }).minimo, 1.05); casi(dos({ flete: 0.25 }).maximo, 1.5);
    casi(dos({ flete: 0.25, paga: 'compra' }).minimo, 0.8); casi(dos({ flete: 0.25, paga: 'compra' }).maximo, 1.25);
    assert.equal(dos({ flete: 0.7 }).hayIntervalo, false, 'el flete se come toda la diferencia');
  });

  test('costos iguales: sin intervalo ni ventaja comparativa', () => {
    const r = M.ventajaComparativa({ partes: [{ H: 10, x: 4, y: 2 }, { H: 8, x: 8, y: 4 }], precio: 0.5, envio: 2 });
    assert.equal(r.iguales, true);
    assert.equal(r.hayIntervalo, false);
    assert.deepEqual(r.comparativa, { x: null, y: null });
    assert.deepEqual(r.trato.estado, ['empata', 'empata']);
  });

  test('el orden de las partes no cambia el resultado', () => {
    const a = dos({ precio: 1, envio: 700 }).trato, b = M.ventajaComparativa({ partes: [SUR, NORTE], precio: 1, envio: 700 }).trato;
    casi(a.extra[0], b.extra[1]); casi(a.extra[1], b.extra[0]);
  });

  test('entradas imposibles: explica por qué', () => {
    assert.match(M.ventajaComparativa({ partes: [{ ...NORTE, H: 0 }, SUR] }).motivo, /horas de Norte/);
    assert.match(M.ventajaComparativa({ partes: [NORTE, { ...SUR, y: NaN }] }).motivo, /rendimientos de Sur/);
    assert.match(dos({ precio: 1, envio: 5000 }).motivo, /No se puede entregar más de lo que se produce/);
    assert.match(dos({ precio: 3, envio: 1500 }).motivo, /no produce suficiente/);
    assert.match(dos({ precio: 1, envio: 1, produccion: [9000, 0] }).motivo, /entre 0 y su máximo/);
    assert.equal(M.ventajaComparativa({}).ok, false);
  });
});

describe('L4 · la pestaña', () => {
  let ml;
  const $ = (id) => ml.document.getElementById(id);
  const texto = (id) => $(id).textContent.replace(/\s+/g, ' ').trim();
  const filas = (id) => [...$(id).rows].map((tr) => [...tr.cells].map((c) => c.textContent));
  const poner = (id, v) => { $(id).value = String(v); $(id).dispatchEvent(new ml.window.Event($(id).tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); };
  before(async () => { ml = await abrirMercaLab({ hash: '#/ventaja', silenciar: true }); });
  after(() => ml && ml.cerrar());

  test('se abre con «Dos predios» y sus tablas', () => {
    assert.ok(ml.document.querySelector('#ventaja.section.active'));
    assert.deepEqual(ml.errores.map((e) => e.message), []);
    assert.deepEqual(filas('vcCostos')[0], ['Norte', '4.000', '3.200', '0,8 cajas de uva', '1,25 cajas de cereza']);
    assert.match(texto('vcQuiebre'), /\(4\.000; 2\.400\)/);
    assert.match(texto('vcIntervalo'), /mayor que 0,8 y menor que 1,5/);
    assert.equal($('vcConjunta').getAttribute('points').split(' ').length, 3);
    assert.deepEqual(cifrasMalEscritas(ml.document), []);
  });

  test('la frontera dibujada usa los vértices del modelo', () => {
    assert.equal($('vcChart').querySelector('[data-area="conjunta"]').dataset.vertices, '0,0 0,5600 4000,2400 5600,0');
  });

  test('Ricardo: horas por unidad, con Portugal mejor en ambos bienes', () => {
    ml.document.querySelector('#ventaja [data-ejemplo="ricardo"]').click();
    assert.equal($('vc_unidad').value, 'horas');
    assert.match(texto('vcAbsoluta'), /en paños, Portugal; en barriles de vino, Portugal\. .*en paños, Inglaterra; en barriles de vino, Portugal/);
    assert.match(texto('vcLectura'), /ambas partes ganan/);
  });

  test('precio fuera del intervalo, flete y especialización parcial', () => {
    ml.document.querySelector('#ventaja [data-restablecer]').click();
    poner('vc_precio', 0.7);
    assert.match(texto('vcLectura'), /no se firma: Norte pierde y Sur gana/);
    poner('vc_precio', 1); poner('vc_flete', 0.25);
    assert.match(texto('vcLectura'), /Norte pierde y Sur gana.*El transporte gasta 125 cajas de uva/);
    poner('vc_flete', ''); poner('vc_prod1', 3000);
    assert.equal(filas('vcTrato')[0][1], '3.000 cajas de cereza y 800 cajas de uva');
  });

  test('entrada inválida: aviso, sin resultados viejos ni gráfico', () => {
    poner('vc_envio', 9000);
    assert.equal($('vcAviso').style.display, 'block');
    assert.equal(filas('vcCostos').length, 0);
    assert.equal(texto('vcLectura'), '—');
    assert.equal($('vcChart').querySelectorAll('polyline, polygon').length, 0);
    assert.equal(ml.window.RP_VALORES.ventaja, null);
    ml.document.querySelector('#ventaja [data-restablecer]').click();
    assert.equal($('vcAviso').style.display, 'none');
  });

  test('la URL se lee y se escribe igual; las horas admiten más de 168', () => {
    const h = '#/ventaja?H1=1000&x1=10&y1=8&H2=400&x2=4&y2=6&precio=1.2&envio=800&flete=0.25&unidad=porhora&paga=compra';
    const l = R.leer(h);
    assert.deepEqual([l.ok, l.usarDefectos, l.valores.H1], [true, false, 1000]);
    ml.window.MercaLabVentaja.aplicarURL(l.valores);
    const v = ml.window.MercaLabVentaja.valoresURL();
    for (const [k, x] of Object.entries(l.valores)) assert.equal(v[k], x, k);
    assert.equal(R.leer('#/ventaja?H1=-5').usarDefectos, true);
  });

  test('las tres variantes del Ciclo 7 muestran lo que se pregunta', () => {
    for (const x of [600, 800, 1000]) {
      const r = INTRO_ROUTES[7], v = r.derivar({ x });
      ml.window.MercaLabVentaja.aplicarURL(R.leer(r.url_laboratorio(v)).valores);
      const t = filas('vcTrato');
      assert.deepEqual([t[0][5], t[1][5]], ['+' + v.extra_norte.valor(), '+' + v.extra_sur.valor()]);
    }
  });
});
