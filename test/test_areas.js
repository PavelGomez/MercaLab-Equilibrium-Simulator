// Criterio de aceptación 4: toda área mostrada coincide con su polígono.
//
// Estas pruebas no miran el modelo, sino el SVG que la página dibuja de verdad:
// extraen los vértices del <polygon>, los devuelven a coordenadas del modelo y
// calculan el área por shoelace. Así se detecta el caso en que la cifra se
// corrige pero el dibujo se queda atrás, que es exactamente lo que pasaba con el
// EP cuando c > 0.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const Areas = require('../shared/mercalab-areas.js');
const M = require('../shared/mercalab-model.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { leerCifra } = require('./helpers/cifras.js');

// Los polígonos de EC y EP se dibujan con estos rellenos (azul y verde).
const RELLENO_EC = 'rgba(53,92,222,0.22)';
const RELLENO_EP = 'rgba(15,118,110,0.22)';

/**
 * Devuelve los vértices de un polígono del SVG a coordenadas del modelo.
 * La transformación de svgChart es afín, así que basta con dos puntos de
 * referencia por eje; se recuperan del propio polígono del EC, cuyos vértices
 * conocidos son (0, P) y (Q, P).
 */
function escalaDesde(puntosEC, P, Q) {
  const v = puntosEC.trim().split(/\s+/).map((par) => par.split(',').map(Number));
  // (0, P) y (Q, P) comparten y; son los dos extremos del lado horizontal.
  const ys = v.map((p) => p[1]);
  const yP = ys.sort((a, b) => a - b)[Math.floor(ys.length / 2)];
  const enEsaY = v.filter((p) => Math.abs(p[1] - yP) < 0.5).map((p) => p[0]);
  const x0 = Math.min(...enEsaY);
  const xQ = Math.max(...enEsaY);
  if (!(xQ > x0) || !(Q > 0)) return null;
  const escalaX = Q / (xQ - x0);
  // Para el eje de precios hace falta otro par: el vértice superior del EC está
  // en (0, Pmax). Se usa la altura conocida del triángulo del EC.
  return { x0, escalaX, yP, P };
}

describe('el área dibujada coincide con la cifra mostrada', () => {
  const CALIBRACIONES = [
    { nombre: 'c > 0 (trapecio)', A: 260, B: 4, C: 10, D: 6 },
    { nombre: 'c < 0 (triángulo)', A: 120, B: 1, C: -30, D: 2 },
    { nombre: 'ruta 5 del Anexo A', A: 1080, B: 40, C: -720, D: 80 },
    { nombre: 'c = 0 (caso límite)', A: 260, B: 4, C: 0, D: 6 },
    { nombre: 'c > 0 grande', A: 500, B: 5, C: 50, D: 5 },
  ];

  for (const cal of CALIBRACIONES) {
    test(`Excedentes · ${cal.nombre} · A=${cal.A} B=${cal.B} C=${cal.C} D=${cal.D}`, async () => {
      const ml = await abrirMercaLab({ silenciar: true });
      try {
        for (const k of ['A', 'B', 'C', 'D']) {
          const el = ml.document.getElementById('exc_' + k);
          el.value = String(cal[k]);
          el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
        }

        const svg = ml.document.getElementById('excChart');
        const poligonos = [...svg.querySelectorAll('polygon')];
        const ec = poligonos.find((p) => p.getAttribute('fill') === RELLENO_EC);
        const ep = poligonos.find((p) => p.getAttribute('fill') === RELLENO_EP);
        assert.ok(ec, 'no se dibujó el polígono del EC');
        assert.ok(ep, 'no se dibujó el polígono del EP');

        // La proporción entre las dos áreas dibujadas (en píxeles) tiene que
        // coincidir con la proporción entre las dos cifras mostradas. Es
        // invariante a la escala, así que no hace falta deshacer la
        // transformación del gráfico.
        const pixEC = Areas.shoelace(
          ec.getAttribute('points').trim().split(/\s+/).map((s) => s.split(',').map(Number)));
        const pixEP = Areas.shoelace(
          ep.getAttribute('points').trim().split(/\s+/).map((s) => s.split(',').map(Number)));

        const mostradoEC = leerCifra(ml.document.getElementById('excEC').textContent);
        const mostradoEP = leerCifra(ml.document.getElementById('excEP').textContent);
        assert.ok(Number.isFinite(mostradoEC) && Number.isFinite(mostradoEP),
          'las cifras de EC y EP tienen que estar visibles');

        const razonDibujada = pixEP / pixEC;
        const razonMostrada = mostradoEP / mostradoEC;
        assert.ok(
          Math.abs(razonDibujada - razonMostrada) / razonMostrada < 0.02,
          `EP/EC dibujado = ${razonDibujada.toFixed(4)} pero mostrado = ` +
          `${razonMostrada.toFixed(4)} (EC ${mostradoEC}, EP ${mostradoEP}). ` +
          'El gráfico y la cifra no concuerdan.',
        );
      } finally {
        ml.cerrar();
      }
    });
  }

  test('con c > 0 el polígono del EP dibujado tiene el quiebre, no es un triángulo', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      for (const [k, v] of [['A', 260], ['B', 4], ['C', 10], ['D', 6]]) {
        const el = ml.document.getElementById('exc_' + k);
        el.value = String(v);
        el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
      }
      const ep = [...ml.document.getElementById('excChart').querySelectorAll('polygon')]
        .find((p) => p.getAttribute('fill') === RELLENO_EP);
      const vertices = ep.getAttribute('points').trim().split(/\s+/);
      assert.ok(vertices.length >= 4,
        `el EP con c > 0 necesita al menos 4 vértices (tiene el quiebre en (c,0)); ` +
        `se dibujaron ${vertices.length}: ${vertices.join(' ')}`);
    } finally {
      ml.cerrar();
    }
  });

  test('con c < 0 el polígono del EP sigue siendo un triángulo', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      for (const [k, v] of [['A', 120], ['B', 1], ['C', -30], ['D', 2]]) {
        const el = ml.document.getElementById('exc_' + k);
        el.value = String(v);
        el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
      }
      const ep = [...ml.document.getElementById('excChart').querySelectorAll('polygon')]
        .find((p) => p.getAttribute('fill') === RELLENO_EP);
      const vertices = ep.getAttribute('points').trim().split(/\s+/);
      assert.equal(vertices.length, 3,
        `con c < 0 el EP es el triángulo de siempre; se dibujaron ${vertices.length} vértices`);
    } finally {
      ml.cerrar();
    }
  });
});

describe('el modelo da el mismo número que la cifra en pantalla', () => {
  const CALIBRACIONES = [
    { A: 260, B: 4, C: 10, D: 6 },
    { A: 120, B: 1, C: -30, D: 2 },
    { A: 1080, B: 40, C: -720, D: 80 },
    { A: 500, B: 5, C: 50, D: 5 },
    { A: 260, B: 4, C: 0, D: 6 },
  ];

  for (const cal of CALIBRACIONES) {
    test(`A=${cal.A} B=${cal.B} C=${cal.C} D=${cal.D}`, async () => {
      const ml = await abrirMercaLab({ silenciar: true });
      try {
        for (const k of ['A', 'B', 'C', 'D']) {
          const el = ml.document.getElementById('exc_' + k);
          el.value = String(cal[k]);
          el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
        }
        const esperado = M.excedentes({ a: cal.A, b: cal.B, c: cal.C, d: cal.D });
        assert.equal(esperado.ok, true);

        const leido = (id) => leerCifra(ml.document.getElementById(id).textContent);
        // La interfaz redondea a dos decimales; se compara con esa tolerancia.
        assert.ok(Math.abs(leido('excEC') - esperado.EC) < 0.01,
          `EC: pantalla ${leido('excEC')} vs modelo ${esperado.EC}`);
        assert.ok(Math.abs(leido('excEP') - esperado.EP) < 0.01,
          `EP: pantalla ${leido('excEP')} vs modelo ${esperado.EP}`);
        assert.ok(Math.abs(leido('excBT') - esperado.BT) < 0.01,
          `BT: pantalla ${leido('excBT')} vs modelo ${esperado.BT}`);

        // Y el área del polígono del modelo coincide con la cifra por shoelace.
        const ec = Areas.concuerda(esperado.EC, esperado.poligonoEC);
        const ep = Areas.concuerda(esperado.EP, esperado.poligonoEP);
        assert.ok(ec.ok, `EC vs shoelace: error relativo ${ec.errorRelativo}`);
        assert.ok(ep.ok, `EP vs shoelace: error relativo ${ep.errorRelativo}`);
      } finally {
        ml.cerrar();
      }
    });
  }
});
