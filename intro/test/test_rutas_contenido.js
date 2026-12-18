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
const VECTORES = require('./fixtures/vectores_referencia_C01-C06.json');

const PUBLICADAS = [1, 2, 3, 4, 5, 6];
const BORRADORES = [7, 8, 9, 10, 11, 12, 13];

// Lo que el laboratorio todavía no lee, con la etapa de la fase 1 que lo
// agrega. Esta lista debe quedar vacía antes de cerrar la fase.
const PENDIENTES = {
  2: { ruta: 'asignacion', etapa: 12 },
  6: { claves: ['dP', 'panel'], etapa: 14 },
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

  test('rutas 1 a 6 publicadas y 7 a 13 en borrador, sin parámetros', () => {
    for (const k of PUBLICADAS) assert.equal(INTRO_ROUTES[k].estado, 'publicada', k);
    for (const k of BORRADORES) {
      const r = INTRO_ROUTES[k];
      assert.equal(r.estado, 'borrador', k);
      assert.equal(r.parametros, null);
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

  test('lo que el encargo no fija queda en null, no inventado', () => {
    for (const k of [1, 2, 3, 5, 6]) {
      assert.equal(INTRO_ROUTES[k].unidad, null, k);
      assert.equal(INTRO_ROUTES[k].rasgos_foco, null, k);
    }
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
          assert.match(url, /^#\/[a-z]+\?[A-Za-z0-9]+=-?[0-9.]+(&[A-Za-z0-9]+=-?[0-9.a-z]+)*$/);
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
            if (clave !== 'resuelve') assert.equal(leido.valores[clave], Number(valor), clave);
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
