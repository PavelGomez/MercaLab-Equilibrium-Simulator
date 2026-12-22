// Portal público de la Trayectoria (§11) y MANIFEST.json del módulo.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { abrirTrayectoria } = require('./helpers/trayectoria.js');
const { PUBLICADAS, BORRADORES } = require('./helpers/publicadas.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { INTRO_ROUTES } = require('../intro/rutas-ciclos.js');

const RAIZ = path.join(__dirname, '..');
const leer = (...p) => fs.readFileSync(path.join(RAIZ, ...p), 'utf8');
const MANIFEST = JSON.parse(leer('intro', 'MANIFEST.json'));
const PAQUETE = JSON.parse(leer('package.json'));
const TITULO = 'Introducción a la Economía · Trayectoria 2027';
const URL_INTRO = 'https://pavelgomez.github.io/MercaLab-Equilibrium-Simulator/intro/';

const filas = (t) => [...t.document.querySelectorAll('#tablaCiclos tr')].map((tr) => [...tr.children].map((c) => c.textContent));

describe('portal · portada', () => {
  test('título, siete pasos, tabla de los 13 ciclos, datos, para quién y demostración', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: '2027-03-30T10:15:00-03:00' });
    try {
      assert.equal(t.document.title, TITULO);
      assert.equal(t.$('tPortada').textContent, TITULO);
      assert.equal(t.$('portada').hidden, false);
      const pasos = [...t.document.querySelectorAll('.pasos7 li strong')].map((s) => s.textContent);
      assert.deepEqual(pasos, ['Situación.', 'Predicción sellada.', 'Formalización.', 'Contraste en el laboratorio.',
        'Primera narración.', 'Transferencia.', 'Salida.']);
      const f = filas(t);
      assert.equal(f.length, 13);
      assert.deepEqual(f[3], ['4', 'Semana 4: martes 30 de marzo y miércoles 31 de marzo', 'Equilibrio y cambios en el equilibrio', 'Comparador', 'Disponible']);
      assert.equal(f[5][4], 'Disponible desde el 6 de abril', 'la Ruta 6 aún no se abre el 30 de marzo');
      assert.equal(f[6][4], 'Disponible desde el 20 de abril');
      for (const k of BORRADORES) assert.match(f[k - 1][4], /\(contenido en preparación\)$/);
      assert.equal(t.$('estaSemana').textContent,
        'Esta semana: Ciclo 4 · Equilibrio y cambios en el equilibrio (martes 30 de marzo y miércoles 31 de marzo).');
      assert.match(t.$('portada').textContent, /MercaLab no envía datos a ningún servidor\./);
      assert.match(t.$('portada').textContent, /Para quién es/);
      assert.equal(t.$('btnDemo').textContent, 'Probar un ciclo');
      assert.ok(t.$('portada').contains(t.$('btnDemo')));
      assert.equal(t.$('identidad').textContent, 'Introducción a la Economía · Profesor Pável Gómez Valera · 2027');
      assert.deepEqual(t.peticionesDeRed, []);
      // Al entrar a los ciclos la portada se oculta; al volver, reaparece.
      t.clic('btnDemo');
      assert.equal(t.$('portada').hidden, true);
      t.clic('btnCambiarCodigo');
      assert.equal(t.$('portada').hidden, true, '«Usar otro código» pide confirmación');
      t.clic('btnCambiarSi');
      assert.equal(t.$('portada').hidden, false);
    } finally { t.cerrar(); }
  });

  test('«esta semana» antes del semestre y en una semana sin ciclo', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: '2027-02-10T10:00:00-03:00' });
    try {
      assert.equal(t.$('estaSemana').textContent, 'El primer ciclo es el martes 9 de marzo de 2027.');
    } finally { t.cerrar(); }
    const t2 = await abrirTrayectoria({ silenciar: true, ahora: '2027-04-21T10:00:00-03:00' });
    try {
      // Semana 7: Control de lectura y sin ciclo; el Ciclo 7 es la semana 8.
      const r7 = INTRO_ROUTES[7];
      assert.equal(r7.semana, 8);
      assert.match(t2.$('estaSemana').textContent, /^Esta semana no hay ciclo\. El próximo es el Ciclo 7, el martes 27 de abril\.$/);
    } finally { t2.cerrar(); }
  });

  test('metadatos para compartir, canonical y sitemap', () => {
    const html = leer('intro', 'index.html');
    for (const [prop, val] of [['og:title', TITULO], ['og:url', URL_INTRO], ['og:type', 'website'], ['og:locale', 'es_CL']]) {
      assert.ok(html.includes(`<meta property="${prop}" content="${val}">`), prop);
    }
    assert.match(html, /<meta property="og:image" content="https:\/\/pavelgomez\.github\.io\/MercaLab-Equilibrium-Simulator\/og-card\.jpg">/);
    assert.ok(fs.existsSync(path.join(RAIZ, 'og-card.jpg')));
    assert.ok(html.includes(`<link rel="canonical" href="${URL_INTRO}">`));
    assert.ok(leer('sitemap.xml').includes(`<loc>${URL_INTRO}</loc>`));
  });

  test('enlace visible desde Inicio de MercaLab y desde el README', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const a = ml.document.querySelector('#inicio a[href="intro/index.html"]');
      assert.ok(a, 'Inicio enlaza a la Trayectoria');
      assert.equal(a.textContent, TITULO);
      assert.equal(a.closest('details'), null, 'no queda escondido en «Más información»');
    } finally { ml.cerrar(); }
    assert.ok(leer('README.md').includes(`[${TITULO}](${URL_INTRO})`));
  });
});

describe('portal · MANIFEST.json', () => {
  test('versión, identidad, archivo y esquemas', () => {
    assert.equal(MANIFEST.lab_version, PAQUETE.version);
    assert.equal(MANIFEST.title, TITULO);
    assert.equal(MANIFEST.identity_line, 'Introducción a la Economía · Profesor Pável Gómez Valera · 2027');
    assert.ok(fs.existsSync(path.join(RAIZ, MANIFEST.artifact)));
    const fuentes = ['intro/trayectoria.js', 'intro/bitacora.js', 'intro/data/casos-chile-2027.json', 'intro/test/fixtures']
      .map((p) => {
        const abs = path.join(RAIZ, p);
        return fs.statSync(abs).isDirectory()
          ? fs.readdirSync(abs).map((f) => fs.readFileSync(path.join(abs, f), 'utf8')).join('\n')
          : fs.readFileSync(abs, 'utf8');
      }).join('\n');
    for (const esquema of Object.values(MANIFEST.schemas)) assert.ok(fuentes.includes(esquema), esquema);
    for (const d of MANIFEST.data) assert.ok(fs.existsSync(path.join(RAIZ, d)), d);
  });

  test('las rutas son las de INTRO_ROUTES', () => {
    const esperadas = Object.keys(INTRO_ROUTES).map(Number).sort((a, b) => a - b).map((k) => {
      const r = INTRO_ROUTES[k];
      return { ciclo: k, id: r.id, semana: r.semana, martes: r.fechas.martes, miercoles: r.fechas.miercoles,
        disponible_desde: r.disponible_desde, titulo: r.titulo, laboratorio: r.laboratorio.nombre, tab: r.laboratorio.tab, estado: r.estado };
    });
    assert.deepEqual(MANIFEST.routes, esperadas);
    assert.deepEqual(MANIFEST.routes.filter((r) => r.estado === 'publicada').map((r) => r.ciclo), PUBLICADAS);
  });

  test('lista todas las pruebas, y solo las que existen', () => {
    const reales = [
      ...fs.readdirSync(path.join(RAIZ, 'intro', 'test')).filter((f) => /^test_.*\.js$/.test(f)).map((f) => 'intro/test/' + f),
      ...fs.readdirSync(path.join(RAIZ, 'test')).filter((f) => /^test_.*\.js$/.test(f)).map((f) => 'test/' + f),
    ].sort();
    assert.deepEqual([...MANIFEST.tests].sort(), reales);
  });

  test('el modo demostración es el del código', () => {
    const T = require('../intro/trayectoria.js');
    assert.equal(MANIFEST.demo.codigo, T.CODIGO_DEMO);
    const s = T.validarSesion('', { demostracion: true });
    assert.equal(MANIFEST.demo.sesion, s.sesion);
    assert.equal(MANIFEST.demo.modo, s.modo);
  });
});
