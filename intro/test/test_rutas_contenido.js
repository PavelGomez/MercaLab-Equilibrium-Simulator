// INTRO_ROUTES: estructura y contenido de las 13 rutas (§8.11, Anexos A y A2).
//
// derivar() ya se prueba contra Python en test_generador.js. Aquí se prueba
// que cada ruta publicada tenga todo lo que la app necesita, que sus
// preguntas apunten a respuestas que derivar() calcula, y que su enlace al
// laboratorio lo lea MercaLab con los mismos números.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const { INTRO_ROUTES, parametrosPersonales } = require('../rutas-ciclos.js');
const Rutas = require('../../shared/mercalab-routes.js');
const { PUBLICADAS, BORRADORES, CON_ALTERNATIVA } = require('../../test/helpers/publicadas.js');
const VECTORES = { casos: [...require('./fixtures/vectores_referencia_C01-C06.json').casos, ...require('./fixtures/vectores_referencia_C07-C13.json').casos] };

// Lo que el laboratorio todavía no lee, con la etapa de la fase 1 que lo
// agrega. Esta lista debe quedar vacía antes de cerrar la fase.
const PENDIENTES = {
  6: { claves: ['dP', 'panel'], etapa: 14 },
};

// Rutas 1 a 6: ninguna muestra alternativa desde la etapa 14 (la Ruta 4 la
// quitó en la 13 y la Ruta 6 en la 14). De la 7 en adelante todas traen una
// comprobación manual por si el laboratorio no abre.

// Fichas del Volumen II (semanas 1 a 6 de la versión 1; 8 a 16 de la v2.0): unidad y rasgos foco.
const FICHAS = {
  1: [1, ['A1', 'C1']], 2: [1, ['B3', 'B4']], 3: [2, ['B1', 'A3']],
  4: [2, ['A1', 'A2', 'N1']], 5: [2, ['A2', 'A3']], 6: [2, ['A2', 'C1', 'N1']],
  7: [3, ['A1', 'B3']], 8: [3, ['A3', 'B2']], 9: [3, ['A2', 'B4', 'N1']], 10: [4, ['B2', 'B3']],
  11: [4, ['B3', 'B4', 'C1']], 12: [5, ['A1', 'A3']], 13: [5, ['A2', 'C1', 'N1']],
};

// Rasgo de cada pregunta de la formalización: el de la letra del Volumen II
// (el primero si la letra trae dos). null si el Volumen II no tiene la pregunta.
// Ruta 4: P0 y Q0 (letra a) con A2, por indicación del profesor.
const RASGOS = {
  1: { Pmax: 'A1', CO_emp: 'A2', CO_pan: 'A2', dE: 'A2', umbral_mp: 'C1', decision: 'C1' },
  2: { a: 'A1', exceso: 'A2', horas_fila: 'A2', prima_reventa: 'B2', V_precio: 'A2', V_sorteo: 'A2', perdida_sorteo: 'A2' },
  3: { noticia_dolar: null, noticia_ingreso: null, noticia_tablets: null, c1: 'B1', P1: 'A2', Q1: 'A2' },
  4: { P0: 'A2', Q0: 'A2', c1: 'A1', P1: 'A2', Q1: 'A2', pedido0: 'C1', pedido1: 'C1' },
  5: { EC0: 'A2', EP0: 'A2', P1: 'A2', Q1: 'A2', EC1: 'A2', EP1: 'A2', baja_costo: 'A2', traspaso: 'A2' },
  6: { Q0: 'A2', IT0: 'A2', eps0: 'A2', tramo: 'A2', Q1: 'A2', IT1: 'A2', dIT: 'A2', arco: 'A2' },
  // El Volumen II v2.0 no asigna rasgo a cada actividad.
  7: { co_norte: null, co_sur: null, quiebre_x: null, quiebre_y: null, extra_norte: null, extra_sur: null },
  8: { p_autarquia: null, m_libre: null, precio: null, qd: null, qo: null, importaciones: null, ec: null, ep: null, fisco: null, bs: null },
  9: { precio: null, qd: null, qo: null, cuota: null, renta: null, perdida_renta_nacional: null, perdida_renta_extranjera: null },
  10: { contratos: null, sin_contrato: null, pc_imp: null, pv_imp: null, q_imp: null, g_imp: null, bs_imp: null, pc_sub: null, pv_sub: null, q_sub: null, g_sub: null },
  11: { qm: null, qs: null, pc: null, pv: null, fisco: null, dano_final: null, mejora: null, horas: null, aporte1: null, aporte2: null, aporte3: null },
  12: { L_pmg_max: null, L_pme_max: null, L_q_max: null, L_opt: null, q_opt: null, cv: null, aporte: null, resultado: null },
  13: { resultado_parar: null, resultado_abrir: null, resultado_renovar: null, arriendo_umbral: null },
};

// Procedencia de las rutas nuevas: segunda edición de la guía y nota de estudio.
const FUENTES = {
  7: 'Volumen II v2.0, semana 8; nota U3-1 (III-B v1.1)',
  8: 'Volumen II v2.0, semana 9; nota U3-2 (III-B v1.1)',
  9: 'Volumen II v2.0, semana 10; nota U3-3 (III-B v1.1)',
  10: 'Volumen II v2.0, semana 11; nota U4-1 (III-B v1.1)',
  11: 'Volumen II v2.0, semana 12; nota U4-2 (III-B v1.1)',
  12: 'Volumen II v2.0, semana 15; nota U5-1 (III-B v1.1)',
  13: 'Volumen II v2.0, semana 16; nota U5-2 (III-B v1.1)',
};

describe('INTRO_ROUTES · estructura', () => {
  test('hay 13 rutas, con ids únicos y el ciclo de su clave', () => {
    assert.deepEqual(Object.keys(INTRO_ROUTES).map(Number), [...PUBLICADAS, ...BORRADORES]);
    const ids = Object.values(INTRO_ROUTES).map((r) => r.id);
    assert.equal(new Set(ids).size, 13);
    for (const [k, r] of Object.entries(INTRO_ROUTES)) {
      assert.equal(r.ciclo, Number(k));
      assert.match(r.id, new RegExp(`^c${String(k).padStart(2, '0')}-`));
    }
  });

  test('las rutas publicadas y las que siguen en borrador, sin parámetros', () => {
    for (const k of PUBLICADAS) assert.equal(INTRO_ROUTES[k].estado, 'publicada', k);
    for (const k of BORRADORES) {
      const r = INTRO_ROUTES[k];
      assert.equal(r.estado, 'borrador', k);
      assert.equal(r.parametros, null);
      assert.equal(r.unidad, null, k);
      assert.equal(r.rasgos_foco, null, k);
      assert.throws(() => parametrosPersonales('IE27-7KQM-4RTD', k, 'K7P2'), RangeError);
    }
  });

  test('fechas del Anexo A y disponible una semana antes (como la Ruta 4 del encargo)', () => {
    assert.equal(INTRO_ROUTES[4].disponible_desde, '2027-03-23');
    assert.equal(INTRO_ROUTES[1].fechas.martes, '2027-03-09');
    assert.equal(INTRO_ROUTES[13].fechas.miercoles, '2027-06-23');
    for (const r of Object.values(INTRO_ROUTES)) {
      const dias = (Date.parse(r.fechas.martes) - Date.parse(r.disponible_desde)) / 864e5;
      assert.equal(dias, 7, r.id);
      assert.equal((Date.parse(r.fechas.miercoles) - Date.parse(r.fechas.martes)) / 864e5, 1, r.id);
    }
  });

  test('la Ruta 4 trae lo que fija el ejemplo del encargo', () => {
    const r = INTRO_ROUTES[4];
    assert.equal(r.unidad, 2);
    assert.deepEqual(r.rasgos_foco, ['A1', 'A2', 'N1']);
    assert.equal(r.laboratorio.tab, 'comparador');
    assert.equal(r.laboratorio.resuelve_primero, true);
    assert.equal(r.preguntas.find((q) => q.id === 'P1').rasgo, 'A2');
  });

  test('unidad y rasgos foco: los de la ficha de cada semana del Volumen II', () => {
    for (const [k, [unidad, rasgos]] of Object.entries(FICHAS)) {
      assert.equal(INTRO_ROUTES[k].unidad, unidad, k);
      assert.deepEqual(INTRO_ROUTES[k].rasgos_foco, rasgos, k);
    }
  });

  test('las preguntas son las del Anexo A, con el rasgo de su letra en el Volumen II', () => {
    for (const [k, rasgos] of Object.entries(RASGOS)) {
      const r = INTRO_ROUTES[k];
      assert.deepEqual(r.preguntas.map((q) => q.id), Object.keys(rasgos), k);
      for (const q of r.preguntas) assert.equal(q.rasgo, rasgos[q.id], `${k}: ${q.id}`);
      for (const q of r.transferencia.preguntas) assert.equal(q.rasgo, null, `${k}: ${q.id}`);
    }
    // El ejemplo de bitácora del encargo (§9): P1 y Q1 de la Ruta 4 con A2.
    assert.equal(INTRO_ROUTES[4].preguntas.find((q) => q.id === 'Q1').rasgo, 'A2');
  });

  test('la predicción usa las variables y opciones que fija el Anexo A', () => {
    const opciones = (k) => INTRO_ROUTES[k].prediccion.variables.map((v) => [v.id, v.opciones || v.tipo]);
    assert.deepEqual(opciones(1), [['empanadas', ['sube', 'se mantiene', 'baja']], ['por10', 'numero']]);
    assert.deepEqual(opciones(2), [['quien', ['los que más valoran', 'los primeros', 'los que tienen suerte']], ['reventa', ['sí', 'no']]]);
    assert.deepEqual(opciones(4).map((x) => x[0]), ['precio', 'cantidad']);
    assert.deepEqual(opciones(6), [['tarifa', ['subir', 'bajar', 'depende']]]);
  });

  test('situación y predicción vienen del Volumen II', () => {
    const r = INTRO_ROUTES;
    assert.equal(r[1].situacion_titulo, 'Un horno, dos productos');
    assert.match(r[1].situacion, /^Camila y su hermano tienen una pyme en Maipú, «Horno de Barrio» \(caso ficticio\)\./);
    assert.match(r[4].situacion, /escenario hipotético\)\. La gerenta debe decidir cuánta uva pedir/);
    assert.match(r[4].prediccion.enunciado, /^Después de la helada, ¿qué pasa con el precio y con la cantidad de uva que se transa\?/);
    assert.match(r[6].prediccion.enunciado, /¿De qué depende la respuesta\? Tres líneas y tu confianza\.$/);
    for (const k of PUBLICADAS) {
      assert.ok(r[k].situacion_titulo, k);
      assert.equal(r[k].fuente_textos, FUENTES[k] || 'Volumen II, versión 1 (17-12-2026)', k);
      assert.deepEqual(r[k].sin_fuente, ['narracion.preguntas_guia', 'reglas_presencia'], k);
    }
  });

  test('Ruta 4: P* y Q* se preguntan, no se muestran; mismos diagnósticos', () => {
    const r = INTRO_ROUTES[4];
    assert.deepEqual(r.visibles.map((v) => v.clave), ['a', 'b', 'c', 'd', 'm', 's']);
    assert.deepEqual(r.preguntas.slice(0, 2).map((q) => [q.id, q.esperado, q.rasgo, q.unidad]),
      [['P0', 'P0', 'A2', 'cientos de pesos por kilo'], ['Q0', 'Q0', 'A2', 'toneladas por semana']]);
    for (const q of r.preguntas) assert.doesNotMatch(q.texto, /\{(Pstar|Qstar|P0|Q0)\}/);
    assert.deepEqual(r.diagnosticos, ['Coincide.', 'Error al despejar P (sumé b y d con signo equivocado).',
      'Calculé Q con la ecuación equivocada.', 'Moví la curva equivocada.', 'Otro (explica).']);
    assert.deepEqual(r.contraste, ['P0', 'Q0', 'P1', 'Q1']);
  });

  test('la Ruta 6 no muestra dP: decidir si subir o bajar es parte de la pregunta', () => {
    assert.deepEqual(INTRO_ROUTES[6].visibles.map((v) => v.clave), ['a', 'b', 'P0']);
  });

  test('la alternativa manual aparece solo en las rutas nuevas', () => {
    const con = PUBLICADAS.filter((k) => INTRO_ROUTES[k].alternativa);
    assert.deepEqual(con, CON_ALTERNATIVA);
  });
});

describe('INTRO_ROUTES · rutas publicadas', () => {
  for (const k of PUBLICADAS) {
    const r = INTRO_ROUTES[k];
    const casos = VECTORES.casos.filter((c) => c.ciclo === k);

    test(`ruta ${k}: tiene todo lo que usan los siete pasos`, () => {
      assert.ok(r.situacion && r.titulo);
      assert.ok(r.prediccion.enunciado && r.prediccion.variables.length > 0);
      assert.ok(r.preguntas.length > 0 && r.transferencia.preguntas.length > 0);
      assert.ok(r.narracion.consigna && r.narracion.preguntas_guia.length === 3);
      assert.ok(r.salida.consigna);
      assert.equal(r.diagnosticos[0], 'Coincide.');
      assert.equal(r.diagnosticos.at(-1), 'Otro (explica).');
      const ids = [...r.preguntas, ...r.transferencia.preguntas].map((q) => q.id);
      assert.equal(new Set(ids).size, ids.length, 'ids de pregunta repetidos');
      for (const q of [...r.preguntas, ...r.transferencia.preguntas]) {
        assert.ok(q.texto && (q.tipo === 'opcion' || q.unidad), `${q.id} sin texto o unidad`);
      }
      for (const id of r.contraste) {
        const q = r.preguntas.find((x) => x.id === id);
        assert.ok(q && q.tipo === 'numero', `contraste ${id} no es una pregunta numérica de la formalización`);
      }
    });

    test(`ruta ${k}: cada respuesta esperada existe en los ${casos.length} vectores del Anexo B`, () => {
      for (const c of casos) {
        const v = parametrosPersonales(c.codigo_ingresado, k, c.sesion_ingresada);
        for (const x of r.visibles) assert.ok(x.clave in v, `visible ${x.clave}`);
        for (const q of [...r.preguntas, ...r.transferencia.preguntas]) {
          const esperado = q.esperado_fijo ?? v[q.esperado];
          assert.ok(esperado !== undefined, `${q.id} sin respuesta esperada`);
          if (q.tipo === 'opcion') assert.ok(q.opciones.includes(esperado), `${q.id}: «${esperado}» no está entre las opciones`);
          else assert.ok(Number.isFinite(esperado.valor()), q.id);
        }
      }
    });

    test(`ruta ${k}: el enlace al laboratorio no lleva código, sesión ni texto libre`, () => {
      for (const c of casos) {
        const v = parametrosPersonales(c.codigo_ingresado, k, c.sesion_ingresada);
        for (const f of [r.url_laboratorio, r.url_laboratorio_2].filter(Boolean)) {
          const url = f(v);
          assert.doesNotMatch(url, /IE27|codigo|sesion|texto|K7P2|SIN-SESION/i);
          // Números, o una palabra de una lista cerrada (panel, instrumento…).
          assert.match(url, /^#\/[a-z]+\?[A-Za-z0-9]+=-?[0-9.a-z_]+(&[A-Za-z0-9]+=-?[0-9.a-z_]+)*$/);
          const leido = Rutas.leer(url);
          for (const [clave, valor] of new URLSearchParams(url.split('?')[1])) {
            if (!/^-?[0-9.]+$/.test(valor)) assert.equal(leido.valores[clave], valor, `${clave}=${valor} no está en la lista de la ruta`);
          }
        }
      }
    });

    test(`ruta ${k}: MercaLab lee el enlace con los mismos números`, () => {
      const pendiente = PENDIENTES[k];
      for (const c of casos) {
        const v = parametrosPersonales(c.codigo_ingresado, k, c.sesion_ingresada);
        for (const f of [r.url_laboratorio, r.url_laboratorio_2].filter(Boolean)) {
          const url = f(v);
          const leido = Rutas.leer(url);
          if (pendiente && pendiente.ruta) { assert.equal(leido.ok, false); continue; }
          assert.equal(leido.ok, true, url);
          assert.deepEqual(leido.avisos, [], url);
          const enviados = Object.fromEntries(new URLSearchParams(url.split('?')[1]));
          for (const [clave, valor] of Object.entries(enviados)) {
            if (pendiente && pendiente.claves && pendiente.claves.includes(clave)) continue;
            assert.ok(clave in leido.valores, `${url}: «${clave}» no llega al laboratorio`);
            if (/^-?[0-9.]+$/.test(valor) && clave !== 'resuelve') assert.equal(leido.valores[clave], Number(valor), clave);
            else if (clave !== 'resuelve') assert.equal(leido.valores[clave], valor, clave);
          }
        }
      }
    });
  }

  test('enlaces del ejemplo resuelto del Anexo A (código IE27-7KQM-4RTD, sesión K7P2)', () => {
    const url = (k) => INTRO_ROUTES[k].url_laboratorio(parametrosPersonales('IE27-7KQM-4RTD', k, 'K7P2'));
    assert.equal(url(1), '#/eleccion?H=42&e=30&p=120&mE=700&mP=250&pedido=240');
    assert.equal(url(2), '#/asignacion?K=12000&a=27000&b=250&p0=30&w=3');
    assert.equal(url(3), '#/comparador?a=3450&b=5&c=300&d=2&c1=230');
    assert.equal(url(4), '#/comparador?a=396&b=4&c=60&d=10&c1=18&resuelve=1');
    assert.equal(url(5), '#/excedentes?a=1080&b=40&c=-720&d=80');
    assert.equal(url(6), '#/simulador?a=3300&b=30&P=35&dP=10&panel=tramos');
  });

  test('la semana 1 deja hacer la transferencia fuera de la sesión', () => {
    assert.equal(INTRO_ROUTES[1].transferencia.autonoma, true);
  });
});

// Observaciones de la revisión de los 13 ciclos (diciembre de 2026).
test('cada dato que exige una respuesta está en la pantalla', () => {
  const q = (k, id) => INTRO_ROUTES[k].preguntas.concat(INTRO_ROUTES[k].transferencia.preguntas).find((x) => x.id === id).texto;
  assert.match(q(5, 'P1'), /aumenta el intercepto de la oferta en \(b \+ d\)·m/);
  assert.match(q(6, 'IT1_t'), /cambio de tarifa que calculaste en el paso 3/);
  for (const id of ['eps0', 'arco', 'eps_t']) assert.match(q(6, id), /con su signo/, id);
  assert.match(q(13, 'resultado_renovar'), /mismo arriendo/);
  assert.doesNotMatch(INTRO_ROUTES[2].narracion.consigna, /\bt horas/);
});
