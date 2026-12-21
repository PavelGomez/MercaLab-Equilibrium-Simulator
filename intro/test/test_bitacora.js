// Bitácora .md (intro/bitacora.js): exportar, importar, dato personal y «cómo vas» (§8.7–§8.9, §9, §12).

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const T = require('../trayectoria.js');
const B = require('../bitacora.js');
const M = require('../../shared/mercalab-model.js');
const { INTRO_ROUTES } = require('../rutas-ciclos.js');

const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const NARRACION = 'El precio sube en m porque (a − c)/(b + d) baja: "clave": sí.\n\n  Segunda línea con sangría.';

// Recorrido completo del Ciclo 4 con el código y la sesión del criterio 8 (§14).
function ciclo4() {
  const b = T.nuevoBorrador('IE27-7KQM-4RTD', 4, '2027-03-30T08:30:00-03:00');
  T.leerSituacion(b, '2027-03-30T08:31:05-03:00');
  T.fijarSesion(b, 'martes', 'K7P2');
  T.sellarPrediccion(b, { direcciones: { precio: 'sube', cantidad: 'baja' }, confianza: 'media', texto: 'Sube el precio.\nBaja la cantidad.' }, '2027-03-30T08:38:44-03:00');
  const resp = { P0: '24', Q0: '300', c1: '18', P1: '27', Q1: '288', pedido0: '12', pedido1: '11,52' };
  for (const q of INTRO_ROUTES[4].preguntas) T.intentar(b, 'formalizacion', q.id, resp[q.id], '2027-03-30T08:45:00-03:00');
  T.escribir(b, 'contraste', 'valores_leidos.P1', '27', '2027-03-30T08:50:00-03:00');
  T.escribir(b, 'contraste', 'diagnostico', 'Coincide.');
  T.escribir(b, 'narracion_primera', 'texto', NARRACION);
  T.sellarNarracion(b, '2027-03-30T09:05:00-03:00');
  T.intentar(b, 'transferencia', 'transf_P', '26'); T.intentar(b, 'transferencia', 'transf_Q', '292');
  T.escribir(b, 'transferencia', 'explicacion', 'La oferta baja menos.');
  T.escribir(b, 'salida', 'recomendacion', 'Pedir 11,52 toneladas.');
  T.escribir(b, 'salida', 'sacrificio', 'Vender menos.');
  T.escribir(b, 'salida', 'condicion_de_cambio', 'Si la helada es menor.');
  return b;
}

// Recorrido completo del Ciclo 13 con arriendo de 50, 150 o 300, según la semilla.
function ciclo13() {
  const h = (m) => `2027-06-22T10:${m}:00-04:00`;
  const b = T.nuevoBorrador('IE27-7KQM-4RTD', 13, h('00'));
  T.leerSituacion(b, h('01'));
  T.fijarSesion(b, 'martes', 'K7P2');
  T.sellarPrediccion(b, { direcciones: { abrir: 'depende', renovar: 'depende' }, confianza: 'media', texto: 'Falta saber qué se paga igual.' }, h('10'));
  const F = { 50: ['-50', '154,8', '34,8'], 150: ['-150', '54,8', '-65,2'], 300: ['-300', '-95,2', '-215,2'] }[b.parametros.valores.fijo_miles];
  ['resultado_parar', 'resultado_abrir', 'resultado_renovar'].forEach((id, i) => T.intentar(b, 'formalizacion', id, F[i], h('15')));
  T.intentar(b, 'formalizacion', 'arriendo_umbral', '84,8', h('15'));
  T.escribir(b, 'contraste', 'diagnostico', 'Coincide.');
  T.escribir(b, 'narracion_primera', 'texto', 'Mañana el arriendo se paga igual.');
  T.sellarNarracion(b, h('30'));
  T.intentar(b, 'transferencia', 'min_cvme_pesos', '853,33'); T.intentar(b, 'transferencia', 'decision_800', 'suspender');
  return b;
}

describe('exportar e importar (§8.8, §9)', () => {
  test('la versión del modelo es la de shared/mercalab-model.js', () => {
    assert.equal(B.MODELO_VERSION, M.VERSION);
  });

  test('criterio 8: el Ciclo 4 de IE27-7KQM-4RTD con K7P2 da P1 = 27, Q1 = 288 y pedidos 12 y 11,52', () => {
    const md = B.exportarMd(ciclo4(), { ahora: '2027-03-30T09:30:00-03:00' });
    const r = B.importarMd(md);
    assert.equal(r.ok, true);
    assert.equal(r.huella_ok, true);
    const d = r.datos;
    for (const k of ['schema', 'app', 'app_version', 'modelo_version', 'curso', 'codigo', 'ciclo', 'ruta_id', 'ruta_estado', 'seccion',
      'sesion', 'parametros', 'pasos', 'retroalimentacion_mostrada', 'tiempos', 'huella_archivo']) assert.ok(k in d, k);
    assert.equal('uso_ia' in d, false, 'sin revisión no hay registro de IA que declarar');
    assert.doesNotMatch(md, /abierto_en|cerrado_en/, 'solo las horas que la bitácora usa');
    assert.ok(d.pasos.formalizacion.cerrada_en);
    assert.equal(d.schema, 'mercalab-intro-bitacora/1.0');
    assert.deepEqual(d.sesion, { codigo: 'K7P2', modo: 'en_sala' });
    assert.equal(d.parametros.texto_semilla, 'IE27-7KQM-4RTD|C04|K7P2');
    assert.deepEqual(d.parametros.valores, { Ps: 24, Qs: 300, b: 4, d: 10, m: 3, s: 4 });
    assert.deepEqual(d.parametros.derivados, { a: 396, c: 60, c1: 18 }, 'solo lo que el estudiante ya ve');
    const it = Object.fromEntries(d.pasos.formalizacion.items.map((x) => [x.id, x]));
    assert.deepEqual([it.P1.intentos, it.Q1.intentos, it.pedido0.intentos, it.pedido1.intentos], [[27], [288], [12], [11.52]]);
    assert.ok(d.pasos.formalizacion.items.every((x) => x.estado === 'correcto'));
    assert.equal(d.pasos.narracion_primera.texto, NARRACION);
    const n = d.pasos.narracion_primera;
    assert.equal(n.huella_sha256, sha(`mercalab-intro|IE27-7KQM-4RTD|C04|K7P2|narracion_primera|${n.sellada_en}|${NARRACION}`));
    assert.equal(d.huella_archivo, sha(md.replace(/^huella_archivo: .*\n/m, '')));
    assert.match(md, /\n## 2 · Predicción \(sellada a las 08:38\)\n/);
    assert.equal(B.nombreArchivo(ciclo4()), 'MercaLab_Intro_C04_IE27-7KQM-4RTD.md');
  });

  test('cambiar un carácter rompe la huella; los saltos de línea de Windows no', () => {
    const md = B.exportarMd(ciclo4(), { ahora: '2027-03-30T09:30:00-03:00' });
    const r = B.importarMd(md.replace('Sube el precio', 'Sube el precio!'));
    assert.equal(r.ok, true);
    assert.equal(r.huella_ok, false);
    assert.equal(r.aviso, 'Este archivo fue modificado después de exportarse.');
    assert.equal(B.importarMd(md.replace(/\n/g, '\r\n')).huella_ok, true);
    assert.equal(B.importarMd('hola').ok, false);
  });

  test('reexportar no cambia los sellos', () => {
    const b = ciclo4();
    const d1 = B.importarMd(B.exportarMd(b, { ahora: '2027-03-30T09:30:00-03:00' })).datos;
    T.escribirRevision(b, 'Otra versión de la narración.');
    const d2 = B.importarMd(B.exportarMd(b, { ahora: '2027-04-02T20:00:00-03:00' })).datos;
    assert.deepEqual(d2.pasos.prediccion, d1.pasos.prediccion);
    assert.equal(d2.pasos.narracion_primera.huella_sha256, d1.pasos.narracion_primera.huella_sha256);
    assert.equal(d2.revision.narracion_revisada, 'Otra versión de la narración.');
    assert.equal(d2.uso_ia.declarado, '', 'con revisión, el registro sale aunque esté vacío');
    assert.ok(d2.retroalimentacion_mostrada.includes('No encontré tu registro de uso de IA completo: marca «No usé IA» o responde las cinco preguntas.'));
    assert.notEqual(d2.huella_archivo, d1.huella_archivo);
  });
});

describe('dato personal (§12)', () => {
  test('detecta un correo o un RUT, no los números del ejercicio', () => {
    const b = ciclo4();
    assert.equal(B.tieneDatoPersonal(b), false, '11,52 y 1.260 no son RUT');
    T.escribir(b, 'salida', 'cambio_en_mi_forma', 'Escríbeme a alguien@ejemplo.cl');
    assert.equal(B.tieneDatoPersonal(b), true);
    T.escribir(b, 'salida', 'cambio_en_mi_forma', 'Mi RUT es 12.345.678-5');
    assert.equal(B.tieneDatoPersonal(b), true);
    T.escribir(b, 'salida', 'cambio_en_mi_forma', 'Pedir 1.260 kilos a 11,52.');
    assert.equal(B.tieneDatoPersonal(b), false);
  });
});

describe('cómo vas (§8.7)', () => {
  test('dirección, Brier con media = 0,75, ítems al primer intento y palabras', () => {
    const r = B.importarMd(B.exportarMd(ciclo4(), { ahora: '2027-03-30T09:30:00-03:00' }));
    const x = B.resumen(r.datos, r.huella_ok);
    assert.equal(x.acierto, 1);
    assert.equal(x.brier, 0.0625);
    assert.deepEqual(x.primer_intento, { correctos: 7, total: 7 });
    assert.equal(x.palabras, T.contarPalabras(NARRACION));
    assert.match(x.explicacion, /oferta se contrae \(a la izquierda\).*mayor precio y menor cantidad transada/);
    assert.deepEqual(B.totales([x, { acierto: 0, brier: 0.9025 }, { acierto: null, brier: null }]), { comparables: 2, acertadas: 1, brier: 0.48 });
  });
});

describe('qué se esperaba en cada predicción', () => {
  const Gen = require('../generador.js');
  test('los seis ciclos explican el mecanismo; solo comparan donde la dirección es única', () => {
    const compara = {};
    for (const c of [1, 2, 3, 4, 5, 6]) {
      const r = INTRO_ROUTES[c];
      const e = B.ESPERADA[c](r.derivar(Gen.elegirParametros('0'.repeat(64), r.parametros)));
      assert.ok(e.explicacion.length > 150, `C${c}`);
      compara[c] = !!e.direcciones;
      if (!e.direcciones) assert.match(e.explicacion, /^Sin dirección que comparar: /, `C${c}`);
      if (e.direcciones) for (const [k, v] of Object.entries(e.direcciones)) {
        assert.ok(r.prediccion.variables.find((x) => x.id === k).opciones.includes(v), `C${c}.${k}`);
      }
    }
    assert.deepEqual(compara, { 1: true, 2: false, 3: false, 4: true, 5: true, 6: false });
  });
});

// Bitácoras de referencia del consolidador (tools/consolidador/tests/fixtures/).
// Si cambia la exportación, regenerarlas con REGENERAR_FIXTURES=1 npm test.
describe('bitácoras de referencia del consolidador (etapa 10b)', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const DIR = path.join(__dirname, '..', '..', 'tools', 'consolidador', 'tests', 'fixtures');
  const AHORA = '2027-03-30T09:30:00-03:00';
  const casos = {
    'C04_criterio8.md': () => ciclo4(),
    'C04_revision_sin_ia.md': () => {
      const b = ciclo4();
      T.escribirRevision(b, 'Reescribí todo: la helada contrae la oferta, sube el precio a 27 y la cantidad cae a 288 toneladas.', '2027-03-31T20:00:00-03:00');
      return b;
    },
    // Un ciclo de las fases 3 a 7, con una decisión de texto en la transferencia.
    'C13_completa.md': () => ciclo13(),
  };
  for (const [nombre, hacer] of Object.entries(casos)) {
    test(`${nombre} está al día con la exportación`, () => {
      const md = B.exportarMd(hacer(), { ahora: AHORA });
      const ruta = path.join(DIR, nombre);
      if (process.env.REGENERAR_FIXTURES) fs.writeFileSync(ruta, md);
      assert.equal(fs.readFileSync(ruta, 'utf8'), md);
    });
  }

  test('las constantes de tools/consolidador/bitacora.py calzan con las rutas', () => {
    const py = fs.readFileSync(path.join(DIR, '..', '..', 'bitacora.py'), 'utf8');
    const bloque = py.slice(py.indexOf('VARIABLES_PREDICCION = {'), py.indexOf('}', py.indexOf('VARIABLES_PREDICCION = {')));
    for (const c of [1, 2, 3, 4, 5, 6]) {
      const m = new RegExp(`\\n    ${c}: \\(([^)]*)\\)`).exec(bloque);
      const ids = m[1].split(',').map((x) => x.trim().replace(/'/g, '')).filter(Boolean);
      assert.deepEqual(ids, INTRO_ROUTES[c].prediccion.variables.map((v) => v.id), `C${c}`);
    }
    for (const q of INTRO_ROUTES[3].preguntas.filter((x) => x.esperado_fijo != null)) {
      assert.match(py, new RegExp(`'${q.id}': '${q.esperado_fijo}'`));
    }
  });
});
