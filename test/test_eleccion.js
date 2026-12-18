// L1 · Elección (§6.1 del encargo), en la página real (jsdom).
//
// La aritmética ya se prueba en test_modelo_fundamentos.js. Aquí se prueba lo
// que ve el estudiante: que la pestaña muestre los números del modelo, que la
// URL de la Ruta 1 la abra con sus valores, que el enlace copiado se pueda
// releer y que nada falle con entradas raras.

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const R = require('../shared/mercalab-routes.js');
const Fr = require('../intro/fraccion.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { cifrasMalEscritas, leerCifra } = require('./helpers/cifras.js');
const VECTORES = require('../intro/test/fixtures/vectores_referencia_C01-C06.json');

const texto = (ml, id) => ml.document.getElementById(id).textContent.replace(/\s+/g, ' ').trim();

function escribir(ml, id, valor) {
  const el = ml.document.getElementById(id);
  el.value = String(valor);
  el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
}

// Valor de un vector: entero, o fracción {num, den}.
const valor = (x) => (typeof x === 'object' ? x.num / x.den : x);
// Como lo escribe la pestaña: coma decimal, punto de miles, hasta dos decimales.
const comoCL = (x) => {
  const [ent, dec] = Math.abs(x).toFixed(2).replace(/\.?0+$/, '').split('.');
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + dec : '');
};

describe('L1 Elección · valores por defecto (Horno de Barrio)', () => {
  let ml;
  before(async () => { ml = await abrirMercaLab({ silenciar: true }); });
  after(() => ml && ml.cerrar());

  test('la pestaña existe y se abre sin errores', () => {
    ml.window.activateTab('eleccion');
    assert.ok(ml.document.querySelector('#eleccion.section.active'));
    assert.deepEqual(ml.errores.map((e) => e.message), []);
  });

  test('muestra la frontera del ejemplo resuelto de la Ruta 1', () => {
    assert.equal(texto(ml, 'elecEcuacion'), 'panes = 5.040 − 4 · empanadas');
    assert.equal(texto(ml, 'elecXmax'), '1.260');
    assert.equal(texto(ml, 'elecYmax'), '5.040');
    assert.match(texto(ml, 'elecPedido'), /dejar 60 empanadas/);
    assert.match(texto(ml, 'elecPedido'), /conviene aceptar/);
    assert.match(texto(ml, 'elecPedido'), /supera \$175/);
  });

  test('la tabla tiene un tramo con su costo de oportunidad en los dos sentidos', () => {
    const filas = [...ml.document.querySelectorAll('#elecTramos tr')]
      .map((tr) => [...tr.cells].map((c) => c.textContent));
    assert.deepEqual(filas, [['1', 'Horno', '0 a 1.260', '4 panes', '0,25 empanadas']]);
  });

  test('el gráfico dibuja la frontera, la región y el pedido, con rótulos de 12 px o más', () => {
    const svg = ml.document.getElementById('elecChart');
    assert.ok(svg.querySelector('#elecFrontera'));
    assert.ok(svg.querySelector('polygon'));
    assert.ok(svg.querySelector('#elecFlechaPedido'));
    for (const t of svg.querySelectorAll('text')) {
      let n = t, tam = null;
      while (n && n.getAttribute && tam === null) { tam = n.getAttribute('font-size'); n = n.parentNode; }
      assert.ok(tam !== null && Number(tam) >= 12, `«${t.textContent}» con font-size ${tam}`);
    }
    assert.match(ml.document.getElementById('elecChartTitulo').textContent, /1\.260 empanadas o 5\.040 panes/);
  });

  test('el gráfico se dibuja al ancho de su columna, así 13 px se ven de 13 px', () => {
    const svg = ml.document.getElementById('elecChart');
    const original = ml.window.SVGElement.prototype.getBoundingClientRect;
    try {
      for (const [ancho, conCoordenadas] of [[610, true], [340, false]]) {
        ml.window.SVGElement.prototype.getBoundingClientRect = () => ({ width: ancho, height: 0 });
        ml.document.querySelector('[data-ejemplo="dos-hornos"]').click();
        assert.equal(svg.getAttribute('viewBox').split(' ')[2], String(ancho));
        const textos = [...svg.querySelectorAll('text')].map((t) => t.textContent);
        // Las coordenadas del quiebre solo cuando caben; si no, están en la tabla.
        assert.equal(textos.includes('(1.200; 4.800)'), conCoordenadas, `ancho ${ancho}`);
        assert.ok(textos.includes('2 panes por empanada'));
      }
    } finally {
      ml.window.SVGElement.prototype.getBoundingClientRect = original;
      ml.document.getElementById('elec_reset').click();
    }
  });

  test('el rótulo del pedido va en la franja de arriba, fuera de la zona de dibujo', () => {
    const r = ml.document.getElementById('elecRotuloPedido');
    assert.equal(r.textContent, '+240 panes; −60 empanadas');
    assert.ok(Number(r.getAttribute('y')) < 34);
  });

  test('ninguna cifra de la pestaña usa punto decimal', () => {
    // cifrasMalEscritas devuelve textos como «#elecYmax: «5.04» en …».
    const malas = cifrasMalEscritas(ml.document).filter((c) => c.startsWith('#elec'));
    assert.deepEqual(malas, []);
    for (const id of ['elecXmax', 'elecYmax']) assert.ok(Number.isFinite(leerCifra(texto(ml, id))));
  });

  test('la frase de lectura se oculta en modo Evaluación y vuelve en Práctica', () => {
    const lectura = ml.document.getElementById('elecLectura');
    assert.match(lectura.textContent, /Cada empanada cuesta 4 panes/);
    ml.window.applyTeachingMode('evaluation');
    assert.equal(lectura.style.display, 'none');
    ml.window.applyTeachingMode('practice');
    assert.equal(lectura.style.display, '');
  });
});

describe('L1 Elección · URL de la Ruta 1 y parámetros personales', () => {
  test('el enlace del ejemplo resuelto abre la pestaña con esos valores', async () => {
    const ml = await abrirMercaLab({ hash: '#/eleccion?H=42&e=30&p=120&mE=700&mP=250&pedido=240', silenciar: true });
    try {
      assert.ok(ml.document.querySelector('#eleccion.section.active'));
      assert.equal(texto(ml, 'elecEcuacion'), 'panes = 5.040 − 4 · empanadas');
      assert.match(texto(ml, 'elecPedido'), /dejar 60 empanadas.*conviene aceptar.*\$175/);
      assert.deepEqual(ml.errores.map((e) => e.message), []);
    } finally { ml.cerrar(); }
  });

  // Cada caso del Ciclo 1 del Anexo B, abierto con la URL que arma la Ruta 1,
  // muestra las respuestas esperadas.
  for (const c of VECTORES.casos.filter((x) => x.ciclo === 1)) {
    test(`vector ${c.codigo_ingresado} · ${c.sesion_ingresada}`, async () => {
      const r = c.resultado;
      const hash = `#/eleccion?H=${r.H}&e=${r.e}&p=${r.p}&mE=${r.me}&mP=${r.mp}&pedido=${r.X}`;
      const ml = await abrirMercaLab({ hash, silenciar: true });
      try {
        const pedido = texto(ml, 'elecPedido');
        assert.equal(texto(ml, 'elecYmax'), comoCL(valor(r.Pmax)));
        assert.equal(texto(ml, 'elecXmax'), comoCL(valor(r.Emax)));
        assert.ok(pedido.includes(`dejar ${comoCL(-valor(r.dE))} empanadas`), pedido);
        assert.ok(pedido.includes(`supera $${comoCL(valor(r.umbral_mp))}`), pedido);
        const veredicto = { aceptar: 'conviene aceptar', rechazar: 'rechazar', indiferente: 'indiferente' }[r.decision];
        assert.ok(pedido.includes(veredicto), pedido);
        const filas = [...ml.document.querySelectorAll('#elecTramos tr')].map((tr) => [...tr.cells].map((x) => x.textContent));
        assert.equal(filas[0][3].split(' ')[0], comoCL(valor(r.CO_emp)));
      } finally { ml.cerrar(); }
    });
  }

  test('fuera de rango: aviso visible y valores por defecto', async () => {
    const ml = await abrirMercaLab({ hash: '#/eleccion?H=500&e=30&p=120', silenciar: true });
    try {
      const aviso = ml.document.getElementById('rutaAviso');
      assert.equal(aviso.style.display, 'block');
      assert.match(aviso.textContent, /H=500/);
      assert.equal(texto(ml, 'elecYmax'), '5.040');
    } finally { ml.cerrar(); }
  });

  test('un código en la URL se descarta, se avisa y el resto carga', async () => {
    const ml = await abrirMercaLab({ hash: '#/eleccion?H=40&e=20&p=80&codigo=IE27-7KQM-4RTD', silenciar: true });
    try {
      assert.match(ml.document.getElementById('rutaAviso').textContent, /nunca pone datos personales/);
      assert.equal(texto(ml, 'elecYmax'), '3.200');
    } finally { ml.cerrar(); }
  });
});

describe('L1 Elección · ejemplos, recursos y entradas raras', () => {
  let ml;
  before(async () => { ml = await abrirMercaLab({ silenciar: true }); ml.window.activateTab('eleccion'); });
  after(() => ml && ml.cerrar());
  const clic = (sel) => ml.document.querySelector(sel).click();

  test('Dos hornos: frontera con quiebre y costo de oportunidad creciente', () => {
    clic('[data-ejemplo="dos-hornos"]');
    const filas = [...ml.document.querySelectorAll('#elecTramos tr')].map((tr) => [...tr.cells].map((c) => c.textContent));
    assert.deepEqual(filas, [
      ['1', 'Horno antiguo', '0 a 1.200', '2 panes', '0,5 empanadas'],
      ['2', 'Horno nuevo', '1.200 a 2.400', '4 panes', '0,25 empanadas'],
    ]);
    assert.equal(ml.document.querySelectorAll('#elecChart .elec-quiebre').length, 1);
    assert.match(texto(ml, 'elecLectura'), /crece/);
    // Sin pedido ni márgenes en el encargo: no se inventan.
    assert.equal(ml.document.getElementById('elec_dY').value, '');
    assert.equal(ml.document.getElementById('elec_mX').value, '');
  });

  test('un pedido que cruza el quiebre recorre la frontera', () => {
    escribir(ml, 'elec_dY', 6000);
    assert.match(texto(ml, 'elecPedido'), /dejar 1\.800 empanadas/);
    const pts = ml.document.getElementById('elecFlechaPedido').getAttribute('points').split(' ');
    assert.equal(pts.length, 3, 'salida, quiebre y llegada');
  });

  test('Taller de costura cambia los nombres de los bienes', () => {
    clic('[data-ejemplo="costura"]');
    assert.equal(texto(ml, 'elecEcuacion'), 'chaquetas = 80 − 0,25 · poleras');
    escribir(ml, 'elec_dY', 10);
    assert.match(texto(ml, 'elecPedido'), /dejar 40 poleras.*rechazar.*\$12\.000/);
  });

  test('agregar y quitar recursos (entre 1 y 3)', () => {
    clic('#elec_reset');
    assert.equal(ml.document.getElementById('elec_quitar').disabled, true);
    clic('#elec_agregar');
    // Recurso nuevo vacío: aviso en vez de una cifra inventada.
    assert.equal(ml.document.getElementById('elecAviso').style.display, 'block');
    assert.equal(texto(ml, 'elecYmax'), '—');
    escribir(ml, 'elec_H2', 10); escribir(ml, 'elec_e2', 10); escribir(ml, 'elec_p2', 10);
    assert.equal(ml.document.getElementById('elecAviso').style.display, 'none');
    assert.equal(ml.document.querySelectorAll('#elecTramos tr').length, 2);
    clic('#elec_agregar');
    assert.equal(ml.document.getElementById('elec_agregar').disabled, true);
    clic('#elec_quitar'); clic('#elec_quitar');
    assert.equal(ml.document.querySelectorAll('#elecTramos tr').length, 1);
  });

  test('clasifica un punto', () => {
    clic('#elec_reset');
    escribir(ml, 'elec_ptX', 100); escribir(ml, 'elec_ptY', 4000);
    assert.match(texto(ml, 'elecPunto'), /\(100; 4\.000\) es ineficiente/);
    escribir(ml, 'elec_ptY', 6000);
    assert.match(texto(ml, 'elecPunto'), /inalcanzable/);
    escribir(ml, 'elec_ptY', 4640);
    assert.match(texto(ml, 'elecPunto'), /eficiente/);
  });

  test('entradas inválidas: aviso, sin cifras y sin errores', () => {
    clic('#elec_reset');
    for (const [id, v] of [['elec_H1', 0], ['elec_e1', -3], ['elec_p1', ''], ['elec_dY', -5]]) {
      clic('#elec_reset');
      escribir(ml, id, v);
      assert.equal(ml.document.getElementById('elecAviso').style.display, 'block', `${id}=${v}`);
      assert.notEqual(ml.document.getElementById('elecAviso').textContent, '');
    }
    clic('#elec_reset');
    escribir(ml, 'elec_dY', 99999);
    assert.match(texto(ml, 'elecPedido'), /no cabe/);
    assert.deepEqual(ml.errores.map((e) => e.message), []);
  });

  test('el enlace copiado se relee y reproduce el mismo estado', async () => {
    clic('[data-ejemplo="dos-hornos"]');
    escribir(ml, 'elec_dY', 3000); escribir(ml, 'elec_mX', 10); escribir(ml, 'elec_mY', 3);
    const v = ml.window.MercaLabRutasUI.valoresDe('eleccion');
    const hash = R.escribir('eleccion', v);
    assert.match(hash, /ejemplo=dos-hornos/);
    const leido = R.leer(hash);
    assert.equal(leido.usarDefectos, false);
    const otro = await abrirMercaLab({ hash, silenciar: true });
    try {
      for (const id of ['elecEcuacion', 'elecPedido', 'elecTramos']) assert.equal(texto(otro, id), texto(ml, id), id);
    } finally { otro.cerrar(); }
  });

  test('no hace peticiones de red', () => {
    assert.deepEqual(ml.peticionesDeRed, []);
  });
});

test('la fracción del umbral se escribe con coma: r = 5/2', async () => {
  const ml = await abrirMercaLab({ hash: '#/eleccion?H=40&e=20&p=50&mE=700&mP=300&pedido=60', silenciar: true });
  try {
    assert.equal(texto(ml, 'elecEcuacion'), 'panes = 2.000 − 2,5 · empanadas');
    assert.match(texto(ml, 'elecPedido'), /supera \$280/);
    assert.equal(Fr.F(700).entre(Fr.F(2.5)).valor(), 280);
  } finally { ml.cerrar(); }
});
