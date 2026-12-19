// Elasticidad por tramos (§7.2), en la página real (jsdom).
//
// Lo que se prueba es lo que pide el §7.2: el panel en el Simulador y en
// Excedentes, la recta en dos trazos con el punto unitario, el gráfico del
// ingreso total con su máximo, las salidas (ε en P0 y en P0 + ΔP, arco, IT0,
// IT1, ΔIT, tramo y la frase de lectura), las otras elasticidades, el enlace de
// la Ruta 6 y su ejemplo resuelto del Anexo A.

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const R = require('../shared/mercalab-routes.js');
const { INTRO_ROUTES } = require('../intro/rutas-ciclos.js');
const { abrirMercaLab } = require('./helpers/dom.js');

const RUTA6 = '#/simulador?a=3300&b=30&P=35&dP=10&panel=tramos';

function filas(ml, id) {
  return [...ml.document.querySelectorAll(`#${id} tr`)].map((tr) =>
    [...tr.children].map((c) => c.textContent.trim()));
}
function escribir(ml, id, v) {
  const el = ml.document.getElementById(id);
  el.value = String(v);
  el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
}
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

describe('tramos · ejemplo resuelto de la Ruta 6 (Anexo A)', () => {
  let ml;
  const $ = (id) => ml.document.getElementById(id);
  before(async () => { ml = await abrirMercaLab({ hash: RUTA6, silenciar: true }); });
  after(() => ml && ml.cerrar());

  test('el enlace de la ruta es el que abre el panel', () => {
    assert.deepEqual(ml.errores, []);
    const r = INTRO_ROUTES[6];
    assert.ok(!r.alternativa, 'la ruta ya no muestra la alternativa');
    const leido = R.leer(RUTA6);
    assert.equal(leido.usarDefectos, false);
    assert.deepEqual(leido.valores, { a: 3300, b: 30, P: 35, dP: 10, panel: 'tramos' });
    assert.equal($('sim_tramP0').value, '35', 'P0 es el «Precio de evaluación (P)»');
    assert.equal($('simEvalP').value, '35');
    assert.equal($('sim_tramDP').value, '10');
  });

  test('Q0 = 2.250, IT0 = 78.750, ε0 = −7/15 inelástico; Q1 = 1.950, IT1 = 87.750', () => {
    assert.deepEqual(filas(ml, 'simTramosTabla'), [
      ['Precio', '35', '45'],
      ['Cantidad demandada', '2.250', '1.950'],
      ['Elasticidad precio ε', '-0,47', '-0,69'],
      ['Tramo', 'inelástico', 'inelástico'],
      ['Ingreso total IT = P·Q', '78.750', '87.750'],
    ]);
    assert.equal($('simTramosDIT').textContent, '+9.000');
    assert.equal($('simTramosArco').textContent, '-0,57', 'arco −4/7');
  });

  test('la frase de lectura', () => {
    assert.equal($('simTramosLectura').textContent,
      'Tu precio está en el tramo inelástico (|ε| = 0,47 < 1): si subes el precio, el ingreso total sube; si lo bajas, baja. ' +
      'Con ΔP = +10, el ingreso total pasa de 78.750 a 87.750: sube 9.000.');
  });

  test('la recta en dos trazos, el punto unitario y el ingreso total con su máximo', () => {
    const svg = $('simTramosDemanda');
    const el = svg.querySelector('line[data-tramo="elastico"]');
    const inel = svg.querySelector('line[data-tramo="inelastico"]');
    assert.ok(el && inel);
    assert.equal(el.hasAttribute('stroke-dasharray'), false, 'elástico: trazo continuo');
    assert.ok(inel.getAttribute('stroke-dasharray'), 'inelástico: trazo discontinuo');
    assert.notEqual(el.getAttribute('stroke'), inel.getAttribute('stroke'));
    assert.ok([...svg.querySelectorAll('text')].some((t) => t.textContent === 'ε = −1 en P = 55'));
    // El tramo elástico termina en el punto unitario y está arriba (y menor).
    assert.equal(el.getAttribute('x2'), inel.getAttribute('x1'));
    assert.ok(Number(el.getAttribute('y1')) < Number(el.getAttribute('y2')));
    const it = $('simTramosIT');
    assert.ok(it.querySelector('polyline'));
    assert.ok([...it.querySelectorAll('text')].some((t) => t.textContent === 'IT máximo = 90.750 en P = 55'));
    // Los dos gráficos comparten la escala del precio.
    const yP0 = (s) => [...s.querySelectorAll('circle')].find((c) => c.getAttribute('fill') === '#0f766e').getAttribute('cy');
    assert.equal(yP0(svg), yP0(it));
    // Nombres accesibles.
    assert.equal(svg.getAttribute('role'), 'img');
    assert.match($('simTramosDemandaT').textContent, /^Demanda Qd = 3\.300 − 30·P: tramo elástico sobre P = 55/);
    assert.match($('simTramosITT').textContent, /máximo de 90\.750 en P = 55/);
  });

  test('las otras elasticidades en el precio actual', () => {
    const f = filas(ml, 'simTramosOtras').map((r) => r[0]);
    assert.deepEqual(f, ['Elasticidad de la oferta (d·P/Qs)', 'Elasticidad ingreso (a2·Y/Qd)',
      'Elasticidad cruzada con el sustituto (a3·Ps/Qd)', 'Elasticidad cruzada con el complementario (a4·Pc/Qd)']);
  });

  test('transferencia: con b = 60 la elasticidad en 35 es −14/15 y subir a 45 hace caer el ingreso', () => {
    // a_t = Q0 + 2b·P0 = 2.250 + 60·35 = 4.350.
    escribir(ml, 'sim_a0', 4350);
    escribir(ml, 'sim_a1', -60);
    const f = filas(ml, 'simTramosTabla');
    assert.deepEqual(f[1], ['Cantidad demandada', '2.250', '1.650']);
    assert.equal(f[2][1], '-0,93');
    assert.equal(f[4][2], '74.250');
    // 35 sigue en el tramo inelástico, pero subir a 45 cruza el punto unitario
    // (36,25): la frase lo dice y manda la cuenta del ingreso.
    assert.match($('simTramosLectura').textContent,
      /tramo inelástico .* baja 4\.500\. Este cambio cruza el punto unitario \(P = a\/\(2b\) = 36,25\)/);
    assert.ok([...$('simTramosIT').querySelectorAll('text')].some((t) => t.textContent.endsWith('en P = 36,25')));
  });

  test('«Copiar enlace» lleva P, dP y panel=tramos', async () => {
    ml.document.querySelector('#simulador .ml-enlace').click();
    await esperar(20);
    const url = ml.portapapeles.at(-1);
    const v = R.leer(url.slice(url.indexOf('#'))).valores;
    assert.equal(v.P, 35);
    assert.equal(v.dP, 10);
    assert.equal(v.panel, 'tramos');
  });

  test('P0 del panel y «Precio de evaluación (P)» son el mismo campo', () => {
    escribir(ml, 'sim_tramP0', 50);
    assert.equal($('simEvalP').value, '50');
    escribir(ml, 'simEvalP', 20);
    assert.equal($('sim_tramP0').value, '20');
  });

  test('Restablecer borra ΔP', () => {
    $('sim_reset').click();
    assert.equal($('sim_tramDP').value, '');
    assert.equal($('simTramosDIT').textContent, '—');
    assert.match($('simTramosLectura').textContent, /Escribe un cambio ΔP para ver cuánto cambia el ingreso\.$/);
  });
});

describe('tramos · casos de borde', () => {
  test('tramo elástico, punto unitario y un cambio que cruza el punto unitario', async () => {
    const ml = await abrirMercaLab({ hash: '#/simulador?a=3300&b=30&P=60&dP=-10', silenciar: true });
    try {
      const $ = (id) => ml.document.getElementById(id);
      assert.match($('simTramosLectura').textContent, /^Tu precio está en el tramo elástico \(\|ε\| = 1,2 > 1\): si bajas el precio, el ingreso total sube/);
      escribir(ml, 'sim_tramDP', -20);
      assert.match($('simTramosLectura').textContent, /cruza el punto unitario \(P = a\/\(2b\) = 55\), así que la regla del tramo no basta/);
      escribir(ml, 'simEvalP', 55);
      assert.match($('simTramosLectura').textContent, /^Tu precio está en el punto de elasticidad unitaria/);
      assert.equal(filas(ml, 'simTramosTabla')[3][1], 'unitario');
    } finally { ml.cerrar(); }
  });

  test('sin demanda en P0 o con un nuevo precio negativo, avisa y no inventa cifras', async () => {
    const ml = await abrirMercaLab({ hash: '#/simulador?a=3300&b=30&P=120', silenciar: true });
    try {
      const $ = (id) => ml.document.getElementById(id);
      const aviso = $('simTramosAviso');
      assert.match(aviso.textContent, /^A P0 = 120 no se demanda nada: la demanda llega a cero en P = a\/b = 110\./);
      assert.equal(aviso.getAttribute('role'), 'status');
      assert.equal($('simTramosTabla').textContent, '');
      assert.equal($('simTramosDemanda').querySelectorAll('line').length, 0);
      escribir(ml, 'simEvalP', 5);
      escribir(ml, 'sim_tramDP', -10);
      assert.match(aviso.textContent, /el nuevo precio sería negativo/);
      escribir(ml, 'sim_tramDP', 120);
      assert.equal(aviso.textContent, '');
      assert.equal(filas(ml, 'simTramosTabla')[2][2], '— (no se demanda nada)');
      assert.deepEqual(ml.errores, []);
    } finally { ml.cerrar(); }
  });
});

describe('tramos · en Excedentes', () => {
  test('usa la demanda de la pestaña, P* si P0 está vacío, y viaja en el enlace', async () => {
    const ml = await abrirMercaLab({ hash: '#/excedentes?a=100&b=2&c=10&d=1', silenciar: true });
    try {
      const $ = (id) => ml.document.getElementById(id);
      assert.ok($('excTramos'), 'hay un panel en Excedentes');
      assert.deepEqual(filas(ml, 'excTramosTabla')[0], ['Precio', '30 (P*)', '—']);
      assert.equal(filas(ml, 'excTramosTabla')[3][1], 'elástico');
      escribir(ml, 'exc_tramP0', 20);
      escribir(ml, 'exc_tramDP', 5);
      assert.deepEqual(filas(ml, 'excTramosTabla')[4], ['Ingreso total IT = P·Q', '1.200', '1.250']);
      ml.document.querySelector('#excedentes .ml-enlace').click();
      await esperar(20);
      const url = ml.portapapeles.at(-1);
      const v = R.leer(url.slice(url.indexOf('#'))).valores;
      assert.deepEqual({ P: v.P, dP: v.dP, panel: v.panel }, { P: 20, dP: 5, panel: 'tramos' });
      // Y el mismo enlace lo deja igual.
      const ml2 = await abrirMercaLab({ hash: url.slice(url.indexOf('#')), silenciar: true });
      try {
        assert.deepEqual(filas(ml2, 'excTramosTabla'), filas(ml, 'excTramosTabla'));
      } finally { ml2.cerrar(); }
    } finally { ml.cerrar(); }
  });

  test('«resuelve primero» oculta también las cifras del panel', async () => {
    const ml = await abrirMercaLab({ hash: RUTA6 + '&resuelve=1', silenciar: true });
    try {
      const $ = (id) => ml.document.getElementById(id);
      assert.ok($('simulador').classList.contains('rp-oculto'));
      for (const id of ['simTramosTabla', 'simTramosLectura', 'simTramosOtras']) {
        assert.ok($(id).classList.contains('rp-oculta'), id);
      }
      assert.ok($('simTramosDemanda').querySelector('circle.rp-oculta'));
      assert.equal($('simTramosIT').getAttribute('aria-hidden'), 'true');
      // Las rectas y la curva del ingreso, que no delatan cifras, quedan.
      assert.equal($('simTramosDemanda').querySelector('line[data-tramo]').classList.contains('rp-oculta'), false);
    } finally { ml.cerrar(); }
  });
});
