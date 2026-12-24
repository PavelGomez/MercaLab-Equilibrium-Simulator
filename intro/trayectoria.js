/*
 * MercaLab · Trayectoria — lógica de la app, sin DOM (§8).
 *
 * Todo lo que decide la app vive aquí, para poder probarlo en Node:
 *   - código de estudiante: generar, validar y avisar letras que no existen (§8.2);
 *   - código de sesión (§8.3);
 *   - archivo de registro con el consentimiento (§8.2);
 *   - hora local con zona, texto canónico, sellos y huellas (§8.6);
 *   - revisión de respuestas numéricas con tolerancia (§7.1) y hasta tres
 *     intentos (§8.5);
 *   - los siete pasos: cuándo se habilita y cuándo se completa cada uno (§8.5);
 *   - borrador en localStorage, que avisa si el navegador no lo permite (§8.9);
 *   - revisión después de la sesión y registro de uso de IA, con la alerta de
 *     cambio alto (§8.5, Anexo C.2 y C.4);
 *   - retroalimentación numérica, de presencia y autoevaluación (§8.7).
 *
 * intro/index.html solo dibuja y llama a estas funciones.
 *
 * UMD: window.MercaLabTrayectoria en el navegador y module.exports en Node.
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./generador.js'), require('./fraccion.js'), require('./rutas-ciclos.js'),
      require('../shared/mercalab-formato.js'));
  } else {
    raiz.MercaLabTrayectoria = fabrica(raiz.MercaLabGenerador, raiz.MercaLabFraccion, raiz.MercaLabRutasCiclos,
      raiz.MercaLabFormato);
  }
})(typeof self !== 'undefined' ? self : this, function (Gen, Fr, Rutas, Formato) {
  'use strict';

  var APP_VERSION = '1.0.0';
  var CONSENTIMIENTO_VERSION = '2027-1-v1';
  var PREFIJO = 'mercalab-intro-2027-1:';
  var CLAVE_CODIGO = PREFIJO + 'codigo';
  var CODIGO_DEMO = 'IE27-DEMO-0000';
  var MAX_INTENTOS = 3;
  var PASOS = ['situacion', 'prediccion', 'formalizacion', 'contraste', 'narracion_primera', 'transferencia', 'salida'];
  var CONFIANZA = ['baja', 'media', 'alta'];
  var SECCIONES = ['martes', 'miercoles', 'sin_seccion'];
  // Sesión del ciclo de práctica y cómo se nombra cada modo de sesión.
  var SESION_PRACTICA = 'PRACTICA';
  var MODOS = { en_sala: 'en sala', falta_justificada: 'falta justificada', falta_sin_justificar: 'falta sin justificación, solo práctica', demostracion: 'demostración', practica: 'ciclo de práctica' };

  var BLOQUE = '[' + Gen.ALFABETO + ']{4}';
  var RE_CODIGO = new RegExp('^IE27-' + BLOQUE + '-' + BLOQUE + '$');
  var RE_SESION = new RegExp('^' + BLOQUE + '$');
  var AVISO_LETRAS = 'Los códigos no usan las letras O, I, L ni U. ¿Quizás es un cero o un uno?';

  // ── Código de estudiante (§8.2) ───────────────────────────────────────

  /**
   * Código nuevo al azar. `bytesAlAzar(n)` devuelve n bytes; por defecto,
   * crypto.getRandomValues. 256 es múltiplo de 32, así que byte % 32 no
   * favorece ningún carácter.
   */
  function generarCodigo(bytesAlAzar) {
    var b = (bytesAlAzar || bytesSeguros)(8);
    var x = '';
    for (var i = 0; i < 8; i++) x += Gen.ALFABETO.charAt(b[i] % 32);
    return 'IE27-' + x.slice(0, 4) + '-' + x.slice(4);
  }
  function bytesSeguros(n) {
    var c = (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto : null;
    if (!c) throw new Error('Este navegador no puede generar un código seguro.');
    return c.getRandomValues(new Uint8Array(n));
  }

  // Letras que el estudiante puede escribir por error: O, I, L, U.
  function tieneLetrasQueNoExisten(x) { return /[OILU]/.test(x); }

  /**
   * Valida un código escrito a mano. Normaliza como norm_codigo del Anexo B.
   * El código de demostración solo vale en modo demostración.
   * @returns {{ok: boolean, codigo: string, aviso: string|null}}
   */
  function validarCodigo(texto, opciones) {
    var demo = !!(opciones && opciones.demostracion);
    var c = Gen.normCodigo(texto || '');
    if (c === CODIGO_DEMO) {
      return demo ? { ok: true, codigo: c, aviso: null }
        : { ok: false, codigo: c, aviso: 'Ese es el código de demostración: solo funciona en el modo demostración.' };
    }
    if (RE_CODIGO.test(c)) return { ok: true, codigo: c, aviso: null };
    var cuerpo = c.replace(/^IE27-?/, '');
    if (tieneLetrasQueNoExisten(cuerpo)) return { ok: false, codigo: c, aviso: AVISO_LETRAS };
    return { ok: false, codigo: c, aviso: 'El código tiene la forma IE27-XXXX-XXXX (por ejemplo, IE27-7KQM-4RTD).' };
  }

  // ── Código de sesión (§8.3) ───────────────────────────────────────────

  /** @returns {{ok, sesion, modo, aviso}} */
  function validarSesion(texto, opciones) {
    if (opciones && opciones.demostracion) return { ok: true, sesion: 'DEMO', modo: 'demostracion', aviso: null };
    if (opciones && opciones.practica) return { ok: true, sesion: SESION_PRACTICA, modo: 'practica', aviso: null };
    // Faltó sin justificación (decisión 7A): mismos parámetros que la falta
    // justificada, con su propio modo. La bitácora queda como práctica.
    if (opciones && opciones.sinJustificar) return { ok: true, sesion: Gen.SIN_SESION, modo: 'falta_sin_justificar', aviso: null };
    var s = Gen.normSesion(texto || '');
    if (s === Gen.SIN_SESION) return { ok: true, sesion: s, modo: 'falta_justificada', aviso: null };
    if (RE_SESION.test(s)) return { ok: true, sesion: s, modo: 'en_sala', aviso: null };
    if (s.length === 4 && tieneLetrasQueNoExisten(s)) return { ok: false, sesion: s, modo: null, aviso: AVISO_LETRAS };
    return { ok: false, sesion: s, modo: null, aviso: 'El código de sesión tiene cuatro caracteres (por ejemplo, K7P2).' };
  }

  // ── Hora local con zona ───────────────────────────────────────────────

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  /** «2027-03-30T08:38:44-03:00», con la zona del equipo. */
  function horaLocal(fecha) {
    var d = fecha || new Date();
    var off = -d.getTimezoneOffset();
    var signo = off >= 0 ? '+' : '-';
    off = Math.abs(off);
    return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()) + 'T' + dos(d.getHours()) + ':' +
      dos(d.getMinutes()) + ':' + dos(d.getSeconds()) + signo + dos(Math.floor(off / 60)) + ':' + dos(off % 60);
  }

  // ── Registro (§8.2) ───────────────────────────────────────────────────

  function nombreRegistro(codigo) { return 'MercaLab_registro_' + codigo + '.md'; }

  /** El archivo «Descargar registro», tal como lo muestra §8.2. */
  function registroMd(datos) {
    if (datos.investigacion !== 'si' && datos.investigacion !== 'no') {
      throw new Error('Falta la respuesta sobre investigación.');
    }
    return '---\n' +
      'schema: mercalab-intro-registro/1.0\n' +
      'codigo: ' + datos.codigo + '\n' +
      'generado_en: ' + datos.generado_en + '\n' +
      'consentimiento_version: ' + CONSENTIMIENTO_VERSION + '\n' +
      'investigacion: ' + datos.investigacion + '\n' +
      'app_version: ' + APP_VERSION + '\n' +
      '---\n' +
      'Registro de código · Introducción a la Economía 2027-1.\n' +
      'Guarda este archivo. No escribas tu nombre en él.\n';
  }

  /** Lee el código de un archivo de registro o de una bitácora (.md). */
  function codigoDeArchivo(texto) {
    var m = /^---\n([\s\S]*?)\n---/.exec(String(texto).replace(/\r\n?/g, '\n'));
    if (!m) return null;
    var c = /^codigo:\s*(\S+)\s*$/m.exec(m[1]);
    if (!c) return null;
    var v = validarCodigo(c[1]);
    return v.ok ? v.codigo : null;
  }

  // ── Texto canónico, sellos y huellas (§8.6) ───────────────────────────

  /**
   * Unicode NFC, saltos de línea \n, sin espacios al final de cada línea y
   * sin líneas vacías al principio ni al final.
   */
  function textoCanonico(texto) {
    var lineas = String(texto == null ? '' : texto).normalize('NFC').replace(/\r\n?/g, '\n').split('\n')
      .map(function (l) { return l.replace(/[ \t\u00A0]+$/, ''); });
    while (lineas.length && lineas[0] === '') lineas.shift();
    while (lineas.length && lineas[lineas.length - 1] === '') lineas.pop();
    return lineas.join('\n');
  }

  /**
   * Contenido de la predicción: «{direcciones en orden fijo}|{confianza}|{texto}».
   * Las direcciones van como id=valor, en el orden en que la ruta declara
   * sus variables, separadas por «;»: «precio=sube;cantidad=baja».
   */
  function contenidoPrediccion(ruta, direcciones, confianza, texto) {
    var partes = ruta.prediccion.variables.map(function (v) {
      var x = direcciones && direcciones[v.id];
      return v.id + '=' + (x == null ? '' : String(x));
    });
    return partes.join(';') + '|' + confianza + '|' + textoCanonico(texto);
  }

  /** mercalab-intro|{codigo}|C{nn}|{sesion}|{paso}|{sellada_en}|{contenido} */
  function textoDelSello(d) {
    return 'mercalab-intro|' + d.codigo + '|C' + (d.ciclo < 10 ? '0' : '') + d.ciclo + '|' + d.sesion + '|' +
      d.paso + '|' + d.sellada_en + '|' + d.contenido;
  }
  function huella(d) { return Gen.sha256Hex(textoDelSello(d)); }

  // ── Números del estudiante y revisión (§7.1, §8.5) ─────────────────────

  /**
   * Lee un número como lo escribe un estudiante chileno: «1.260», «11,52»,
   * «-60», «−60», «2/3», «0.5», «$175». Devuelve NaN si no es un número.
   */
  function leerNumero(texto) {
    var s = String(texto == null ? '' : texto).trim().replace(/\u2212/g, '-').replace(/^\$\s*/, '').replace(/\s+/g, '');
    if (s === '') return NaN;
    var f = /^(-?\d+)\/(\d+)$/.exec(s);
    if (f) return Number(f[2]) === 0 ? NaN : Number(f[1]) / Number(f[2]);
    if (s.indexOf(',') >= 0) {
      if (!/^-?\d{1,3}(\.\d{3})*(,\d+)?$/.test(s) && !/^-?\d+(,\d+)?$/.test(s)) return NaN;
      return Number(s.replace(/\./g, '').replace(',', '.'));
    }
    if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ''));
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    return NaN;
  }

  /** Tolerancia de §7.1: 0,5 % relativo o 0,01 absoluto, lo que sea mayor. */
  function cerca(x, esperado) {
    return Math.abs(x - esperado) <= Math.max(0.005 * Math.abs(esperado), 0.01);
  }

  function valorEsperado(pregunta, v) {
    if (pregunta.esperado_fijo != null) return pregunta.esperado_fijo;
    return v[pregunta.esperado];
  }

  /**
   * Revisa un intento de un ítem y devuelve su nuevo estado. No muestra el
   * valor correcto: solo ✓ o ✗. Tras tres intentos fallidos queda incorrecto.
   * @param {{intentos: Array, estado: string}} item  estado: pendiente | correcto | incorrecto
   * @returns {{ok: boolean, item, aviso: string|null}}  ok: el intento se pudo leer
   */
  function revisar(item, pregunta, v, respuesta) {
    item = item || { intentos: [], estado: 'pendiente' };
    if (item.estado !== 'pendiente') return { ok: false, item: item, aviso: 'Este ítem ya está cerrado.' };
    var esperado = valorEsperado(pregunta, v);
    var leido, correcto;
    if (pregunta.tipo === 'opcion') {
      if (pregunta.opciones.indexOf(respuesta) < 0) return { ok: false, item: item, aviso: 'Elige una opción.' };
      leido = respuesta;
      correcto = respuesta === esperado;
    } else {
      leido = leerNumero(respuesta);
      if (!Number.isFinite(leido)) {
        return { ok: false, item: item, aviso: 'Escribe un número (por ejemplo, 1.260, 11,52 o 2/3).' };
      }
      correcto = cerca(leido, typeof esperado === 'object' ? esperado.valor() : Number(esperado));
    }
    var intentos = item.intentos.concat([leido]);
    var estado = correcto ? 'correcto' : intentos.length >= MAX_INTENTOS ? 'incorrecto' : 'pendiente';
    return { ok: true, item: { intentos: intentos, estado: estado }, aviso: null };
  }

  // ── Mostrar números y textos con los valores personales ───────────────

  function mostrar(x) {
    if (x == null) return '';
    if (typeof x === 'string') return x;
    var valor = typeof x === 'object' && x.valor ? x.valor() : Number(x);
    return Formato.numero(valor, 2);
  }

  /** «Si aceptan el pedido de {X} panes» → «… de 240 panes». */
  function rellenar(texto, v) {
    return String(texto).replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, function (m, k) {
      return v && k in v ? mostrar(v[k]) : m;
    });
  }

  function contarPalabras(texto) {
    var t = textoCanonico(texto);
    return t ? t.split(/\s+/).filter(Boolean).length : 0;
  }

  // ── Borrador de un ciclo y los siete pasos (§8.5) ─────────────────────

  function nuevoBorrador(codigo, ciclo, ahora) {
    var ruta = Rutas.ruta(ciclo);
    var pasos = {};
    PASOS.forEach(function (p) { pasos[p] = {}; });
    pasos.prediccion.estado = 'abierta';
    pasos.formalizacion.items = {};
    pasos.transferencia.items = {};
    pasos.contraste.valores_leidos = {};
    var b = {
      version: 1, codigo: codigo, ciclo: ciclo, ruta_id: ruta.id, ruta_estado: ruta.estado,
      seccion: null, sesion: null, parametros: null, pasos: pasos,
      tiempos: { inicio: ahora || horaLocal() },
    };
    // El ciclo de práctica no pide sección ni código de sesión: se fijan solos.
    if (ruta.practica) fijarSesion(b, 'sin_seccion', SESION_PRACTICA, { practica: true });
    return b;
  }

  function ruta(b) { return Rutas.ruta(b.ciclo); }

  function itemsCerrados(items, preguntas) {
    return preguntas.every(function (q) { var i = items[q.id]; return i && i.estado !== 'pendiente'; });
  }

  /** ¿Está completo el paso? */
  function completo(b, paso) {
    var p = b.pasos[paso], r = ruta(b);
    switch (paso) {
      case 'situacion': return !!p.leida_en;
      case 'prediccion': return p.estado === 'sellada' || p.estado === 'sin_sellar';
      case 'formalizacion': return itemsCerrados(p.items, r.preguntas);
      case 'contraste': return !!p.diagnostico && (p.diagnostico !== 'Otro (explica).' || !!textoCanonico(p.explicacion));
      case 'narracion_primera': return !!p.sellada_en;
      case 'transferencia': return itemsCerrados(p.items, r.transferencia.preguntas) && !!textoCanonico(p.explicacion);
      case 'salida': return !!(textoCanonico(p.recomendacion) && textoCanonico(p.sacrificio) && textoCanonico(p.condicion_de_cambio));
      default: throw new RangeError('Paso desconocido: ' + paso);
    }
  }

  /**
   * ¿Se puede abrir el paso? Cuando el anterior está completo. La predicción
   * cuenta como completa también sin sellar (llegó tarde). En la semana 1 la
   * transferencia se hace fuera de la sesión, así que no bloquea la salida.
   */
  function habilitado(b, paso) {
    var i = PASOS.indexOf(paso);
    if (i < 0) throw new RangeError('Paso desconocido: ' + paso);
    if (i === 0) return true;
    var anterior = PASOS[i - 1];
    if (anterior === 'transferencia' && ruta(b).transferencia.autonoma) return habilitado(b, 'transferencia');
    return habilitado(b, anterior) && completo(b, anterior);
  }

  /** Marca la hora de inicio de un paso la primera vez que se abre. */
  function abrir(b, paso, ahora) {
    if (!habilitado(b, paso)) return false;
    if (!b.pasos[paso].abierto_en) b.pasos[paso].abierto_en = ahora || horaLocal();
    return true;
  }
  // Hora de cierre: la primera vez que el paso queda completo.
  function marcarCierre(b, paso, ahora) {
    if (completo(b, paso) && !b.pasos[paso].cerrado_en) b.pasos[paso].cerrado_en = ahora || horaLocal();
  }

  function leerSituacion(b, ahora) {
    var p = b.pasos.situacion;
    if (!p.leida_en) { p.leida_en = ahora || horaLocal(); p.cerrado_en = p.leida_en; }
  }

  /**
   * Fija sección y sesión y calcula los parámetros personales. Se hace una
   * sola vez: después de sellar o de seguir sin sellar ya no cambian.
   */
  function fijarSesion(b, seccion, sesionTexto, opciones) {
    if (b.pasos.prediccion.estado !== 'abierta') return { ok: false, aviso: 'La sesión ya quedó registrada.' };
    if (SECCIONES.indexOf(seccion) < 0) return { ok: false, aviso: 'Elige tu sección.' };
    var s = validarSesion(sesionTexto, opciones);
    if (!s.ok) return { ok: false, aviso: s.aviso };
    var sesion = s.modo === 'demostracion' ? Gen.SIN_SESION : s.sesion;
    var h = Gen.semilla(b.codigo, b.ciclo, sesion);
    var valores = Gen.elegirParametros(h, ruta(b).parametros);
    b.seccion = seccion;
    b.sesion = { codigo: sesion, modo: s.modo };
    b.parametros = { texto_semilla: Gen.textoSemilla(b.codigo, b.ciclo, sesion), semilla_sha256: h, valores: valores };
    return { ok: true, aviso: null };
  }

  /** Derivados exactos de los parámetros guardados (no se guardan: se recalculan). */
  function valores(b) { return b.parametros ? ruta(b).derivar(b.parametros.valores) : null; }

  /**
   * Sella la predicción. Exige sesión, todas las direcciones, confianza y
   * texto. Después ya no se puede cambiar.
   */
  function sellarPrediccion(b, datos, ahora) {
    var p = b.pasos.prediccion, r = ruta(b);
    if (p.estado !== 'abierta') return { ok: false, aviso: 'La predicción ya está cerrada.' };
    if (!b.sesion) return { ok: false, aviso: 'Primero escribe el código de sesión.' };
    for (var i = 0; i < r.prediccion.variables.length; i++) {
      var v = r.prediccion.variables[i], x = datos.direcciones && datos.direcciones[v.id];
      if (v.tipo === 'numero' ? !Number.isFinite(leerNumero(x)) : v.opciones.indexOf(x) < 0) {
        return { ok: false, aviso: 'Completa: ' + v.etiqueta };
      }
    }
    if (CONFIANZA.indexOf(datos.confianza) < 0) return { ok: false, aviso: 'Elige tu confianza.' };
    var texto = textoCanonico(datos.texto);
    if (!texto) return { ok: false, aviso: 'Escribe tu predicción en tres líneas.' };
    var direcciones = {};
    r.prediccion.variables.forEach(function (v) {
      var x = datos.direcciones[v.id];
      direcciones[v.id] = v.tipo === 'numero' ? leerNumero(x) : x;
    });
    var sellada = ahora || horaLocal();
    p.direcciones = direcciones;
    p.confianza = datos.confianza;
    p.texto = texto;
    p.sellada_en = sellada;
    p.huella_sha256 = huella({ codigo: b.codigo, ciclo: b.ciclo, sesion: b.sesion.codigo, paso: 'prediccion',
      sellada_en: sellada, contenido: contenidoPrediccion(r, direcciones, datos.confianza, texto) });
    p.estado = 'sellada';
    p.cerrado_en = sellada;
    return { ok: true, aviso: null };
  }

  /** Llegó tarde: sigue sin predicción sellada. No tiene vuelta. */
  function seguirSinSellar(b, ahora) {
    var p = b.pasos.prediccion;
    if (p.estado !== 'abierta') return { ok: false, aviso: 'La predicción ya está cerrada.' };
    if (!b.sesion) return { ok: false, aviso: 'Primero escribe el código de sesión.' };
    p.estado = 'sin_sellar';
    p.cerrado_en = ahora || horaLocal();
    return { ok: true, aviso: null };
  }

  /** Un intento en el paso 3 (formalizacion) o en el 6 (transferencia). */
  function intentar(b, paso, id, respuesta, ahora) {
    if (!habilitado(b, paso)) return { ok: false, aviso: 'Este paso todavía no está disponible.' };
    var r = ruta(b);
    var lista = paso === 'formalizacion' ? r.preguntas : paso === 'transferencia' ? r.transferencia.preguntas : null;
    if (!lista) throw new RangeError('Paso sin ítems: ' + paso);
    var q = lista.filter(function (x) { return x.id === id; })[0];
    if (!q) throw new RangeError('Pregunta desconocida: ' + id);
    abrir(b, paso, ahora);
    var res = revisar(b.pasos[paso].items[id], q, valores(b), respuesta);
    if (res.ok) {
      b.pasos[paso].items[id] = res.item;
      marcarCierre(b, paso, ahora);
    }
    return res;
  }

  /** Guarda un campo de texto de un paso abierto y no sellado. */
  function escribir(b, paso, campo, valor, ahora) {
    if (!habilitado(b, paso)) return false;
    var p = b.pasos[paso];
    if (p.sellada_en) return false;
    abrir(b, paso, ahora);
    if (campo.indexOf('valores_leidos.') === 0) p.valores_leidos[campo.slice(15)] = valor;
    else p[campo] = valor;
    if (paso === 'narracion_primera') p.palabras = contarPalabras(p.texto);
    marcarCierre(b, paso, ahora);
    return true;
  }

  /** Sella la primera narración. */
  function sellarNarracion(b, ahora) {
    var p = b.pasos.narracion_primera;
    if (!habilitado(b, 'narracion_primera')) return { ok: false, aviso: 'Este paso todavía no está disponible.' };
    if (p.sellada_en) return { ok: false, aviso: 'La narración ya está sellada.' };
    var texto = textoCanonico(p.texto);
    if (!texto) return { ok: false, aviso: 'Escribe tu narración antes de sellarla.' };
    var sellada = ahora || horaLocal();
    p.texto = texto;
    p.palabras = contarPalabras(texto);
    p.sellada_en = sellada;
    p.huella_sha256 = huella({ codigo: b.codigo, ciclo: b.ciclo, sesion: b.sesion.codigo, paso: 'narracion_primera',
      sellada_en: sellada, contenido: texto });
    p.cerrado_en = sellada;
    return { ok: true, aviso: null };
  }

  // ── Revisión después de la sesión (§8.5, Anexo C.2 y C.4) ─────────────
  //
  // Se abre cuando la primera narración está sellada. La primera narración y
  // la predicción no cambian. La app no conoce el plazo (lo fija el curso y
  // lo controla el consolidador): no lo anuncia ni lo hace cumplir.

  var UMBRAL_CAMBIO = 0.6;
  var USO_IA_CAMPOS = ['herramienta', 'pedido', 'respuesta', 'aceptado', 'rechazado'];
  var USO_IA_DECLARADO = ['no_use', 'si'];
  var NIVELES = ['N1', 'B2', 'C1'];
  var MENSAJE_ALERTA = 'Tu narración revisada cambió mucho respecto de la primera y no registraste uso de IA. Puede que te toque explicarla en la ayudantía.';

  /** Minúsculas, sin tildes, solo letras y números: la lista de palabras. */
  function palabrasNormalizadas(texto) {
    return String(texto == null ? '' : texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
  }
  function bigramas(texto) {
    var p = palabrasNormalizadas(texto), s = {};
    for (var i = 0; i + 1 < p.length; i++) s[p[i] + ' ' + p[i + 1]] = true;
    return s;
  }

  /**
   * 1 − similitud de Jaccard entre los bigramas de palabras normalizadas de
   * las dos narraciones, redondeada a dos decimales (lo que se guarda y lo
   * que decide la alerta). Dos textos sin bigramas: 0.
   */
  function proporcionCambio(a, b) {
    var A = bigramas(a), B = bigramas(b), inter = 0, union = 0, k;
    for (k in A) { union++; if (B[k]) inter++; }
    for (k in B) if (!A[k]) union++;
    if (!union) return 0;
    return Math.round((1 - inter / union) * 100) / 100;
  }

  /** «No usé IA», o «sí» con las cinco respuestas. */
  function registroIACompleto(uso) {
    if (!uso) return false;
    if (uso.declarado === 'no_use') return true;
    if (uso.declarado !== 'si') return false;
    return USO_IA_CAMPOS.every(function (c) { return !!textoCanonico(uso[c]); });
  }

  // Cambio alto: más de 0,6 y el registro dice «No usé IA» o está incompleto.
  function calcularAlerta(b) {
    var r = b.revision;
    if (!r) return;
    var alto = r.proporcion_cambio > UMBRAL_CAMBIO;
    var sinRegistro = !b.uso_ia || b.uso_ia.declarado === 'no_use' || !registroIACompleto(b.uso_ia);
    r.alerta = alto && sinRegistro ? 'cambio_alto_sin_registro' : 'ninguna';
  }

  function revisionAbierta(b) { return !!b.pasos.narracion_primera.sellada_en; }

  /** Escribe la narración revisada. Vacía: no hay revisión. */
  function escribirRevision(b, texto, ahora) {
    if (!revisionAbierta(b)) return false;
    if (!textoCanonico(texto)) { delete b.revision; return true; }
    b.revision = b.revision || {};
    b.revision.narracion_revisada = texto;
    b.revision.revisada_en = ahora || horaLocal();
    b.revision.proporcion_cambio = proporcionCambio(b.pasos.narracion_primera.texto, texto);
    calcularAlerta(b);
    return true;
  }

  /** Un campo del registro de uso de IA: declarado (no_use | si) o una de las cinco respuestas. */
  function escribirUsoIA(b, campo, valor) {
    if (!revisionAbierta(b)) return false;
    if (campo !== 'declarado' && USO_IA_CAMPOS.indexOf(campo) < 0) throw new RangeError('Campo desconocido: ' + campo);
    if (campo === 'declarado' && USO_IA_DECLARADO.indexOf(valor) < 0) return false;
    b.uso_ia = b.uso_ia || { declarado: '', herramienta: '', pedido: '', respuesta: '', aceptado: '', rechazado: '' };
    b.uso_ia[campo] = valor;
    calcularAlerta(b);
    return true;
  }

  // ── Autoevaluación (§8.7, tipo 3; Anexo C.3) ──────────────────────────

  /** Se abre con la salida completa: C1 mira la recomendación. Se guarda como autoevaluación, no como nota. */
  function autoevaluacionAbierta(b) { return habilitado(b, 'salida') && completo(b, 'salida'); }

  function escribirAutoevaluacion(b, campo, valor) {
    if (!autoevaluacionAbierta(b)) return false;
    b.autoevaluacion = b.autoevaluacion || {};
    if (NIVELES.indexOf(campo) >= 0) {
      var n = Number(valor);
      if (!(n >= 1 && n <= 4 && n === Math.floor(n))) return false;
      b.autoevaluacion[campo] = n;
    } else if (campo === 'comentario') b.autoevaluacion.comentario = valor;
    else throw new RangeError('Campo desconocido: ' + campo);
    return true;
  }

  // ── Retroalimentación de presencia y numérica (§8.7, tipos 1 y 2) ─────
  //
  // Reglas deterministas (redactadas en la fase 1, sin fuente). Cada frase
  // cita lo que encontró en la bitácora; si no lo encuentra, empieza con
  // «No encontré». Nunca dice «No explicaste» ni asigna un nivel.
  //
  //   Parámetros: un símbolo de reglas_presencia.parametros cuenta si
  //   aparece como palabra suelta (mayúsculas y minúsculas importan; m_E
  //   vale también como mE, p0 como p₀). Las letras que también son
  //   palabras del español (a, e, o, u, y) cuentan solo junto a un signo
  //   (=, +, −, ·, *, /, paréntesis) o entre comillas. También cuenta el
  //   nombre del parámetro tal como lo muestra la tabla («intercepto de la
  //   demanda»), sin tildes ni mayúsculas.
  //   Unidad: una palabra de reglas_presencia.unidades, en singular o plural.
  //   Número: un número del texto que coincide, con la tolerancia de §7.1,
  //   con uno de tus valores (parámetros o derivados).

  var LETRAS_PALABRA = ['a', 'e', 'o', 'u', 'y', 'A', 'E', 'O', 'U', 'Y'];
  var SUBINDICES = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };

  function sinTildes(t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function escapar(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function plural(p) { return /[aeiouáéíóúk]$/i.test(p) ? p + 's' : p + 'es'; }

  function textoPresencia(texto) {
    return String(texto == null ? '' : texto).normalize('NFC').replace(/[₀-₉]/g, function (c) { return SUBINDICES[c]; })
      .replace(/\u2217/g, '*').replace(/\u2212/g, '-');
  }

  function variantes(simbolo) {
    var v = [simbolo];
    if (simbolo.indexOf('_') >= 0) v.push(simbolo.replace('_', ''));
    return v;
  }

  function mencionaSimbolo(t, simbolo) {
    var cuerpo = variantes(simbolo).map(escapar).join('|');
    var borde = '[\\p{L}\\p{N}_]';
    if (LETRAS_PALABRA.indexOf(simbolo) < 0) {
      return new RegExp('(^|[^\\p{L}\\p{N}_])(' + cuerpo + ')(?!' + borde + ')', 'u').test(t);
    }
    var signo = '[=+\\-·*/×()]';
    return new RegExp('(' + signo + '\\s*(' + cuerpo + ')(?!' + borde + '))|' +
      '((^|[^\\p{L}\\p{N}_])(' + cuerpo + ')\\s*' + signo + ')|' +
      '([«"“\'](' + cuerpo + ')[»"”\'])', 'u').test(t);
  }

  // Nombre de cada símbolo tal como lo muestra la tabla: «Intercepto de la demanda (a)».
  function nombres(r) {
    var n = {};
    (r.visibles || []).concat(r.fijos || []).forEach(function (x) {
      var m = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(x.etiqueta);
      if (m) n[x.clave] = sinTildes(m[1]);
    });
    return n;
  }

  /** Símbolos de la ruta que aparecen en el texto, en el orden de la ruta. */
  function parametrosMencionados(texto, r) {
    if (!r.reglas_presencia) return [];
    var t = textoPresencia(texto), plano = sinTildes(t), nom = nombres(r);
    return r.reglas_presencia.parametros.filter(function (s) {
      return mencionaSimbolo(t, s) || (nom[s] && plano.indexOf(nom[s]) >= 0);
    });
  }

  /** La primera unidad de la ruta que aparece en el texto, como la escribió el estudiante, o null. */
  function unidadMencionada(texto, r) {
    if (!r.reglas_presencia) return null;
    var t = textoPresencia(texto), plano = sinTildes(t);
    var hallada = null, pos = Infinity;
    r.reglas_presencia.unidades.forEach(function (u) {
      var base = sinTildes(u);
      var m = new RegExp('(^|[^\\p{L}])(' + escapar(base) + '(s|es)?)(?![\\p{L}])', 'u').exec(plano);
      if (m && m.index < pos) { pos = m.index; hallada = t.substr(m.index + m[1].length, m[2].length); }
    });
    return hallada;
  }

  function valoresDelEjercicio(b) {
    var v = valores(b) || {}, lista = [];
    Object.keys(v).forEach(function (k) {
      var x = v[k];
      var n = x && typeof x === 'object' && x.valor ? x.valor() : typeof x === 'number' ? x : NaN;
      if (Number.isFinite(n)) lista.push(n);
    });
    (ruta(b).fijos || []).forEach(function (f) { if (typeof f.valor === 'number') lista.push(f.valor); });
    return lista;
  }

  /** Números del texto que coinciden con uno de tus valores, como los escribiste, sin repetir. */
  function numerosDelEjercicio(texto, b) {
    var mios = valoresDelEjercicio(b), vistos = {}, hallados = [];
    (textoPresencia(texto).match(/-?\$?\d[\d.,]*(\/\d+)?/g) || []).forEach(function (s) {
      var limpio = s.replace(/[.,]+$/, '');
      var x = leerNumero(limpio);
      if (!Number.isFinite(x) || vistos[limpio]) return;
      if (mios.some(function (m) { return cerca(x, m); })) { vistos[limpio] = true; hallados.push(limpio); }
    });
    return hallados;
  }

  function lista(xs) {
    if (xs.length < 2) return xs.join('');
    return xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1];
  }

  /** Retroalimentación de presencia sobre una narración (primera o revisada). */
  function retroNarracion(b, texto) {
    var r = ruta(b), out = [];
    var ps = parametrosMencionados(texto, r);
    // Los ciclos 7 a 13 buscan sobre todo palabras («arancel», «renta»), no símbolos.
    var que = r.reglas_presencia.parametros.some(function (p) { return p.length > 5; }) ? 'conceptos o parámetros' : 'parámetros';
    out.push(ps.length ? 'Tu narración menciona estos ' + que + ': ' + ps.join(', ') + '.'
      : 'No encontré en tu narración los ' + que + ' de este ciclo (' + r.reglas_presencia.parametros.join(', ') + ').');
    var u = unidadMencionada(texto, r);
    var ej = r.reglas_presencia.unidades.slice(0, 2).map(function (x) { return '«' + plural(x) + '»'; });
    out.push(u ? 'Encontré una unidad de medida: «' + u + '».'
      : 'No encontré una unidad de medida (por ejemplo, ' + ej.join(' o ') + ').');
    var ns = numerosDelEjercicio(texto, b);
    out.push(ns.length === 1 ? 'Encontré un número de tu ejercicio: ' + ns[0] + '.'
      : ns.length ? 'Encontré números de tu ejercicio: ' + lista(ns) + '.'
        : 'No encontré un número de tu ejercicio.');
    return out;
  }

  var PARTES_SALIDA = [['recomendacion', 'qué recomiendas'], ['sacrificio', 'qué se sacrifica'],
    ['condicion_de_cambio', 'qué te haría cambiar de recomendación']];

  /** Retroalimentación de presencia sobre la salida (paso 7). */
  function retroSalida(b) {
    var s = b.pasos.salida, out = [];
    PARTES_SALIDA.forEach(function (p) {
      out.push(textoCanonico(s[p[0]]) ? 'Tu salida dice ' + p[1] + ': sí.' : 'No encontré en tu salida ' + p[1] + '.');
    });
    // El ciclo de práctica no trae dato chileno: no se pide.
    if (ruta(b).practica) return out;
    var falta = [['dato_valor', 'el valor'], ['dato_fuente', 'la fuente'], ['dato_fecha', 'la fecha']]
      .filter(function (d) { return !textoCanonico(s[d[0]]); }).map(function (d) { return d[1]; });
    out.push(falta.length ? 'No encontré ' + lista(falta) + ' del dato chileno que usaste.'
      : 'Tu salida cita el dato chileno con valor, fuente y fecha.');
    return out;
  }

  /** Paso 4: lo que calculaste (último intento del paso 3) frente a lo que leíste en el laboratorio. */
  function retroContraste(b) {
    var r = ruta(b), v = valores(b), c = b.pasos.contraste, out = [];
    r.contraste.forEach(function (id) {
      var leido = leerNumero(c.valores_leidos[id]);
      var item = b.pasos.formalizacion.items[id];
      if (!Number.isFinite(leido) || !item || !item.intentos.length) return;
      var mio = item.intentos[item.intentos.length - 1];
      var q = r.preguntas.filter(function (x) { return x.id === id; })[0];
      out.push(rellenar(q.texto, v).replace(/\.$/, '') + ': calculaste ' + mostrar(mio) + ' y leíste ' +
        mostrar(leido) + (c.url_usada === 'comprobación manual' ? ' en tu comprobación manual. ' : ' en el laboratorio. ') + (cerca(leido, mio) ? 'Coinciden.' : 'No coinciden.'));
    });
    return out;
  }

  /**
   * Toda la retroalimentación que la app muestra en este momento, por paso.
   * La exportación la guarda como retroalimentacion_mostrada. Contraste:
   * cuando hay valores leídos; narración: cuando está sellada; salida:
   * cuando escribiste algo; revisión: cuando hay narración revisada.
   */
  function retroalimentacion(b) {
    var out = { contraste: [], narracion_primera: [], salida: [], revision: [] };
    if (!b.parametros) return out;
    out.contraste = retroContraste(b);
    var n = b.pasos.narracion_primera;
    if (n.sellada_en) out.narracion_primera = retroNarracion(b, n.texto);
    var s = b.pasos.salida;
    if (habilitado(b, 'salida') && PARTES_SALIDA.some(function (p) { return textoCanonico(s[p[0]]); })) out.salida = retroSalida(b);
    if (b.revision) {
      out.revision = retroNarracion(b, b.revision.narracion_revisada);
      if (!registroIACompleto(b.uso_ia)) out.revision.push('No encontré tu registro de uso de IA completo: marca «No usé IA» o responde las cinco preguntas.');
      if (b.revision.alerta === 'cambio_alto_sin_registro') out.revision.push(MENSAJE_ALERTA);
    }
    return out;
  }

  /** La lista plana, en orden de pasos, para retroalimentacion_mostrada. */
  function retroalimentacionMostrada(b) {
    var r = retroalimentacion(b);
    return [].concat(r.contraste, r.narracion_primera, r.salida, r.revision);
  }

  // ── Borrador en el navegador (§8.9) ───────────────────────────────────

  function claveBorrador(ciclo, codigo) { return PREFIJO + 'C' + (ciclo < 10 ? '0' : '') + ciclo + ':' + codigo; }

  /**
   * Envuelve localStorage. Si el navegador no deja guardar (modo privado,
   * almacenamiento lleno o bloqueado), sigue en memoria y lo dice:
   * persistente === false.
   */
  function Almacen(storage) {
    var memoria = {};
    var persistente = false;
    try {
      if (storage) {
        var prueba = PREFIJO + 'prueba';
        storage.setItem(prueba, '1');
        storage.removeItem(prueba);
        persistente = true;
      }
    } catch (e) { persistente = false; }
    this.persistente = persistente;
    this.leer = function (clave) {
      var t = null;
      if (persistente) { try { t = storage.getItem(clave); } catch (e) { t = null; } }
      if (t == null) t = memoria[clave] == null ? null : memoria[clave];
      if (t == null) return null;
      try { return JSON.parse(t); } catch (e) { return null; }
    };
    this.escribir = function (clave, obj) {
      var t = JSON.stringify(obj);
      memoria[clave] = t;
      if (!persistente) return false;
      try { storage.setItem(clave, t); return true; } catch (e) { return false; }
    };
    /** Borra todo lo de la Trayectoria en este equipo. Devuelve cuántas claves. */
    this.borrarTodo = function () {
      var n = 0;
      Object.keys(memoria).forEach(function (k) { if (k.indexOf(PREFIJO) === 0) { delete memoria[k]; n++; } });
      if (persistente) {
        try {
          var claves = [];
          for (var i = 0; i < storage.length; i++) { var k = storage.key(i); if (k && k.indexOf(PREFIJO) === 0) claves.push(k); }
          claves.forEach(function (k) { storage.removeItem(k); });
          n = Math.max(n, claves.length);
        } catch (e) { /* nada que hacer */ }
      }
      return n;
    };
  }

  // ── Ciclos disponibles ────────────────────────────────────────────────

  /** Una ruta en borrador solo se abre en modo demostración (§8.11). */
  function puedeAbrir(ciclo, opciones) {
    var r = Rutas.ruta(ciclo);
    if (!r) return false;
    return r.estado === 'publicada' || !!(opciones && opciones.demostracion);
  }

  return {
    APP_VERSION: APP_VERSION, CONSENTIMIENTO_VERSION: CONSENTIMIENTO_VERSION, PREFIJO: PREFIJO,
    CLAVE_CODIGO: CLAVE_CODIGO, CODIGO_DEMO: CODIGO_DEMO, MAX_INTENTOS: MAX_INTENTOS, PASOS: PASOS,
    CONFIANZA: CONFIANZA, SECCIONES: SECCIONES, AVISO_LETRAS: AVISO_LETRAS, SESION_PRACTICA: SESION_PRACTICA, MODOS: MODOS,
    generarCodigo: generarCodigo, validarCodigo: validarCodigo, validarSesion: validarSesion,
    horaLocal: horaLocal, nombreRegistro: nombreRegistro, registroMd: registroMd, codigoDeArchivo: codigoDeArchivo,
    textoCanonico: textoCanonico, contenidoPrediccion: contenidoPrediccion, textoDelSello: textoDelSello, huella: huella,
    leerNumero: leerNumero, cerca: cerca, revisar: revisar, mostrar: mostrar, rellenar: rellenar, contarPalabras: contarPalabras,
    nuevoBorrador: nuevoBorrador, completo: completo, habilitado: habilitado, abrir: abrir, leerSituacion: leerSituacion,
    fijarSesion: fijarSesion, valores: valores, sellarPrediccion: sellarPrediccion, seguirSinSellar: seguirSinSellar,
    intentar: intentar, escribir: escribir, sellarNarracion: sellarNarracion,
    claveBorrador: claveBorrador, Almacen: Almacen, puedeAbrir: puedeAbrir,
    UMBRAL_CAMBIO: UMBRAL_CAMBIO, USO_IA_CAMPOS: USO_IA_CAMPOS, NIVELES: NIVELES, MENSAJE_ALERTA: MENSAJE_ALERTA,
    palabrasNormalizadas: palabrasNormalizadas, proporcionCambio: proporcionCambio, registroIACompleto: registroIACompleto,
    revisionAbierta: revisionAbierta, escribirRevision: escribirRevision, escribirUsoIA: escribirUsoIA,
    autoevaluacionAbierta: autoevaluacionAbierta, escribirAutoevaluacion: escribirAutoevaluacion,
    parametrosMencionados: parametrosMencionados, unidadMencionada: unidadMencionada, numerosDelEjercicio: numerosDelEjercicio,
    retroNarracion: retroNarracion, retroSalida: retroSalida, retroContraste: retroContraste,
    retroalimentacion: retroalimentacion, retroalimentacionMostrada: retroalimentacionMostrada,
  };
});
