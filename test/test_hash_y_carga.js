// Dos cosas que se ven al usar la página, no al calcular:
//   · que el hash de un escenario no quede en la barra al cambiar de pestaña;
//   · que nada de lo nuevo pueda realimentarse ni trabajar de más al cargar.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const { abrirMercaLab } = require('./helpers/dom.js');

const hashDe = (ml) => ml.window.location.hash;

describe('el hash no se queda pegado al cambiar de pestaña a mano', () => {
  test('al pulsar otra pestaña, el hash del escenario desaparece', async () => {
    const ml = await abrirMercaLab({
      hash: '#/excedentes?a=1080&b=40&c=-720&d=80',
      silenciar: true,
    });
    try {
      assert.equal(hashDe(ml), '#/excedentes?a=1080&b=40&c=-720&d=80',
        'al cargar, el hash del enlace se conserva');

      ml.document.querySelector('.tab[data-target="intervenciones"]').click();

      assert.equal(hashDe(ml), '',
        'tras cambiar de pestaña a mano, la barra no debe seguir mostrando el escenario anterior');
      const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
      assert.deepEqual(activas, ['intervenciones'], 'y la pestaña sí cambia');
    } finally {
      ml.cerrar();
    }
  });

  test('al pulsar una subpestaña también se borra', async () => {
    const ml = await abrirMercaLab({
      hash: '#/simulador?a0=120&a1=-2&b0=-30&b1=3',
      silenciar: true,
    });
    try {
      assert.notEqual(hashDe(ml), '');
      ml.document.querySelector('.subtab[data-subtarget="imp-panel"]').click();
      assert.equal(hashDe(ml), '');
      assert.ok(ml.document.getElementById('imp-panel').classList.contains('active'));
    } finally {
      ml.cerrar();
    }
  });

  test('se intenta replaceState antes que cualquier otra cosa', async () => {
    // El requisito es borrarlo con replaceState, para no dejar entrada en el
    // historial. En http y https (como se publica en GitHub Pages) eso funciona.
    // jsdom lo rechaza sobre file:// con SecurityError, así que aquí solo se
    // puede comprobar que el código lo intenta; el respaldo que entra en ese
    // caso vacía el hash y cuesta una entrada en el historial.
    const ml = await abrirMercaLab({
      hash: '#/excedentes?a=1080&b=40&c=-720&d=80',
      silenciar: true,
    });
    try {
      const antes = ml.replaceStateIntentos;
      ml.document.querySelector('.tab[data-target="casos"]').click();
      assert.ok(ml.replaceStateIntentos > antes,
        'limpiarHash debe intentar history.replaceState, no navegar directamente');
      assert.equal(hashDe(ml), '', 'y el escenario deja de verse igualmente');
    } finally {
      ml.cerrar();
    }
  });

  test('varios cambios de pestaña seguidos no acumulan trabajo', async () => {
    const ml = await abrirMercaLab({
      hash: '#/excedentes?a=1080&b=40&c=-720&d=80',
      silenciar: true,
    });
    try {
      const antes = ml.window.MercaLabRutasUI.vecesAplicado;
      for (const id of ['casos', 'comercio', 'inicio', 'simulador', 'cadenas']) {
        ml.document.querySelector(`.tab[data-target="${id}"]`).click();
      }
      await new Promise((r) => setTimeout(r, 50));
      assert.equal(hashDe(ml), '');
      // Solo el primer cambio tiene hash que borrar; los demás salen temprano.
      assert.ok(ml.window.MercaLabRutasUI.vecesAplicado - antes <= 1,
        `cinco cambios de pestaña dispararon ` +
        `${ml.window.MercaLabRutasUI.vecesAplicado - antes} aplicaciones del hash`);
      assert.equal(ml.errores.length, 0);
    } finally {
      ml.cerrar();
    }
  });

  test('cambiar de pestaña sin hash no rompe nada', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      assert.equal(hashDe(ml), '');
      for (const id of ['simulador', 'casos', 'cadenas', 'comercio', 'inicio']) {
        ml.document.querySelector(`.tab[data-target="${id}"]`).click();
      }
      assert.equal(hashDe(ml), '');
      assert.equal(ml.errores.length, 0);
    } finally {
      ml.cerrar();
    }
  });

  test('el hash que acaba de poner «Copiar enlace» sí se conserva', async () => {
    // Borrarlo aquí dejaría al estudiante sin la dirección que quiere copiar.
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      ml.document.querySelector('.ml-enlace[data-ruta="excedentes"]').click();
      await new Promise((r) => setTimeout(r, 10));
      assert.match(hashDe(ml), /^#\/excedentes/,
        `tras copiar, el hash debe quedar en la barra; está «${hashDe(ml)}»`);
    } finally {
      ml.cerrar();
    }
  });

  test('tras copiar y cambiar de pestaña, el hash se va', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      ml.document.querySelector('.ml-enlace[data-ruta="excedentes"]').click();
      await new Promise((r) => setTimeout(r, 10));
      ml.document.querySelector('.tab[data-target="cadenas"]').click();
      assert.equal(hashDe(ml), '');
    } finally {
      ml.cerrar();
    }
  });
});

describe('el botón «Copiar enlace» recupera su etiqueta', () => {
  test('tras copiar, confirma y vuelve a su texto', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const boton = ml.document.querySelector('.ml-enlace[data-ruta="excedentes"]');
      const etiqueta = boton.textContent;
      assert.match(etiqueta, /Copiar enlace a este escenario/);

      boton.click();
      await new Promise((r) => setTimeout(r, 10));
      assert.match(boton.textContent, /Enlace copiado/, 'debe confirmar la copia');
      assert.equal(boton.dataset.copiado, '1');

      await new Promise((r) => setTimeout(r, 2400));
      assert.equal(boton.textContent, etiqueta, 'y volver a su etiqueta');
      assert.equal(boton.dataset.copiado, undefined);
    } finally {
      ml.cerrar();
    }
  });

  test('dos clics seguidos no dejan la etiqueta pegada en «Enlace copiado»', async () => {
    // El fallo que esto fija: la etiqueta se leía en cada clic, de modo que la
    // segunda pulsación dentro de los 2,2 s capturaba «✓ Enlace copiado» como
    // si fuera el texto original y el botón se quedaba así para siempre.
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const boton = ml.document.querySelector('.ml-enlace[data-ruta="simulador"]');
      const etiqueta = boton.textContent;

      boton.click();
      await new Promise((r) => setTimeout(r, 20));
      boton.click();                                  // dentro de la ventana
      await new Promise((r) => setTimeout(r, 20));
      boton.click();                                  // y una tercera

      await new Promise((r) => setTimeout(r, 2500));
      assert.equal(boton.textContent, etiqueta,
        `tres clics seguidos dejaron la etiqueta en «${boton.textContent}»`);
      assert.equal(boton.dataset.copiado, undefined);
    } finally {
      ml.cerrar();
    }
  });

  test('los seis botones conservan su etiqueta tras usarlos todos', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const botones = [...ml.document.querySelectorAll('.ml-enlace')];
      const etiquetas = botones.map((b) => b.textContent);
      for (const b of botones) {
        b.click();
        await new Promise((r) => setTimeout(r, 5));
      }
      await new Promise((r) => setTimeout(r, 2500));
      assert.deepEqual(botones.map((b) => b.textContent), etiquetas);
    } finally {
      ml.cerrar();
    }
  });
});

describe('nada se realimenta ni trabaja de más al cargar', () => {
  test('al cargar con hash, el escenario se aplica una sola vez', async () => {
    const ml = await abrirMercaLab({
      hash: '#/comparador?a=396&b=4&c=60&d=10&c1=18',
      silenciar: true,
    });
    try {
      await new Promise((r) => setTimeout(r, 50));
      assert.equal(ml.window.MercaLabRutasUI.vecesAplicado, 1,
        `se aplicó ${ml.window.MercaLabRutasUI.vecesAplicado} veces`);
    } finally {
      ml.cerrar();
    }
  });

  test('copiar el enlace no provoca una relectura del hash', async () => {
    // El riesgo: escribir el hash dispara hashchange, que vuelve a aplicar, que
    // podría volver a escribirlo. El guardián recuerda el hash propio en vez de
    // confiar en un temporizador, así que el orden de los eventos no importa.
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const antes = ml.window.MercaLabRutasUI.vecesAplicado;
      for (let i = 0; i < 5; i++) {
        ml.document.querySelector('.ml-enlace[data-ruta="excedentes"]').click();
        await new Promise((r) => setTimeout(r, 5));
      }
      await new Promise((r) => setTimeout(r, 60));
      const despues = ml.window.MercaLabRutasUI.vecesAplicado;
      assert.ok(despues - antes <= 1,
        `cinco copias dispararon ${despues - antes} aplicaciones del hash; ` +
        'una sola escritura no debe realimentarse');
      assert.equal(ml.errores.length, 0);
    } finally {
      ml.cerrar();
    }
  });

  test('aplicar el mismo hash muchas veces es idempotente y no escribe el hash', async () => {
    const ml = await abrirMercaLab({
      hash: '#/excedentes?a=1080&b=40&c=-720&d=80',
      silenciar: true,
    });
    try {
      const leer = () => [
        ml.document.getElementById('excP').textContent,
        ml.document.getElementById('excQ').textContent,
        ml.document.getElementById('excEC').textContent,
        ml.document.getElementById('excEP').textContent,
      ].join('|');
      const primero = leer();
      const hashInicial = hashDe(ml);
      for (let i = 0; i < 20; i++) ml.window.MercaLabRutasUI.aplicarDesdeHash();
      assert.equal(leer(), primero, 'aplicar de nuevo no debe cambiar el resultado');
      assert.equal(hashDe(ml), hashInicial, 'aplicar no debe reescribir el hash');
      assert.equal(ml.errores.length, 0);
    } finally {
      ml.cerrar();
    }
  });

  test('limpiarHash no se dispara a sí mismo', async () => {
    // Con replaceState no hay hashchange y por tanto no hay nada que realimentar.
    // Con el respaldo de file:// sí lo hay, así que lo que se comprueba es que
    // se emita a lo sumo UNO y que ahí se detenga: aplicarDesdeHash con el hash
    // vacío no hace nada y, sobre todo, nunca vuelve a escribir el hash.
    const ml = await abrirMercaLab({
      hash: '#/excedentes?a=1080&b=40&c=-720&d=80',
      silenciar: true,
    });
    try {
      let cambios = 0;
      ml.window.addEventListener('hashchange', () => { cambios++; });
      ml.window.MercaLabRutasUI.limpiarHash();
      await new Promise((r) => setTimeout(r, 80));
      assert.equal(hashDe(ml), '');
      assert.ok(cambios <= 1,
        `limpiarHash provocó ${cambios} hashchange; debe detenerse en uno como mucho`);
      // Y una segunda llamada, ya sin hash, no hace absolutamente nada.
      const antes = cambios;
      ml.window.MercaLabRutasUI.limpiarHash();
      await new Promise((r) => setTimeout(r, 30));
      assert.equal(cambios, antes, 'sin hash que borrar no debe pasar nada');
    } finally {
      ml.cerrar();
    }
  });

  test('la página no deja ningún temporizador repetido vivo', async () => {
    // La página no usa setInterval ni requestAnimationFrame; los únicos
    // setTimeout son de un disparo (scrollIntoView y el texto del botón).
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      assert.equal(ml.intervalosCreados, 0,
        `se crearon ${ml.intervalosCreados} setInterval; la página no debe usar ninguno`);
      assert.equal(ml.animacionesCreadas, 0,
        'la página no debe usar requestAnimationFrame');
    } finally {
      ml.cerrar();
    }
  });

  test('cargar la página se mantiene dentro de un presupuesto de tiempo', async () => {
    // No es una medida de rendimiento fina: es una red para que un cambio
    // futuro que meta trabajo cuadrático al cargar se note.
    const t0 = Date.now();
    const ml = await abrirMercaLab({ silenciar: true });
    const transcurrido = Date.now() - t0;
    try {
      assert.ok(transcurrido < 10000,
        `cargar index.html tomó ${transcurrido} ms; algo hace demasiado trabajo al arrancar`);
      assert.equal(ml.errores.length, 0);
    } finally {
      ml.cerrar();
    }
  });

  test('una ráfaga de cambios de hash se estabiliza', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const rutas = [
        '#/excedentes?a=1080&b=40&c=-720&d=80',
        '#/comparador?a=396&b=4&c=60&d=10&c1=18',
        '#/comercio?a=60&b=1&c=-10&d=1&Pw=30&t=3',
        '#/intervenciones?a=120&b=1&c=-30&d=2&panel=impuestos&t=6',
      ];
      for (let v = 0; v < 3; v++) {
        for (const h of rutas) {
          ml.window.location.hash = h;
          await new Promise((r) => setTimeout(r, 5));
        }
      }
      await new Promise((r) => setTimeout(r, 80));
      // Doce cambios de hash: a lo sumo doce aplicaciones, no un crecimiento
      // descontrolado.
      assert.ok(ml.window.MercaLabRutasUI.vecesAplicado <= 14,
        `${ml.window.MercaLabRutasUI.vecesAplicado} aplicaciones tras 12 cambios de hash`);
      assert.equal(ml.errores.length, 0);
    } finally {
      ml.cerrar();
    }
  });
});
