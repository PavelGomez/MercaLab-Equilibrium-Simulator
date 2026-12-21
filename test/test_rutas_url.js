// Parámetros por URL (§4 del encargo).
//
// Dos niveles: el módulo shared/mercalab-routes.js por separado (sin DOM) y el
// cableado real con los campos de index.html (en jsdom).

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const R = require('../shared/mercalab-routes.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { leerCifra } = require('./helpers/cifras.js');

describe('shared/mercalab-routes.js · lectura', () => {
  test('el ejemplo del §4 del encargo', () => {
    const r = R.leer('#/excedentes?a=1080&b=40&c=-720&d=80');
    assert.equal(r.ok, true);
    assert.equal(r.ruta, 'excedentes');
    assert.equal(r.usarDefectos, false);
    assert.deepEqual(r.valores, { a: 1080, b: 40, c: -720, d: 80 });
    assert.deepEqual(r.avisos, []);
  });

  test('un hash vacío o ajeno no es un error: no hay nada que cargar', () => {
    for (const h of ['', '#', '#/', '#marco-teorico', '#/no-existe?a=1', '#/uso']) {
      const r = R.leer(h);
      assert.equal(r.ok, false, `«${h}» no debe resolver a una ruta`);
      assert.equal(r.ruta, null);
    }
  });

  test('las claves desconocidas se ignoran en silencio', () => {
    const r = R.leer('#/excedentes?a=1080&b=40&c=-720&d=80&zzz=9&tema=oscuro');
    assert.equal(r.usarDefectos, false);
    assert.deepEqual(r.valores, { a: 1080, b: 40, c: -720, d: 80 });
    assert.deepEqual(r.avisos, []);
  });

  test('un valor fuera de rango carga los defectos y avisa', () => {
    for (const h of [
      '#/excedentes?a=1080&b=0&c=-720&d=80',      // b debe ser > 0
      '#/excedentes?a=1080&b=-40&c=-720&d=80',
      '#/excedentes?a=1e99&b=40&c=-720&d=80',
      '#/intervenciones?a=120&b=1&c=-30&d=2&Preg=-5',
    ]) {
      const r = R.leer(h);
      assert.equal(r.usarDefectos, true, `«${h}» debía rechazarse`);
      assert.deepEqual(r.valores, {});
      assert.equal(r.avisos.length, 1);
      assert.match(r.avisos[0], /valores por defecto/);
    }
  });

  test('la coma decimal se rechaza: en la URL el separador es el punto', () => {
    const r = R.leer('#/excedentes?a=1080&b=2,5&c=-720&d=80');
    assert.equal(r.usarDefectos, true);
    assert.match(r.avisos[0], /b=2,5/);
  });

  test('mezclar la notación del curso con la nativa carga los defectos', () => {
    const r = R.leer('#/simulador?a=120&b=2&a0=120&a1=-2');
    assert.equal(r.usarDefectos, true);
    assert.deepEqual(r.valores, {});
    assert.match(r.avisos[0], /No se pueden combinar/);
  });

  test('cada notación por separado sí se acepta', () => {
    const curso = R.leer('#/simulador?a=3300&b=30&P=35');
    assert.equal(curso.usarDefectos, false);
    assert.equal(curso.notacion, 'curso');
    assert.deepEqual(curso.valores, { a: 3300, b: 30, P: 35 });

    const nativa = R.leer('#/simulador?a0=120&a1=-2&Y=100&b0=-30&b1=3');
    assert.equal(nativa.usarDefectos, false);
    assert.equal(nativa.notacion, 'nativa');
    assert.deepEqual(nativa.valores, { a0: 120, a1: -2, Y: 100, b0: -30, b1: 3 });
  });

  test('un código o un dato personal en la URL se descarta y se avisa (§12)', () => {
    for (const clave of ['codigo', 'sesion', 'rut', 'nombre', 'correo', 'texto', 'narracion']) {
      const r = R.leer(`#/excedentes?a=1080&b=40&c=-720&d=80&${clave}=IE27-7KQM-4RTD`);
      assert.equal(r.usarDefectos, false, 'el resto del enlace sigue sirviendo');
      assert.deepEqual(r.valores, { a: 1080, b: 40, c: -720, d: 80 });
      assert.equal(r.avisos.length, 1, `«${clave}» debía generar un aviso`);
      assert.match(r.avisos[0], /nunca pone datos personales/);
      assert.equal(Object.prototype.hasOwnProperty.call(r.valores, clave), false);
    }
  });

  test('las opciones solo aceptan sus valores declarados', () => {
    assert.equal(R.leer('#/intervenciones?a=120&b=1&c=-30&d=2&tipo=min').valores.tipo, 'min');
    assert.equal(R.leer('#/intervenciones?a=120&b=1&c=-30&d=2&tipo=cualquiera').usarDefectos, true);
    assert.equal(R.leer('#/intervenciones?a=120&b=1&c=-30&d=2&panel=impuestos').valores.panel, 'impuestos');
  });

  test('la bandera resuelve=1 se lee y no invalida el enlace', () => {
    // §7.1: la Trayectoria la usa en la Ruta 4 para abrir el Comparador en
    // «resuelve primero». Lo que hace en la pestaña se prueba en
    // test_resuelve_primero.js.
    const r = R.leer('#/comparador?a=396&b=4&c=60&d=10&c1=18&resuelve=1');
    assert.equal(r.usarDefectos, false);
    assert.equal(r.valores.resuelve, true);
    assert.equal(r.valores.c1, 18);
  });
});

describe('shared/mercalab-routes.js · escritura', () => {
  test('ida y vuelta devuelve los mismos valores', () => {
    const casos = [
      ['excedentes', { a: 1080, b: 40, c: -720, d: 80 }],
      ['simulador', { a: 3300, b: 30, P: 35 }],
      ['comparador', { a: 396, b: 4, c: 60, d: 10, c1: 18 }],
      ['comercio', { a: 60, b: 1, c: -10, d: 1, Pw: 30, t: 3 }],
      ['intervenciones', { a: 120, b: 1, c: -30, d: 2, Preg: 40, tipo: 'max', conoce: 'si' }],
    ];
    for (const [ruta, valores] of casos) {
      const hash = R.escribir(ruta, valores);
      const vuelta = R.leer(hash);
      assert.equal(vuelta.ruta, ruta, hash);
      assert.equal(vuelta.usarDefectos, false, hash);
      for (const k of Object.keys(valores)) {
        assert.equal(vuelta.valores[k], valores[k], `${k} en ${hash}`);
      }
    }
  });

  test('nunca escribe un código, una sesión ni texto libre', () => {
    const hash = R.escribir('excedentes', {
      a: 1080, b: 40, c: -720, d: 80,
      codigo: 'IE27-7KQM-4RTD', sesion: 'K7P2', texto: 'mi narración',
    });
    assert.equal(hash, '#/excedentes?a=1080&b=40&c=-720&d=80');
    for (const prohibido of ['IE27', 'K7P2', 'narraci']) {
      assert.equal(hash.includes(prohibido), false, `«${prohibido}» no debe viajar en la URL`);
    }
  });

  test('descarta los no finitos y los valores fuera de rango', () => {
    const hash = R.escribir('excedentes', { a: 1080, b: NaN, c: -720, d: Infinity });
    assert.equal(hash, '#/excedentes?a=1080&c=-720');
  });

  test('no arrastra ceros de coma flotante', () => {
    const hash = R.escribir('excedentes', { a: 0.1 + 0.2, b: 40, c: -720, d: 80 });
    assert.match(hash, /a=0\.3(&|$)/, `salió ${hash}`);
  });

  test('una ruta desconocida no produce enlace', () => {
    // «uso» era una sección sin ruta y se eliminó en la fase 1 (§7.6.1).
    assert.equal(R.escribir('uso', { a: 1 }), '');
    assert.equal(R.escribir('casos', { a: 1 }), '');
  });
});

describe('cableado con index.html', () => {
  test('un enlace antiguo a uso abre la página sin errores (§7.6.1)', async () => {
    // La sección uso se eliminó en la fase 1. Un enlace viejo con #uso o #/uso
    // abre Inicio, igual que antes de eliminarla: nunca abrió esa sección.
    for (const hash of ['#uso', '#/uso']) {
      const ml = await abrirMercaLab({ hash, silenciar: true });
      try {
        assert.equal(ml.errores.length, 0, `errores con ${hash}`);
        const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
        assert.deepEqual(activas, ['inicio'], hash);
      } finally {
        ml.cerrar();
      }
    }
  });

  test('las URL del Anexo A cargan el laboratorio', async () => {
    // Ruta 5 · excedentes: Qd = 1.080 − 40P, Qo = −720 + 80P
    const ml = await abrirMercaLab({
      hash: '#/excedentes?a=1080&b=40&c=-720&d=80',
      silenciar: true,
    });
    try {
      assert.equal(ml.errores.length, 0);
      const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
      assert.deepEqual(activas, ['excedentes'], 'debe abrir ya en la pestaña Excedentes');
      const leer = (id) => ml.document.getElementById(id).textContent.trim();
      assert.equal(leer('excP'), '15', 'P* de la ruta 5');
      assert.equal(leer('excQ'), '480', 'Q* de la ruta 5');
      assert.equal(leer('excEC'), '2.880', 'EC0 de la ruta 5 (punto de miles, §7.6.4)');
      assert.equal(leer('excEP'), '1.440', 'EP0 de la ruta 5');
      assert.equal(ml.document.getElementById('rutaAviso').style.display, 'none');
    } finally {
      ml.cerrar();
    }
  });

  test('ruta 4 · comparador con el desplazamiento de la oferta', async () => {
    // Qd = 396 − 4P, Qo = 60 + 10P → P* = 24, Q* = 300.
    // La helada baja el intercepto a c1 = 18 → P1 = 27, Q1 = 288.
    const ml = await abrirMercaLab({
      hash: '#/comparador?a=396&b=4&c=60&d=10&c1=18&resuelve=1',
      silenciar: true,
    });
    try {
      assert.equal(ml.errores.length, 0);
      const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
      assert.deepEqual(activas, ['comparador']);
      // Abre en «resuelve primero»: las cifras están, pero ocultas.
      assert.equal(ml.document.getElementById('comparador').classList.contains('rp-oculto'), true);
      const base = ml.document.getElementById('cmpEqBase').textContent;
      const post = ml.document.getElementById('cmpEqPost').textContent;
      assert.match(base, /24/, `equilibrio base: ${base}`);
      assert.match(base, /300/, `equilibrio base: ${base}`);
      assert.match(post, /27/, `equilibrio post: ${post}`);
      assert.match(post, /288/, `equilibrio post: ${post}`);
    } finally {
      ml.cerrar();
    }
  });

  test('ruta 6 · simulador con precio de evaluación', async () => {
    // Qd = 3.300 − 30P evaluada en P0 = 35 → Q0 = 2.250, ε = −7/15.
    const ml = await abrirMercaLab({
      hash: '#/simulador?a=3300&b=30&P=35',
      silenciar: true,
    });
    try {
      assert.equal(ml.errores.length, 0);
      assert.equal(ml.document.getElementById('sim_a0').value, '3300');
      assert.equal(ml.document.getElementById('sim_a1').value, '-30');
      assert.equal(ml.document.getElementById('simEvalP').value, '35');
      const epd = leerCifra(ml.document.getElementById('simEpd').textContent);
      assert.ok(Math.abs(epd - (-7 / 15)) < 0.01, `Epd = ${epd}, se esperaba −0,47`);
    } finally {
      ml.cerrar();
    }
  });

  test('comercio recibe la notación del curso y la convierte a la inversa', async () => {
    // a=60, b=1, c=-10, d=1 ↔ A=60, B=1, C=10, D=1 (los valores por defecto).
    const ml = await abrirMercaLab({
      hash: '#/comercio?a=60&b=1&c=-10&d=1&Pw=30&t=3',
      silenciar: true,
    });
    try {
      assert.equal(ml.errores.length, 0);
      const v = (id) => ml.document.getElementById(id).value;
      assert.equal(parseFloat(v('ci_A')), 60);
      assert.equal(parseFloat(v('ci_B')), 1);
      assert.equal(parseFloat(v('ci_C')), 10, 'c = −10 en forma directa es C = +10 en la inversa');
      assert.equal(parseFloat(v('ci_D')), 1);
      assert.equal(parseFloat(v('ci_Pw')), 30);
      assert.equal(parseFloat(v('ci_t')), 3);
      assert.match(ml.document.getElementById('ci_autarky').textContent, /35/);
    } finally {
      ml.cerrar();
    }
  });

  test('intervenciones abre la subpestaña que pide el enlace', async () => {
    const ml = await abrirMercaLab({
      hash: '#/intervenciones?a=120&b=1&c=-30&d=2&panel=impuestos&t=6',
      silenciar: true,
    });
    try {
      assert.equal(ml.errores.length, 0);
      assert.ok(ml.document.getElementById('imp-panel').classList.contains('active'));
      assert.equal(parseFloat(ml.document.getElementById('imp_amount').value), 6);
      assert.ok(ml.document.getElementById('imp_type_tax').checked);
    } finally {
      ml.cerrar();
    }
  });

  test('un enlace con valores imposibles avisa y deja los defectos', async () => {
    const ml = await abrirMercaLab({
      hash: '#/simulador?a=120&b=0&c=-30&d=2',
      silenciar: true,
    });
    try {
      const aviso = ml.document.getElementById('rutaAviso');
      assert.equal(aviso.style.display, 'block', 'el aviso debe verse');
      assert.match(aviso.textContent, /valores por defecto/);
      // Y los campos quedan en los valores por defecto, no a medio cargar.
      assert.equal(ml.document.getElementById('sim_a0').value, '10000');
      assert.equal(ml.document.getElementById('sim_a1').value, '-0.5');
      assert.equal(ml.document.getElementById('sim_b0').value, '-1500');
    } finally {
      ml.cerrar();
    }
  });

  test('un enlace que mezcla notaciones avisa y deja los defectos', async () => {
    const ml = await abrirMercaLab({
      hash: '#/simulador?a=3300&b=30&a0=120',
      silenciar: true,
    });
    try {
      const aviso = ml.document.getElementById('rutaAviso');
      assert.equal(aviso.style.display, 'block');
      assert.match(aviso.textContent, /No se pueden combinar/);
      // Ni los 3300 de la notación del curso ni los 120 de la nativa: defectos.
      assert.equal(ml.document.getElementById('sim_a0').value, '10000');
      assert.equal(ml.document.getElementById('sim_a1').value, '-0.5');
    } finally {
      ml.cerrar();
    }
  });

  test('un código en la URL se descarta, se avisa y el resto carga', async () => {
    const ml = await abrirMercaLab({
      hash: '#/excedentes?a=1080&b=40&c=-720&d=80&codigo=IE27-7KQM-4RTD',
      silenciar: true,
    });
    try {
      const aviso = ml.document.getElementById('rutaAviso');
      assert.equal(aviso.style.display, 'block');
      assert.match(aviso.textContent, /nunca pone datos personales/);
      assert.equal(ml.document.getElementById('excP').textContent.trim(), '15',
        'el resto del enlace sigue cargando');
    } finally {
      ml.cerrar();
    }
  });

  test('los botones «Copiar enlace» existen y copian una ruta válida', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const botones = [...ml.document.querySelectorAll('.ml-enlace')];
      assert.equal(botones.length, 14, 'uno por pestaña con parámetros');
      assert.deepEqual(
        botones.map((b) => b.dataset.ruta),
        ['eleccion', 'asignacion', 'flujo', 'simulador', 'comparador', 'excedentes', 'intervenciones', 'intervenciones', 'externalidades', 'externalidades', 'empresa', 'ventaja', 'comercio', 'comercio'],
      );

      for (const boton of botones) {
        ml.portapapeles.length = 0;
        boton.click();
        await new Promise((r) => setTimeout(r, 0));
        assert.equal(ml.portapapeles.length, 1, `${boton.dataset.ruta} no copió nada`);
        const copiado = ml.portapapeles[0];
        assert.match(copiado, /#\//, `${boton.dataset.ruta} copió «${copiado}»`);
        const hash = copiado.slice(copiado.indexOf('#'));
        const vuelta = R.leer(hash);
        assert.equal(vuelta.ok, true, `el enlace copiado no se puede releer: ${hash}`);
        assert.equal(vuelta.usarDefectos, false, `el enlace copiado se rechaza a sí mismo: ${hash}`);
        for (const prohibido of ['IE27', 'codigo=', 'sesion=', 'texto=']) {
          assert.equal(hash.includes(prohibido), false, `${hash} contiene «${prohibido}»`);
        }
      }
    } finally {
      ml.cerrar();
    }
  });

  test('copiar y volver a abrir reproduce el mismo escenario', async () => {
    let hash;
    const uno = await abrirMercaLab({ silenciar: true });
    try {
      uno.window.applyCase('insumo_alza');
      uno.portapapeles.length = 0;
      uno.document.querySelector('.ml-enlace[data-ruta="simulador"]').click();
      await new Promise((r) => setTimeout(r, 0));
      const copiado = uno.portapapeles[0];
      hash = copiado.slice(copiado.indexOf('#'));
      var esperado = {
        P: uno.document.getElementById('simP').textContent.trim(),
        Q: uno.document.getElementById('simQ').textContent.trim(),
        EC: uno.document.getElementById('simEC').textContent.trim(),
        EP: uno.document.getElementById('simEP').textContent.trim(),
      };
    } finally {
      uno.cerrar();
    }

    const dos = await abrirMercaLab({ hash, silenciar: true });
    try {
      assert.equal(dos.document.getElementById('simP').textContent.trim(), esperado.P);
      assert.equal(dos.document.getElementById('simQ').textContent.trim(), esperado.Q);
      assert.equal(dos.document.getElementById('simEC').textContent.trim(), esperado.EC);
      assert.equal(dos.document.getElementById('simEP').textContent.trim(), esperado.EP);
    } finally {
      dos.cerrar();
    }
  });

  test('cargar con hash no dispara ninguna petición de red', async () => {
    const ml = await abrirMercaLab({
      hash: '#/excedentes?a=1080&b=40&c=-720&d=80',
      silenciar: true,
    });
    try {
      assert.deepEqual(ml.peticionesDeRed, []);
    } finally {
      ml.cerrar();
    }
  });
});
