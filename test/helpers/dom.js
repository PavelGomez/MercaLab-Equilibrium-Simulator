// Arranque de index.html dentro de jsdom.
//
// index.html es un solo archivo con cinco bloques <script> en línea. Para poder
// probarlo hay que ejecutarlos de verdad (runScripts: 'dangerously') y, desde la
// fase 0, además cargar los <script src="shared/*.js"> relativos, lo que obliga a
// resources: 'usable' y a darle a jsdom una URL file:// real como base.
//
// La página no usa canvas, localStorage, crypto ni createObjectURL (verificado
// sobre index.html). Lo único que jsdom no implementa y la página sí llama es
// window.scrollTo y Element.prototype.scrollIntoView: esos dos se sustituyen.
// navigator.clipboard se sustituye para el botón «Copiar enlace a este escenario».

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { JSDOM, VirtualConsole } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..', '..');
const INDEX = path.join(RAIZ, 'index.html');

/**
 * Abre index.html en jsdom y espera a que termine de cargar.
 *
 * @param {object} [opciones]
 * @param {string} [opciones.hash]  Hash inicial, p. ej. '#/excedentes?a=1080&b=40'.
 * @param {boolean} [opciones.silenciar]  No reemitir los errores de consola de la página.
 * @param {object} [opciones.videos]  Lista de videos que reemplaza a shared/mercalab-videos-datos.js.
 * @returns {Promise<{dom, window, document, errores, peticionesDeRed, portapapeles, cerrar}>}
 */
async function abrirMercaLab(opciones = {}) {
  const { hash = '', silenciar = false, videos = null } = opciones;

  const html = fs.readFileSync(INDEX, 'utf8');
  const errores = [];
  const peticionesDeRed = [];
  const portapapeles = [];
  const contadores = { intervalos: 0, animaciones: 0, replaceState: 0 };

  const consolaVirtual = new VirtualConsole();
  consolaVirtual.on('jsdomError', (e) => {
    errores.push(e);
    if (!silenciar) console.error('[jsdom]', e.message);
  });
  consolaVirtual.on('error', (...args) => {
    errores.push(new Error(args.join(' ')));
    if (!silenciar) console.error('[página]', ...args);
  });

  const url = new URL(pathToFileURL(INDEX).href);
  url.hash = hash;

  const dom = new JSDOM(html, {
    url: url.href,
    contentType: 'text/html',
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    virtualConsole: consolaVirtual,
    beforeParse(window) {
      if (videos) Object.defineProperty(window, 'MercaLabVideosDatos', { get: () => videos, set() {}, configurable: true });
      // Lo que jsdom no implementa y la página sí llama.
      window.scrollTo = () => {};
      window.Element.prototype.scrollIntoView = function () {};

      // Registro de peticiones de red. La regla 2 del encargo exige cero
      // llamadas en tiempo de ejecución; estas trampas lo hacen comprobable.
      window.fetch = (recurso, init) => {
        peticionesDeRed.push({ via: 'fetch', recurso: String(recurso), init });
        return Promise.reject(new Error('Red bloqueada en las pruebas: ' + recurso));
      };
      const XHROriginal = window.XMLHttpRequest;
      class XHRVigilado extends XHROriginal {
        open(metodo, recurso, ...resto) {
          peticionesDeRed.push({ via: 'xhr', metodo, recurso: String(recurso) });
          return super.open(metodo, recurso, ...resto);
        }
      }
      window.XMLHttpRequest = XHRVigilado;

      // Espía sobre replaceState: jsdom lo rechaza con SecurityError sobre
      // file://, así que la prueba no puede comprobar el efecto, pero sí que el
      // código lo intenta antes de recurrir al respaldo.
      const replaceStateOriginal = window.history.replaceState.bind(window.history);
      window.history.replaceState = function (...args) {
        contadores.replaceState++;
        return replaceStateOriginal(...args);
      };

      // Recuento de temporizadores repetidos. La página no debe usar ninguno:
      // sirve para descartar que algo quede girando tras cargar.
      const setIntervalOriginal = window.setInterval;
      window.setInterval = function (...args) {
        contadores.intervalos++;
        return setIntervalOriginal.apply(window, args);
      };
      window.requestAnimationFrame = function (cb) {
        contadores.animaciones++;
        return setTimeout(() => cb(Date.now()), 16);
      };

      // El botón «Copiar enlace a este escenario» (fase 0, paso 6).
      Object.defineProperty(window.navigator, 'clipboard', {
        configurable: true,
        value: { writeText: (txt) => { portapapeles.push(txt); return Promise.resolve(); } },
      });
    },
  });

  await esperarCarga(dom.window);

  return {
    dom,
    window: dom.window,
    document: dom.window.document,
    errores,
    peticionesDeRed,
    portapapeles,
    get intervalosCreados() { return contadores.intervalos; },
    get animacionesCreadas() { return contadores.animaciones; },
    get replaceStateIntentos() { return contadores.replaceState; },
    cerrar: () => dom.window.close(),
  };
}

function esperarCarga(window) {
  if (window.document.readyState === 'complete') return Promise.resolve();
  return new Promise((resolve, reject) => {
    const temporizador = setTimeout(
      () => reject(new Error('index.html no terminó de cargar en 20 s')),
      20000,
    );
    window.addEventListener('load', () => { clearTimeout(temporizador); resolve(); });
  });
}

/** Texto visible de un elemento por id, con los espacios normalizados. */
function texto(document, id) {
  const el = document.getElementById(id);
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : null;
}

/** Valor de un <input> por id. */
function valor(document, id) {
  const el = document.getElementById(id);
  return el ? el.value : null;
}

/** Escribe en un <input> y dispara el evento 'input' que escucha la página. */
function escribir(window, id, v) {
  const el = window.document.getElementById(id);
  if (!el) throw new Error('No existe el campo ' + id);
  el.value = String(v);
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
}

module.exports = { abrirMercaLab, texto, valor, escribir, RAIZ, INDEX };
