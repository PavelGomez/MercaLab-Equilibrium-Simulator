// Inventario de los ejemplos precargados de MercaLab.
//
// Esta lista es el contrato de las pruebas de caracterización: cada entrada
// describe cómo llevar la página a un estado concreto y qué salidas visibles
// hay que leer en ese estado. La instantánea (test/snapshot/presets.json) se
// genera con esto desde index.html intacto, antes de cualquier refactor.
//
// No se incluye ninguna cifra esperada aquí a propósito: los valores viven en
// la instantánea, generada desde el código, no escritos a mano.

// ── Salidas por pestaña ───────────────────────────────────────────
const SALIDAS = {
  inicio: ['baseDemandEq', 'baseSupplyEq', 'baseP', 'baseQ'],

  simulador: [
    'simWarning', 'simDemandEq', 'simSupplyEq', 'simP', 'simQ',
    'simEvalWarning', 'simDomainRow',
    'simEpd', 'simEpdClass', 'simEid', 'simEidClass',
    'simEcdS', 'simEcdSClass', 'simEcdC', 'simEcdCClass',
    'simEpo', 'simEpoClass',
    'simEC', 'simEP', 'simBT', 'simFormula',
    'simElastInterp', 'simElastApplied',
    'simMechanismPanel', 'simRespecPanel',
    'caseActiveTitle', 'caseActiveContext', 'caseActiveInterp',
  ],

  comparador: [
    'cmpWarning',
    'cmpDemandBase', 'cmpSupplyBase', 'cmpEqBase',
    'cmpDemandPost', 'cmpSupplyPost', 'cmpEqPost',
    'cmpDeltaP', 'cmpDeltaQ',
    'cmpEC0', 'cmpEC1', 'cmpDeltaEC',
    'cmpEP0', 'cmpEP1', 'cmpDeltaEP',
    'cmpDeltaBT',
    'cmpEpd0', 'cmpEpd1', 'cmpEpdD',
    'cmpEid0', 'cmpEid1', 'cmpEidD',
    'cmpEcdS0', 'cmpEcdS1', 'cmpEcdSD',
    'cmpEcdC0', 'cmpEcdC1', 'cmpEcdCD',
    'cmpEpo0', 'cmpEpo1', 'cmpEpoD',
  ],

  casos: ['caseCards'],

  'marco-teorico': [
    'caso-tabaco', 'caso-salario-minimo',
    'caso-subsidio-diesel', 'caso-control-precios-pan',
    'especificacion-calibracion',
  ],

  excedentes: [
    'excWarning', 'excDemandEq', 'excSupplyEq',
    'excP', 'excQ', 'excEC', 'excEP', 'excBT', 'excRatios',
    // Añadidos tras la fase 0: la fórmula mostrada y los textos que describen
    // el área. No tienen base en la instantánea porque antes no tenían id; los
    // fija test_textos_ep.js con aserciones explícitas.
    'excFormula', 'excLegend', 'excFooter', 'excConceptoEP',
  ],

  preg: [
    'pregPregLabel', 'pregNoEqWarn', 'pregNoEffect',
    'pregResultsBody', 'pregWelfareRow', 'pregWelfareSummary', 'pregFootnote',
  ],

  imp: [
    'impAmountLabel', 'impNoEqWarn',
    'impResultsBody', 'impWelfareRow', 'impWelfareSummary',
    'impVerification', 'impFootnote',
  ],

  comercio: [
    'ci_eqforms', 'ci_badges', 'ci_autarky', 'ci_domestic',
    'ci_chartTitle', 'ci_kPd', 'ci_kFlowL', 'ci_kFlow', 'ci_kRev',
    'ci_thead', 'ci_tbody', 'ci_verdict',
  ],
};

// Gráficos cuyos polígonos se capturan (para test_areas.js y para detectar
// regresiones de dibujo).
const GRAFICOS = {
  simulador: ['simChart'],
  comparador: ['cmpChart'],
  casos: ['exampleChart'],
  excedentes: ['excChart'],
  preg: ['pregChart'],
  imp: ['impChart'],
  comercio: ['ci_chart'],
};

// ── Acciones reutilizables ────────────────────────────────────────
const clic = (ml, sel) => {
  const el = typeof sel === 'string' ? ml.document.querySelector(sel) : sel;
  if (!el) throw new Error('No existe el control ' + sel);
  el.click();
};

const escribir = (ml, id, v) => {
  const el = ml.document.getElementById(id);
  if (!el) throw new Error('No existe el campo ' + id);
  el.value = String(v);
  el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
};

const caso = (ml, id) => ml.window.applyCase(id);

// ── Escenarios ────────────────────────────────────────────────────
// `pestanas` enumera de qué pestañas leer salidas en ese escenario.
const ESCENARIOS = [
  // Inicio: panel estático de referencia.
  { nombre: 'inicio/carga', pestanas: ['inicio'], aplicar: () => {} },

  // ── Simulador ──
  {
    nombre: 'simulador/defectos',
    pestanas: ['simulador'],
    aplicar: (ml) => clic(ml, '#sim_reset'),
  },
  {
    nombre: 'simulador/defectos+evalP',
    pestanas: ['simulador'],
    aplicar: (ml) => { clic(ml, '#sim_reset'); escribir(ml, 'simEvalP', 9000); },
  },
  {
    nombre: 'simulador/caso-ingreso_alza',
    pestanas: ['simulador', 'comparador'],
    aplicar: (ml) => caso(ml, 'ingreso_alza'),
  },
  {
    nombre: 'simulador/caso-insumo_alza',
    pestanas: ['simulador', 'comparador'],
    aplicar: (ml) => caso(ml, 'insumo_alza'),
  },
  {
    // Modo Evaluación: oculta interpretaciones. Se captura para fijar qué se
    // esconde y qué no.
    nombre: 'simulador/caso-ingreso_alza+evaluacion',
    pestanas: ['simulador'],
    aplicar: (ml) => { caso(ml, 'ingreso_alza'); ml.window.applyTeachingMode('evaluation'); },
    visibilidad: ['caseActiveInterp', 'simMechanismPanel', 'simRespecPanel', 'simElastInterp'],
  },

  // ── Comparador ──
  {
    nombre: 'comparador/defectos',
    pestanas: ['comparador'],
    aplicar: (ml) => clic(ml, '#cmp_reset'),
  },

  // ── Casos y contenido estático ──
  { nombre: 'casos/carga', pestanas: ['casos'], aplicar: () => {} },
  { nombre: 'marco-teorico/carga', pestanas: ['marco-teorico'], aplicar: () => {} },

  // ── Cadenas: dos casos, contenido inyectado sin ids ──
  {
    nombre: 'cadenas/tuberia-ucrania',
    pestanas: [],
    textoDeSeccion: 'cadenas',
    aplicar: (ml) => clic(ml, '.ml-cadenas__btn[data-caso="tuberia-ucrania"]'),
  },
  {
    nombre: 'cadenas/valvula-crudo-ruso',
    pestanas: [],
    textoDeSeccion: 'cadenas',
    aplicar: (ml) => clic(ml, '.ml-cadenas__btn[data-caso="valvula-crudo-ruso"]'),
  },

  // ── Excedentes ──
  {
    nombre: 'excedentes/vacio',
    pestanas: ['excedentes'],
    aplicar: () => {},
  },
  {
    nombre: 'excedentes/manual-120-1-m30-2',
    pestanas: ['excedentes'],
    aplicar: (ml) => {
      escribir(ml, 'exc_A', 120); escribir(ml, 'exc_B', 1);
      escribir(ml, 'exc_C', -30); escribir(ml, 'exc_D', 2);
    },
  },
  {
    // Caso obligatorio del §5.3 del encargo: c > 0, donde el EP actual
    // subestima (2.000 en vez de 2.125). Se captura el valor de HOY.
    nombre: 'excedentes/trapecio-260-4-10-6',
    pestanas: ['excedentes'],
    aplicar: (ml) => {
      escribir(ml, 'exc_A', 260); escribir(ml, 'exc_B', 4);
      escribir(ml, 'exc_C', 10); escribir(ml, 'exc_D', 6);
    },
  },
  {
    nombre: 'excedentes/sync-defectos',
    pestanas: ['excedentes'],
    aplicar: (ml) => { clic(ml, '#sim_reset'); ml.window.syncToExcedentes(); },
  },
  {
    nombre: 'excedentes/sync-ingreso_alza',
    pestanas: ['excedentes'],
    aplicar: (ml) => { caso(ml, 'ingreso_alza'); ml.window.syncToExcedentes(); },
  },
  {
    nombre: 'excedentes/sync-insumo_alza',
    pestanas: ['excedentes'],
    aplicar: (ml) => { caso(ml, 'insumo_alza'); ml.window.syncToExcedentes(); },
  },

  // ── Intervenciones · precios regulados ──
  {
    nombre: 'preg/vacio',
    pestanas: ['preg'],
    aplicar: () => {},
  },
  {
    nombre: 'preg/techo-sync-ingreso_alza',
    pestanas: ['preg'],
    aplicar: (ml) => {
      caso(ml, 'ingreso_alza'); ml.window.syncToIntPreg();
      clic(ml, '#preg_type_max'); escribir(ml, 'preg_Preg', 30);
    },
  },
  {
    nombre: 'preg/piso-sync-ingreso_alza',
    pestanas: ['preg'],
    aplicar: (ml) => {
      caso(ml, 'ingreso_alza'); ml.window.syncToIntPreg();
      clic(ml, '#preg_type_min'); escribir(ml, 'preg_Preg', 60);
    },
  },
  {
    nombre: 'preg/piso-sin-conocer-demanda',
    pestanas: ['preg'],
    aplicar: (ml) => {
      caso(ml, 'ingreso_alza'); ml.window.syncToIntPreg();
      clic(ml, '#preg_type_min'); escribir(ml, 'preg_Preg', 60);
      clic(ml, '#preg_knows_no');
    },
  },
  {
    nombre: 'preg/techo-manual-120-1-m30-2',
    pestanas: ['preg'],
    aplicar: (ml) => {
      escribir(ml, 'preg_A', 120); escribir(ml, 'preg_B', 1);
      escribir(ml, 'preg_C', -30); escribir(ml, 'preg_D', 2);
      clic(ml, '#preg_type_max'); escribir(ml, 'preg_Preg', 40);
    },
  },
  {
    // c > 0: el caso donde el EP de hoy está mal. Precio máximo.
    nombre: 'preg/techo-trapecio-260-4-10-6',
    pestanas: ['preg'],
    aplicar: (ml) => {
      escribir(ml, 'preg_A', 260); escribir(ml, 'preg_B', 4);
      escribir(ml, 'preg_C', 10); escribir(ml, 'preg_D', 6);
      clic(ml, '#preg_type_max'); escribir(ml, 'preg_Preg', 20);
    },
  },

  // ── Intervenciones · impuestos y subsidios ──
  {
    nombre: 'imp/vacio',
    pestanas: ['imp'],
    aplicar: () => {},
  },
  {
    nombre: 'imp/impuesto-sync-ingreso_alza',
    pestanas: ['imp'],
    aplicar: (ml) => {
      caso(ml, 'ingreso_alza'); ml.window.syncToIntImp();
      clic(ml, '#imp_type_tax'); escribir(ml, 'imp_amount', 5);
    },
  },
  {
    nombre: 'imp/subsidio-sync-ingreso_alza',
    pestanas: ['imp'],
    aplicar: (ml) => {
      caso(ml, 'ingreso_alza'); ml.window.syncToIntImp();
      clic(ml, '#imp_type_sub'); escribir(ml, 'imp_amount', 5);
    },
  },
  {
    nombre: 'imp/impuesto-manual-120-1-m30-2',
    pestanas: ['imp'],
    aplicar: (ml) => {
      escribir(ml, 'imp_A', 120); escribir(ml, 'imp_B', 1);
      escribir(ml, 'imp_C', -30); escribir(ml, 'imp_D', 2);
      clic(ml, '#imp_type_tax'); escribir(ml, 'imp_amount', 6);
    },
  },
  {
    // c > 0: aquí el ΔEP de hoy está mal en ½·C·(Qt − Q*). Es el segundo
    // sitio del bug, el que el encargo no menciona.
    nombre: 'imp/impuesto-trapecio-260-4-10-6',
    pestanas: ['imp'],
    aplicar: (ml) => {
      escribir(ml, 'imp_A', 260); escribir(ml, 'imp_B', 4);
      escribir(ml, 'imp_C', 10); escribir(ml, 'imp_D', 6);
      clic(ml, '#imp_type_tax'); escribir(ml, 'imp_amount', 5);
    },
  },
  {
    nombre: 'imp/subsidio-trapecio-260-4-10-6',
    pestanas: ['imp'],
    aplicar: (ml) => {
      escribir(ml, 'imp_A', 260); escribir(ml, 'imp_B', 4);
      escribir(ml, 'imp_C', 10); escribir(ml, 'imp_D', 6);
      clic(ml, '#imp_type_sub'); escribir(ml, 'imp_amount', 5);
    },
  },

  // ── Comercio internacional ──
  {
    nombre: 'comercio/defectos',
    pestanas: ['comercio'],
    aplicar: (ml) => clic(ml, '#ci_reset'),
  },
  ...['imp', 'exp', 'partial', 'prohib'].map((p) => ({
    nombre: 'comercio/preset-' + p,
    pestanas: ['comercio'],
    aplicar: (ml) => clic(ml, '#comercio .presets button[data-p="' + p + '"]'),
  })),
];

module.exports = { ESCENARIOS, SALIDAS, GRAFICOS, clic, escribir, caso };
