// Videos de ayuda: la lista única, los botones «Ver cómo se hace», el
// reproductor y la página intro/videos.html.
//
// Se prueba que: (1) sin videos publicados nada cambia; (2) con videos, el
// botón aparece donde corresponde, se usa con teclado, no toca el borrador y,
// si el video no carga, quedan el enlace y la transcripción; (3) el enlace es
// fijo y no lleva código, sesión ni respuestas; (4) cabe en un teléfono.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole, ResourceLoader } = require('jsdom');

const { abrirTrayectoria } = require('./helpers/trayectoria.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const V = require('../shared/mercalab-videos.js');
const DATOS = require('../shared/mercalab-videos-datos.js');
const T = require('../intro/trayectoria.js');

const RAIZ = path.resolve(__dirname, '..');
const CODIGO = 'IE27-7KQM-4RTD';
const SEMANA_4 = '2027-03-30T10:15:00-03:00';
const IDS = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '10', '11', '12', '13', '14', '15', '16', '17', '18'];

/** Copia de la lista sin ningún video publicado (como antes de la primera ola). */
function sinPublicados() {
  const d = JSON.parse(JSON.stringify(DATOS));
  for (const v of d.videos) Object.assign(v, { publicado: null, segundos: null, bytes: null, version_mostrada: null, transcripcion: null });
  return d;
}

/** Copia de la lista con solo algunos videos publicados, con datos de prueba. */
function conPublicados(ids) {
  const d = sinPublicados();
  for (const v of d.videos) {
    if (!ids.includes(v.id)) continue;
    Object.assign(v, { publicado: '2027-02-25', segundos: 309, bytes: 3145728, version_mostrada: '1.4.0',
      transcripcion: 'Texto de prueba de la transcripción del video ' + v.id + '.' });
  }
  return d;
}

/** intro/videos.html en jsdom; «datos» reemplaza la lista si se da. */
async function abrirVideos(datos) {
  const BASE = 'https://mercalab.test/';
  const peticiones = [], errores = [];
  class Cargador extends ResourceLoader {
    fetch(url) {
      if (!url.startsWith(BASE)) { peticiones.push(url); return Promise.reject(new Error('red bloqueada')); }
      const rel = decodeURIComponent(new URL(url).pathname).slice(1);
      if (datos && rel === 'shared/mercalab-videos-datos.js') {
        return Promise.resolve(Buffer.from('window.MercaLabVideosDatos = ' + JSON.stringify(datos) + ';'));
      }
      return Promise.resolve(fs.readFileSync(path.join(RAIZ, rel)));
    }
  }
  const consola = new VirtualConsole();
  consola.on('jsdomError', (e) => errores.push(e));
  consola.on('error', (...a) => errores.push(new Error(a.join(' '))));
  const dom = new JSDOM(fs.readFileSync(path.join(RAIZ, 'intro', 'videos.html'), 'utf8'), {
    url: BASE + 'intro/videos.html', runScripts: 'dangerously', resources: new Cargador(), pretendToBeVisual: true, virtualConsole: consola,
  });
  await new Promise((r) => dom.window.addEventListener('load', r));
  return { window: dom.window, document: dom.window.document, peticiones, errores, cerrar: () => dom.window.close() };
}

describe('la lista única de videos', () => {
  test('entre las marcas DATOS y FIN hay JSON estricto, igual a lo que carga la página', () => {
    const fuente = fs.readFileSync(path.join(RAIZ, 'shared', 'mercalab-videos-datos.js'), 'utf8');
    const m = fuente.match(/\/\*DATOS\*\/([\s\S]*)\/\*FIN\*\//);
    assert.ok(m);
    assert.deepEqual(JSON.parse(m[1]), DATOS);
  });

  test('los 18 videos, cada uno con lo que la página necesita', () => {
    assert.deepEqual(DATOS.videos.map((v) => v.id), IDS);
    for (const v of DATOS.videos) {
      for (const k of ['id', 'archivo', 'titulo', 'grupo', 'pantallas', 'antes_de', 'publicado', 'segundos', 'bytes', 'version_mostrada', 'transcripcion']) {
        assert.ok(k in v, v.id + ' sin ' + k);
      }
      assert.ok(v.pantallas.length >= 1, v.id);
    }
  });

  test('enlaces fijos: sin versión, sin fecha y sin parámetros', () => {
    assert.match(DATOS.base, /^https:\/\/[a-z0-9.-]+\/[A-Za-z-]+\/$/);
    const archivos = DATOS.videos.map((v) => v.archivo);
    assert.equal(new Set(archivos).size, archivos.length);
    for (const v of DATOS.videos) {
      assert.match(v.archivo, /^\d\d-[a-z-]+$/, v.id);
      assert.ok(v.archivo.startsWith(v.id + '-'));
      for (const ext of ['mp4', 'vtt', 'jpg', 'txt']) {
        const u = V.url(DATOS, v, ext);
        assert.doesNotMatch(u, /[?#]|v\d|20\d\d/, u);
      }
    }
  });

  test('cada pantalla nombrada existe en una sola entrada', () => {
    const vistas = DATOS.videos.flatMap((v) => v.pantallas);
    assert.equal(new Set(vistas).size, vistas.length, 'un botón por pantalla');
  });

  test('duración y peso se escriben a la chilena', () => {
    assert.equal(V.duracion(309), '5:09');
    assert.equal(V.durLarga(309), '5 min 9 s');
    assert.equal(V.durLarga(60), '1 min');
    assert.equal(V.durLarga(45), '45 s');
    assert.equal(V.peso(3145728), '3,0 MB');
  });

  test('un video aparece solo con fecha, duración y peso', () => {
    assert.equal(V.publicados(sinPublicados()).length, 0);
    for (const v of V.publicados(DATOS)) {
      assert.match(v.publicado, /^\d{4}-\d\d-\d\d$/, v.id);
      assert.ok(Number.isInteger(v.segundos) && v.segundos > 0 && v.segundos < 600, v.id + ': duración');
      assert.ok(Number.isInteger(v.bytes) && v.bytes > 0, v.id + ': peso');
      assert.match(v.version_mostrada, /^\d+\.\d+\.\d+$/, v.id);
    }
    const v = { publicado: '2027-02-25', segundos: 300, bytes: 1 };
    assert.equal(V.publicado(v), true);
    assert.equal(V.publicado({ ...v, bytes: null }), false);
    assert.equal(V.publicado({ ...v, publicado: null }), false);
  });
});

describe('sin videos publicados, MercaLab queda igual', () => {
  test('Trayectoria: ningún botón, sin red; la barra ofrece «Videos de ayuda» en otra pestaña', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) }, videos: sinPublicados() });
    try {
      assert.equal(t.document.querySelectorAll('.ml-video-boton').length, 0);
      assert.equal(t.document.getElementById('ml-videos-estilo'), null);
      const a = t.document.querySelector('.ml-barra .ml-barra__videos');
      assert.equal(a.href, 'https://mercalab.test/intro/videos.html');
      assert.equal(a.getAttribute('target'), '_blank');
      assert.equal(a.getAttribute('rel'), 'noopener');
      assert.match(a.textContent, /Videos de ayuda \(se abre en otra pestaña\)/);
      assert.deepEqual(t.peticionesDeRed, []);
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('laboratorio: ningún botón y el enlace va a intro/videos.html', async () => {
    const m = await abrirMercaLab({ silenciar: true, videos: sinPublicados() });
    try {
      assert.equal(m.document.querySelectorAll('.ml-video-boton').length, 0);
      assert.match(m.document.querySelector('.ml-barra__videos').href, /\/intro\/videos\.html$/);
      assert.deepEqual(m.errores.map((e) => e.message), []);
    } finally { m.cerrar(); }
  });

  test('página «Videos de ayuda»: los 18 en su grupo, «En preparación», y es la página actual', async () => {
    const p = await abrirVideos(sinPublicados());
    try {
      const items = [...p.document.querySelectorAll('#listaVideos li')];
      assert.deepEqual(items.map((li) => li.getAttribute('data-video')), IDS);
      for (const li of items) assert.match(li.textContent, /En preparación/);
      assert.match(p.document.getElementById('listaVideos').textContent, /Los videos se están preparando/);
      assert.match(items[0].textContent, /Míralo antes del 2 de marzo/);
      assert.equal(p.document.querySelector('.ml-barra__videos').getAttribute('aria-current'), 'page');
      assert.equal(p.document.querySelector('.ml-barra__videos').getAttribute('target'), null);
      for (const s of p.document.querySelectorAll('#listaVideos section')) {
        assert.ok(p.document.getElementById(s.getAttribute('aria-labelledby')));
      }
      assert.deepEqual(p.peticiones, []);
      assert.deepEqual(p.errores.map((e) => e.message), []);
    } finally { p.cerrar(); }
  });
});

describe('con videos publicados', () => {
  test('el botón va bajo su título, con nombre accesible, duración y peso', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, videos: sinPublicados() });
    try {
      t.window.MercaLabVideos.iniciar(t.document, conPublicados(['00', '01']));
      const b = t.document.querySelector('.ml-video-boton[data-video="00"]');
      assert.equal(b.previousElementSibling.id, 'tPasos');
      assert.equal(b.tagName, 'BUTTON');
      assert.equal(b.getAttribute('type'), 'button');
      assert.equal(b.getAttribute('aria-label'), 'Ver cómo se hace: MercaLab de principio a fin: tu primera semana, 5 min 9 s, 3,0 MB');
      assert.match(b.textContent, /▶ Ver cómo se hace\s*5:09/);
      assert.equal(t.document.querySelector('#tRegistro').nextElementSibling.getAttribute('data-video'), '01');
      // Llamarlo de nuevo no duplica.
      t.window.MercaLabVideos.decorar();
      assert.equal(t.document.querySelectorAll('.ml-video-boton[data-video="00"]').length, 1);
    } finally { t.cerrar(); }
  });

  test('teclado: abre en la misma página, el foco va a «Cerrar», Esc cierra y el foco vuelve al botón', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, videos: sinPublicados() });
    try {
      t.window.MercaLabVideos.iniciar(t.document, conPublicados(['00']));
      const b = t.document.querySelector('.ml-video-boton[data-video="00"]');
      const url = t.window.location.href;
      b.focus();
      b.click();
      const d = t.document.querySelector('dialog.ml-video');
      assert.ok(d.open || d.hasAttribute('open'));
      assert.equal(t.window.location.href, url, 'no navega');
      assert.equal(t.document.activeElement.className, 'ml-video__cerrar');
      assert.equal(t.document.activeElement.getAttribute('aria-label'), 'Cerrar el video');
      assert.equal(t.document.getElementById(d.getAttribute('aria-labelledby')).textContent, 'MercaLab de principio a fin: tu primera semana');
      const video = d.querySelector('video');
      assert.equal(video.getAttribute('preload'), 'none');
      assert.equal(video.hasAttribute('autoplay'), false, 'nada se reproduce solo');
      assert.equal(video.hasAttribute('controls'), true);
      assert.equal(video.querySelector('source').getAttribute('src'), 'https://pavelgomez.github.io/MercaLab-Videos/00-primera-semana.mp4');
      const pista = video.querySelector('track');
      assert.deepEqual([pista.getAttribute('kind'), pista.getAttribute('srclang'), pista.getAttribute('src')],
        ['subtitles', 'es', 'https://pavelgomez.github.io/MercaLab-Videos/00-primera-semana.vtt']);
      assert.match(d.textContent, /5 min 9 s · 3,0 MB · pantallas de MercaLab 1\.4\.0\. Cerrar el video no toca lo que escribiste\./);
      d.dispatchEvent(new t.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      assert.equal(d.open || d.hasAttribute('open'), false);
      assert.equal(t.document.activeElement, b);
      // Y con el botón «Cerrar».
      b.click();
      t.document.querySelector('dialog.ml-video .ml-video__cerrar').click();
      assert.equal(t.document.activeElement, b);
      assert.equal(t.document.querySelectorAll('dialog.ml-video').length, 1, 'no se acumulan reproductores');
      assert.deepEqual(t.peticionesDeRed, [], 'nada se descarga al abrir');
    } finally { t.cerrar(); }
  });

  test('ver un video en medio de un paso no toca el borrador', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) }, videos: sinPublicados() });
    try {
      t.window.MercaLabVideos.iniciar(t.document, conPublicados(['03']));
      t.document.querySelector('#listaCiclos button[data-ciclo="4"]').click();
      t.clic('btnLei');
      t.escribir('pv-texto', 'Mi predicción a medio escribir.');
      await new Promise((r) => setTimeout(r, 0));   // el observador pone los botones de los pasos
      const guardado = JSON.stringify(Object.entries(t.window.localStorage));
      const b = t.document.querySelector('#paso-situacion .ml-video-boton[data-video="03"]');
      assert.ok(b, 'el botón del paso está junto a su título');
      assert.equal(b.previousElementSibling.className, 'cabeza');
      b.click();
      t.document.querySelector('dialog.ml-video .ml-video__cerrar').click();
      assert.equal(t.$('pv-texto').value, 'Mi predicción a medio escribir.');
      assert.equal(JSON.stringify(Object.entries(t.window.localStorage)), guardado);
      // El 03 sirve a dos pasos: un botón en cada uno, nunca dos en el mismo.
      assert.equal(t.document.querySelectorAll('#paso-prediccion .ml-video-boton[data-video="03"]').length, 1);
      assert.equal(t.document.querySelectorAll('#paso-situacion .ml-video-boton').length, 1);
      // El enlace del video no lleva nada del estudiante.
      for (const a of t.document.querySelectorAll('dialog.ml-video a, dialog.ml-video source, dialog.ml-video track')) {
        assert.doesNotMatch(a.getAttribute('href') || a.getAttribute('src'), /IE27|7KQM|K7P2|[?#]/);
      }
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('si el video no carga: aviso, enlace directo y transcripción; MercaLab sigue igual', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, videos: sinPublicados() });
    try {
      t.window.MercaLabVideos.iniciar(t.document, conPublicados(['00']));
      t.document.querySelector('.ml-video-boton').click();
      const d = t.document.querySelector('dialog.ml-video');
      const falla = d.querySelector('.ml-video__falla');
      assert.equal(falla.hidden, true);
      d.querySelector('source').dispatchEvent(new t.window.Event('error'));
      assert.equal(falla.hidden, false);
      assert.equal(falla.getAttribute('role'), 'status');
      assert.match(falla.textContent, /MercaLab funciona igual/);
      const directo = d.querySelector('.ml-video__directo');
      assert.equal(directo.getAttribute('href'), 'https://pavelgomez.github.io/MercaLab-Videos/00-primera-semana.mp4');
      assert.equal(directo.getAttribute('target'), '_blank');
      assert.equal(d.querySelector('details summary').textContent, 'Transcripción');
      assert.match(d.querySelector('details p').textContent, /Texto de prueba/);
      d.querySelector('.ml-video__cerrar').click();
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('sin transcripción en la lista, enlaza el .txt', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, videos: sinPublicados() });
    try {
      const d = conPublicados(['00']);
      d.videos[0].transcripcion = null;
      t.window.MercaLabVideos.iniciar(t.document, d);
      t.document.querySelector('.ml-video-boton').click();
      assert.equal(t.document.querySelector('dialog.ml-video p a').getAttribute('href'), 'https://pavelgomez.github.io/MercaLab-Videos/00-primera-semana.txt');
    } finally { t.cerrar(); }
  });

  test('cada pantalla de la lista encuentra su lugar: Trayectoria con un ciclo abierto y las 15 pestañas del laboratorio', async () => {
    const todas = DATOS.videos.flatMap((v) => v.pantallas);
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) }, videos: sinPublicados() });
    try {
      t.clic('btnPractica');
      for (const p of todas.filter((x) => !x.startsWith('lab:'))) {
        const s = V.selector(p);
        assert.ok(s && t.document.querySelector(s), 'sin lugar en la Trayectoria: ' + p);
      }
    } finally { t.cerrar(); }
    const m = await abrirMercaLab({ silenciar: true, videos: sinPublicados() });
    try {
      for (const p of todas.filter((x) => x.startsWith('lab:'))) {
        assert.ok(m.document.querySelector(V.selector(p)), 'sin lugar en el laboratorio: ' + p);
      }
      // Con todos publicados, cada video tiene al menos un botón en su página.
      m.window.MercaLabVideos.iniciar(m.document, conPublicados(IDS));
      for (const v of DATOS.videos.filter((x) => x.pantallas.some((p) => p.startsWith('lab:')))) {
        assert.ok(m.document.querySelector('.ml-video-boton[data-video="' + v.id + '"]'), 'sin botón en el laboratorio: ' + v.id);
      }
    } finally { m.cerrar(); }
    const t2 = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) }, videos: sinPublicados() });
    try {
      t2.window.MercaLabVideos.iniciar(t2.document, conPublicados(IDS));
      t2.clic('btnPractica');
      await new Promise((r) => setTimeout(r, 0));
      for (const v of DATOS.videos.filter((x) => x.pantallas.some((p) => !p.startsWith('lab:')))) {
        assert.ok(t2.document.querySelector('.ml-video-boton[data-video="' + v.id + '"]'), 'sin botón en la Trayectoria: ' + v.id);
      }
    } finally { t2.cerrar(); }
  });

  test('laboratorio: el botón de Elección va bajo el título de la pestaña', async () => {
    const m = await abrirMercaLab({ silenciar: true, videos: sinPublicados() });
    try {
      m.window.MercaLabVideos.iniciar(m.document, conPublicados(['11']));
      const h2 = m.document.querySelector('#eleccion .card h2');
      assert.equal(h2.nextElementSibling.getAttribute('data-video'), '11');
      assert.equal(m.document.querySelectorAll('.ml-video-boton[data-video="11"]').length >= 1, true);
      assert.deepEqual(m.errores.map((e) => e.message), []);
    } finally { m.cerrar(); }
  });

  test('página «Videos de ayuda»: el publicado trae su botón; los demás siguen en preparación', async () => {
    const p = await abrirVideos(conPublicados(['00', '05']));
    try {
      const li = (id) => p.document.querySelector(`#listaVideos li[data-video="${id}"]`);
      assert.ok(li('00').querySelector('button.ml-video-boton'));
      assert.ok(li('05').querySelector('button.ml-video-boton'));
      assert.match(li('01').textContent, /En preparación/);
      assert.doesNotMatch(p.document.getElementById('listaVideos').textContent, /se están preparando/);
      li('05').querySelector('button').click();
      assert.equal(p.document.querySelector('dialog.ml-video h2').textContent, 'Explicar con tus palabras');
      assert.deepEqual(p.peticiones, []);
      assert.deepEqual(p.errores.map((e) => e.message), []);
    } finally { p.cerrar(); }
  });
});

describe('teléfono (390 px)', () => {
  // jsdom no dibuja: se comprueban las reglas que hacen caber el reproductor y la lista.
  const estilo = fs.readFileSync(path.join(RAIZ, 'shared', 'mercalab-videos.js'), 'utf8');
  const pagina = fs.readFileSync(path.join(RAIZ, 'intro', 'videos.html'), 'utf8');

  test('el reproductor nunca es más ancho ni más alto que la pantalla', () => {
    assert.match(estilo, /dialog\.ml-video\{[^}]*width:min\(880px,calc\(100vw - 16px\)\)/);
    assert.match(estilo, /max-height:calc\(100vh - 16px\);overflow:auto/);
    assert.match(estilo, /video\{width:100%;aspect-ratio:16\/9/);
  });

  test('botones de al menos 44 px de alto y foco visible', () => {
    assert.match(estilo, /\.ml-video-boton\{[^}]*min-height:44px/);
    assert.match(estilo, /\.ml-video__cerrar\{[^}]*min-height:44px/);
    assert.match(estilo, /:focus-visible[^{]*\{outline:3px solid/);
  });

  test('la lista pasa a dos columnas bajo 520 px', () => {
    assert.match(pagina, /@media \(max-width:520px\) \{\s*ol\.videos li \{ grid-template-columns:2\.6em 1fr; \}/);
    assert.match(pagina, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  });
});
