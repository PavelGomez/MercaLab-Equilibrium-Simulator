// Ciclo de práctica (ciclo 0, «Taller de costura») y la opción «Falté sin
// justificación (solo práctica)». Decisiones 1C y 7A del encargo de videos.

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const { abrirTrayectoria } = require('../../test/helpers/trayectoria.js');
const T = require('../trayectoria.js');
const B = require('../bitacora.js');
const Rutas = require('../rutas-ciclos.js');

const CODIGO = 'IE27-7KQM-4RTD';
const CON_CODIGO = { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) };
const SEMANA_4 = '2027-03-30T10:15:00-03:00';
// Antes de que se abra el Ciclo 1: la práctica ya está disponible.
const ANTES_DEL_CURSO = '2027-02-20T10:00:00-03:00';
const texto = (t, id) => t.$(id).textContent.replace(/\s+/g, ' ').trim();

describe('ruta del ciclo de práctica', () => {
  test('es el ciclo 0, sin fechas, y no es uno de los 13 del curso', () => {
    const P = Rutas.ruta(0);
    assert.equal(P, Rutas.PRACTICA);
    assert.equal(P.ciclo, 0);
    assert.equal(P.practica, true);
    assert.equal(P.fechas, null);
    assert.equal(Rutas.INTRO_ROUTES[0], undefined);
    assert.equal(Object.keys(Rutas.INTRO_ROUTES).length, 13);
    assert.equal(Rutas.ruta(4), Rutas.INTRO_ROUTES[4]);
  });

  test('el borrador de práctica fija la sesión solo y siembra con C00|PRACTICA', () => {
    const b = T.nuevoBorrador(CODIGO, 0);
    assert.deepEqual({ codigo: b.sesion.codigo, modo: b.sesion.modo }, { codigo: T.SESION_PRACTICA, modo: 'practica' });
    assert.equal(b.parametros.texto_semilla, CODIGO + '|C00|PRACTICA');
    assert.deepEqual(b.parametros.valores, { H: 44, e: 8, r: 0.5, X: 20, me: 3000, mp: 10000 });
  });

  test('códigos distintos dan talleres distintos', () => {
    const vistos = new Set();
    for (const c of ['IE27-7KQM-4RTD', 'IE27-B3XW-9HNC', 'IE27-2FJP-8QTV', 'IE27-M4RZ-6KWD', 'IE27-H9CN-3XPB']) {
      const v = T.nuevoBorrador(c, 0).parametros.valores;
      vistos.add([v.H, v.e, v.r, v.X, v.me, v.mp].join(','));
    }
    assert.ok(vistos.size >= 4, 'casi todos distintos');
  });

  test('la bitácora de práctica tiene su nombre y «Cómo vas» la rechaza diciendo por qué', () => {
    const b = T.nuevoBorrador(CODIGO, 0);
    assert.equal(B.nombreArchivo(b), 'MercaLab_Intro_Practica_' + CODIGO + '.md');
    const md = B.exportarMd(b);
    assert.match(md, /^# MercaLab · Ciclo de práctica · Taller de costura$/m);
    assert.match(md, /sesión: PRACTICA \(ciclo de práctica\)/);
    const r = B.importarMd(md);
    assert.equal(r.ok, false);
    assert.equal(r.aviso, 'Es una bitácora del ciclo de práctica: no cuenta para tu avance ni se sube a Efinis.');
  });
});

describe('ciclo de práctica en la Trayectoria', () => {
  let t;
  before(async () => { t = await abrirTrayectoria({ silenciar: true, ahora: ANTES_DEL_CURSO, previo: CON_CODIGO }); });
  after(() => t && t.cerrar());
  const b = () => t.window.MercaLabTrayectoriaUI.borrador();

  test('va primero en «Tus ciclos», abierto antes de que empiece el curso, sin fecha', () => {
    const primero = t.document.querySelector('#listaCiclos li button');
    assert.equal(primero.getAttribute('data-ciclo'), '0');
    assert.equal(primero.disabled, false);
    assert.match(primero.textContent, /Ciclo de práctica · Taller de costura/);
    assert.match(primero.textContent, /no tiene fecha, no pide código de sesión y no se sube a Efinis/);
    assert.doesNotMatch(primero.textContent, /martes|miércoles|Disponible desde/);
    // Los del curso siguen cerrados.
    assert.equal(t.document.querySelector('#listaCiclos button[data-ciclo="1"]').disabled, true);
  });

  test('abre con su título, sin pedir código de sesión', () => {
    t.document.querySelector('#listaCiclos button[data-ciclo="0"]').click();
    assert.equal(texto(t, 'tCiclo'), 'Ciclo de práctica · Taller de costura');
    assert.match(texto(t, 'subCiclo'), /^Práctica sin nota: no tiene fecha ni código de sesión · tu código: IE27-7KQM-4RTD$/);
    assert.equal(t.window.location.hash, '#ciclo-0');
    t.clic('btnLei');
    assert.equal(texto(t, 'sesionFijada'), 'Ciclo de práctica: no pide código de sesión y no tiene nota.');
    assert.equal(t.visible('f-sesion'), false);
  });

  test('predicción, formalización y contraste funcionan con sus parámetros', () => {
    t.marcar('input[name=pv-poleras][value=baja]');
    t.escribir('pv-por1', '2');
    t.marcar('input[name=pv-confianza][value=media]');
    t.escribir('pv-texto', 'Bajan las poleras.\nCada chaqueta pide horas.\nUnas dos poleras por chaqueta.');
    t.clic('btnSellarPrediccion');
    t.clic('btnSellarSi');
    assert.equal(b().pasos.prediccion.estado, 'sellada');
    for (const [id, x] of [['Pmax', '176'], ['CO_emp', '0,5'], ['CO_pan', '2'], ['dE', '-40'], ['umbral_mp', '6.000'], ['decision', 'aceptar']]) {
      t.escribir('q-' + id, x);
      t.clic('b-' + id);
      assert.match(texto(t, 'r-' + id), /^✓ Correcto/, id);
    }
    assert.equal(texto(t, 'estado-formalizacion'), 'Completo');
    const a = t.document.querySelector('#cuerpo-contraste a[href*="#/eleccion"]');
    assert.equal(a.getAttribute('href'), '../index.html#/eleccion?ejemplo=costura&H=44&e=8&p=4&mE=3000&mP=10000&pedido=20');
    assert.doesNotMatch(a.getAttribute('href'), /IE27|PRACTICA|7KQM/);
  });

  test('sin «esta semana» en la transferencia ni dato chileno en la salida', () => {
    assert.doesNotMatch(t.$('cuerpo-transferencia').textContent, /Esta semana/);
    assert.equal(t.$('f-salida-dato_valor'), null);
    assert.doesNotMatch(t.$('cuerpo-salida').textContent, /Dato chileno/);
    assert.ok(t.$('f-salida-recomendacion'));
  });

  test('exportar: nombre de práctica y aviso de que no se sube a Efinis', () => {
    const antes = t.descargas.length;
    t.clic('btnExportar');
    assert.equal(t.descargas[antes].nombre, 'MercaLab_Intro_Practica_IE27-7KQM-4RTD.md');
    assert.match(texto(t, 'exportado'), /Es de práctica: guárdalo para ti, no se sube a Efinis\./);
    assert.doesNotMatch(texto(t, 'exportado'), /Súbelo a Efinis/);
  });

  test('el botón del final lleva al Ciclo 1 y la práctica queda «en curso» en la lista', () => {
    assert.match(texto(t, 'btnCicloSiguiente'), /^Primer ciclo del curso: 1 · /);
    t.clic('btnVolver');
    assert.match(t.document.querySelector('#listaCiclos button[data-ciclo="0"]').textContent, /En curso: \d de 7 pasos completos/);
    assert.deepEqual(t.errores.map((e) => e.message), []);
    assert.deepEqual(t.peticionesDeRed, []);
  });
});

describe('falté sin justificación (solo práctica)', () => {
  test('es una opción aparte de la falta justificada y queda escrita así', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO });
    try {
      t.document.querySelector('#listaCiclos button[data-ciclo="3"]').click();
      t.clic('btnLei');
      assert.equal(t.document.querySelector('label[for=f-falta-sin]').textContent, 'Falté sin justificación (solo práctica)');
      t.marcar('#f-falta');
      t.marcar('#f-falta-sin');
      assert.equal(t.$('f-falta').checked, false, 'no se pueden marcar las dos');
      assert.equal(t.$('f-sesion').disabled, true);
      t.escribir('f-seccion', 'martes');
      t.clic('btnSesion');
      assert.equal(texto(t, 'sesionFijada'), 'Sesión: SIN-SESION (falta sin justificación, solo práctica) · sección: martes.');
      const s = t.window.MercaLabTrayectoriaUI.borrador().sesion;
      assert.deepEqual({ codigo: s.codigo, modo: s.modo }, { codigo: 'SIN-SESION', modo: 'falta_sin_justificar' });
      assert.match(B.exportarMd(t.window.MercaLabTrayectoriaUI.borrador()), /sesión: SIN-SESION \(falta sin justificación, solo práctica\)/);
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('desmarcarla vuelve a pedir el código de sesión', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO });
    try {
      t.document.querySelector('#listaCiclos button[data-ciclo="3"]').click();
      t.clic('btnLei');
      t.marcar('#f-falta-sin');
      const c = t.$('f-falta-sin');
      c.checked = false;
      c.dispatchEvent(new t.window.Event('change', { bubbles: true }));
      assert.equal(t.$('f-sesion').disabled, false);
    } finally { t.cerrar(); }
  });
});
