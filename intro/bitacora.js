/*
 * MercaLab · Trayectoria — bitácora .md: exportar, importar y «cómo vas»
 * (§8.7, §8.8, §8.9, §9, §12). Sin DOM.
 *
 * Formato del archivo: «---», encabezado YAML, «---» y cuerpo Markdown.
 * El YAML usa un subconjunto fijo para que la app y el consolidador lo
 * lean sin bibliotecas: mapas en bloque con dos espacios; los textos
 * largos en bloques literales «|-»; cada valor simple o compuesto en una
 * línea con la sintaxis de JSON (válida en YAML), con espacio después de
 * «:» y «,». Las listas, una entrada «- {…}» o «- "…"» por línea.
 *
 * Huella del archivo (§8.6): SHA-256 del archivo completo, con saltos de
 * línea \n, sin la línea «huella_archivo: …».
 *
 * UMD: window.MercaLabBitacora en el navegador y module.exports en Node.
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./trayectoria.js'), require('./generador.js'), require('./rutas-ciclos.js'));
  } else {
    raiz.MercaLabBitacora = fabrica(raiz.MercaLabTrayectoria, raiz.MercaLabGenerador, raiz.MercaLabRutasCiclos);
  }
})(typeof self !== 'undefined' ? self : this, function (T, Gen, Rutas) {
  'use strict';

  var SCHEMA = 'mercalab-intro-bitacora/1.0';
  var APP = 'MercaLab · Introducción a la Economía · Trayectoria';
  var MODELO_VERSION = 'mercalab-model/1.0';   // igual a MercaLabModel.VERSION (lo comprueba una prueba)
  var CURSO = 'Introducción a la Economía 2027-1';
  var CONFIANZA_P = { baja: 0.5, media: 0.75, alta: 0.95 };
  var AVISO_DATO_PERSONAL = 'Parece que escribiste un dato personal; tu bitácora solo debe llevar tu código.';
  var AVISO_MODIFICADO = 'Este archivo fue modificado después de exportarse.';
  var AVISO_DEMOSTRACION = 'Es una bitácora del modo demostración: no cuenta para tu avance. Carga las que exportaste con tu código.';
  var AVISO_PRACTICA = 'Es una bitácora del ciclo de práctica: no cuenta para tu avance ni se sube a Efinis.';

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  // El ciclo de práctica lleva otro nombre, para que no se confunda con los 13 al subirlos.
  function nombreArchivo(b) { return (Number(b.ciclo) === 0 ? 'MercaLab_Intro_Practica_' : 'MercaLab_Intro_C' + dos(b.ciclo) + '_') + b.codigo + '.md'; }
  function ruta(b) { return Rutas.ruta(b.ciclo); }
  function hora(iso) { return iso ? String(iso).slice(11, 16) : ''; }
  function txt(x) { return T.textoCanonico(x); }

  // ── Valores exactos: entero, o {num, den, decimal} ─────────────────────
  function exacto(x) {
    if (x && typeof x === 'object' && 'num' in x && 'den' in x) {
      return x.den === 1 ? x.num : { num: x.num, den: x.den, decimal: +x.valor().toFixed(6) };
    }
    return x;
  }

  // ── YAML (subconjunto) ────────────────────────────────────────────────
  function flujo(x) {
    if (x === null || x === undefined) return 'null';
    if (Array.isArray(x)) return '[' + x.map(flujo).join(', ') + ']';
    if (typeof x === 'object') return '{' + Object.keys(x).map(function (k) { return JSON.stringify(k) + ': ' + flujo(x[k]); }).join(', ') + '}';
    if (typeof x === 'number') return Number.isFinite(x) ? String(x) : 'null';
    return JSON.stringify(String(x));
  }

  // Un nodo: {campo: valor}. Valor: Texto (bloque literal), Mapa (anidado), Lista, o simple.
  function Texto(t) { this.t = t; }
  function Lista(xs) { this.xs = xs; }
  function yaml(mapa, sangria) {
    var out = '', pre = new Array(sangria + 1).join(' ');
    Object.keys(mapa).forEach(function (k) {
      var v = mapa[k];
      if (v === undefined) return;
      if (v instanceof Texto) {
        var t = txt(v.t);
        if (!t || /^\s/.test(t)) out += pre + k + ': ' + flujo(t) + '\n';
        else out += pre + k + ': |-\n' + t.split('\n').map(function (l) { return l ? pre + '  ' + l : ''; }).join('\n') + '\n';
      } else if (v instanceof Lista) {
        out += pre + k + ':' + (v.xs.length ? '\n' + v.xs.map(function (x) { return pre + '  - ' + flujo(x) + '\n'; }).join('') : ' []\n');
      } else if (v && typeof v === 'object' && !Array.isArray(v) && v.__bloque) {
        delete v.__bloque;
        out += pre + k + ':\n' + yaml(v, sangria + 2);
      } else out += pre + k + ': ' + flujo(v) + '\n';
    });
    return out;
  }
  function bloque(m) { m.__bloque = true; return m; }

  /** Lee el subconjunto que escribe yaml(). Devuelve el objeto o lanza un error. */
  function leerYaml(texto) {
    var lineas = texto.split('\n');
    var i = 0;
    function sangria(l) { return l.length - l.replace(/^ +/, '').length; }
    function escalar(s) {
      s = s.trim();
      if (s === '') return null;
      if (/^["[{]/.test(s) || /^-?\d+(\.\d+)?$/.test(s) || /^(null|true|false)$/.test(s)) return JSON.parse(s);
      return s;
    }
    function mapa(n) {
      var m = {};
      while (i < lineas.length) {
        var l = lineas[i];
        if (!l.trim()) { i++; continue; }
        var s = sangria(l);
        if (s < n) break;
        if (s > n) throw new Error('Sangría inesperada en la línea ' + (i + 1));
        var r = /^ *([A-Za-z0-9_]+):(?: (.*))?$/.exec(l);
        if (!r) throw new Error('Línea no reconocida: ' + (i + 1));
        var k = r[1], v = r[2] === undefined ? '' : r[2];
        i++;
        if (v === '|-' || v === '|') {
          var partes = [], base = null;
          while (i < lineas.length && (!lineas[i].trim() || sangria(lineas[i]) > n)) {
            if (lineas[i].trim() && base === null) base = sangria(lineas[i]);
            partes.push(lineas[i]); i++;
          }
          while (partes.length && !partes[partes.length - 1].trim()) partes.pop();
          m[k] = partes.map(function (p) { return p.slice(base || 0); }).join('\n') + (v === '|' ? '\n' : '');
        } else if (v === '') {
          var j = i;
          while (j < lineas.length && !lineas[j].trim()) j++;
          if (j < lineas.length && /^ *- /.test(lineas[j]) && sangria(lineas[j]) > n) {
            var xs = [], sn = sangria(lineas[j]);
            i = j;
            while (i < lineas.length && lineas[i].trim() && sangria(lineas[i]) === sn && /^ *- /.test(lineas[i])) {
              xs.push(escalar(lineas[i].replace(/^ *- /, ''))); i++;
            }
            m[k] = xs;
          } else if (j < lineas.length && sangria(lineas[j]) > n) { i = j; m[k] = mapa(sangria(lineas[j])); }
          else m[k] = null;
        } else m[k] = escalar(v);
      }
      return m;
    }
    return mapa(0);
  }

  // ── Del borrador al archivo ───────────────────────────────────────────

  function items(lista, guardados) {
    return new Lista(lista.map(function (q) {
      var it = guardados[q.id] || { intentos: [], estado: 'pendiente' };
      var x = { id: q.id };
      if (q.rasgo) x.rasgo = q.rasgo;
      x.intentos = it.intentos; x.estado = it.estado;
      return x;
    }));
  }

  // Derivados que el estudiante ya ve: los de la tabla y los de la URL del
  // laboratorio. Las respuestas esperadas no salen en el archivo.
  function derivados(b) {
    var r = ruta(b), v = T.valores(b), out = {}, propios = b.parametros.valores;
    var claves = r.visibles.map(function (x) { return x.clave; });
    [r.url_laboratorio, r.url_laboratorio_2].filter(Boolean).forEach(function (f) {
      (f(v).split('?')[1] || '').split('&').forEach(function (p) { claves.push(p.split('=')[0]); });
    });
    claves.forEach(function (k) { if (k in v && !(k in propios) && !(k in out)) out[k] = exacto(v[k]); });
    return out;
  }

  function construirYaml(b, opciones) {
    var r = ruta(b), P = b.pasos, pr = P.prediccion, s = P.salida;
    var leidos = {};
    Object.keys(P.contraste.valores_leidos).forEach(function (k) {
      var x = T.leerNumero(P.contraste.valores_leidos[k]);
      leidos[k] = Number.isFinite(x) ? x : P.contraste.valores_leidos[k];
    });
    var prediccion = pr.estado === 'sellada'
      ? bloque({ estado: 'sellada', direcciones: pr.direcciones, confianza: pr.confianza, texto: new Texto(pr.texto),
        sellada_en: pr.sellada_en, huella_sha256: pr.huella_sha256 })
      : bloque({ estado: pr.estado });
    var m = {
      schema: SCHEMA, app: APP, app_version: T.APP_VERSION, modelo_version: MODELO_VERSION, curso: CURSO,
      codigo: b.codigo, ciclo: b.ciclo, ruta_id: b.ruta_id, ruta_estado: b.ruta_estado, seccion: b.seccion,
      sesion: bloque({ codigo: b.sesion.codigo, modo: b.sesion.modo }),
      parametros: bloque({ texto_semilla: b.parametros.texto_semilla, semilla_sha256: b.parametros.semilla_sha256,
        valores: b.parametros.valores, derivados: derivados(b) }),
      pasos: bloque({
        situacion: bloque({ leida_en: P.situacion.leida_en }),
        prediccion: prediccion,
        formalizacion: bloque({ items: items(r.preguntas, P.formalizacion.items), cerrada_en: P.formalizacion.cerrado_en || null }),
        contraste: bloque({ laboratorio: r.laboratorio.tab, url_usada: P.contraste.url_usada || '',
          valores_leidos: leidos, diagnostico: P.contraste.diagnostico || '', explicacion: new Texto(P.contraste.explicacion) }),
        narracion_primera: bloque({ texto: new Texto(P.narracion_primera.texto), palabras: P.narracion_primera.palabras || 0,
          sellada_en: P.narracion_primera.sellada_en || null, huella_sha256: P.narracion_primera.huella_sha256 || null }),
        transferencia: bloque({ items: items(r.transferencia.preguntas, P.transferencia.items),
          explicacion: new Texto(P.transferencia.explicacion) }),
        salida: bloque({ recomendacion: new Texto(s.recomendacion), sacrificio: new Texto(s.sacrificio),
          condicion_de_cambio: new Texto(s.condicion_de_cambio),
          cambio_en_mi_forma: txt(s.cambio_en_mi_forma) ? new Texto(s.cambio_en_mi_forma) : undefined,
          dato_chileno: { valor: txt(s.dato_valor), fuente: txt(s.dato_fuente), fecha: txt(s.dato_fecha) } }),
      }),
    };
    if (b.revision) {
      m.revision = bloque({ narracion_revisada: new Texto(b.revision.narracion_revisada), revisada_en: b.revision.revisada_en,
        proporcion_cambio: b.revision.proporcion_cambio, alerta: b.revision.alerta });
    }
    var u = b.uso_ia || {};
    if (b.revision || u.declarado) m.uso_ia = bloque({ declarado: u.declarado || '', herramienta: new Texto(u.herramienta), pedido: new Texto(u.pedido),
      respuesta: new Texto(u.respuesta), aceptado: new Texto(u.aceptado), rechazado: new Texto(u.rechazado) });
    if (b.autoevaluacion && Object.keys(b.autoevaluacion).length) {
      var a = {};
      T.NIVELES.forEach(function (n) { if (b.autoevaluacion[n]) a[n] = b.autoevaluacion[n]; });
      a.comentario = txt(b.autoevaluacion.comentario);
      m.autoevaluacion = a;
    }
    m.retroalimentacion_mostrada = new Lista(T.retroalimentacionMostrada(b));
    m.tiempos = bloque({ inicio: b.tiempos.inicio, exportado_en: opciones.ahora });
    var cargadas = (opciones.cargadas || []).filter(function (c) { return c.ciclo !== b.ciclo; });
    if (cargadas.length) m.continuidad = bloque({ bitacoras_cargadas: new Lista(cargadas.map(function (c) { return { ciclo: c.ciclo, huella_archivo: c.huella_archivo }; })) });
    return yaml(m, 0);
  }

  // ── Cuerpo Markdown: lo mismo, legible ────────────────────────────────

  function cita(t) { t = txt(t); return t ? t.split('\n').map(function (l) { return '> ' + l; }).join('\n') + '\n' : '> (vacío)\n'; }
  function cuerpo(b) {
    var r = ruta(b), P = b.pasos, v = T.valores(b), out = [];
    var md = function (s) { out.push(s); };
    md('# MercaLab · ' + (r.practica ? r.titulo : 'Ciclo ' + b.ciclo + ' · ' + r.titulo) + '\n');
    var modo = T.MODOS[b.sesion.modo] || b.sesion.modo;
    md('Código: ' + b.codigo + ' · sesión: ' + b.sesion.codigo + ' (' + modo + ') · sección: ' + b.seccion + '\n');
    md('## 1 · Situación' + (P.situacion.leida_en ? ' (leída a las ' + hora(P.situacion.leida_en) + ')' : '') + '\n');
    var pr = P.prediccion;
    if (pr.estado === 'sellada') {
      md('## 2 · Predicción (sellada a las ' + hora(pr.sellada_en) + ')\n');
      r.prediccion.variables.forEach(function (x) { md('- ' + x.etiqueta + ': ' + T.mostrar(pr.direcciones[x.id])); });
      md('- Confianza: ' + pr.confianza + '\n');
      md(cita(pr.texto));
      md('Huella: `' + pr.huella_sha256 + '`\n');
    } else md('## 2 · Predicción (sin sellar)\n');
    function lista(titulo, preguntas, guardados) {
      md(titulo + '\n');
      preguntas.forEach(function (q) {
        var it = guardados[q.id] || { intentos: [], estado: 'pendiente' };
        md('- ' + T.rellenar(q.texto, v).replace(/[.:]\s*$/, '') + (q.rasgo ? ' [' + q.rasgo + ']' : '') + ': ' +
          (it.intentos.length ? it.intentos.map(T.mostrar).join('; ') : 'sin intentos') + ' (' + it.estado + ')');
      });
      md('');
    }
    lista('## 3 · Formalización', r.preguntas, P.formalizacion.items);
    md('## 4 · Contraste\n');
    md('- Laboratorio: ' + r.laboratorio.nombre);
    Object.keys(P.contraste.valores_leidos).forEach(function (k) { md('- Leído ' + k + ': ' + P.contraste.valores_leidos[k]); });
    md('- Diagnóstico: ' + (P.contraste.diagnostico || '') + '\n');
    md(cita(P.contraste.explicacion));
    var n = P.narracion_primera;
    md('## 5 · Primera narración' + (n.sellada_en ? ' (sellada a las ' + hora(n.sellada_en) + ')' : ' (sin sellar)') + '\n');
    md(cita(n.texto));
    md((n.palabras || 0) + ' palabras.' + (n.huella_sha256 ? ' Huella: `' + n.huella_sha256 + '`' : '') + '\n');
    lista('## 6 · Transferencia', r.transferencia.preguntas, P.transferencia.items);
    md(cita(P.transferencia.explicacion));
    var s = P.salida;
    md('## 7 · Salida\n');
    md('**Recomendación.**\n'); md(cita(s.recomendacion));
    md('**Qué se sacrifica.**\n'); md(cita(s.sacrificio));
    md('**Qué me haría cambiar.**\n'); md(cita(s.condicion_de_cambio));
    if (txt(s.cambio_en_mi_forma)) { md('**Qué cambió en mi forma de verlo.**\n'); md(cita(s.cambio_en_mi_forma)); }
    var dato = [['valor', s.dato_valor], ['fuente', s.dato_fuente], ['fecha', s.dato_fecha]]
      .filter(function (x) { return txt(x[1]); }).map(function (x) { return x[0] + ': ' + txt(x[1]); });
    md('Dato chileno: ' + (dato.length ? dato.join('; ') : '(vacío)') + '\n');
    if (b.revision) {
      md('## Revisión después de la sesión\n');
      md(cita(b.revision.narracion_revisada));
      md('Cambio respecto de la primera: ' + Math.round(b.revision.proporcion_cambio * 100) + ' %. Alerta: ' +
        (b.revision.alerta === 'cambio_alto_sin_registro' ? 'cambio alto sin registro de IA' : 'ninguna') + '.\n');
    }
    var u = b.uso_ia || {};
    if (b.revision || u.declarado) {
      md('## Uso de IA en la revisión\n');
      md('Declarado: ' + (u.declarado === 'no_use' ? 'No usé IA' : u.declarado === 'si' ? 'Sí' : 'sin registro') + '\n');
      if (u.declarado === 'si') T.USO_IA_CAMPOS.forEach(function (c) { md('**' + c + '.**\n'); md(cita(u[c])); });
    }
    if (b.autoevaluacion && Object.keys(b.autoevaluacion).length) {
      md('## Autoevaluación\n');
      T.NIVELES.forEach(function (x) { if (b.autoevaluacion[x]) md('- ' + x + ': ' + b.autoevaluacion[x]); });
      md(''); md(cita(b.autoevaluacion.comentario));
    }
    var fr = T.retroalimentacionMostrada(b);
    if (fr.length) { md('## Retroalimentación mostrada\n'); fr.forEach(function (f) { md('- ' + f); }); md(''); }
    return out.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  function sinLineaHuella(texto) { return texto.replace(/^huella_archivo: .*\n/m, ''); }
  function normalizar(texto) { return String(texto).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'); }

  /** El archivo .md completo. opciones: {ahora, cargadas}. */
  function exportarMd(b, opciones) {
    opciones = opciones || {};
    opciones.ahora = opciones.ahora || T.horaLocal();
    var sinHuella = '---\n' + construirYaml(b, opciones) + '---\n' + cuerpo(b);
    var h = Gen.sha256Hex(sinHuella);
    return sinHuella.replace('\n---\n', '\nhuella_archivo: ' + flujo(h) + '\n---\n');
  }

  /**
   * Lee una bitácora exportada. Devuelve {ok, datos, huella_ok, aviso}.
   * ok: es una bitácora de este esquema; huella_ok: no cambió desde que se exportó.
   */
  // opciones.demostracion: acepta también una bitácora del modo demostración
  // (código IE27-DEMO-0000 y sesión en modo «demostracion»). Solo la usa el
  // PDF, que se arma desde el .md recién exportado; cargar una bitácora
  // anterior sigue rechazándolas.
  function importarMd(texto, opciones) {
    texto = normalizar(texto);
    var m = /^---\n([\s\S]*?\n)---\n/.exec(texto);
    if (!m) return { ok: false, aviso: 'Este archivo no es una bitácora de MercaLab.' };
    var d;
    try { d = leerYaml(m[1]); } catch (e) { return { ok: false, aviso: 'No pude leer el encabezado de la bitácora.' }; }
    if (!d || typeof d.schema !== 'string' || d.schema.indexOf('mercalab-intro-bitacora/1.') !== 0) {
      return { ok: false, aviso: 'Este archivo no es una bitácora de MercaLab.' };
    }
    var demo = !!(opciones && opciones.demostracion && d.sesion && d.sesion.modo === 'demostracion');
    if (!demo && d.codigo === T.CODIGO_DEMO) return { ok: false, demostracion: true, aviso: AVISO_DEMOSTRACION };
    if (!Rutas.ruta(d.ciclo) || !T.validarCodigo(d.codigo, { demostracion: demo }).ok || !d.pasos) {
      return { ok: false, aviso: 'La bitácora no tiene ciclo, código o pasos válidos.' };
    }
    if (Number(d.ciclo) === 0 && !(opciones && opciones.demostracion)) return { ok: false, practica: true, aviso: AVISO_PRACTICA };
    var huellaOk = typeof d.huella_archivo === 'string' && Gen.sha256Hex(sinLineaHuella(texto)) === d.huella_archivo;
    return { ok: true, datos: d, huella_ok: huellaOk, aviso: huellaOk ? null : AVISO_MODIFICADO };
  }

  // ── Dato personal (§12) ───────────────────────────────────────────────

  var RE_CORREO = /[^\s@<>()]+@[^\s@<>()]+\.[A-Za-z]{2,}/;
  var RE_RUT = /(^|[^\d.])\d{1,2}\.?\d{3}\.?\d{3}-[\dkK](?![\dA-Za-z])/;

  function textosLibres(b) {
    var P = b.pasos, xs = [];
    if (P.prediccion.texto) xs.push(P.prediccion.texto);
    ['explicacion', 'diagnostico'].forEach(function (k) { xs.push(P.contraste[k]); });
    xs.push(P.narracion_primera.texto, P.transferencia.explicacion);
    Object.keys(P.salida).forEach(function (k) { if (typeof P.salida[k] === 'string') xs.push(P.salida[k]); });
    if (b.revision) xs.push(b.revision.narracion_revisada);
    if (b.uso_ia) T.USO_IA_CAMPOS.forEach(function (c) { xs.push(b.uso_ia[c]); });
    if (b.autoevaluacion) xs.push(b.autoevaluacion.comentario);
    return xs.filter(function (x) { return typeof x === 'string' && x; });
  }

  /** ¿Hay un correo o un RUT en algún texto libre? Patrón simple (§12). */
  function tieneDatoPersonal(b) {
    return textosLibres(b).some(function (t) { return RE_CORREO.test(t) || RE_RUT.test(t); });
  }

  // ── Continuidad «cómo vas» (§8.7) ─────────────────────────────────────
  //
  // Qué se esperaba en cada predicción y por qué (redactado en la fase 1,
  // sin fuente; por revisar con el profesor). Cada ciclo explica el
  // mecanismo: qué cambia, qué curva o qué frontera se mueve y hacia dónde
  // va el escenario, ceteris paribus. Solo se compara (acierto y Brier)
  // cuando la dirección es única con los supuestos del caso; si no, la
  // explicación dice por qué no hay una dirección que comparar.
  var ESPERADA = {
    1: function () {
      return { direcciones: { empanadas: 'baja' },
        explicacion: 'El horno ya se usa todas las horas y se vende todo lo que se hornea: la pyme está sobre su frontera de posibilidades. Cada hora que pasa a hacer pan deja de hacer empanadas, así que aceptar el pedido la mueve a lo largo de la frontera, hacia más pan y menos empanadas. Cuántas empanadas se pierden por cada 10 panes es el costo de oportunidad, que depende de tus parámetros: esa parte no entra en la comparación.' };
    },
    2: function () {
      return { direcciones: null,
        explicacion: 'Sin dirección que comparar: la pregunta no es hacia dónde se mueve algo, sino quién se queda con las entradas. Con el precio popular hay más interesados que entradas (exceso de demanda) y el precio deja de decidir: decide la regla. Con fila virtual se quedan los que llegan primero; con sorteo, los que tienen suerte; en ninguno de los dos casos, necesariamente, los que más las valoran. Como algunos que se quedan sin entrada pagarían más que algunos que la consiguen, aparece espacio para la reventa.' };
    },
    3: function () {
      return { direcciones: null,
        explicacion: 'Sin dirección que comparar: son tres noticias y cada una mueve una curva distinta. Un dólar más caro encarece importar notebooks y contrae la oferta (a la izquierda). Más ingreso aumenta la demanda si el notebook es un bien normal (a la derecha). Tablets más baratas reducen la demanda si son sustitutos (a la izquierda). Esas direcciones dependen de supuestos que tu predicción debe decir, y cuando se mueven dos curvas a la vez el efecto sobre el precio o la cantidad queda indeterminado mientras no se conozca cuánto se mueve cada una.' };
    },
    4: function (v) {
      return { direcciones: { precio: v.P1.cmp(v.P0) > 0 ? 'sube' : 'baja', cantidad: v.Q1.cmp(v.Q0) < 0 ? 'baja' : 'sube' },
        explicacion: 'La helada daña parrones: a cada precio se ofrece menos uva y la oferta se contrae (a la izquierda), sin que cambie la demanda. Ceteris paribus, al precio inicial faltaría uva; esa escasez empuja el precio hacia arriba, lo que reduce la cantidad que se quiere comprar. El escenario se mueve hacia mayor precio y menor cantidad transada.' };
    },
    5: function (v) {
      var c = v.dEC.cmp(v.dEP);
      var quien = c > 0 ? 'los clientes' : c < 0 ? 'los supermercados' : null;
      return { direcciones: quien ? { precio: v.traspaso.cmp(1) < 0 ? 'en menos' : 'en el mismo monto', gana: quien } : null,
        explicacion: 'Bajar el costo de llevar arroz a las salas expande la oferta (a la derecha): a cada precio se ofrece más. Ceteris paribus, el precio baja y la cantidad sube. El precio baja menos que el ahorro: con el precio más bajo los clientes quieren comprar más (un movimiento a lo largo de la demanda) y atender esos kilos adicionales cuesta más en el margen, así que una parte del ahorro queda en los supermercados. La ganancia se reparte: se lleva la mayor parte el lado que menos reacciona al precio.' +
          (quien ? ' Con tus parámetros, ganan más ' + quien + '.' : ' Con tus parámetros, las dos partes ganan lo mismo: no hay un ganador que comparar.') };
    },
    6: function (v) {
      return { direcciones: null,
        explicacion: 'Sin dirección que comparar: «depende» puede ser la mejor respuesta si dices de qué depende. Que convenga subir o bajar la tarifa depende del tramo de la demanda en que está la tarifa actual. En el tramo elástico, bajarla aumenta el ingreso, porque los pasajes vendidos crecen proporcionalmente más de lo que cae la tarifa; en el inelástico conviene subirla. Con tus parámetros, la tarifa estaba en el tramo ' + v.tramo + '.' };
    },
    7: function () {
      return { direcciones: { intercambio: 'sí' },
        explicacion: 'Cosechar más por hora es una ventaja absoluta, pero no dice cuánto se sacrifica. Cada hora que Norte pasa en la uva deja de cosechar cereza, y Norte pierde más cereza por caja de uva que Sur. Por eso Sur tiene la ventaja comparativa en la uva. Ceteris paribus, un precio entre los dos costos de oportunidad deja a cada predio con más uva que la que tendría solo con la misma cereza. La ganancia es posible, no segura: un precio fuera de ese intervalo o un flete alto la borran.' };
    },
    8: function () {
      return { direcciones: { compras: 'sube', produccion: 'baja', importaciones: 'sube' },
        explicacion: 'Sin arancel, el precio interno cae hasta el precio mundial. Ceteris paribus, a ese precio se compran más bicicletas y se fabrican menos en Chile. Las importaciones llenan la distancia entre las dos y por eso cambian más que las compras: sustituyen producción local y además atienden compras nuevas. El arancel se pagaba solo sobre las bicicletas importadas. El ahorro de una empresa depende de sus propias partidas y de si puede acreditar el origen.' };
    },
    9: function () {
      return { direcciones: { precio: 'no cambia', fisco: 'baja', bienestar_nacional: 'baja' },
        explicacion: 'Si entra la misma cantidad, la distancia entre compras y producción es la misma y el precio interno no cambia. Por eso la minera paga igual. Lo que cambia es quién cobra la diferencia con el precio mundial. Con la sobretasa la recibe el Estado. Con permisos gratuitos para el proveedor extranjero, ese dinero sale del país. Ceteris paribus, el fisco y el bienestar nacional caen en ese monto. La pérdida de eficiencia, en cambio, no depende del titular.' };
    },
    10: function () {
      return { direcciones: { contrataciones: 'baja', precio_bolsillo: 'no cambia' },
        explicacion: 'Con un pago mínimo sobre el de equilibrio, más personas se ofrecen a trabajar, pero se contratan las jornadas que las empresas piden, y piden menos. Ceteris paribus, el lado corto del mercado decide. Con el impuesto pasa otra cosa: la diferencia entre lo que paga el comprador y lo que recibe el vendedor es la misma sin importar quién haga el trámite. Por eso el precio de bolsillo no cambia. La carga se reparte según cuánto reacciona cada lado al precio, no según el nombre que aparece en el formulario. En otro modelo del mercado laboral, por ejemplo con pocos empleadores, la primera respuesta podría ser distinta.' };
    },
    11: function () {
      return { direcciones: { produccion: 'baja', bienestar: 'sube', vigilancia_voluntaria: 'ninguno la pagaría solo' },
        explicacion: 'Sin medida, las últimas unidades cuestan más de lo que valen cuando se cuenta el daño a los vecinos. Un impuesto igual a ese daño hace que dejen de producirse, y por eso, ceteris paribus, menos producción puede significar más bienestar. La recaudación no es la mejora: solo cambia de manos. Con la vigilancia pasa lo contrario. La hora vale para los tres a la vez, pero cada local compara el costo completo con lo que vale solo para él. Ninguno la pagaría por su cuenta, aunque entre todos convenga contratar varias.' };
    },
    12: function () {
      return { direcciones: { producto_total: 'sube', seguir_contratando: 'falta un dato' },
        explicacion: 'Que una jornada aporte menos que la anterior no significa que reste: mientras aporte algo, el total de cajas sigue creciendo, solo que más lento. Para saber si conviene contratarla falta comparar lo que agrega, valorado al precio de la caja, con lo que se paga por ella. Ceteris paribus, se sigue contratando mientras lo primero supere a lo segundo. Ni el mayor promedio ni el máximo de cajas responden esa pregunta, porque ninguno de los dos mira el pago por jornada.' };
    },
    13: function () {
      return { direcciones: { abrir: 'depende', renovar: 'depende' },
        explicacion: 'Cada plazo tiene su cuenta. Mañana el arriendo se paga igual, se prenda o no el horno: conviene abrir si las ventas cubren las jornadas, aunque la factura final muestre una pérdida. Al vencer el contrato, en cambio, el arriendo se puede evitar y aparece otro costo que no está en ninguna factura: lo que la hermana dejaría de ganar en otra parte. Por eso una ganancia contable puede no bastar para renovar. Ceteris paribus, falta conocer esos montos antes de responder que sí o que no.' };
    },
  };

  /** Lo que «cómo vas» muestra de una bitácora cargada. Recalcula los valores desde parametros.valores. */
  function resumen(d, huellaOk) {
    var r = Rutas.ruta(d.ciclo), P = d.pasos;
    var out = { ciclo: d.ciclo, huella_archivo: d.huella_archivo, huella_ok: !!huellaOk, acierto: null, brier: null,
      confianza: null, primer_intento: null, palabras: null, palabras_revisada: null, autoevaluacion: d.autoevaluacion || null };
    var pr = P.prediccion || {};
    var esp = ESPERADA[d.ciclo] && d.parametros && d.parametros.valores && r.derivar ? ESPERADA[d.ciclo](r.derivar(d.parametros.valores)) : null;
    if (esp) out.explicacion = esp.explicacion;
    out.prediccion = pr.estado === 'sellada' ? 'sellada' : 'sin_sellar';
    if (pr.estado === 'sellada' && esp && esp.direcciones) {
      var dir = esp.direcciones;
      {
        out.acierto = Object.keys(dir).every(function (k) { return pr.direcciones && pr.direcciones[k] === dir[k]; }) ? 1 : 0;
        var p = CONFIANZA_P[pr.confianza];
        if (p) { out.confianza = pr.confianza; out.brier = Math.round((p - out.acierto) * (p - out.acierto) * 10000) / 10000; }
      }
    }
    var its = (P.formalizacion && P.formalizacion.items) || [];
    if (its.length) {
      out.primer_intento = { correctos: its.filter(function (x) { return x.estado === 'correcto' && x.intentos.length === 1; }).length, total: its.length };
    }
    if (P.narracion_primera) out.palabras = P.narracion_primera.palabras;
    if (d.revision) out.palabras_revisada = T.contarPalabras(d.revision.narracion_revisada);
    return out;
  }

  /** Totales sobre las bitácoras cargadas: predicciones comparables, aciertos y Brier medio. */
  function totales(resumenes) {
    var con = resumenes.filter(function (x) { return x.acierto !== null; });
    var conB = con.filter(function (x) { return x.brier !== null; });
    return {
      comparables: con.length,
      acertadas: con.filter(function (x) { return x.acierto === 1; }).length,
      brier: conB.length ? Math.round(conB.reduce(function (s, x) { return s + x.brier; }, 0) / conB.length * 100) / 100 : null,
    };
  }

  return {
    SCHEMA: SCHEMA, MODELO_VERSION: MODELO_VERSION, AVISO_DATO_PERSONAL: AVISO_DATO_PERSONAL, AVISO_MODIFICADO: AVISO_MODIFICADO, AVISO_DEMOSTRACION: AVISO_DEMOSTRACION,
    CONFIANZA_P: CONFIANZA_P, ESPERADA: ESPERADA,
    nombreArchivo: nombreArchivo, exportarMd: exportarMd, importarMd: importarMd, leerYaml: leerYaml,
    tieneDatoPersonal: tieneDatoPersonal, resumen: resumen, totales: totales,
  };
});
