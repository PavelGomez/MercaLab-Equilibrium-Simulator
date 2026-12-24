// Arranque de intro/index.html (la Trayectoria) dentro de jsdom.
//
// La Trayectoria guarda el borrador en localStorage, y jsdom no lo ofrece en
// file:// (origen opaco). Por eso la página se carga con una dirección de
// prueba, https://mercalab.test/intro/index.html, y un cargador de recursos
// que sirve los <script src> desde los archivos del repositorio: no hay red.
// Cualquier petición que no sea un archivo del repositorio queda registrada.
//
// Opciones para probar sin almacenamiento (modo privado) y con un borrador o
// un código ya guardados.

const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole, ResourceLoader } = require('jsdom');

// La Trayectoria toma «hoy» con la zona horaria del equipo, que en clases es
// la de Chile. Las pruebas fijan horas de Chile («…T23:59:00-03:00», un
// minuto antes de que abra un ciclo); con la zona UTC de la CI ese minuto ya
// es el día siguiente. Node aplica TZ aunque se cambie después de arrancar.
process.env.TZ = 'America/Santiago';

const RAIZ = path.resolve(__dirname, '..', '..');
const BASE = 'https://mercalab.test/';

class CargadorLocal extends ResourceLoader {
  constructor(peticiones) { super(); this.peticiones = peticiones; }
  fetch(url) {
    if (!url.startsWith(BASE)) {
      this.peticiones.push({ via: 'recurso', recurso: url });
      return Promise.reject(new Error('Red bloqueada en las pruebas: ' + url));
    }
    const archivo = path.join(RAIZ, decodeURIComponent(new URL(url).pathname));
    if (!archivo.startsWith(RAIZ)) return Promise.reject(new Error('Fuera del repositorio: ' + url));
    return Promise.resolve(fs.readFileSync(archivo));
  }
}

/**
 * @param {object} [o]
 * @param {'normal'|'bloqueado'} [o.almacen='normal']  'bloqueado': localStorage lanza SecurityError.
 * @param {Object<string,string>} [o.previo]  Claves de localStorage escritas antes de cargar.
 * @param {string} [o.ahora]  Fecha y hora fijas (ISO) para new Date() y Date.now().
 * @param {boolean} [o.silenciar]
 * @param {object} [o.videos]  Lista de videos que reemplaza a shared/mercalab-videos-datos.js.
 */
async function abrirTrayectoria(o = {}) {
  const { almacen = 'normal', previo = {}, silenciar = false, ahora = null, videos = null } = o;
  const html = fs.readFileSync(path.join(RAIZ, 'intro', 'index.html'), 'utf8');
  const errores = [];
  const peticionesDeRed = [];
  const descargas = [];
  const consola = new VirtualConsole();
  consola.on('jsdomError', (e) => { errores.push(e); if (!silenciar) console.error('[jsdom]', e.message); });
  consola.on('error', (...a) => { errores.push(new Error(a.join(' '))); if (!silenciar) console.error('[página]', ...a); });

  const dom = new JSDOM(html, {
    url: BASE + 'intro/index.html',
    contentType: 'text/html',
    runScripts: 'dangerously',
    resources: new CargadorLocal(peticionesDeRed),
    pretendToBeVisual: true,
    virtualConsole: consola,
    beforeParse(window) {
      if (videos) Object.defineProperty(window, 'MercaLabVideosDatos', { get: () => videos, set() {}, configurable: true });
      if (ahora) {
        const fijo = new Date(ahora).getTime();
        const D = window.Date;
        window.Date = class extends D {
          constructor(...a) { if (a.length) super(...a); else super(fijo); }
          static now() { return fijo; }
        };
      }
      // jsdom no trae TextEncoder (los navegadores sí); jsPDF lo usa.
      window.TextEncoder = TextEncoder;
      window.TextDecoder = TextDecoder;
      window.scrollTo = () => {};
      window.Element.prototype.scrollIntoView = function () {};
      window.fetch = (r) => { peticionesDeRed.push({ via: 'fetch', recurso: String(r) }); return Promise.reject(new Error('Red bloqueada')); };
      const XHR = window.XMLHttpRequest;
      window.XMLHttpRequest = class extends XHR {
        open(m, r, ...x) { peticionesDeRed.push({ via: 'xhr', recurso: String(r) }); return super.open(m, r, ...x); }
      };
      // Descargas: se guarda el archivo y su nombre en vez de navegar.
      let ultimoBlob = null;
      window.URL.createObjectURL = (blob) => { ultimoBlob = blob; return 'blob:prueba/' + descargas.length; };
      window.URL.revokeObjectURL = () => {};
      const clicOriginal = window.HTMLAnchorElement.prototype.click;
      window.HTMLAnchorElement.prototype.click = function () {
        if (this.hasAttribute('download')) { descargas.push({ nombre: this.getAttribute('download'), blob: ultimoBlob }); return; }
        return clicOriginal.call(this);
      };
      if (almacen === 'bloqueado') {
        Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new window.DOMException('Bloqueado', 'SecurityError'); } });
      } else {
        for (const [k, v] of Object.entries(previo)) window.localStorage.setItem(k, v);
      }
    },
  });

  await new Promise((resolve, reject) => {
    if (dom.window.document.readyState === 'complete') return resolve();
    const t = setTimeout(() => reject(new Error('intro/index.html no terminó de cargar en 20 s')), 20000);
    dom.window.addEventListener('load', () => { clearTimeout(t); resolve(); });
  });

  const document = dom.window.document;
  return {
    dom, window: dom.window, document, errores, peticionesDeRed, descargas,
    $: (id) => document.getElementById(id),
    clic: (id) => document.getElementById(id).click(),
    escribir(id, valor) {
      const e = document.getElementById(id);
      e.value = String(valor);
      e.dispatchEvent(new dom.window.Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    },
    marcar(selector) {
      const e = document.querySelector(selector);
      e.checked = true;
      e.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    },
    visible(id) {
      for (let e = document.getElementById(id); e; e = e.parentElement) if (e.hidden) return false;
      return true;
    },
    leerDescarga(i) {
      return new Promise((resolve, reject) => {
        const r = new dom.window.FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        r.readAsText(descargas[i].blob);
      });
    },
    cerrar: () => dom.window.close(),
  };
}

module.exports = { abrirTrayectoria, BASE };
