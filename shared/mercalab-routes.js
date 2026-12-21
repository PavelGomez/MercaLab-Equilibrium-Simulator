/*!
 * MercaLab · shared/mercalab-routes.js
 * Lectura y escritura de parámetros por URL, en el hash.
 *
 * Formato (§4 del encargo):
 *     #/excedentes?a=1080&b=40&c=-720&d=80
 *
 * Va en el hash a propósito: así no viaja al servidor.
 *
 * Reglas:
 *   · Los nombres son los de la notación del curso (§5.1): a, b, c, d.
 *   · Los números llevan punto decimal, nunca coma.
 *   · Las claves desconocidas se ignoran en silencio.
 *   · Los valores fuera de rango se rechazan con un aviso visible y se cargan
 *     los valores por defecto.
 *   · Nunca se aceptan ni se escriben el código de estudiante, el código de
 *     sesión ni texto libre.
 *   · Si una URL trae a la vez la notación del curso y los parámetros nativos
 *     del Simulador, no se mezclan: valores por defecto y aviso.
 *
 * Sin DOM: esto solo entiende de cadenas. El cableado con la interfaz vive en
 * index.html.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MercaLabRutas = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ── Rangos ────────────────────────────────────────────────────
  // Amplios a propósito: el objetivo es atajar disparates y valores que
  // romperían el modelo, no imponer la calibración del curso.
  var PENDIENTE = { min: 1e-6, max: 1e6 };       // b, d > 0
  var INTERCEPTO = { min: -1e9, max: 1e9 };      // a, c
  var PRECIO = { min: 0, max: 1e9 };
  var MONTO = { min: 1e-9, max: 1e9 };           // impuesto o subsidio, > 0
  var PORCENTAJE = { min: 0, max: 100 };
  var CAMBIO = { min: -1e9, max: 1e9 };          // ΔP de la elasticidad por tramos
  var COEF = { min: -1e6, max: 1e6 };            // coeficientes del Simulador
  var EXOGENA = { min: -1e9, max: 1e9 };
  // L1 Elección (§6.1). Horas por semana: a lo más 168.
  var HORAS = { min: 1e-6, max: 168 };
  var HORAS_TOTALES = { min: 1e-6, max: 1e6 };  // L4: horas agregadas de una parte
  var POR_HORA = { min: 1e-6, max: 1e6 };       // unidades por hora, > 0
  var MARGEN = { min: 0, max: 1e9 };
  var PEDIDO = { min: 1e-6, max: 1e9 };         // > 0
  var CANTIDAD = { min: 0, max: 1e9 };
  var UNIDADES = { min: 1e-6, max: 1e9 };       // K > 0
  var USUARIOS = { min: 1, max: 1e6 };          // L6: personas de un tipo
  var FRACCION = { min: 0, max: 1 };            // θ
  var CUENTA = { min: 0, max: 1e15 };           // Y, C, G, X, M y el sueldo
  var CUENTA_SIGNO = { min: -1e15, max: 1e15 }; // I, T, S (pueden ser negativas)

  function num(rango) { return { tipo: 'numero', rango: rango }; }
  function opcion(valores) { return { tipo: 'opcion', valores: valores }; }
  function bandera() { return { tipo: 'bandera' }; }

  // Notación del curso, común a todas las pestañas con rectas.
  var CURSO = {
    a: num(INTERCEPTO), b: num(PENDIENTE),
    c: num(INTERCEPTO), d: num(PENDIENTE)
  };

  // Parámetros nativos del Simulador y del Comparador.
  var NATIVOS = {
    a0: num(COEF), a1: num(COEF), a2: num(COEF), a3: num(COEF),
    a4: num(COEF), a5: num(COEF),
    Y: num(EXOGENA), Ps: num(EXOGENA), Pc: num(EXOGENA), Exp: num(EXOGENA),
    b0: num(COEF), b1: num(COEF), b2: num(COEF), b3: num(COEF), b4: num(COEF),
    Pi: num(EXOGENA), Tec: num(EXOGENA), N: num(EXOGENA)
  };

  // L6: hasta cinco tipos de usuarios de un bien público.
  var TIPOS = {};
  [1, 2, 3, 4, 5].forEach(function (i) { TIPOS['n' + i] = num(USUARIOS); TIPOS['alfa' + i] = num(POR_HORA); TIPOS['beta' + i] = num(POR_HORA); });

  function mezclar() {
    var fuera = {};
    for (var i = 0; i < arguments.length; i++) {
      var o = arguments[i];
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) fuera[k] = o[k];
    }
    return fuera;
  }

  /**
   * Qué acepta cada ruta. El nombre de la ruta es el id de la pestaña, de modo
   * que #/comercio activa la pestaña «comercio» sin tabla de traducción.
   *
   * `resuelve=1` abre la pestaña en el modo «resuelve primero» (§7.1), que
   * la Trayectoria usa en la Ruta 4. Un enlace sin la bandera la abre en el
   * modo normal.
   */
  var RUTAS = {
    simulador: {
      curso: CURSO,
      nativos: NATIVOS,
      // dP y panel=tramos: elasticidad por tramos (§7.2).
      propios: { P: num(PRECIO), dP: num(CAMBIO), panel: opcion(['tramos']), resuelve: bandera() }
    },
    comparador: {
      curso: mezclar(CURSO, { c1: num(INTERCEPTO), a1post: num(INTERCEPTO) }),
      nativos: NATIVOS,
      propios: { resuelve: bandera() }
    },
    excedentes: {
      curso: CURSO,
      propios: { P: num(PRECIO), dP: num(CAMBIO), panel: opcion(['tramos']), resuelve: bandera() }
    },
    intervenciones: {
      curso: mezclar(CURSO, {
        Preg: num(PRECIO),
        t: num(MONTO),
        s: num(MONTO)
      }),
      propios: {
        panel: opcion(['precios', 'impuestos']),
        tipo: opcion(['max', 'min']),
        conoce: opcion(['si', 'no']),
        // §7.3: quién se queda con las unidades. prob va en puntos porcentuales.
        asigna: opcion(['eficiente', 'fila', 'sorteo', 'reventa', 'sancion']),
        prob: num(PORCENTAJE), multa: num(CANTIDAD), sancion: opcion(['multa', 'costo']), respaldo: opcion(['sorteo', 'eficiente']),
        mercado: opcion(['bienes', 'laboral']),
        // §7.4: a quién le cobra la ley.
        recae: opcion(['vendedores', 'compradores']),
        resuelve: bandera()
      }
    },
    // L1 Elección. Claves del Anexo A (Ruta 1): H, e, p, mE, mP, pedido.
    // H2, e2, p2 y H3, e3, p3 son el segundo y el tercer recurso; desde es el
    // punto de partida del pedido; X e Y, un punto a clasificar. «ejemplo»
    // solo elige los nombres de los bienes entre los ejemplos precargados:
    // nunca es texto libre.
    eleccion: {
      propios: {
        H: num(HORAS), e: num(POR_HORA), p: num(POR_HORA),
        H2: num(HORAS), e2: num(POR_HORA), p2: num(POR_HORA),
        H3: num(HORAS), e3: num(POR_HORA), p3: num(POR_HORA),
        mE: num(MARGEN), mP: num(MARGEN),
        pedido: num(PEDIDO), desde: num(CANTIDAD),
        X: num(CANTIDAD), Y: num(CANTIDAD),
        ejemplo: opcion(['horno', 'costura', 'dos-hornos']),
        resuelve: bandera()
      }
    },
    // L2 Asignación. Claves del Anexo A (Ruta 2): K, a, b, p0, w. theta es el
    // supuesto de la autoridad; «ejemplo» elige entre los precargados.
    asignacion: {
      propios: {
        K: num(UNIDADES), a: num(CANTIDAD), b: num(PENDIENTE), p0: num(PRECIO), w: num(MONTO),
        theta: num(FRACCION),
        ejemplo: opcion(['sonido', 'taller', 'curso']),
        resuelve: bandera()
      }
    },
    // L3 Flujo circular: las ocho cuentas y el modo «sigue un sueldo».
    flujo: {
      propios: {
        Y: num(CUENTA), C: num(CUENTA), G: num(CUENTA), X: num(CUENTA), M: num(CUENTA),
        I: num(CUENTA_SIGNO), T: num(CUENTA_SIGNO), S: num(CUENTA_SIGNO),
        sueldo: num(CUENTA), impuestos: num(CUENTA), ahorro: num(CUENTA),
        nacionales: num(CUENTA), importadas: num(CUENTA),
        ejemplo: opcion(['cerrada', 'gobierno', 'abierta', 'sueldo']),
        resuelve: bandera()
      }
    },
    // L4 Ventaja comparativa. H1 y H2 son horas totales de una temporada, no
    // de una semana: por eso no usan el tope de 168 de L1. x1…y2 son unidades
    // por hora u horas por unidad, según `unidad`. precio y flete van en
    // unidades de Y por unidad de X; envio, prod1 y prod2, en unidades de X.
    ventaja: {
      propios: {
        H1: num(HORAS_TOTALES), x1: num(POR_HORA), y1: num(POR_HORA),
        H2: num(HORAS_TOTALES), x2: num(POR_HORA), y2: num(POR_HORA),
        precio: num(POR_HORA), envio: num(CANTIDAD), flete: num(CANTIDAD),
        prod1: num(CANTIDAD), prod2: num(CANTIDAD),
        unidad: opcion(['porhora', 'horas']), paga: opcion(['vende', 'compra']),
        ejemplo: opcion(['predios', 'ricardo', 'estudiantes']),
        resuelve: bandera()
      }
    },
    // L6 Externalidades y bienes públicos. e y monto van sin signo: el tipo de
    // efecto y la medida se eligen aparte. En panel=publico, cada tipo i trae
    // n_i usuarios, alfa_i (valor de la primera unidad) y beta_i (lo que baja).
    externalidades: {
      curso: CURSO,
      propios: mezclar({
        panel: opcion(['terceros', 'publico']),
        efecto: opcion(['dano', 'beneficio']), e: num(CANTIDAD),
        medida: opcion(['ninguna', 'corrige', 'impuesto', 'subsidio']), monto: num(CANTIDAD), q: num(CANTIDAD),
        k: num(POR_HORA), h: num(CANTIDAD),
        excluye: opcion(['no', 'si']), usuarios: num(CANTIDAD), capacidad: num(CANTIDAD),
        ejemplo: opcion(['generadora', 'huerto', 'descargas', 'barrio', 'plaza']),
        resuelve: bandera()
      }, TIPOS)
    },
    // L7 Empresa y costos. Todo en pesos y por día. L es la contratación que se
    // quiere evaluar; sin ella se muestra la que deja más.
    empresa: {
      propios: {
        A: num(POR_HORA), B: num(POR_HORA), P: num(PRECIO), w: num(PRECIO), CF: num(PRECIO),
        sueldo: num(PRECIO), capital: num(PRECIO), cupo: num(CANTIDAD), L: num(CANTIDAD),
        jornadas: opcion(['enteras', 'divisibles']),
        ejemplo: opcion(['vina', 'panaderia', 'taller']),
        resuelve: bandera()
      }
    },
    comercio: {
      // La pestaña muestra la forma inversa, pero la URL va en la notación del
      // curso, como manda el §4. La conversión la hace mercalab-model.
      curso: mezclar(CURSO, { Pw: num(PRECIO), t: num(MONTO) }),
      // L5: panel de cuotas, sobretasas e impuesto a la exportación. `valor` va
      // en la unidad del instrumento: monto, puntos porcentuales o unidades.
      propios: {
        panel: opcion(['instrumentos']),
        instrumento: opcion(['cuota', 'arancel', 'arancel_pct', 'cuota_exp', 'impuesto_exp', 'impuesto_exp_pct']),
        valor: num(CANTIDAD), titular: opcion(['estado', 'nacional', 'extranjero']),
        ejemplo: opcion(['cuota', 'bolas', 'barras', 'soja']),
        resuelve: bandera()
      }
    }
  };

  // Claves que jamás se leen ni se escriben (§12). Si aparecen, se avisa.
  var PROHIBIDAS = /^(codigo|code|sesion|session|rut|nombre|name|correo|email|texto|text|narracion|prediccion)$/i;

  function esRuta(nombre) {
    return Object.prototype.hasOwnProperty.call(RUTAS, nombre);
  }

  function enRango(valor, rango) {
    return valor >= rango.min && valor <= rango.max;
  }

  /**
   * Interpreta un hash.
   *
   * @param {string} hash  p. ej. '#/excedentes?a=1080&b=40'
   * @returns {{ok, ruta, valores, avisos, usarDefectos}}
   *   ok=false solo cuando el hash no corresponde a ninguna ruta conocida (no
   *   es un error: significa «aquí no hay nada que cargar»).
   *   usarDefectos=true cuando hay que descartar todo y cargar los valores por
   *   defecto, mostrando los avisos.
   */
  function leer(hash) {
    var texto = String(hash || '');
    if (texto.charAt(0) === '#') texto = texto.slice(1);
    if (texto.charAt(0) === '/') texto = texto.slice(1);
    if (!texto) return { ok: false, ruta: null, valores: {}, avisos: [], usarDefectos: false };

    var corte = texto.indexOf('?');
    var nombre = decodeURIComponent(corte === -1 ? texto : texto.slice(0, corte));
    var consulta = corte === -1 ? '' : texto.slice(corte + 1);

    if (!esRuta(nombre)) {
      return { ok: false, ruta: null, valores: {}, avisos: [], usarDefectos: false };
    }

    var spec = RUTAS[nombre];
    var avisos = [];
    var crudos = {};

    consulta.split('&').forEach(function (par) {
      if (!par) return;
      var ig = par.indexOf('=');
      var clave = decodeURIComponent((ig === -1 ? par : par.slice(0, ig)).replace(/\+/g, ' '));
      var valor = ig === -1 ? '' : decodeURIComponent(par.slice(ig + 1).replace(/\+/g, ' '));
      if (PROHIBIDAS.test(clave)) {
        avisos.push('El enlace traía «' + clave + '». MercaLab nunca pone datos ' +
                    'personales ni códigos en una dirección: ese dato se ignoró.');
        return;
      }
      crudos[clave] = valor;
    });

    // No mezclar notaciones. Decisión del profesor: si vienen las dos, se
    // cargan los valores por defecto y se avisa, en vez de adivinar cuál manda.
    var hayCurso = Object.keys(crudos).some(function (k) {
      return spec.curso && Object.prototype.hasOwnProperty.call(spec.curso, k);
    });
    var hayNativos = Object.keys(crudos).some(function (k) {
      return spec.nativos && Object.prototype.hasOwnProperty.call(spec.nativos, k);
    });
    if (hayCurso && hayNativos) {
      return {
        ok: true, ruta: nombre, valores: {}, usarDefectos: true,
        avisos: ['El enlace mezcla la notación del curso (a, b, c, d) con los ' +
                 'parámetros del Simulador (α₀, α₁, …). No se pueden combinar: ' +
                 'se cargaron los valores por defecto.']
      };
    }

    var aceptados = mezclar(
      hayNativos ? (spec.nativos || {}) : (spec.curso || {}),
      spec.propios || {}
    );

    var valores = {};
    var fueraDeRango = [];

    Object.keys(crudos).forEach(function (clave) {
      var def = aceptados[clave];
      if (!def) return;                       // clave desconocida: se ignora
      var bruto = crudos[clave];

      if (def.tipo === 'bandera') {
        valores[clave] = (bruto === '1' || bruto === 'true' || bruto === '');
        return;
      }
      if (def.tipo === 'opcion') {
        if (def.valores.indexOf(bruto) === -1) {
          fueraDeRango.push(clave + '=' + bruto);
          return;
        }
        valores[clave] = bruto;
        return;
      }
      // Número: punto decimal, nunca coma. Se rechaza explícitamente la coma
      // para que un enlace con «2,5» no se lea como 2.
      if (!/^-?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(bruto)) {
        fueraDeRango.push(clave + '=' + bruto);
        return;
      }
      var n = parseFloat(bruto);
      if (!isFinite(n) || !enRango(n, def.rango)) {
        fueraDeRango.push(clave + '=' + bruto);
        return;
      }
      valores[clave] = n;
    });

    if (fueraDeRango.length) {
      return {
        ok: true, ruta: nombre, valores: {}, usarDefectos: true,
        avisos: avisos.concat([
          'El enlace traía valores que MercaLab no puede usar (' +
          fueraDeRango.join(', ') + '). Se cargaron los valores por defecto.'
        ])
      };
    }

    return {
      ok: true,
      ruta: nombre,
      valores: valores,
      avisos: avisos,
      usarDefectos: false,
      notacion: hayNativos ? 'nativa' : 'curso'
    };
  }

  /**
   * Arma un hash a partir de una ruta y unos valores.
   * Descarta lo que no esté declarado en la ruta, los no finitos y las banderas
   * en falso, de modo que nunca se escriba una clave prohibida ni texto libre.
   */
  function escribir(ruta, valores) {
    if (!esRuta(ruta)) return '';
    var spec = RUTAS[ruta];
    var hayNativos = Object.keys(valores || {}).some(function (k) {
      return spec.nativos && Object.prototype.hasOwnProperty.call(spec.nativos, k);
    });
    var aceptados = mezclar(
      hayNativos ? (spec.nativos || {}) : (spec.curso || {}),
      spec.propios || {}
    );

    var partes = [];
    Object.keys(aceptados).forEach(function (clave) {
      if (!Object.prototype.hasOwnProperty.call(valores, clave)) return;
      var v = valores[clave];
      var def = aceptados[clave];

      if (def.tipo === 'bandera') {
        if (v) partes.push(clave + '=1');
        return;
      }
      if (def.tipo === 'opcion') {
        if (def.valores.indexOf(v) !== -1) partes.push(clave + '=' + v);
        return;
      }
      if (typeof v !== 'number' || !isFinite(v)) return;
      if (!enRango(v, def.rango)) return;
      // Punto decimal y sin ceros sobrantes. redondeo a 10 cifras para que un
      // 0.30000000000000004 no viaje en la URL.
      partes.push(clave + '=' + String(parseFloat(v.toPrecision(12))));
    });

    return '#/' + ruta + (partes.length ? '?' + partes.join('&') : '');
  }

  return {
    leer: leer,
    escribir: escribir,
    esRuta: esRuta,
    RUTAS: RUTAS
  };
}));
