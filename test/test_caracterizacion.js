// Pruebas de caracterización (§13 del encargo, regla 1).
//
// Fijan el comportamiento de index.html contra test/snapshot/presets.json,
// generado desde el archivo intacto antes del refactor de la fase 0.
//
// Si una de estas pruebas falla, lo que cambió es el comportamiento visible de
// MercaLab. La instantánea NO se regenera para hacerla pasar: o el cambio es un
// error que hay que arreglar, o es deliberado y se documenta en el CHANGELOG
// con el antes y el después (ver DIFERENCIAS_ACEPTADAS abajo).

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { abrirMercaLab, RAIZ } = require('./helpers/dom.js');
const Areas = require('../shared/mercalab-areas.js');
const { ESCENARIOS } = require('./helpers/escenarios.js');
const { capturar } = require('./helpers/capturar.js');
const { cifrasMalEscritas, leerCifra } = require('./helpers/cifras.js');

const INSTANTANEA = JSON.parse(
  fs.readFileSync(path.join(RAIZ, 'test', 'snapshot', 'presets.json'), 'utf8'),
);

// ── Diferencias deliberadas respecto de la instantánea ────────────
// Cada entrada necesita una razón. Cualquier otra diferencia es un fallo.
const DIFERENCIAS_ACEPTADAS = {
  // Corrección del EP con c > 0 (§5.3 del encargo). Estos dos escenarios se
  // añadieron a la instantánea justamente para dejar constancia del error.
  'excedentes/trapecio-260-4-10-6': {
    razon: 'EP con c > 0 es un trapecio, no un triángulo: ½·P·(c+Q) = ½·25·170. '
         + 'excRatios se deriva de EC/BT y EP/BT, así que se mueve por construcción.',
    soloEstos: ['excEP', 'excBT', 'excRatios'],
  },
  'imp/impuesto-trapecio-260-4-10-6': {
    razon: 'Mismo error del EP en updateImpuesto. El ΔEP pasa de −298 a −308.',
    soloEstos: ['impWelfareRow', 'impResultsBody', 'impWelfareSummary', 'impVerification'],
  },
  'imp/subsidio-trapecio-260-4-10-6': {
    razon: 'Mismo error del EP en updateImpuesto, rama del subsidio, más el '
         + 'signo del PPM en la identidad contable (ver abajo).',
    soloEstos: ['impWelfareRow', 'impResultsBody', 'impWelfareSummary', 'impVerification'],
  },
  // Segundo defecto, independiente del EP y anterior a esta fase: en la rama
  // del subsidio la identidad ΔEC + ΔEP + govFlow + PPM restaba el PPM, de modo
  // que nunca cerraba (se desviaba en 2·PPM) y la interfaz igual lo rotulaba
  // «≈ 0». Afecta a TODOS los subsidios, también con c < 0.
  'imp/subsidio-sync-ingreso_alza': {
    razon: 'Signo del PPM en la identidad contable del subsidio: −30 → 0.',
    soloEstos: ['impVerification'],
  },
  'preg/techo-trapecio-260-4-10-6': {
    razon: 'Precios regulados descompone el bienestar en áreas A/B/C y no usa '
         + 'computeSurplus: no debería cambiar. Se vigila igual.',
    soloEstos: [],
  },
};

// Diferencia aceptada en CUALQUIER escenario: fmt ya no imprime «-0».
// El cero negativo de coma flotante no significa nada para quien lee, y hacía
// que un mismo resultado se mostrara de dos formas según el camino de cálculo.
// La pestaña Comercio ya aplicaba este criterio en su fmt local.
const sinCeroNegativo = (s) =>
  typeof s === 'string' ? s.replace(/-0(?![.,]?[1-9])(?![\d])/g, '0') : s;

// Diferencia aceptada en CUALQUIER escenario: la escritura chilena de las
// cifras (§7.6.4 del encargo, fase 1). Desde la v1.2.0 la interfaz escribe
// «39,8», «10.000» y «80,0 %» donde antes escribía «39.8», «10000» y «80.0%».
// El encargo pide actualizar la instantánea «solo en el formato»; en vez de
// regenerarla, se lleva el texto de los dos lados a una misma escritura antes
// de comparar. Así la instantánea sigue siendo la de index.html intacto y la
// prueba demuestra que ningún valor cambió: si una cifra difiriera en algo más
// que su escritura, la comparación fallaría.
//   · «80,0 %» → «80,0%»  (el espacio duro antes del signo; capturar ya lo
//     convirtió en espacio simple)
//   · «10.000» → «10000»  (punto de miles: un punto seguido de tres dígitos)
//   · «39,8»   → «39.8»   (coma decimal: una coma entre dígitos)
// Se aplica a los dos lados: un «1.500» antiguo que fuera decimal quedaría
// «1500» en un lado y «1.5» en el otro, y la prueba lo detectaría.
const sinFormatoCL = (s) =>
  typeof s === 'string'
    ? s.replace(/(\d) %/g, '$1%')
        .replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1')
        .replace(/(\d),(?=\d)/g, '$1.')
    : s;

const normalizado = (s) => sinCeroNegativo(sinFormatoCL(s));

// Diferencia aceptada en la tarjeta de pérdida de eficiencia de Impuestos y
// Subsidios (§7.6.2 del encargo, fase 1). Antes decía «PPM -15»; desde la
// v1.2.0 dice «PPM 15» con el rótulo «se resta del bienestar» bajo el número,
// igual que la línea de verificación, que siempre sumó +PPM. Se quitan el
// signo y el rótulo en los dos lados: el monto debe seguir siendo el mismo.
const sinSignoDePerdida = (s) =>
  typeof s === 'string'
    ? s.replace(/(PPM|PIE)[-−]?(?=\d)/g, '$1').replace(/se resta del bienestar/g, '')
    : s;

const NORMALIZACION_POR_CAMPO = { impWelfareRow: sinSignoDePerdida };

function normalizadoCampo(id, s) {
  const propio = NORMALIZACION_POR_CAMPO[id];
  return normalizado(propio ? propio(s) : s);
}

// Los polígonos se comparan por geometría, no por la cadena `points`. Enumerar
// los mismos vértices desde otro punto de partida dibuja exactamente la misma
// figura, y eso no es una regresión. Lo que sí lo es: que cambie el conjunto de
// vértices o el área.
function canonizarPoligono(puntos) {
  if (typeof puntos !== 'string') return puntos;
  const vertices = puntos.trim().split(/\s+/)
    .map((par) => par.split(',').map(Number))
    .filter((v) => v.length === 2 && v.every(Number.isFinite));
  const area = Areas.shoelace(vertices);
  const ordenados = vertices
    .map(([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`)
    .sort()
    .join(' ');
  return `n=${vertices.length} area=${area.toFixed(6)} ${ordenados}`;
}

// Diferencia aceptada en CUALQUIER escenario: la oferta termina donde sale del
// gráfico. Antes seguía hasta el borde superior y pintaba en el borde derecho
// (x = 736) un tramo vertical que la curva no tiene. Se quitan de los dos lados
// los puntos finales sobre ese borde: el resto debe seguir idéntico.
const BORDE_DERECHO = 736;
function sinTramoDelBorde(puntos) {
  if (typeof puntos !== 'string') return puntos;
  const v = puntos.trim().split(/\s+/);
  while (v.length && Math.abs(Number(v[v.length - 1].split(',')[0]) - BORDE_DERECHO) < 1e-6) v.pop();
  return v.join(' ');
}

function canonizarGraficos(graficos) {
  const fuera = {};
  for (const id of Object.keys(graficos || {})) {
    const g = graficos[id];
    if (!g) { fuera[id] = g; continue; }
    fuera[id] = {
      polygons: (g.polygons || []).map(canonizarPoligono).sort(),
      polylines: (g.polylines || []).map(sinTramoDelBorde),
      textos: (g.textos || []).map(normalizado),
    };
  }
  return fuera;
}

function diferencias(esperado, real) {
  const fuera = [];
  for (const id of Object.keys(esperado)) {
    if (esperado[id] === real[id]) continue;
    if (normalizadoCampo(id, esperado[id]) === normalizadoCampo(id, real[id])) continue;
    fuera.push({ id, antes: esperado[id], ahora: real[id] });
  }
  return fuera;
}

describe('caracterización de los ejemplos precargados', () => {
  for (const esc of ESCENARIOS) {
    test(esc.nombre, async () => {
      const guardado = INSTANTANEA.escenarios[esc.nombre];
      assert.ok(guardado, `falta ${esc.nombre} en la instantánea; corre npm run instantanea`);

      const ml = await abrirMercaLab({ silenciar: true });
      try {
        esc.aplicar(ml);
        const ahora = capturar(ml, esc);

        assert.equal(ml.errores.length, 0,
          `la página lanzó errores: ${ml.errores.map((e) => e.message.split('\n')[0]).join(' | ')}`);
        assert.equal(ml.peticionesDeRed.length, 0,
          `la página hizo ${ml.peticionesDeRed.length} petición(es) de red`);

        // §7.6.4: ninguna cifra visible con punto decimal, en ninguna pestaña.
        const malas = cifrasMalEscritas(ml.document);
        assert.deepEqual(malas, [], 'cifras con punto decimal:\n  ' + malas.join('\n  '));

        const permitido = DIFERENCIAS_ACEPTADAS[esc.nombre];
        const cambios = diferencias(guardado.salidas, ahora.salidas);

        if (!permitido) {
          assert.deepEqual(cambios, [],
            'cambiaron salidas que debían quedar iguales:\n' +
            cambios.map((c) => `  ${c.id}\n    antes: ${c.antes}\n    ahora: ${c.ahora}`).join('\n'));
        } else {
          const ids = permitido.soloEstos ||
            Object.keys(permitido).filter((k) => k !== 'razon' && k !== 'soloEstos');
          const inesperados = cambios.filter((c) => !ids.includes(c.id));
          assert.deepEqual(inesperados, [],
            `en ${esc.nombre} solo se aceptan cambios en [${ids.join(', ')}] ` +
            `(${permitido.razon}), pero también cambiaron:\n` +
            inesperados.map((c) => `  ${c.id}\n    antes: ${c.antes}\n    ahora: ${c.ahora}`).join('\n'));
        }

        // Los polígonos y rótulos del SVG se vigilan en todos los escenarios
        // salvo donde la corrección del EP los mueve legítimamente.
        if (!permitido) {
          assert.deepEqual(
            canonizarGraficos(ahora.poligonos),
            canonizarGraficos(guardado.poligonos),
            'cambió el dibujo del gráfico');
        }

        if (guardado.visibilidad) {
          assert.deepEqual(ahora.visibilidad, guardado.visibilidad,
            'cambió qué paneles se ocultan');
        }
      } finally {
        ml.cerrar();
      }
    });
  }
});

describe('navegación: ids, alias y modo de enseñanza', () => {
  let ml;
  before(async () => { ml = await abrirMercaLab({ silenciar: true }); });
  after(() => ml && ml.cerrar());

  // Fase 1: se suman L1, L2 y L3 (§6.1 a §6.3) y la navegación por grupos
  // (§6). Los ids anteriores no cambian. Orden del DOM: la barra y después
  // los menús de Fundamentos y Mercados.
  // Fase 3: con L4, Comercio pasa a ser un grupo de dos pestañas.
  // Fases 6 y 7: L6 y L7 entran como pestañas directas de «Fallas de mercado» y «Empresa».
  const PESTANAS = ['inicio', 'externalidades', 'empresa', 'marco-teorico', 'eleccion', 'asignacion', 'flujo',
                    'simulador', 'comparador', 'excedentes', 'intervenciones', 'casos', 'cadenas', 'ventaja', 'comercio'];
  const GRUPOS = { fundamentos: ['eleccion', 'asignacion', 'flujo'],
    mercados: ['simulador', 'comparador', 'excedentes', 'intervenciones', 'casos', 'cadenas'],
    comercio: ['ventaja', 'comercio'] };

  test('las pestañas existen con sus ids, también las anteriores', () => {
    const botones = [...ml.document.querySelectorAll('.tab')].map((b) => b.dataset.target);
    assert.deepEqual(botones, PESTANAS);
    for (const id of PESTANAS) {
      assert.ok(ml.document.getElementById(id), `falta la sección ${id}`);
    }
  });

  test('activateTab activa la sección y desactiva las demás', () => {
    for (const id of PESTANAS) {
      ml.window.activateTab(id);
      const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
      assert.deepEqual(activas, [id], `activateTab('${id}')`);
      const botonesActivos = [...ml.document.querySelectorAll('.tab.active')]
        .map((b) => b.dataset.target);
      assert.deepEqual(botonesActivos, [id], `el botón de '${id}' debe quedar activo`);
    }
  });

  test('grupos (§6): cada pestaña queda a dos clics como máximo', () => {
    const barra = [...ml.document.querySelectorAll('nav[aria-label="Secciones de MercaLab"] > button')].map((b) => b.dataset.target || 'grupo:' + b.dataset.grupo);
    assert.deepEqual(barra, ['inicio', 'grupo:fundamentos', 'grupo:mercados', 'grupo:comercio', 'externalidades', 'empresa', 'marco-teorico']);
    for (const [grupo, ids] of Object.entries(GRUPOS)) {
      const g = ml.document.querySelector(`.nav-grupo[data-grupo="${grupo}"]`);
      const menu = ml.document.getElementById(g.getAttribute('aria-controls'));
      assert.equal(menu.hidden, true, `${grupo} empieza cerrado`);
      assert.deepEqual([...menu.querySelectorAll('.tab')].map((b) => b.dataset.target), ids);
      for (const id of ids) {
        g.click();
        assert.equal(g.getAttribute('aria-expanded'), 'true');
        assert.equal(menu.hidden, false);
        menu.querySelector(`.tab[data-target="${id}"]`).click();
        assert.deepEqual([...ml.document.querySelectorAll('.section.active')].map((s) => s.id), [id]);
        assert.equal(menu.hidden, true, 'el menú se cierra al elegir');
        assert.equal(g.getAttribute('aria-expanded'), 'false');
        assert.equal(g.getAttribute('aria-current'), 'true', `${grupo} marcado con ${id}`);
      }
    }
    ml.window.activateTab('inicio');
    assert.equal(ml.document.querySelectorAll('.nav-grupo[aria-current]').length, 0);
  });

  test('abrir un grupo cierra el otro; Escape cierra y devuelve el foco', () => {
    const [f, m] = ['fundamentos', 'mercados'].map((g) => ml.document.querySelector(`.nav-grupo[data-grupo="${g}"]`));
    f.click(); m.click();
    assert.equal(ml.document.getElementById('menu-fundamentos').hidden, true);
    assert.equal(ml.document.getElementById('menu-mercados').hidden, false);
    assert.equal(ml.document.activeElement.dataset.target, 'simulador', 'el foco entra al menú');
    ml.document.dispatchEvent(new ml.window.KeyboardEvent('keydown', { key: 'Escape' }));
    assert.equal(ml.document.getElementById('menu-mercados').hidden, true);
    assert.equal(ml.document.activeElement, m);
    m.click(); m.click();
    assert.equal(ml.document.getElementById('menu-mercados').hidden, true, 'un segundo clic lo cierra');
  });

  test('activateTab y los enlaces de una ruta marcan el grupo de su pestaña', () => {
    ml.window.activateTab('simulador');
    assert.equal(ml.document.querySelector('.nav-grupo[data-grupo="mercados"]').getAttribute('aria-current'), 'true');
    ml.window.goToAnchor('flujo', 'no-existe');
    assert.equal(ml.document.querySelector('.nav-grupo[data-grupo="fundamentos"]').getAttribute('aria-current'), 'true');
    assert.equal(ml.document.querySelector('.nav-grupo[data-grupo="mercados"]').getAttribute('aria-current'), null);
  });

  test('los alias antiguos redirigen a marco-teorico', () => {
    for (const alias of ['supuestos', 'politica', 'uso']) {
      ml.window.activateTab(alias);
      const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
      assert.deepEqual(activas, ['marco-teorico'], `activateTab('${alias}')`);
    }
  });

  // §7.6.1 (fase 1): la <section id="uso"> se eliminó. Nadie podía abrirla
  // (activateTab y goToAnchor ya redirigían uso a marco-teorico), dos de sus
  // instrucciones eran falsas desde la fase 0 («ábralo con doble clic», «súbalo
  // tal cual a un LMS»: index.html necesita shared/) y el profesor decidió no
  // rescatar el resto. Se mantiene la redirección para los enlaces antiguos.
  test('la sección uso ya no existe y su alias sigue funcionando', () => {
    assert.equal(ml.document.getElementById('uso'), null, 'la sección uso debía eliminarse');
    assert.equal(/Instrucciones precisas de uso/.test(ml.document.body.textContent), false);
    assert.equal(ml.document.querySelectorAll('.section').length, PESTANAS.length,
      'solo quedan las secciones de las pestañas');
    ml.window.activateTab('uso');
    const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
    assert.deepEqual(activas, ['marco-teorico']);
  });

  test('goToAnchor redirige igual y no rompe', () => {
    ml.window.goToAnchor('uso', 'caso-0');
    const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
    assert.deepEqual(activas, ['marco-teorico']);
    assert.doesNotThrow(() => ml.window.goToAnchor('casos', 'no-existe-este-ancla'));
  });

  test('un clic en el botón de pestaña hace lo mismo que activateTab', () => {
    const boton = ml.document.querySelector('.tab[data-target="excedentes"]');
    boton.click();
    const activas = [...ml.document.querySelectorAll('.section.active')].map((s) => s.id);
    assert.deepEqual(activas, ['excedentes']);
  });

  test('las subpestañas de Intervenciones siguen alternando', () => {
    const subtabs = [...ml.document.querySelectorAll('.subtab')].map((b) => b.dataset.subtarget);
    assert.deepEqual(subtabs, ['preg-panel', 'imp-panel', 'ext-panel', 'bp-panel', 'ci-panel', 'ins-panel']);
    ml.document.querySelector('.subtab[data-subtarget="imp-panel"]').click();
    assert.ok(ml.document.getElementById('imp-panel').classList.contains('active'));
    assert.equal(ml.document.getElementById('preg-panel').classList.contains('active'), false);
    assert.ok(ml.document.getElementById('ci-panel').classList.contains('active'), 'las de Comercio no se mueven');
  });

  test('el modo Práctica vuelve a mostrar lo que Evaluación oculta', () => {
    ml.window.applyCase('ingreso_alza');
    ml.window.applyTeachingMode('evaluation');
    assert.equal(ml.document.getElementById('caseActiveInterp').style.display, 'none');
    ml.window.applyTeachingMode('practice');
    assert.notEqual(ml.document.getElementById('caseActiveInterp').style.display, 'none');
    assert.match(ml.document.getElementById('teachingModeLabel').textContent, /práctica/i);
  });
});

describe('los tres botones «Sincronizar con Simulador»', () => {
  // El encargo (§2) dice que hay uno, en Intervenciones. Hay tres, y los tres
  // destinos están en forma directa, así que copian A, B, C, D sin convertir.
  const DESTINOS = [
    { fn: 'syncToExcedentes', campos: ['exc_A', 'exc_B', 'exc_C', 'exc_D'] },
    { fn: 'syncToIntPreg', campos: ['preg_A', 'preg_B', 'preg_C', 'preg_D'] },
    { fn: 'syncToIntImp', campos: ['imp_A', 'imp_B', 'imp_C', 'imp_D'] },
  ];

  for (const { fn, campos } of DESTINOS) {
    test(`${fn} copia el mercado del Simulador`, async () => {
      const ml = await abrirMercaLab({ silenciar: true });
      try {
        ml.document.getElementById('sim_reset').click();
        const p = ml.window.readParams('sim');
        const m = ml.window.computeMarket(p);
        ml.window[fn]();
        const leidos = campos.map((id) => parseFloat(ml.document.getElementById(id).value));
        const esperados = [m.A, m.B, m.C, m.D];
        for (let i = 0; i < 4; i++) {
          assert.ok(Math.abs(leidos[i] - esperados[i]) < 1e-6,
            `${campos[i]}: se esperaba ${esperados[i]} y se obtuvo ${leidos[i]}`);
        }
      } finally {
        ml.cerrar();
      }
    });
  }
});

describe('regla 2: sin red y sin terceros', () => {
  test('cargar la página no hace ninguna petición de red', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      assert.deepEqual(ml.peticionesDeRed, []);
      assert.equal(ml.errores.length, 0);
    } finally {
      ml.cerrar();
    }
  });

  test('no hay ningún recurso externo en el HTML', () => {
    const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
    const externos = html.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+/gi) || [];
    const noEnlaces = externos.filter((u) => /src\s*=/i.test(u));
    assert.deepEqual(noEnlaces, [],
      `hay recursos externos cargados: ${noEnlaces.join(', ')}`);
  });

  test('el modelo compartido se carga antes del código propio', () => {
    const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
    const posAreas = html.indexOf('shared/mercalab-areas.js');
    const posModelo = html.indexOf('shared/mercalab-model.js');
    const posComputeMarket = html.indexOf('function computeMarket');
    assert.ok(posAreas > 0, 'falta el <script src> de mercalab-areas.js');
    assert.ok(posModelo > posAreas, 'mercalab-model.js debe ir después de mercalab-areas.js');
    assert.ok(posComputeMarket > posModelo, 'el código propio debe ir después de shared/');
  });
});

describe('corrección del EP con c > 0 (§5.3): valores correctos, no solo distintos', () => {
  // Las diferencias aceptadas de arriba dicen «esto puede cambiar». Estas
  // pruebas dicen «y tiene que cambiar a ESTO».
  const RECTAS = { A: 260, B: 4, C: 10, D: 6 };  // Qd = 260 − 4P, Qo = 10 + 6P

  test('Excedentes: EC 3.200, EP 2.125 (antes 2.000), BT 5.325', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      for (const k of ['A', 'B', 'C', 'D']) {
        const el = ml.document.getElementById('exc_' + k);
        el.value = String(RECTAS[k]);
        el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
      }
      const leer = (id) => ml.document.getElementById(id).textContent.trim();
      assert.equal(leer('excP'), '25');
      assert.equal(leer('excQ'), '160');
      // Con punto de miles desde la v1.2.0 (§7.6.4); los valores no cambian.
      assert.equal(leer('excEC'), '3.200');
      assert.equal(leer('excEP'), '2.125', 'EP debe ser el trapecio ½·25·(10+160)');
      assert.equal(leer('excBT'), '5.325');
    } finally {
      ml.cerrar();
    }
  });

  test('el modelo y la interfaz dan el mismo EP', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const M = require('../shared/mercalab-model.js');
      const delModelo = M.excedentes({ a: 260, b: 4, c: 10, d: 6 });
      const m = { A: 260, B: 4, C: 10, D: 6, eqP: 25, eqQ: 160 };
      const deLaInterfaz = ml.window.computeSurplus(m);
      assert.ok(Math.abs(delModelo.EP - deLaInterfaz.EP) < 1e-9,
        `modelo ${delModelo.EP} vs interfaz ${deLaInterfaz.EP}`);
      assert.ok(Math.abs(delModelo.EC - deLaInterfaz.EC) < 1e-9,
        `modelo ${delModelo.EC} vs interfaz ${deLaInterfaz.EC}`);
    } finally {
      ml.cerrar();
    }
  });

  test('Impuestos: ΔEP pasa de −298 a −308 y la identidad contable cierra', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      for (const k of ['A', 'B', 'C', 'D']) {
        const el = ml.document.getElementById('imp_' + k);
        el.value = String(RECTAS[k]);
        el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
      }
      ml.document.getElementById('imp_type_tax').click();
      const monto = ml.document.getElementById('imp_amount');
      monto.value = '5';
      monto.dispatchEvent(new ml.window.Event('input', { bubbles: true }));

      const fila = ml.document.getElementById('impWelfareRow').textContent;
      assert.match(fila, /ΔEC-462/, 'ΔEC no cambia: el EC nunca estuvo mal');
      assert.match(fila, /ΔEP-308/, 'ΔEP corregido (antes −298)');

      const ver = ml.document.getElementById('impVerification').textContent;
      assert.match(ver, /=\s*0\s*\(≈ 0\)/,
        `la identidad ΔEC+ΔEP+Recaud.+PPM debe cerrar en 0; dice: ${ver}`);
    } finally {
      ml.cerrar();
    }
  });
});

describe('la identidad contable de Impuestos y Subsidios cierra en cero', () => {
  // ΔEC + ΔEP + (recaudación o −costo fiscal) + pérdida de eficiencia = 0,
  // con la pérdida POSITIVA en los dos casos. Antes la rama del subsidio la
  // restaba y la identidad se desviaba en 2·PPM sin que la interfaz lo dijera.
  const COMBINACIONES = [
    { rectas: { A: 260, B: 4, C: 10, D: 6 }, tipo: 'tax', monto: 5 },
    { rectas: { A: 260, B: 4, C: 10, D: 6 }, tipo: 'sub', monto: 5 },
    { rectas: { A: 120, B: 1, C: -30, D: 2 }, tipo: 'tax', monto: 6 },
    { rectas: { A: 120, B: 1, C: -30, D: 2 }, tipo: 'sub', monto: 6 },
    { rectas: { A: 500, B: 5, C: 50, D: 5 }, tipo: 'tax', monto: 10 },
    { rectas: { A: 500, B: 5, C: 50, D: 5 }, tipo: 'sub', monto: 10 },
  ];

  for (const { rectas, tipo, monto } of COMBINACIONES) {
    const etiqueta = `${tipo === 'tax' ? 'impuesto' : 'subsidio'} ${monto} · ` +
                     `A=${rectas.A} B=${rectas.B} C=${rectas.C} D=${rectas.D}`;
    test(etiqueta, async () => {
      const ml = await abrirMercaLab({ silenciar: true });
      try {
        for (const k of ['A', 'B', 'C', 'D']) {
          const el = ml.document.getElementById('imp_' + k);
          el.value = String(rectas[k]);
          el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
        }
        ml.document.getElementById('imp_type_' + tipo).click();
        const el = ml.document.getElementById('imp_amount');
        el.value = String(monto);
        el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));

        const ver = ml.document.getElementById('impVerification').textContent;
        assert.match(ver, /=\s*0\s*\(≈ 0\)$/,
          `la identidad debe cerrar en 0; dice: ${ver}`);
      } finally {
        ml.cerrar();
      }
    });
  }
});

describe('tarjeta PPM/PIE: positiva e igual a la verificación (§7.6.2)', () => {
  // La tarjeta de la pérdida de eficiencia muestra el monto positivo con el
  // rótulo «se resta del bienestar», y ese monto es el mismo término que suma
  // la línea de verificación. Antes la tarjeta decía −PPM y la línea +PPM.
  const DE_IMPUESTOS = ESCENARIOS.filter((e) => e.nombre.startsWith('imp/') && e.nombre !== 'imp/vacio');

  test('hay escenarios precargados de Impuestos y Subsidios que revisar', () => {
    assert.ok(DE_IMPUESTOS.length >= 5, `solo ${DE_IMPUESTOS.length}`);
  });

  for (const esc of DE_IMPUESTOS) {
    test(esc.nombre, async () => {
      const ml = await abrirMercaLab({ silenciar: true });
      try {
        esc.aplicar(ml);
        const tarjeta = ml.document.querySelector('#impWelfareRow .welfare-kpi.loss');
        assert.ok(tarjeta, 'falta la tarjeta de la pérdida de eficiencia');
        const enTarjeta = tarjeta.querySelector('.value').textContent.trim();
        assert.equal(tarjeta.querySelector('.kpi-rotulo').textContent.trim(),
          'se resta del bienestar');

        // «Verificación: … + 15 = 0 (≈ 0)»: el término justo antes del «=» final.
        const ver = ml.document.getElementById('impVerification').textContent;
        const m = ver.match(/\+\s*(\S+)\s*=\s*\S+\s*\(≈ 0\)\s*$/);
        assert.ok(m, `no se encontró el término PPM en: ${ver}`);

        assert.equal(enTarjeta, m[1], 'la tarjeta y la verificación deben decir lo mismo');
        const valor = leerCifra(enTarjeta);
        assert.ok(Number.isFinite(valor) && valor >= 0, `la tarjeta dice ${enTarjeta}`);
      } finally {
        ml.cerrar();
      }
    });
  }
});

describe('aviso cuando falta shared/', () => {
  test('el aviso existe y arranca oculto', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const aviso = ml.document.getElementById('sharedMissing');
      assert.ok(aviso, 'falta el aviso #sharedMissing');
      assert.equal(aviso.style.display, 'none', 'con shared/ cargado debe estar oculto');
      assert.equal(aviso.getAttribute('role'), 'alert');
      assert.equal(ml.window.MERCALAB_SHARED_OK, true);
    } finally {
      ml.cerrar();
    }
  });

  test('con index.html suelto: avisa, no muestra cifras y esconde los botones', async () => {
    // Reproduce el caso que el aviso existe para cubrir: alguien descarga solo
    // el archivo HTML, sin la carpeta shared/. Se copia index.html a un
    // directorio temporal vacío y se carga desde ahí.
    const os = require('node:os');
    const { pathToFileURL } = require('node:url');
    const { JSDOM, VirtualConsole } = require('jsdom');

    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'mercalab-suelto-'));
    const copia = path.join(carpeta, 'index.html');
    fs.copyFileSync(path.join(RAIZ, 'index.html'), copia);

    const consola = new VirtualConsole();   // silencia los 404 esperados de shared/
    const dom = new JSDOM(fs.readFileSync(copia, 'utf8'), {
      url: pathToFileURL(copia).href,
      runScripts: 'dangerously',
      resources: 'usable',
      virtualConsole: consola,
      beforeParse(window) {
        window.scrollTo = () => {};
        window.Element.prototype.scrollIntoView = function () {};
      },
    });

    try {
      await new Promise((r) => {
        if (dom.window.document.readyState === 'complete') return r();
        dom.window.addEventListener('load', r);
        setTimeout(r, 5000);
      });
      const d = dom.window.document;

      assert.equal(dom.window.MERCALAB_SHARED_OK, false,
        'sin shared/ el guardián debe marcar que falta');
      assert.equal(d.getElementById('sharedMissing').style.display, 'block',
        'el aviso tiene que verse');
      assert.match(d.getElementById('sharedMissing').textContent, /carpeta completa/);

      // Ninguna cifra: preferimos no mostrar nada antes que una cifra equivocada.
      for (const id of ['simP', 'simQ', 'simEC', 'simEP', 'simBT']) {
        assert.equal(d.getElementById(id).textContent.trim(), '—',
          `${id} debía quedar en «—»`);
      }

      // Y ningún botón que no funcionaría (regla 10: sin funciones fantasma).
      const visibles = [...d.querySelectorAll('.ml-enlace')]
        .filter((b) => b.style.display !== 'none');
      assert.deepEqual(visibles, [], 'los botones «Copiar enlace» deben ocultarse');
    } finally {
      dom.window.close();
      fs.rmSync(carpeta, { recursive: true, force: true });
    }
  });
});
