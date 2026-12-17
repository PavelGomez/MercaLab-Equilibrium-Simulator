/*!
 * MercaLab · shared/mercalab-model.js
 * Modelo económico compartido. Sin DOM. Funciones puras.
 *
 * Notación única del curso (§5.1 del encargo):
 *     Qd = a − b·P        Qo = c + d·P
 * con a, b, d > 0; c puede ser negativo.
 *
 * Correspondencias:
 *   · Simulador, Comparador, Excedentes e Intervenciones usan la forma
 *     directa ya agregada: a = A, b = B, c = C, d = D.
 *   · Comercio usa la forma inversa P = A' − B'·Q y P = C' + D'·Q, con
 *     A' = a/b, B' = 1/b, C' = −c/d, D' = 1/d. Se convierte con aInversa() y
 *     aDirecta().
 *
 * Ninguna función lanza: todas devuelven {ok:false, motivo:"…"} con un texto en
 * español que la interfaz puede mostrar tal cual.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./mercalab-areas.js'));
  } else {
    if (!root.MercaLabAreas) {
      throw new Error('mercalab-model.js necesita que mercalab-areas.js se cargue antes.');
    }
    root.MercaLabModel = factory(root.MercaLabAreas);
  }
}(typeof self !== 'undefined' ? self : this, function (Areas) {
  'use strict';

  var VERSION = 'mercalab-model/1.0';
  var EPS = 1e-9;

  function esFinito(x) { return typeof x === 'number' && isFinite(x); }
  function mal(motivo) { return { ok: false, motivo: motivo }; }

  // ── Validación ──────────────────────────────────────────────────
  /**
   * Valida un par de rectas en la notación del curso.
   * No exige a > 0 ni rangos del curso: el equilibrio puede quedar fuera del
   * primer cuadrante y eso lo decide quien llama. Sí exige pendientes válidas.
   */
  function validarRectas(r) {
    if (!r || typeof r !== 'object') return mal('Faltan los parámetros de las rectas.');
    var nombres = ['a', 'b', 'c', 'd'];
    for (var i = 0; i < nombres.length; i++) {
      var k = nombres[i];
      if (!esFinito(r[k])) return mal('El parámetro ' + k + ' no es un número válido.');
    }
    if (r.b <= 0) return mal('La pendiente b de la demanda debe ser mayor que cero.');
    if (r.d <= 0) return mal('La pendiente d de la oferta debe ser mayor que cero.');
    if (r.b + r.d <= EPS) return mal('No existe equilibrio único: b + d debe ser mayor que cero.');
    return { ok: true };
  }

  // ── Conversión entre formas ─────────────────────────────────────
  /** Forma directa {a,b,c,d} → forma inversa {A,B,C,D} de Comercio. */
  function aInversa(dir) {
    var v = validarRectas(dir);
    if (!v.ok) return v;
    return {
      ok: true,
      A: dir.a / dir.b,   // precio al que la demanda se hace cero
      B: 1 / dir.b,
      C: -dir.c / dir.d,  // precio al que la oferta empieza
      D: 1 / dir.d
    };
  }

  /** Forma inversa {A,B,C,D} → forma directa {a,b,c,d} de la notación del curso. */
  function aDirecta(inv) {
    if (!inv || typeof inv !== 'object') return mal('Faltan los parámetros de las rectas.');
    var nombres = ['A', 'B', 'C', 'D'];
    for (var i = 0; i < nombres.length; i++) {
      if (!esFinito(inv[nombres[i]])) {
        return mal('El parámetro ' + nombres[i] + ' no es un número válido.');
      }
    }
    if (inv.B <= 0) return mal('La pendiente B de la demanda debe ser mayor que cero.');
    if (inv.D <= 0) return mal('La pendiente D de la oferta debe ser mayor que cero.');
    return {
      ok: true,
      a: inv.A / inv.B,
      b: 1 / inv.B,
      c: -inv.C / inv.D,
      d: 1 / inv.D
    };
  }

  // ── Equilibrio ──────────────────────────────────────────────────
  /** @returns {{ok, P, Q, Pmax, Pmin}} Pmax = a/b; Pmin = −c/d (puede ser < 0). */
  function equilibrio(r) {
    var v = validarRectas(r);
    if (!v.ok) return v;
    var P = (r.a - r.c) / (r.b + r.d);
    var Q = r.a - r.b * P;
    if (!esFinito(P) || !esFinito(Q)) return mal('El equilibrio no se puede calcular con estos valores.');
    return { ok: true, P: P, Q: Q, Pmax: r.a / r.b, Pmin: -r.c / r.d };
  }

  /** Cantidad demandada a un precio. */
  function cantidadDemandada(r, P) { return r.a - r.b * P; }
  /** Cantidad ofrecida a un precio. */
  function cantidadOfrecida(r, P) { return r.c + r.d * P; }
  /** Demanda inversa: precio al que se demanda la cantidad q. */
  function precioDemanda(r, q) { return (r.a - q) / r.b; }
  /** Oferta inversa, recortada en precio cero (§5.3). */
  function precioOferta(r, q) { return Math.max(0, (q - r.c) / r.d); }

  // ── Excedentes (§5.3, corregido) ────────────────────────────────
  var TOL_CANTIDAD = 1e-6;

  /** Resuelve precio y cantidad por defecto, comunes a los tres cálculos. */
  function contexto(r, P, Q) {
    var v = validarRectas(r);
    if (!v.ok) return v;

    var eq = equilibrio(r);
    if (!eq.ok) return eq;

    var precio = esFinito(P) ? P : eq.P;
    if (precio < -EPS) return mal('El precio no puede ser negativo.');

    var cantidad;
    if (esFinito(Q)) {
      cantidad = Q;
    } else {
      // Sin cantidad explícita, se usa el lado corto del mercado a ese precio.
      cantidad = Math.min(cantidadDemandada(r, precio), cantidadOfrecida(r, precio));
    }
    if (!esFinito(cantidad)) return mal('La cantidad transada no es un número válido.');
    if (cantidad < -EPS) return mal('La cantidad transada no puede ser negativa.');

    return { ok: true, eq: eq, precio: precio, cantidad: Math.max(0, cantidad) };
  }

  /**
   * Excedente del consumidor a un precio P por una cantidad Q.
   *
   *   EC = ∫₀^Q [(a − q)/b − P] dq = (a·Q − Q²/2)/b − P·Q
   *
   * Solo depende de la demanda: la condición es Q ≤ Qd(P). Con una cuña fiscal
   * se evalúa al precio que paga el comprador, donde la cantidad transada puede
   * superar lo que se ofrece a ese precio (caso del subsidio) sin que eso tenga
   * nada que ver con el excedente del consumidor.
   */
  function excedenteConsumidor(r, P, Q) {
    var ctx = contexto(r, P, Q);
    if (!ctx.ok) return ctx;
    if (ctx.cantidad > cantidadDemandada(r, ctx.precio) + TOL_CANTIDAD) {
      return mal('La cantidad no puede superar lo que se demanda a ese precio.');
    }
    var EC = (r.a * ctx.cantidad - ctx.cantidad * ctx.cantidad / 2) / r.b
           - ctx.precio * ctx.cantidad;
    return {
      ok: true, P: ctx.precio, Q: ctx.cantidad, EC: EC,
      Pmax: ctx.eq.Pmax, poligono: poligonoEC(r, ctx.precio, ctx.cantidad)
    };
  }

  /**
   * Excedente del productor a un precio P por una cantidad Q.
   *
   *   EP = ∫₀^Q [P − max(0, (q − c)/d)] dq
   *      = P·Q − [ max(0, Q − c)² − max(0, −c)² ] / (2d)
   *
   * Aquí está la corrección del §5.3: cuando c > 0 la oferta ya entrega una
   * cantidad positiva a precio cero, de modo que entre q = 0 y q = c el costo
   * marginal es cero y el excedente es un trapecio, no un triángulo.
   *   c ≤ 0      → ½·(P − Pmin)·Q   triángulo (idéntico al cálculo anterior)
   *   0 < c < Q  → ½·P·(c + Q)      trapecio  (antes se subestimaba en ½·P·c)
   *   c ≥ Q      → P·Q              rectángulo
   *
   * Solo depende de la oferta: la condición es Q ≤ Qo(P).
   */
  function excedenteProductor(r, P, Q) {
    var ctx = contexto(r, P, Q);
    if (!ctx.ok) return ctx;
    if (ctx.cantidad > cantidadOfrecida(r, ctx.precio) + TOL_CANTIDAD) {
      return mal('La cantidad no puede superar lo que se ofrece a ese precio.');
    }
    var sobreOferta = Math.max(0, ctx.cantidad - r.c);
    var bajoCero = Math.max(0, -r.c);
    var EP = ctx.precio * ctx.cantidad -
             (sobreOferta * sobreOferta - bajoCero * bajoCero) / (2 * r.d);
    return {
      ok: true, P: ctx.precio, Q: ctx.cantidad, EP: EP,
      Pmin: ctx.eq.Pmin, poligono: poligonoEP(r, ctx.precio, ctx.cantidad)
    };
  }

  /**
   * Los dos excedentes a un mismo precio. Es el caso habitual: equilibrio
   * competitivo, o un precio regulado con la cantidad del lado corto. Exige las
   * dos condiciones, Q ≤ Qd(P) y Q ≤ Qo(P), como dice el §5.3.
   *
   * Cuando hay dos precios distintos (impuesto o subsidio), no se usa esta
   * función: se llama a excedenteConsumidor al precio del comprador y a
   * excedenteProductor al del vendedor.
   *
   * @returns {{ok, P, Q, EC, EP, BT, Pmax, Pmin, poligonoEC, poligonoEP}}
   */
  function excedentes(r, P, Q) {
    var ec = excedenteConsumidor(r, P, Q);
    if (!ec.ok) return ec;
    var ep = excedenteProductor(r, P, Q);
    if (!ep.ok) return ep;
    return {
      ok: true,
      P: ec.P,
      Q: ec.Q,
      EC: ec.EC,
      EP: ep.EP,
      BT: ec.EC + ep.EP,
      Pmax: ec.Pmax,
      Pmin: ep.Pmin,
      poligonoEC: ec.poligono,
      poligonoEP: ep.poligono
    };
  }

  /**
   * Vértices [q, p] del excedente del consumidor: entre la demanda inversa y la
   * horizontal del precio, de q = 0 a q = Q.
   */
  function poligonoEC(r, P, Q) {
    return Areas.limpiar([
      [0, P],
      [Q, P],
      [Q, precioDemanda(r, Q)],
      [0, precioDemanda(r, 0)]
    ]);
  }

  /**
   * Vértices [q, p] del excedente del productor: entre la horizontal del precio
   * y la oferta inversa recortada en cero, de q = 0 a q = Q. Incluye el quiebre
   * en (c, 0) cuando c > 0 — el vértice que el cálculo anterior se saltaba.
   */
  function poligonoEP(r, P, Q) {
    var vertices = [[0, precioOferta(r, 0)]];
    if (r.c > 0 && Q > r.c) vertices.push([r.c, 0]);          // quiebre
    else if (r.c >= Q && Q > 0) vertices.push([Q, 0]);        // toda la oferta a costo cero
    vertices.push([Q, precioOferta(r, Q)]);
    vertices.push([Q, P]);
    vertices.push([0, P]);
    return Areas.limpiar(vertices);
  }

  // ── Elasticidades ───────────────────────────────────────────────
  /**
   * Elasticidad precio en un punto: ε = pendiente · P / Q.
   * @param {{tipo:'demanda'|'oferta', a?, b?, c?, d?}} curva
   * @param {number} P
   */
  function elasticidadPunto(curva, P) {
    if (!curva || typeof curva !== 'object') return mal('Falta la curva.');
    if (!esFinito(P)) return mal('El precio no es un número válido.');
    if (P < 0) return mal('El precio no puede ser negativo.');

    var pendiente, Q;
    if (curva.tipo === 'demanda') {
      if (!esFinito(curva.a) || !esFinito(curva.b)) return mal('Faltan a o b de la demanda.');
      if (curva.b <= 0) return mal('La pendiente b de la demanda debe ser mayor que cero.');
      pendiente = -curva.b;
      Q = curva.a - curva.b * P;
      if (Q <= EPS) return mal('A ese precio no se demanda nada: la elasticidad no está definida.');
    } else if (curva.tipo === 'oferta') {
      if (!esFinito(curva.c) || !esFinito(curva.d)) return mal('Faltan c o d de la oferta.');
      if (curva.d <= 0) return mal('La pendiente d de la oferta debe ser mayor que cero.');
      pendiente = curva.d;
      Q = curva.c + curva.d * P;
      if (Q <= EPS) return mal('A ese precio no se ofrece nada: la elasticidad no está definida.');
    } else {
      return mal('El tipo de curva debe ser "demanda" u "oferta".');
    }

    var epsilon = pendiente * P / Q;
    return {
      ok: true,
      epsilon: epsilon,
      Q: Q,
      pendiente: pendiente,
      clase: clasificar(epsilon)
    };
  }

  /** Elasticidad arco por el método del punto medio. */
  function elasticidadArco(P0, Q0, P1, Q1) {
    if (![P0, Q0, P1, Q1].every(esFinito)) return mal('Los cuatro valores deben ser números.');
    if (Math.abs(P1 + P0) < EPS) return mal('La suma de los precios es cero: el arco no está definido.');
    if (Math.abs(Q1 + Q0) < EPS) return mal('La suma de las cantidades es cero: el arco no está definido.');
    if (Math.abs(P1 - P0) < EPS) return mal('Los dos precios son iguales: el arco no está definido.');
    var variacionQ = (Q1 - Q0) / (Q1 + Q0);
    var variacionP = (P1 - P0) / (P1 + P0);
    var epsilon = variacionQ / variacionP;
    return { ok: true, epsilon: epsilon, clase: clasificar(epsilon) };
  }

  function clasificar(epsilon) {
    var magnitud = Math.abs(epsilon);
    if (magnitud > 1 + EPS) return 'elástica';
    if (magnitud < 1 - EPS) return 'inelástica';
    return 'unitaria';
  }

  // ── Tramos e ingreso total ──────────────────────────────────────
  /**
   * Tramos de la demanda según la elasticidad.
   * El punto de elasticidad unitaria está en P = a/(2b).
   */
  function tramos(curva) {
    if (!curva || !esFinito(curva.a) || !esFinito(curva.b)) {
      return mal('Faltan a o b de la demanda.');
    }
    if (curva.b <= 0) return mal('La pendiente b de la demanda debe ser mayor que cero.');
    if (curva.a <= 0) return mal('El intercepto a de la demanda debe ser mayor que cero.');
    var Punitario = curva.a / (2 * curva.b);
    var Pmax = curva.a / curva.b;
    return {
      ok: true,
      Punitario: Punitario,
      Qunitario: curva.a / 2,
      Pmax: Pmax,
      tramoElastico: [Punitario, Pmax],
      tramoInelastico: [0, Punitario]
    };
  }

  /** Ingreso total de la demanda a un precio: IT = P·(a − b·P). */
  function ingresoTotal(curva, P) {
    if (!curva || !esFinito(curva.a) || !esFinito(curva.b)) {
      return mal('Faltan a o b de la demanda.');
    }
    if (curva.b <= 0) return mal('La pendiente b de la demanda debe ser mayor que cero.');
    if (!esFinito(P)) return mal('El precio no es un número válido.');
    if (P < 0) return mal('El precio no puede ser negativo.');
    var Q = curva.a - curva.b * P;
    return { ok: true, IT: P * Math.max(0, Q), Q: Q, P: P };
  }

  return {
    VERSION: VERSION,
    validarRectas: validarRectas,
    aInversa: aInversa,
    aDirecta: aDirecta,
    equilibrio: equilibrio,
    cantidadDemandada: cantidadDemandada,
    cantidadOfrecida: cantidadOfrecida,
    precioDemanda: precioDemanda,
    precioOferta: precioOferta,
    excedentes: excedentes,
    excedenteConsumidor: excedenteConsumidor,
    excedenteProductor: excedenteProductor,
    poligonoEC: poligonoEC,
    poligonoEP: poligonoEP,
    elasticidadPunto: elasticidadPunto,
    elasticidadArco: elasticidadArco,
    tramos: tramos,
    ingresoTotal: ingresoTotal,
    clasificar: clasificar
  };
}));
