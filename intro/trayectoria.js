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
 *   - borrador en localStorage, que avisa si el navegador no lo permite (§8.9).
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
    var ruta = Rutas.INTRO_ROUTES[ciclo];
    var pasos = {};
    PASOS.forEach(function (p) { pasos[p] = {}; });
    pasos.prediccion.estado = 'abierta';
    pasos.formalizacion.items = {};
    pasos.transferencia.items = {};
    pasos.contraste.valores_leidos = {};
    return {
      version: 1, codigo: codigo, ciclo: ciclo, ruta_id: ruta.id, ruta_estado: ruta.estado,
      seccion: null, sesion: null, parametros: null, pasos: pasos,
      tiempos: { inicio: ahora || horaLocal() },
    };
  }

  function ruta(b) { return Rutas.INTRO_ROUTES[b.ciclo]; }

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
    var r = Rutas.INTRO_ROUTES[ciclo];
    if (!r) return false;
    return r.estado === 'publicada' || !!(opciones && opciones.demostracion);
  }

  return {
    APP_VERSION: APP_VERSION, CONSENTIMIENTO_VERSION: CONSENTIMIENTO_VERSION, PREFIJO: PREFIJO,
    CLAVE_CODIGO: CLAVE_CODIGO, CODIGO_DEMO: CODIGO_DEMO, MAX_INTENTOS: MAX_INTENTOS, PASOS: PASOS,
    CONFIANZA: CONFIANZA, SECCIONES: SECCIONES, AVISO_LETRAS: AVISO_LETRAS,
    generarCodigo: generarCodigo, validarCodigo: validarCodigo, validarSesion: validarSesion,
    horaLocal: horaLocal, nombreRegistro: nombreRegistro, registroMd: registroMd, codigoDeArchivo: codigoDeArchivo,
    textoCanonico: textoCanonico, contenidoPrediccion: contenidoPrediccion, textoDelSello: textoDelSello, huella: huella,
    leerNumero: leerNumero, cerca: cerca, revisar: revisar, mostrar: mostrar, rellenar: rellenar, contarPalabras: contarPalabras,
    nuevoBorrador: nuevoBorrador, completo: completo, habilitado: habilitado, abrir: abrir, leerSituacion: leerSituacion,
    fijarSesion: fijarSesion, valores: valores, sellarPrediccion: sellarPrediccion, seguirSinSellar: seguirSinSellar,
    intentar: intentar, escribir: escribir, sellarNarracion: sellarNarracion,
    claveBorrador: claveBorrador, Almacen: Almacen, puedeAbrir: puedeAbrir,
  };
});
