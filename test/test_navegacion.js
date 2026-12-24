// Navegación del alumno por todas las vistas (encargo de navegación):
//   1. Toda vista tiene un enlace visible a «Inicio MercaLab».
//   2. Todo enlace a otra página se abre en otra pestaña y lo anuncia, salvo
//      el camino principal Inicio ↔ Trayectoria (data-ml-flujo="principal").
//   3. Nada se pierde sin aviso.
//   4. Siempre se sabe dónde se está, y «Atrás» no saca de la Trayectoria.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const Nav = require('../shared/mercalab-nav.js');
const T = require('../intro/trayectoria.js');
const { abrirTrayectoria } = require('./helpers/trayectoria.js');
const { abrirMercaLab } = require('./helpers/dom.js');

const RAIZ = path.join(__dirname, '..');
const SITIO = 'https://pavelgomez.github.io/MercaLab-Equilibrium-Simulator/';
const VISTAS = ['index.html', 'intro/index.html', 'marca/index.html', '404.html'];
const SEMANA_4 = '2027-03-30T10:15:00-03:00';
const CODIGO = 'IE27-7KQM-4RTD';

function estatica(rel) {
  const html = fs.readFileSync(path.join(RAIZ, rel), 'utf8');
  return new JSDOM(html, { url: SITIO + rel }).window.document;
}
const resuelto = (a) => new URL(a.getAttribute('href'), a.ownerDocument.URL).href;
const esInicio = (u) => u === SITIO || u === SITIO + 'index.html';
const esTrayectoria = (u) => u === SITIO + 'intro/' || u === SITIO + 'intro/index.html';

describe('regla 1 · toda vista lleva a Inicio MercaLab', () => {
  for (const rel of VISTAS) {
    test(rel, () => {
      const d = estatica(rel);
      const barras = d.querySelectorAll('nav[data-ml-barra]');
      assert.equal(barras.length, 1, 'una sola barra común');
      const barra = barras[0];
      assert.equal(barra.getAttribute('aria-label'), 'Navegación general');
      assert.equal(barra, d.body.firstElementChild, 'la barra es lo primero de la página');
      const inicio = barra.querySelector('a.ml-barra__inicio');
      assert.equal(inicio.textContent.trim(), 'Inicio MercaLab');
      assert.ok(esInicio(resuelto(inicio)), resuelto(inicio));
      assert.ok(!inicio.hasAttribute('target'), 'Inicio se abre en la misma pestaña');
      const tray = barra.querySelector('a.ml-barra__trayectoria');
      assert.equal(tray.textContent.trim(), 'Trayectoria 2027');
      assert.ok(esTrayectoria(resuelto(tray)), resuelto(tray));
      assert.ok([...d.querySelectorAll('script[src]')].some((s) => /shared\/mercalab-nav\.js$/.test(s.getAttribute('src'))),
        'carga el componente común');
    });
  }
});

describe('regla 2 · lo que saca del flujo se abre en otra pestaña', () => {
  for (const rel of VISTAS) {
    test(rel, () => {
      const d = estatica(rel);
      const salidas = [...d.querySelectorAll('a[href]')].filter((a) => !a.closest('[data-ml-barra]')
        && a.getAttribute('data-ml-flujo') !== 'principal' && Nav.esSalida(a.getAttribute('href'), d.URL));
      for (const a of salidas) {
        const quien = a.outerHTML.slice(0, 120);
        assert.equal(a.getAttribute('target'), '_blank', quien);
        assert.ok((a.getAttribute('rel') || '').split(/\s+/).includes('noopener'), quien);
      }
    });
  }

  test('ningún enlace interno está roto', () => {
    for (const rel of VISTAS) {
      const d = estatica(rel);
      for (const a of d.querySelectorAll('a[href]')) {
        const u = new URL(resuelto(a));
        if (u.origin + '/' !== new URL(SITIO).origin + '/' || !u.pathname.startsWith('/MercaLab-Equilibrium-Simulator/')) continue;
        let archivo = path.join(RAIZ, decodeURIComponent(u.pathname.replace('/MercaLab-Equilibrium-Simulator/', '')));
        if (u.pathname.endsWith('/')) archivo = path.join(archivo, 'index.html');
        assert.ok(fs.existsSync(archivo), `${rel}: ${a.getAttribute('href')} no existe`);
      }
    }
  });

  test('esSalida distingue otra página de la misma', () => {
    const aqui = SITIO + 'intro/index.html';
    assert.equal(Nav.esSalida('../marca/', aqui), true);
    assert.equal(Nav.esSalida('https://www.inapi.cl/', aqui), true);
    assert.equal(Nav.esSalida('#paso-1', aqui), false);
    assert.equal(Nav.esSalida('javascript:void(0)', aqui), false);
    assert.equal(Nav.esSalida('mailto:x@y.cl', aqui), false);
    assert.equal(Nav.esSalida('index.html#ciclos', aqui), false);
  });

  test('marcarSalidas agrega ↗ y el aviso una sola vez, y respeta el camino principal', () => {
    const d = new JSDOM('<nav data-ml-barra><a href="../">Inicio MercaLab</a></nav>' +
      '<a id="x" href="../marca/">Ver registro</a><a id="p" href="../" data-ml-flujo="principal">Inicio</a>' +
      '<a id="i" href="doc.pdf" aria-label="Abrir PDF"><img alt=""></a><a id="h" href="#a">a</a>',
      { url: SITIO + 'intro/index.html' }).window.document;
    Nav.marcarSalidas(d);
    Nav.marcarSalidas(d);
    const x = d.getElementById('x');
    assert.equal(x.getAttribute('target'), '_blank');
    assert.equal(x.getAttribute('rel'), 'noopener');
    assert.equal(x.querySelectorAll('.ml-sr').length, 1);
    assert.equal(x.querySelector('.ml-sr').textContent.trim(), Nav.TEXTO_SALIDA);
    assert.equal(x.querySelector('[aria-hidden="true"]').textContent.trim(), '↗');
    assert.equal(d.getElementById('i').getAttribute('aria-label'), 'Abrir PDF ' + Nav.TEXTO_SALIDA);
    assert.ok(!d.getElementById('p').hasAttribute('target'));
    assert.ok(!d.getElementById('h').hasAttribute('target'));
    assert.ok(!d.querySelector('[data-ml-barra] a').hasAttribute('target'));
  });
});

describe('simulador (index.html)', () => {
  test('la barra se monta e «Inicio MercaLab» abre la pestaña Inicio sin recargar', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const d = ml.document;
      const barra = d.querySelector('[data-ml-barra]');
      assert.equal(barra.getAttribute('data-ml-montada'), '1');
      assert.ok(d.getElementById('ml-nav-estilo'));
      const inicio = barra.querySelector('.ml-barra__inicio');
      assert.equal(inicio.getAttribute('aria-current'), 'page');
      ml.window.activateTab('casos');
      assert.equal(d.getElementById('inicio').classList.contains('active'), false);
      const ev = new ml.window.MouseEvent('click', { bubbles: true, cancelable: true });
      inicio.dispatchEvent(ev);
      assert.equal(ev.defaultPrevented, true, 'no navega');
      assert.equal(d.getElementById('inicio').classList.contains('active'), true);
      // «Ver registro» anuncia que se abre en otra pestaña.
      const registro = [...d.querySelectorAll('footer a')].find((a) => a.textContent.includes('Ver registro'));
      assert.equal(registro.getAttribute('target'), '_blank');
      assert.ok(registro.querySelector('.ml-sr'));
      // El enlace de la portada a la Trayectoria es camino principal.
      const tray = d.querySelector('#enlaceTrayectoria a');
      assert.ok(!tray.hasAttribute('target'));
    } finally { ml.cerrar(); }
  });
});

describe('Trayectoria (intro/index.html)', () => {
  const migas = (t) => [...t.document.querySelectorAll('.ml-barra__migas li')].map((li) => li.textContent.replace('›', '').trim());
  const escribirAlgo = (t) => {
    const campo = t.document.querySelector('#pasos textarea:not([disabled]), #pasos input[type="text"]:not([disabled])');
    assert.ok(campo, 'hay un campo donde escribir');
    campo.value = 'Algo escrito';
    campo.dispatchEvent(new t.window.Event('input', { bubbles: true }));
  };
  const esperar = () => new Promise((r) => setTimeout(r, 30));

  test('migas, foco, historial y regreso en cada pantalla', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4 });
    try {
      const barra = t.document.querySelector('[data-ml-barra]');
      assert.equal(barra.getAttribute('data-ml-montada'), '1');
      assert.deepEqual(migas(t), []);
      assert.equal(barra.querySelector('.ml-barra__trayectoria').getAttribute('aria-current'), 'page');

      t.clic('btnDemo');
      assert.deepEqual(migas(t), ['Tus ciclos']);
      assert.equal(t.window.location.hash, '#ciclos');
      assert.equal(t.document.activeElement, t.$('tCiclos'), 'el foco va al título');

      t.document.querySelector('#listaCiclos button[data-ciclo="4"]').click();
      assert.deepEqual(migas(t), ['Tus ciclos', 'Ciclo 4']);
      assert.equal(t.window.location.hash, '#ciclo-4');
      assert.equal(t.document.activeElement, t.$('tCiclo'));
      assert.equal(t.$('indicePasos').hidden, false);
      const indice = [...t.document.querySelectorAll('#listaIndicePasos button')];
      assert.equal(indice.length, 7);
      assert.equal(indice[0].className.includes('bloqueado'), false, 'el primer paso está abierto');
      assert.ok(indice[6].className.includes('bloqueado'));
      assert.equal(t.$('btnCicloSiguiente').hidden, false, 'en demostración el ciclo 5 se abre');

      // «Atrás» del navegador vuelve a Tus ciclos, no fuera de la Trayectoria.
      // jsdom aplica el «atrás» en una tarea aparte: se espera a que la pantalla cambie (hasta 2 s),
      // no un plazo fijo, que en una máquina de CI cargada a veces no alcanza.
      t.window.history.back();
      for (const fin = Date.now() + 2000; !t.visible('pantCiclos') && Date.now() < fin;) await esperar();
      assert.equal(t.visible('pantCiclos'), true);
      assert.deepEqual(migas(t), ['Tus ciclos']);

      // Las migas y el pie llevan de vuelta a Tus ciclos.
      t.document.querySelector('#listaCiclos button[data-ciclo="4"]').click();
      t.document.querySelector('.ml-barra__migas button').click();
      assert.equal(t.visible('pantCiclos'), true);
      t.document.querySelector('#listaCiclos button[data-ciclo="4"]').click();
      t.clic('btnVolverPie');
      assert.equal(t.visible('pantCiclos'), true);
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('Tus ciclos marca «Esta semana» y «En curso»', async () => {
    const previo = { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) };
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo });
    try {
      assert.equal(t.window.location.hash, '#ciclos', 'con código guardado abre Tus ciclos');
      let b4 = t.document.querySelector('#listaCiclos button[data-ciclo="4"]');
      assert.ok(b4.classList.contains('esta-semana'));
      assert.equal(b4.getAttribute('aria-current'), 'date');
      assert.match(b4.textContent, /Esta semana/);
      b4.click();
      escribirAlgo(t);
      t.clic('btnVolver');
      b4 = t.document.querySelector('#listaCiclos button[data-ciclo="4"]');
      assert.ok(b4.classList.contains('en-curso'));
      assert.match(b4.textContent, /En curso/);
    } finally { t.cerrar(); }
  });

  test('en demostración, salir por la barra después de escribir pide confirmación', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4 });
    try {
      t.clic('btnDemo');
      t.document.querySelector('#listaCiclos button[data-ciclo="4"]').click();
      escribirAlgo(t);
      const inicio = t.document.querySelector('.ml-barra__inicio');
      const ev = new t.window.MouseEvent('click', { bubbles: true, cancelable: true });
      inicio.dispatchEvent(ev);
      assert.equal(ev.defaultPrevented, true, 'no sale todavía');
      const caja = t.document.querySelector('.ml-barra__confirmar');
      assert.equal(caja.hidden, false);
      assert.match(caja.textContent, /modo demostración/);
      assert.equal(t.document.activeElement, caja.querySelector('.ml-si'));
      caja.querySelector('.ml-no').click();
      assert.equal(caja.hidden, true);
      assert.equal(t.document.activeElement, inicio, 'el foco vuelve al enlace');
      // «Trayectoria 2027» en la barra no recarga: vuelve a Tus ciclos.
      const ev2 = new t.window.MouseEvent('click', { bubbles: true, cancelable: true });
      t.document.querySelector('.ml-barra__trayectoria').dispatchEvent(ev2);
      assert.equal(ev2.defaultPrevented, true);
      assert.equal(t.visible('pantCiclos'), true);
    } finally { t.cerrar(); }
  });

  test('«Usar otro código» confirma; después de la demostración, un código real sí guarda', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4 });
    try {
      t.clic('btnDemo');
      t.clic('btnCambiarCodigo');
      assert.equal(t.visible('pantCiclos'), true, 'todavía no cambia');
      assert.match(t.$('textoConfirmarCambiar').textContent, /modo demostración/);
      t.clic('btnCambiarNo');
      assert.equal(t.$('confirmarCambiar').hidden, true);
      assert.equal(t.document.activeElement, t.$('btnCambiarCodigo'));
      t.clic('btnCambiarCodigo');
      t.clic('btnCambiarSi');
      assert.equal(t.visible('pantRegistro'), true);
      assert.equal(t.$('bandaDemo').hidden, true);

      t.$('codigoManual').value = CODIGO;
      t.clic('btnUsarCodigo');
      t.document.querySelector('#listaCiclos button[data-ciclo="4"]').click();
      assert.ok(t.window.localStorage.getItem(T.claveBorrador(4, CODIGO)), 'el borrador se guarda en el equipo');

      t.clic('btnVolver');
      t.clic('btnCambiarCodigo');
      assert.match(t.$('textoConfirmarCambiar').textContent, new RegExp(CODIGO));
      t.clic('btnBorrar');
      assert.equal(t.$('confirmarCambiar').hidden, true, 'una confirmación a la vez');
      t.clic('btnBorrarNo');
      assert.equal(t.document.activeElement, t.$('btnBorrar'));
    } finally { t.cerrar(); }
  });
});
