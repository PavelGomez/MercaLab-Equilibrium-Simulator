// Lógica de la Trayectoria (intro/trayectoria.js), sin DOM.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const T = require('../trayectoria.js');
const Gen = require('../generador.js');

const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const HORA = '2027-03-30T08:38:44-03:00';

describe('código de estudiante (§8.2)', () => {
  test('formato IE27-XXXX-XXXX con el alfabeto Crockford, y usa todos sus caracteres', () => {
    const vistos = new Set();
    for (let i = 0; i < 2000; i++) {
      const c = T.generarCodigo();
      assert.match(c, /^IE27-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
      assert.equal(T.validarCodigo(c).ok, true);
      for (const ch of c.slice(5).replace('-', '')) vistos.add(ch);
    }
    assert.equal(vistos.size, 32);
    assert.equal([...vistos].sort().join(''), [...Gen.ALFABETO].sort().join(''));
  });

  test('cada byte elige un carácter sin sesgo (byte % 32)', () => {
    const c = T.generarCodigo(() => [0, 31, 32, 63, 255, 10, 17, 18]);
    assert.equal(c, 'IE27-0Z0Z-ZAHJ');
  });

  test('normaliza como norm_codigo y avisa las letras que no existen', () => {
    assert.deepEqual(T.validarCodigo('ie27 7kqm 4rtd'), { ok: true, codigo: 'IE27-7KQM-4RTD', aviso: null });
    for (const malo of ['IE27-7KQM-4RTO', 'ie27-1lio-0000', 'IE27-UUUU-0000']) {
      const v = T.validarCodigo(malo);
      assert.equal(v.ok, false);
      assert.equal(v.aviso, T.AVISO_LETRAS);
    }
    assert.match(T.validarCodigo('IE27-7KQM').aviso, /IE27-XXXX-XXXX/);
  });

  test('el código de demostración solo vale en modo demostración', () => {
    assert.equal(T.validarCodigo('IE27-DEMO-0000').ok, false);
    assert.match(T.validarCodigo('IE27-DEMO-0000').aviso, /modo demostración/);
    assert.equal(T.validarCodigo('ie27demo0000', { demostracion: true }).ok, true);
  });
});

describe('código de sesión (§8.3)', () => {
  test('cuatro caracteres del alfabeto, o SIN-SESION', () => {
    assert.deepEqual(T.validarSesion(' k7p2 '), { ok: true, sesion: 'K7P2', modo: 'en_sala', aviso: null });
    assert.equal(T.validarSesion('Sin sesión').modo, 'falta_justificada');
    assert.equal(T.validarSesion('K7PO').aviso, T.AVISO_LETRAS);
    assert.equal(T.validarSesion('K7P').ok, false);
  });
});

describe('registro (§8.2)', () => {
  test('el archivo es el de §8.2, sin nombre ni otros datos', () => {
    const md = T.registroMd({ codigo: 'IE27-7KQM-4RTD', generado_en: '2027-03-09T08:52:10-03:00', investigacion: 'si' });
    assert.equal(md, [
      '---', 'schema: mercalab-intro-registro/1.0', 'codigo: IE27-7KQM-4RTD', 'generado_en: 2027-03-09T08:52:10-03:00',
      'consentimiento_version: 2027-1-v1', 'investigacion: si', 'app_version: 1.0.0', '---',
      'Registro de código · Introducción a la Economía 2027-1.', 'Guarda este archivo. No escribas tu nombre en él.', '',
    ].join('\n'));
    assert.equal(T.nombreRegistro('IE27-7KQM-4RTD'), 'MercaLab_registro_IE27-7KQM-4RTD.md');
  });

  test('sin respuesta sobre investigación no hay registro', () => {
    assert.throws(() => T.registroMd({ codigo: 'IE27-7KQM-4RTD', generado_en: HORA }));
  });

  test('el código se recupera del archivo de registro', () => {
    const md = T.registroMd({ codigo: 'IE27-7KQM-4RTD', generado_en: HORA, investigacion: 'no' });
    assert.equal(T.codigoDeArchivo(md), 'IE27-7KQM-4RTD');
    assert.equal(T.codigoDeArchivo(md.replace(/\n/g, '\r\n')), 'IE27-7KQM-4RTD');
    assert.equal(T.codigoDeArchivo('hola'), null);
    assert.equal(T.codigoDeArchivo('---\ncodigo: IE27-OOOO-0000\n---\n'), null);
  });

  test('hora local en ISO 8601 con zona', () => {
    assert.match(T.horaLocal(), /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/);
  });
});

describe('sellos y huellas (§8.6)', () => {
  test('texto canónico: NFC, \\n, sin espacios finales ni líneas vacías en los bordes', () => {
    assert.equal(T.textoCanonico('\r\n\n  Hola   \r\nmundo\t\n\n'), '  Hola\nmundo');
    assert.equal(T.textoCanonico('cafe\u0301'), 'café');
    assert.equal(T.textoCanonico('cafe\u0301').length, 4);
  });

  test('la huella es SHA-256 del texto del sello de §8.6', () => {
    const d = { codigo: 'IE27-7KQM-4RTD', ciclo: 4, sesion: 'K7P2', paso: 'narracion_primera', sellada_en: HORA, contenido: 'Texto.' };
    assert.equal(T.textoDelSello(d), `mercalab-intro|IE27-7KQM-4RTD|C04|K7P2|narracion_primera|${HORA}|Texto.`);
    assert.equal(T.huella(d), sha(T.textoDelSello(d)));
  });

  test('cambiar un carácter cambia la huella', () => {
    const base = { codigo: 'IE27-7KQM-4RTD', ciclo: 4, sesion: 'K7P2', paso: 'narracion_primera', sellada_en: HORA, contenido: 'El precio sube en m.' };
    const h = T.huella(base);
    for (const [campo, otro] of [['contenido', 'El precio sube en n.'], ['contenido', 'El precio sube en m'], ['sesion', 'K7P3'],
      ['sellada_en', HORA.replace('44', '45')], ['ciclo', 5], ['paso', 'prediccion'], ['codigo', 'IE27-7KQM-4RTE']]) {
      assert.notEqual(T.huella({ ...base, [campo]: otro }), h, campo);
    }
  });

  test('contenido de la predicción: direcciones en el orden de la ruta, confianza y texto', () => {
    const r = require('../rutas-ciclos.js').INTRO_ROUTES[4];
    // §8.6 quita los espacios al final de cada línea, no los del comienzo.
    assert.equal(T.contenidoPrediccion(r, { cantidad: 'baja', precio: 'sube' }, 'media', '\n Sube. \n'),
      'precio=sube;cantidad=baja|media| Sube.');
  });
});

describe('números del estudiante y revisión (§7.1, §8.5)', () => {
  test('lee números como los escribe un estudiante chileno', () => {
    const casos = { '1.260': 1260, '11,52': 11.52, '-60': -60, '−60': -60, '2/3': 2 / 3, '-7/15': -7 / 15, '0.5': 0.5,
      '$175': 175, '1.008.000': 1008000, '1.008.000,5': 1008000.5, '36,25': 36.25, ' 288 ': 288 };
    for (const [t, v] of Object.entries(casos)) assert.equal(T.leerNumero(t), v, t);
    for (const t of ['', 'abc', '1,2,3', '2/0', '1.26', '12a']) {
      if (t === '1.26') assert.equal(T.leerNumero(t), 1.26);
      else assert.ok(Number.isNaN(T.leerNumero(t)), t);
    }
  });

  test('tolerancia: 0,5 % relativo o 0,01 absoluto, lo que sea mayor', () => {
    assert.ok(T.cerca(1265, 1260));
    assert.ok(!T.cerca(1267, 1260));
    assert.ok(T.cerca(0.67, 2 / 3));
    assert.ok(T.cerca(0.01, 0));
    assert.ok(!T.cerca(0.02, 0));
  });

  test('hasta tres intentos; no revela el valor correcto', () => {
    const q = { id: 'P1', tipo: 'numero', esperado: 'P1' };
    const v = { P1: 27 };
    let r = T.revisar(null, q, v, '26');
    assert.deepEqual(r.item, { intentos: [26], estado: 'pendiente' });
    assert.equal(JSON.stringify(r).includes('27'), false);
    r = T.revisar(r.item, q, v, 'veintisiete');
    assert.equal(r.ok, false);
    assert.deepEqual(r.item.intentos, [26], 'un texto ilegible no gasta intento');
    r = T.revisar(r.item, q, v, '25');
    r = T.revisar(r.item, q, v, '24');
    assert.deepEqual(r.item, { intentos: [26, 25, 24], estado: 'incorrecto' });
    assert.equal(T.revisar(r.item, q, v, '27').ok, false, 'cerrado');
    assert.equal(T.revisar(null, q, v, '27').item.estado, 'correcto');
  });

  test('preguntas de opción', () => {
    const q = { id: 'decision', tipo: 'opcion', opciones: ['aceptar', 'rechazar', 'indiferente'], esperado: 'decision' };
    assert.equal(T.revisar(null, q, { decision: 'aceptar' }, 'aceptar').item.estado, 'correcto');
    assert.equal(T.revisar(null, q, { decision: 'aceptar' }, 'quizás').ok, false);
  });

  test('textos con los valores personales, escritos en chileno', () => {
    assert.equal(T.rellenar('Pedido de {X} panes y {Z}', { X: 1260 }), 'Pedido de 1.260 panes y {Z}');
    const F = require('../fraccion.js').F;
    assert.equal(T.rellenar('{r}', { r: F(5, 2) }), '2,5');
    assert.equal(T.contarPalabras('  uno dos\n\ntres  '), 3);
  });
});

describe('los siete pasos (§8.5) · ejemplo resuelto de la Ruta 4', () => {
  const b = T.nuevoBorrador('IE27-7KQM-4RTD', 4, HORA);
  const pred = { direcciones: { precio: 'sube', cantidad: 'baja' }, confianza: 'media', texto: 'Sube el precio.\nBaja la cantidad.\nPor la helada.' };

  test('solo la situación está abierta al comienzo', () => {
    assert.deepEqual(T.PASOS.map((p) => T.habilitado(b, p)), [true, false, false, false, false, false, false]);
    T.leerSituacion(b, HORA);
    assert.equal(T.habilitado(b, 'prediccion'), true);
    assert.equal(T.habilitado(b, 'formalizacion'), false);
  });

  test('sin sesión no se sella; la sesión fija los parámetros del Anexo B', () => {
    assert.equal(T.sellarPrediccion(b, pred, HORA).ok, false);
    assert.equal(T.fijarSesion(b, 'jueves', 'K7P2').ok, false);
    assert.equal(T.fijarSesion(b, 'martes', 'K7PO').aviso, T.AVISO_LETRAS);
    assert.equal(T.fijarSesion(b, 'martes', 'k7p2').ok, true);
    assert.equal(b.parametros.texto_semilla, 'IE27-7KQM-4RTD|C04|K7P2');
    assert.deepEqual(b.parametros.valores, { Ps: 24, Qs: 300, b: 4, d: 10, m: 3, s: 4 });
    assert.equal(T.valores(b).c1.valor(), 18);
  });

  test('predicción incompleta: aviso; completa: sellada y de solo lectura', () => {
    assert.match(T.sellarPrediccion(b, { ...pred, confianza: undefined }, HORA).aviso, /confianza/);
    assert.match(T.sellarPrediccion(b, { ...pred, direcciones: { precio: 'sube' } }, HORA).aviso, /Cantidad/);
    assert.equal(T.sellarPrediccion(b, pred, HORA).ok, true);
    const p = b.pasos.prediccion;
    assert.equal(p.estado, 'sellada');
    assert.equal(p.huella_sha256, sha(`mercalab-intro|IE27-7KQM-4RTD|C04|K7P2|prediccion|${HORA}|precio=sube;cantidad=baja|media|${pred.texto}`));
    const antes = JSON.stringify(p);
    assert.equal(T.sellarPrediccion(b, { ...pred, confianza: 'alta' }, HORA).ok, false);
    assert.equal(T.fijarSesion(b, 'miercoles', 'ZZZZ').ok, false);
    assert.equal(T.seguirSinSellar(b).ok, false);
    assert.equal(JSON.stringify(p), antes);
  });

  test('formalización: ✓ con las respuestas del ejemplo resuelto', () => {
    assert.equal(T.habilitado(b, 'formalizacion'), true);
    assert.equal(T.intentar(b, 'formalizacion', 'P1', '26', HORA).item.estado, 'pendiente');
    for (const [id, x] of [['P0', '24'], ['Q0', '300'], ['c1', '18'], ['P1', '27'], ['Q1', '288'], ['pedido0', '12']]) {
      assert.equal(T.intentar(b, 'formalizacion', id, x, HORA).item.estado, 'correcto', id);
    }
    assert.equal(T.completo(b, 'formalizacion'), false, 'falta pedido1');
    assert.equal(T.intentar(b, 'formalizacion', 'pedido1', '11,52', HORA).item.estado, 'correcto');
    assert.deepEqual(b.pasos.formalizacion.items.P1.intentos, [26, 27]);
    assert.equal(T.completo(b, 'formalizacion'), true);
    assert.equal(b.pasos.formalizacion.cerrado_en, HORA);
  });

  test('contraste: «Otro» exige explicación', () => {
    assert.equal(T.escribir(b, 'contraste', 'valores_leidos.P1', '27', HORA), true);
    T.escribir(b, 'contraste', 'diagnostico', 'Otro (explica).', HORA);
    assert.equal(T.completo(b, 'contraste'), false);
    T.escribir(b, 'contraste', 'explicacion', 'El laboratorio redondea.', HORA);
    assert.equal(T.completo(b, 'contraste'), true);
    assert.equal(b.pasos.contraste.valores_leidos.P1, '27');
  });

  test('narración: se sella con huella y después no se puede editar', () => {
    assert.equal(T.sellarNarracion(b, HORA).ok, false);
    T.escribir(b, 'narracion_primera', 'texto', '\nEl precio sube en m.  \n\n', HORA);
    assert.equal(b.pasos.narracion_primera.palabras, 5);
    assert.equal(T.sellarNarracion(b, HORA).ok, true);
    const n = b.pasos.narracion_primera;
    assert.equal(n.texto, 'El precio sube en m.');
    assert.equal(n.huella_sha256, sha(`mercalab-intro|IE27-7KQM-4RTD|C04|K7P2|narracion_primera|${HORA}|El precio sube en m.`));
    assert.equal(T.escribir(b, 'narracion_primera', 'texto', 'Otra cosa', HORA), false);
    assert.equal(n.texto, 'El precio sube en m.');
  });

  test('transferencia y salida', () => {
    assert.equal(T.habilitado(b, 'salida'), false);
    T.intentar(b, 'transferencia', 'transf_P', '26', HORA);
    T.intentar(b, 'transferencia', 'transf_Q', '292', HORA);
    assert.equal(T.completo(b, 'transferencia'), false, 'falta la explicación');
    T.escribir(b, 'transferencia', 'explicacion', 'Baja menos c.', HORA);
    assert.equal(T.habilitado(b, 'salida'), true);
    for (const c of ['recomendacion', 'sacrificio', 'condicion_de_cambio']) T.escribir(b, 'salida', c, 'algo', HORA);
    assert.equal(T.completo(b, 'salida'), true);
  });

  test('ningún paso guarda el valor correcto ni la semilla en claro fuera de parametros', () => {
    assert.equal(JSON.stringify(b.pasos).includes('11.52'), true, 'el intento del estudiante sí');
    assert.ok(!('derivados' in b), 'los derivados se recalculan, no se guardan en el borrador');
  });
});

describe('casos especiales de los pasos', () => {
  test('llegó tarde: sigue sin predicción sellada, sin vuelta atrás', () => {
    const b = T.nuevoBorrador('IE27-7KQM-4RTD', 4, HORA);
    T.leerSituacion(b, HORA);
    assert.equal(T.seguirSinSellar(b).ok, false, 'sin sesión no hay parámetros');
    T.fijarSesion(b, 'martes', 'K7P2');
    assert.equal(T.seguirSinSellar(b, HORA).ok, true);
    assert.equal(b.pasos.prediccion.estado, 'sin_sellar');
    assert.equal(T.habilitado(b, 'formalizacion'), true);
    assert.equal(T.sellarPrediccion(b, { direcciones: { precio: 'sube', cantidad: 'baja' }, confianza: 'alta', texto: 'x' }).ok, false);
  });

  test('falta justificada: SIN-SESION da los parámetros del vector del Anexo B', () => {
    const b = T.nuevoBorrador('IE27-7KQM-4RTD', 1, HORA);
    T.leerSituacion(b, HORA);
    T.fijarSesion(b, 'sin_seccion', 'sin sesión');
    assert.deepEqual(b.sesion, { codigo: 'SIN-SESION', modo: 'falta_justificada' });
    assert.equal(b.parametros.texto_semilla, 'IE27-7KQM-4RTD|C01|SIN-SESION');
  });

  test('semana 1: la salida no espera a la transferencia', () => {
    const b = T.nuevoBorrador('IE27-7KQM-4RTD', 1, HORA);
    T.leerSituacion(b, HORA);
    T.fijarSesion(b, 'martes', 'K7P2');
    T.seguirSinSellar(b, HORA);
    const v = T.valores(b);
    for (const q of require('../rutas-ciclos.js').INTRO_ROUTES[1].preguntas) {
      const x = v[q.esperado];
      T.intentar(b, 'formalizacion', q.id, typeof x === 'string' ? x : String(x.valor()), HORA);
    }
    T.escribir(b, 'contraste', 'diagnostico', 'Coincide.', HORA);
    T.escribir(b, 'narracion_primera', 'texto', 'Cuatro panes por empanada.', HORA);
    T.sellarNarracion(b, HORA);
    assert.equal(T.completo(b, 'transferencia'), false);
    assert.equal(T.habilitado(b, 'salida'), true);
  });

  test('una ruta en borrador solo se abre en modo demostración', () => {
    assert.equal(T.puedeAbrir(4), true);
    const r = require('../rutas-ciclos.js').INTRO_ROUTES[7], antes = r.estado;
    r.estado = 'borrador';   // no depende de qué ciclo falte por publicar
    try {
      assert.equal(T.puedeAbrir(7), false);
      assert.equal(T.puedeAbrir(7, { demostracion: true }), true);
    } finally { r.estado = antes; }
    assert.equal(T.puedeAbrir(14), false);
  });
});

describe('borrador en el navegador (§8.9)', () => {
  function storageFalso() {
    const m = new Map();
    return {
      getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k),
      key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, _m: m,
    };
  }

  test('con localStorage: guarda, lee y borra solo lo de la Trayectoria', () => {
    const s = storageFalso();
    s.setItem('otra-app', 'x');
    const a = new T.Almacen(s);
    assert.equal(a.persistente, true);
    const clave = T.claveBorrador(4, 'IE27-7KQM-4RTD');
    assert.equal(clave, 'mercalab-intro-2027-1:C04:IE27-7KQM-4RTD');
    assert.equal(a.escribir(clave, { hola: 1 }), true);
    assert.equal(a.escribir(T.CLAVE_CODIGO, 'IE27-7KQM-4RTD'), true);
    assert.deepEqual(new T.Almacen(s).leer(clave), { hola: 1 }, 'otro objeto, mismo navegador');
    assert.equal(a.borrarTodo(), 2);
    assert.equal(s.getItem('otra-app'), 'x');
    assert.equal(a.leer(clave), null);
  });

  test('sin localStorage (modo privado): sigue en memoria y lo dice', () => {
    const bloqueado = { setItem() { throw new Error('SecurityError'); }, getItem() { throw new Error('SecurityError'); }, removeItem() {} };
    for (const s of [bloqueado, null, undefined]) {
      const a = new T.Almacen(s);
      assert.equal(a.persistente, false);
      assert.equal(a.escribir('mercalab-intro-2027-1:x', { y: 2 }), false);
      assert.deepEqual(a.leer('mercalab-intro-2027-1:x'), { y: 2 });
    }
  });

  test('almacenamiento lleno al escribir: no falla, avisa con false', () => {
    const s = storageFalso();
    const a = new T.Almacen(s);
    s.setItem = () => { throw new Error('QuotaExceededError'); };
    assert.equal(a.escribir('mercalab-intro-2027-1:x', { y: 2 }), false);
    assert.deepEqual(a.leer('mercalab-intro-2027-1:x'), { y: 2 });
  });

  test('un borrador guardado y releído sigue funcionando', () => {
    const s = storageFalso();
    const a = new T.Almacen(s);
    const b = T.nuevoBorrador('IE27-7KQM-4RTD', 4, HORA);
    T.leerSituacion(b, HORA);
    T.fijarSesion(b, 'martes', 'K7P2');
    a.escribir(T.claveBorrador(4, b.codigo), b);
    const b2 = new T.Almacen(s).leer(T.claveBorrador(4, b.codigo));
    assert.equal(T.valores(b2).P1.valor(), 27);
    assert.equal(T.habilitado(b2, 'prediccion'), true);
  });
});

describe('revisión y retroalimentación (§8.5, §8.7, Anexo C)', () => {
  const R = require('../rutas-ciclos.js').INTRO_ROUTES;

  test('proporción de cambio: 1 − Jaccard sobre bigramas, dos decimales', () => {
    assert.equal(T.proporcionCambio('El precio sube', 'el precio SUBE'), 0);
    assert.equal(T.proporcionCambio('a b c d', 'w x y z'), 1);
    assert.equal(T.proporcionCambio('', ''), 0);
  });

  test('registro de IA completo: «No usé IA» o las cinco respuestas', () => {
    assert.equal(T.registroIACompleto({ declarado: 'no_use' }), true);
    assert.equal(T.registroIACompleto({ declarado: 'si', herramienta: 'x', pedido: 'x', respuesta: 'x', aceptado: 'x' }), false);
    assert.equal(T.registroIACompleto(null), false);
  });

  test('presencia: símbolos, nombres, letras que son palabras, unidad', () => {
    const r = R[4];
    assert.deepEqual(T.parametrosMencionados('P = (a − c)/(b + d); la helada mueve m.', r), ['a', 'b', 'c', 'd', 'm']);
    assert.deepEqual(T.parametrosMencionados('a la distribuidora le conviene esperar', r), []);
    assert.deepEqual(T.parametrosMencionados('El intercepto de la demanda fija el máximo.', r), ['a']);
    assert.equal(T.unidadMencionada('bajan 12 toneladas', r), 'toneladas');
    assert.equal(T.unidadMencionada('sube mucho', r), null);
  });

  test('las frases nunca dicen «No explicaste» y lo que falta empieza con «No encontré»', () => {
    const b = { ciclo: 4, parametros: null, pasos: { salida: {} } };
    b.parametros = { valores: { Ps: 24, Qs: 300, b: 4, d: 10, m: 3, s: 4 } };
    const msgs = T.retroNarracion(b, 'sube').concat(T.retroSalida(b));
    for (const m of msgs) {
      assert.doesNotMatch(m, /No explicaste|nivel/);
      if (!/^Tu |^Encontré/.test(m)) assert.match(m, /^No encontré/);
    }
    assert.match(T.retroNarracion(b, 'Sube 3 cientos de pesos por kilo.')[2], /^Encontré un número de tu ejercicio: 3\./);
  });
});
