// Modo «resuelve primero» (§7.1), en el módulo y en la página real (jsdom).
//
// Lo que se prueba es lo que pide el §7.1: el interruptor en cada pestaña,
// qué se oculta, «Comprobar» con ✓ o ✗ sin delatar el valor, «Mostrar
// resultados» desde el segundo intento fallido, la línea con los intentos, la
// tolerancia, la convivencia con el modo Evaluación, &resuelve=1 en la URL y
// que no se guarde nada fuera de la pestaña.

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const RS = require('../shared/mercalab-resuelve.js');
const R = require('../shared/mercalab-routes.js');
const { abrirMercaLab } = require('./helpers/dom.js');

const RUTA4 = '#/comparador?a=396&b=4&c=60&d=10&c1=18&resuelve=1';

describe('«resuelve primero» · módulo', () => {
  test('tolerancia: 0,5 % relativo o 0,01 absoluto, lo que sea mayor', () => {
    assert.equal(RS.tolerancia(1000), 5);
    assert.equal(RS.tolerancia(1), 0.01);
    assert.equal(RS.tolerancia(0), 0.01);
    assert.equal(RS.coincide(1005, 1000), true);
    assert.equal(RS.coincide(1005.1, 1000), false);
    assert.equal(RS.coincide(994.9, 1000), false);
    assert.equal(RS.coincide(1.01, 1), true);
    assert.equal(RS.coincide(1.02, 1), false);
    assert.equal(RS.coincide(-0.01, 0), true);
    assert.equal(RS.coincide(NaN, 1), false);
    assert.equal(RS.coincide(1, NaN), false);
  });

  test('lee los números como se escriben en Chile', () => {
    const casos = { '1.200': 1200, '12.000.000': 12000000, '24,5': 24.5, '1.200,75': 1200.75, '24.5': 24.5,
      '−3': -3, '-3,5': -3.5, ' 27 ': 27, '$800.000': 800000, '0,5': 0.5 };
    for (const [t, v] of Object.entries(casos)) assert.equal(RS.leer(t), v, t);
    for (const t of ['', 'abc', '1,2,3', '12.00,5', '1.20', '2/3']) {
      if (t === '1.20') { assert.equal(RS.leer(t), 1.2, 'un punto sin tres cifras es decimal'); continue; }
      assert.ok(Number.isNaN(RS.leer(t)), `«${t}» no es un número`);
    }
  });

  test('la línea de los intentos', () => {
    assert.equal(RS.resumen([{ etiqueta: 'P*', intentos: 1, acertado: true }, { etiqueta: 'Q*', intentos: 2, acertado: true }]),
      'Acertaste P* al primer intento; Q* al segundo.');
    assert.equal(RS.resumen([{ etiqueta: 'P*', intentos: 3, acertado: true }, { etiqueta: 'Q*', intentos: 2, acertado: false }]),
      'Acertaste P* al tercer intento; no acertaste Q* (2 intentos).');
    assert.equal(RS.resumen([{ etiqueta: 'P*', intentos: 2, acertado: true }, { etiqueta: 'Q*', intentos: 3, acertado: true },
      { etiqueta: 'EC', intentos: 1, acertado: true }]), 'Acertaste P* al segundo intento; Q* al tercero; EC al primero.');
    assert.equal(RS.resumen([{ etiqueta: 'P*', intentos: 0, acertado: false }, { etiqueta: 'Q*', intentos: 1, acertado: false }]),
      'No acertaste Q* (1 intento); no comprobaste P*.');
  });
});

// Pestaña, URL que la deja con resultados, y dónde mirar.
const PESTANAS = [
  { clave: 'simulador', esperados: (v) => [v.sim.P, v.sim.Q], hash: '#/simulador?a=396&b=4&c=60&d=10', ambito: 'simulador', cifra: 'simP', grafico: 'simChart' },
  { clave: 'comparador', esperados: (v) => [v.cmp.P, v.cmp.Q], hash: '#/comparador?a=396&b=4&c=60&d=10&c1=18', ambito: 'comparador', cifra: 'cmpEqPost', grafico: 'cmpChart' },
  { clave: 'excedentes', esperados: (v) => [v.exc.EC, v.exc.EP], hash: '#/excedentes?a=100&b=2&c=10&d=1', ambito: 'excedentes', cifra: 'excEC', grafico: 'excChart' },
  { clave: 'precios', esperados: () => [60, 30], hash: '#/intervenciones?panel=precios&a=100&b=2&c=10&d=1&Preg=20&tipo=max', ambito: 'preg-panel', cifra: 'pregResults', grafico: 'pregChart' },
  { clave: 'impuestos', esperados: (v) => [v.imp.Pc, v.imp.Pp, v.imp.Qt], hash: '#/intervenciones?panel=impuestos&a=100&b=2&c=10&d=1&t=6', ambito: 'imp-panel', cifra: 'impResults', grafico: 'impChart' },
  { clave: 'comercio', esperados: (v) => [v.ci.flujo, v.ci.bienestar], hash: '#/comercio', ambito: 'ci-panel', cifra: 'ci_kFlow', grafico: 'ci_chart' },
  { clave: 'instrumentos', esperados: (v) => [v.instrumentos.precio, v.instrumentos.flujo, v.instrumentos.cobra], hash: '#/comercio?panel=instrumentos', ambito: 'ins-panel', cifra: 'insCuentas', grafico: 'insChart' },
  { clave: 'ventaja', esperados: (v) => [v.ventaja.co1, v.ventaja.co2], hash: '#/ventaja', ambito: 'ventaja', cifra: 'vcCostos', grafico: 'vcChart' },
  { clave: 'externalidades', esperados: (v) => [v.externalidades.Qm, v.externalidades.Qs, v.externalidades.perdida], hash: '#/externalidades', ambito: 'ext-panel', cifra: 'extCuentas', grafico: 'extChart' },
  { clave: 'publico', esperados: (v) => [v.publico.Q, v.publico.voluntaria], hash: '#/externalidades?panel=publico', ambito: 'bp-panel', cifra: 'bpCuentas', grafico: 'bpChart' },
  { clave: 'empresa', esperados: (v) => [v.empresa.L, v.empresa.Q, v.empresa.contable], hash: '#/empresa', ambito: 'empresa', cifra: 'empCuentas', grafico: 'empChartP' },
  { clave: 'eleccion', esperados: (v) => [v.eleccion.Xmax, v.eleccion.Ymax], hash: '#/eleccion', ambito: 'eleccion', cifra: 'elecXmax', grafico: 'elecChart' },
  { clave: 'asignacion', esperados: (v) => [v.asignacion.Pstar, v.asignacion.exceso, v.asignacion.horas], hash: '#/asignacion', ambito: 'asignacion', cifra: 'asigPstar', grafico: 'asigChart' },
  { clave: 'flujo', esperados: (v) => [v.flujo.filtraciones, v.flujo.inyecciones], hash: '#/flujo', ambito: 'flujo', cifra: 'flujoFiltraciones', grafico: 'flujoChart' },
];

function caja(ml, ambito) { return ml.document.querySelector(`#${ambito} .rp`); }
function escribir(ml, el, v) {
  el.value = String(v);
  el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
}

describe('«resuelve primero» · en cada pestaña', () => {
  for (const p of PESTANAS) {
    test(`${p.clave}: interruptor, oculta, comprueba y revela`, async () => {
      const ml = await abrirMercaLab({ hash: p.hash, silenciar: true });
      try {
        assert.deepEqual(ml.errores, []);
        const c = caja(ml, p.ambito);
        assert.ok(c, 'hay un panel «resuelve primero»');
        const boton = c.querySelector('.rp-interruptor');
        assert.equal(boton.textContent, 'Resuelve primero');
        assert.equal(boton.getAttribute('aria-pressed'), 'false');
        const ambito = ml.document.getElementById(p.ambito);
        assert.equal(ambito.classList.contains('rp-oculto'), false, 'apagado no oculta nada');
        assert.equal(c.querySelector('.rp-cuerpo').hidden, true);

        boton.click();
        assert.equal(boton.getAttribute('aria-pressed'), 'true');
        assert.equal(ambito.classList.contains('rp-oculto'), true);
        assert.ok(ml.document.getElementById(p.cifra).classList.contains('rp-oculta'), `${p.cifra} queda oculta`);
        const graf = ml.document.getElementById(p.grafico);
        if (p.clave !== 'flujo') {
          assert.ok(graf.querySelector('.rp-oculta'), 'el gráfico marca lo que oculta');
        }
        const svg = graf.tagName.toLowerCase() === 'svg' ? graf : graf.querySelector('svg');
        if (svg) assert.equal(svg.getAttribute('aria-hidden'), 'true', 'el gráfico sale del árbol de accesibilidad');

        // Valores correctos, tal como la pestaña los muestra.
        const entradas = [...c.querySelectorAll('.rp-campo input')];
        assert.ok(entradas.length >= 2);
        for (const e of entradas) assert.ok(c.querySelector(`label[for="${e.id}"]`).textContent.trim(), 'cada campo tiene etiqueta');
        const vals = ml.window.RP_VALORES;
        assert.ok(Object.values(vals).some(Boolean));
        const ctrl = ml.window.MercaLabResuelveUI.controles[p.clave];
        assert.equal(ctrl.activo(), true);
        assert.equal(ctrl.estado().campos.length, entradas.length);
        // Dos intentos errados, luego «Mostrar resultados».
        entradas.forEach((e) => escribir(ml, e, '999999'));
        c.querySelector('.rp-comprobar').click();
        const marcas = [...c.querySelectorAll('.rp-marca')].map((m) => m.textContent);
        assert.ok(marcas.every((m) => m === '✗ No coincide'), marcas.join(' | '));
        assert.equal(ambito.classList.contains('rp-oculto'), true, 'sigue oculto tras fallar');
        assert.equal(c.querySelector('.rp-mostrar').hidden, true, 'un solo fallo no ofrece mostrar');
        c.querySelector('.rp-comprobar').click();
        assert.equal(c.querySelector('.rp-mostrar').hidden, false, 'al segundo fallo ofrece mostrar');
        c.querySelector('.rp-mostrar').click();
        assert.equal(ambito.classList.contains('rp-oculto'), false, 'al revelar se ve todo');
        if (svg) assert.equal(svg.hasAttribute('aria-hidden'), false, 'y el gráfico vuelve al árbol');
        assert.match(c.querySelector('.rp-estado').textContent, /^No acertaste .+ \(2 intentos\).* Los resultados ya están a la vista\.$/);

        // Otra vez, ahora con los valores que la pestaña muestra: todo ✓ al
        // primer intento y se revela solo.
        boton.click(); boton.click();
        assert.equal(ambito.classList.contains('rp-oculto'), true);
        entradas.forEach((e, i) => escribir(ml, e, String(p.esperados(ml.window.RP_VALORES)[i]).replace('.', ',')));
        c.querySelector('.rp-comprobar').click();
        assert.ok([...c.querySelectorAll('.rp-marca')].every((m) => m.textContent === '✓ Correcto'));
        assert.equal(ambito.classList.contains('rp-oculto'), false);
        assert.match(c.querySelector('.rp-estado').textContent, /^Acertaste .+ al primer intento; .+ al primero\./);
      } finally { ml.cerrar(); }
    });
  }
});

describe('«resuelve primero» · Comparador de la Ruta 4', () => {
  let ml, c;
  before(async () => {
    ml = await abrirMercaLab({ hash: RUTA4, silenciar: true });
    c = caja(ml, 'comparador');
  });
  after(() => ml && ml.cerrar());
  const campo = (i) => c.querySelectorAll('.rp-campo input')[i];
  const marca = (i) => c.querySelectorAll('.rp-marca')[i].textContent;
  const estado = () => c.querySelector('.rp-estado').textContent;

  test('&resuelve=1 lo abre ya activo y con los resultados ocultos', () => {
    assert.equal(c.querySelector('.rp-interruptor').getAttribute('aria-pressed'), 'true');
    assert.equal(ml.document.getElementById('comparador').classList.contains('rp-oculto'), true);
    const etiquetas = [...c.querySelectorAll('.rp-campo label')].map((l) => l.textContent);
    assert.deepEqual(etiquetas, ['Precio de equilibrio después del cambio', 'Cantidad de equilibrio después del cambio']);
  });

  test('sin números no cuenta un intento', () => {
    c.querySelector('.rp-comprobar').click();
    assert.equal(estado(), 'Escribe al menos un valor antes de comprobar.');
    escribir(ml, campo(0), 'veintisiete');
    c.querySelector('.rp-comprobar').click();
    assert.equal(marca(0), 'Escribe un número, por ejemplo 1.200 o 24,5');
    assert.equal(ml.window.MercaLabResuelveUI.controles.comparador.estado().campos[0].intentos, 0);
  });

  test('✗ sin delatar el valor correcto', () => {
    escribir(ml, campo(0), '26');
    escribir(ml, campo(1), '300');
    c.querySelector('.rp-comprobar').click();
    assert.equal(marca(0), '✗ No coincide');
    assert.equal(marca(1), '✗ No coincide');
    assert.equal(campo(0).getAttribute('aria-invalid'), 'true');
    assert.doesNotMatch(c.textContent, /27|288/, 'el panel no muestra los valores correctos');
    assert.equal(c.querySelector('.rp-mostrar').hidden, true);
  });

  test('✓ dentro de la tolerancia; al acertar todo se revela con la línea de intentos', () => {
    escribir(ml, campo(0), '27,1');     // 0,37 % de diferencia: dentro del 0,5 %
    escribir(ml, campo(1), '300');
    c.querySelector('.rp-comprobar').click();
    assert.equal(marca(0), '✓ Correcto');
    assert.equal(campo(0).readOnly, true);
    assert.equal(marca(1), '✗ No coincide');
    assert.equal(c.querySelector('.rp-mostrar').hidden, false, 'segundo intento fallido: ofrece mostrar');
    assert.equal(ml.document.getElementById('comparador').classList.contains('rp-oculto'), true);
    escribir(ml, campo(1), '288');
    c.querySelector('.rp-comprobar').click();
    assert.equal(ml.document.getElementById('comparador').classList.contains('rp-oculto'), false);
    assert.equal(estado(),
      'Acertaste Precio de equilibrio después del cambio al segundo intento; Cantidad de equilibrio después del cambio al tercero. Los resultados ya están a la vista.');
  });

  test('«Copiar enlace» lleva &resuelve=1 mientras el modo está activo', async () => {
    ml.document.querySelector('#comparador .ml-enlace').click();
    await new Promise((r) => setTimeout(r, 20));
    const url = ml.portapapeles.at(-1);
    assert.equal(R.leer(url.slice(url.indexOf('#'))).valores.resuelve, true);
    c.querySelector('.rp-interruptor').click();
    assert.equal(c.querySelector('.rp-interruptor').getAttribute('aria-pressed'), 'false');
    await new Promise((r) => setTimeout(r, 2300));
    ml.document.querySelector('#comparador .ml-enlace').click();
    await new Promise((r) => setTimeout(r, 20));
    const otra = ml.portapapeles.at(-1);
    assert.equal(R.leer(otra.slice(otra.indexOf('#'))).valores.resuelve, undefined);
  });

  test('un escenario nuevo vuelve a ocultar y empieza de cero', () => {
    c.querySelector('.rp-interruptor').click();
    escribir(ml, campo(0), '27');
    c.querySelector('.rp-comprobar').click();
    assert.equal(marca(0), '✓ Correcto');
    const entrada = ml.document.getElementById('cmp_N_post');
    entrada.value = '-50';
    entrada.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
    assert.equal(marca(0), '');
    assert.equal(campo(0).value, '');
    assert.equal(ml.document.getElementById('comparador').classList.contains('rp-oculto'), true);
  });

  test('convive con el modo Evaluación y cambiar de modo no reinicia', () => {
    escribir(ml, campo(0), '1');
    c.querySelector('.rp-comprobar').click();
    ml.document.getElementById('teachingModeEval').click();
    assert.equal(ml.document.getElementById('comparador').classList.contains('rp-oculto'), true);
    assert.equal(ml.window.MercaLabResuelveUI.controles.comparador.estado().campos[0].intentos, 1);
    ml.document.getElementById('teachingModePractice').click();
    assert.equal(ml.window.MercaLabResuelveUI.controles.comparador.estado().campos[0].intentos, 1);
  });

  test('un enlace sin la bandera abre en el modo normal', async () => {
    ml.window.location.hash = '#/comparador?a=396&b=4&c=60&d=10&c1=20';
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(c.querySelector('.rp-interruptor').getAttribute('aria-pressed'), 'false');
    assert.equal(ml.document.getElementById('comparador').classList.contains('rp-oculto'), false);
  });
});

describe('«resuelve primero» · lo que no hace', () => {
  test('no guarda nada en localStorage ni en cookies', async () => {
    const ml = await abrirMercaLab({ hash: RUTA4, silenciar: true });
    try {
      // En file:// jsdom no da un localStorage usable: según la versión de
      // Node devuelve undefined (24) o lanza «not available for opaque
      // origins» (20). Por eso no se compara su contenido: se cuenta todo
      // acceso de la página a localStorage o sessionStorage tras cargar.
      const accesos = [];
      for (const nombre of ['localStorage', 'sessionStorage']) {
        Object.defineProperty(ml.window, nombre, { configurable: true, get() { accesos.push(nombre); return undefined; } });
      }
      const c = caja(ml, 'comparador');
      escribir(ml, c.querySelector('.rp-campo input'), '27');
      c.querySelector('.rp-comprobar').click();
      assert.deepEqual(accesos, []);
      assert.equal(ml.document.cookie, '');
      assert.deepEqual(ml.peticionesDeRed, []);
    } finally { ml.cerrar(); }
  });

  test('L1: la etiqueta usa los nombres de los bienes del ejemplo', async () => {
    const ml = await abrirMercaLab({ hash: '#/eleccion', silenciar: true });
    try {
      const c = caja(ml, 'eleccion');
      const nX = ml.document.querySelector('#eleccion .elec-nX').textContent;
      assert.equal(c.querySelector('.rp-campo label').textContent, 'Máximo de ' + nX);
    } finally { ml.cerrar(); }
  });

  test('con valores sin resultado, «Comprobar» lo dice y no cuenta el intento', async () => {
    const ml = await abrirMercaLab({ hash: '#/excedentes', silenciar: true });
    try {
      const c = caja(ml, 'excedentes');
      c.querySelector('.rp-interruptor').click();
      escribir(ml, c.querySelector('.rp-campo input'), '10');
      c.querySelector('.rp-comprobar').click();
      assert.equal(c.querySelector('.rp-estado').textContent,
        'Con estos valores no hay un resultado que comprobar. Revisa los parámetros de Excedentes.');
      assert.equal(ml.window.MercaLabResuelveUI.controles.excedentes.estado().campos[0].intentos, 0);
    } finally { ml.cerrar(); }
  });
});
