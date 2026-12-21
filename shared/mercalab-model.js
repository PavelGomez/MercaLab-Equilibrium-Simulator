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

  // ── L1 · Elección: frontera de posibilidades de producción (§6.1) ──
  function cerca(x, y) { return Math.abs(x - y) <= EPS * Math.max(1, Math.abs(x), Math.abs(y)); }

  /**
   * Frontera de posibilidades de producción de dos bienes, X e Y, con 1 a 3
   * recursos. El recurso j tiene H horas y produce e unidades de X o p de Y
   * por hora; su costo de oportunidad de una unidad de X es r = p/e unidades
   * de Y. La frontera conjunta asigna X primero al recurso con menor r, así que
   * es cóncava y el costo de oportunidad crece a lo largo de ella.
   *
   * Opcionales:
   *   punto    {X, Y}       → clasificación: eficiente, ineficiente o inalcanzable.
   *   pedido   {dY, desdeX} → producir dY unidades más de Y desde el punto de la
   *                           frontera con X = desdeX (por omisión, solo X).
   *   margenes {mX, mY}     → con pedido: conviene aceptar si dY·mY > |dX|·mX;
   *                           umbral mY = mX·|dX|/dY (con un recurso, mX/r).
   *
   * @returns {{ok, recursos, tramos, vertices, Xmax, Ymax, punto?, pedido?}}
   */
  function fpp(entrada) {
    if (!entrada || !Array.isArray(entrada.recursos)) return mal('Faltan los recursos.');
    var rs = entrada.recursos;
    if (rs.length < 1 || rs.length > 3) return mal('La frontera admite entre 1 y 3 recursos.');
    var recursos = [];
    for (var i = 0; i < rs.length; i++) {
      var q = rs[i] || {}, n = rs.length > 1 ? ' del recurso ' + (i + 1) : '';
      if (!esFinito(q.H) || q.H <= 0) return mal('Las horas' + n + ' deben ser un número mayor que cero.');
      if (!esFinito(q.e) || q.e <= 0) return mal('Las unidades de X por hora' + n + ' deben ser un número mayor que cero.');
      if (!esFinito(q.p) || q.p <= 0) return mal('Las unidades de Y por hora' + n + ' deben ser un número mayor que cero.');
      recursos.push({ indice: i, nombre: q.nombre, H: q.H, e: q.e, p: q.p,
        Xmax: q.e * q.H, Ymax: q.p * q.H, r: q.p / q.e, rY: q.e / q.p });
    }
    // X se produce primero donde cuesta menos Y (menor r). Empate: el orden dado.
    var orden = recursos.slice().sort(function (u, v) { return u.r - v.r || u.indice - v.indice; });
    var Xmax = 0, Ymax = 0;
    recursos.forEach(function (q) { Xmax += q.Xmax; Ymax += q.Ymax; });
    var vertices = [[0, Ymax]], tramos = [], x = 0, y = Ymax;
    orden.forEach(function (q) {
      tramos.push({ recurso: q.indice, desdeX: x, hastaX: x + q.Xmax, desdeY: y, hastaY: y - q.Ymax,
        r: q.r, rY: q.rY });
      x += q.Xmax; y -= q.Ymax;
      vertices.push([x, Math.max(0, y)]);
    });
    vertices[vertices.length - 1][1] = 0;

    // Y máxima alcanzable si se producen X unidades de X (null si X > Xmax).
    function yFrontera(X) {
      if (X < 0 || X > Xmax * (1 + EPS)) return null;
      for (var k = 0; k < tramos.length; k++) {
        var t = tramos[k];
        if (X <= t.hastaX || k === tramos.length - 1) return Math.max(0, t.desdeY - t.r * (X - t.desdeX));
      }
      return 0;
    }
    // X máxima alcanzable si se producen Y unidades de Y.
    function xFrontera(Y) {
      if (Y < 0 || Y > Ymax * (1 + EPS)) return null;
      for (var k = tramos.length - 1; k >= 0; k--) {
        var t = tramos[k];
        if (Y <= t.desdeY || k === 0) return Math.max(0, Math.min(t.hastaX, t.desdeX + (t.desdeY - Y) / t.r));
      }
      return 0;
    }

    var out = { ok: true, recursos: recursos, tramos: tramos, vertices: vertices, Xmax: Xmax, Ymax: Ymax,
      yFrontera: yFrontera, xFrontera: xFrontera };

    if (entrada.punto) {
      var P = entrada.punto;
      if (!esFinito(P.X) || !esFinito(P.Y) || P.X < 0 || P.Y < 0) {
        return mal('El punto debe tener X e Y mayores o iguales que cero.');
      }
      var yf = yFrontera(P.X);
      var clase = yf === null || (P.Y > yf && !cerca(P.Y, yf)) ? 'inalcanzable'
        : cerca(P.Y, yf) ? 'eficiente' : 'ineficiente';
      out.punto = { X: P.X, Y: P.Y, YenFrontera: yf, clase: clase };
    }

    if (entrada.pedido) {
      var dY = entrada.pedido.dY;
      var X0 = entrada.pedido.desdeX === undefined ? Xmax : entrada.pedido.desdeX;
      if (!esFinito(dY) || dY <= 0) return mal('El pedido debe ser un número de unidades de Y mayor que cero.');
      if (!esFinito(X0) || X0 < 0 || X0 > Xmax * (1 + EPS)) {
        return mal('El punto de partida debe estar entre 0 y ' + Xmax + ' unidades de X.');
      }
      var Y0 = yFrontera(X0), Y1 = Y0 + dY;
      var ped = { dY: dY, X0: X0, Y0: Y0, factible: Y1 <= Ymax * (1 + EPS) };
      if (ped.factible) {
        ped.X1 = xFrontera(Math.min(Y1, Ymax));
        ped.Y1 = Y1;
        ped.dX = ped.X1 - X0;
        // Tramos que recorre el pedido, con su costo de oportunidad.
        ped.tramos = tramos.filter(function (t) {
          return t.hastaX > ped.X1 + EPS * Math.max(1, Xmax) && t.desdeX < X0 - EPS * Math.max(1, Xmax);
        }).map(function (t) { return t.r; });
        if (entrada.margenes) {
          var mX = entrada.margenes.mX, mY = entrada.margenes.mY;
          if (!esFinito(mX) || !esFinito(mY)) return mal('Los márgenes deben ser números válidos.');
          ped.ganancia = dY * mY;
          ped.sacrificio = Math.abs(ped.dX) * mX;
          ped.umbralMY = mX * Math.abs(ped.dX) / dY;
          ped.decision = cerca(ped.ganancia, ped.sacrificio) ? 'indiferente'
            : ped.ganancia > ped.sacrificio ? 'aceptar' : 'rechazar';
        }
      } else {
        ped.falta = Y1 - Ymax;
      }
      out.pedido = ped;
    }
    return out;
  }

  // ── L2 · Asignación: precio, fila, sorteo y autoridad (§6.2) ───────
  /**
   * K unidades; demanda Qd = a − b·P (disposición a pagar ordenada); precio
   * fijo p0 por debajo del que vacía el mercado; costo del tiempo w por hora.
   * theta ∈ [0, 1] (opcional): qué tan alineado está el criterio de la
   * autoridad con la valoración. Es un supuesto explícito, no un dato: sin
   * theta, el mecanismo de autoridad queda en null.
   *
   * Valores en las unidades de P por unidad (en la Ruta 2, miles de pesos).
   */
  function asignacion(e) {
    if (!e || typeof e !== 'object' || Array.isArray(e)) return mal('Faltan los parámetros.');
    var nombres = ['K', 'a', 'b', 'p0', 'w'];
    for (var i = 0; i < nombres.length; i++) {
      if (!esFinito(e[nombres[i]])) return mal('El parámetro ' + nombres[i] + ' no es un número válido.');
    }
    var K = e.K, a = e.a, b = e.b, p0 = e.p0, w = e.w;
    if (K <= 0) return mal('El número de unidades K debe ser mayor que cero.');
    if (b <= 0) return mal('La pendiente b de la demanda debe ser mayor que cero.');
    if (w <= 0) return mal('El costo del tiempo w debe ser mayor que cero.');
    if (a <= K) return mal('Con a ≤ K alcanza para todos los interesados aun a precio cero: no hay escasez que asignar.');
    var Pstar = (a - K) / b, Pmax = a / b;
    if (p0 < 0) return mal('El precio fijo p0 no puede ser negativo.');
    if (p0 >= Pstar) {
      return mal('El precio fijo p0 debe ser menor que el que vacía el mercado (' + Pstar + '): si no, no hay exceso de demanda.');
    }
    var theta = e.theta;
    if (theta !== undefined && (!esFinito(theta) || theta < 0 || theta > 1)) {
      return mal('θ debe estar entre 0 y 1.');
    }
    var brecha = Pstar - p0;
    var Vprecio = K * (Pmax + Pstar) / 2;
    var Vsorteo = K * (Pmax + p0) / 2;
    return {
      ok: true,
      K: K, a: a, b: b, p0: p0, w: w,
      Pstar: Pstar, Pmax: Pmax,
      interesados: a - b * p0,
      exceso: b * brecha,
      horasFila: brecha / w,
      primaReventa: brecha,
      mecanismos: {
        precio: { quien: 'mayor disposición a pagar', valor: Vprecio, ingresoVendedor: K * Pstar },
        fila: { quien: 'mayor disposición a pagar, si el costo del tiempo es igual para todos',
          valor: Vprecio, tiempoPerdido: K * brecha, ingresoVendedor: K * p0, horasPorPersona: brecha / w },
        sorteo: { quien: 'al azar entre los interesados', valor: Vsorteo, perdida: Vprecio - Vsorteo,
          ingresoVendedor: K * p0, primaReventa: brecha },
        autoridad: theta === undefined ? null : { quien: 'según el criterio', theta: theta,
          valor: theta * Vprecio + (1 - theta) * Vsorteo, ingresoVendedor: K * p0 }
      }
    };
  }

  // ── L3 · Flujo circular (§6.3) ─────────────────────────────────────
  var CUENTAS_FLUJO = ['Y', 'C', 'I', 'G', 'X', 'M', 'T', 'S'];

  function identidad(nombre, texto, izquierda, derecha) {
    var dif = izquierda - derecha;
    return { nombre: nombre, texto: texto, izquierda: izquierda, derecha: derecha,
      diferencia: dif, cuadra: cerca(izquierda, derecha) };
  }

  /**
   * Cuentas del flujo circular: ingreso Y, consumo C, inversión I, gasto de
   * gobierno G, exportaciones X, importaciones M, impuestos netos T, ahorro S.
   * Comprueba Y = C + I + G + X − M y S + T + M = I + G + X (juntas implican
   * Y = C + S + T) y dice cuánto falta cuando no cuadran.
   * S, T e I pueden ser negativos (desahorro, transferencias netas, desacumulación).
   * Y es obligatorio; las demás cuentas que falten valen cero (por ejemplo, G y
   * T en una economía sin gobierno).
   */
  function flujoCircular(e) {
    if (!e || typeof e !== 'object' || Array.isArray(e)) return mal('Faltan las cuentas.');
    if (e.Y === undefined) return mal('Falta el ingreso Y.');
    var v = {};
    for (var i = 0; i < CUENTAS_FLUJO.length; i++) {
      var k = CUENTAS_FLUJO[i];
      var x = e[k] === undefined ? 0 : e[k];
      if (!esFinito(x)) return mal('La cuenta ' + k + ' no es un número válido.');
      v[k] = x;
    }
    var noNegativas = ['Y', 'C', 'G', 'X', 'M'];
    for (i = 0; i < noNegativas.length; i++) {
      if (v[noNegativas[i]] < 0) return mal('La cuenta ' + noNegativas[i] + ' no puede ser negativa.');
    }
    var gasto = identidad('gasto', 'Y = C + I + G + X − M', v.Y, v.C + v.I + v.G + v.X - v.M);
    var filtraciones = v.S + v.T + v.M, inyecciones = v.I + v.G + v.X;
    var fi = identidad('filtraciones', 'S + T + M = I + G + X', filtraciones, inyecciones);
    return {
      ok: true,
      cuentas: v,
      filtraciones: filtraciones,
      inyecciones: inyecciones,
      identidades: [gasto, fi],
      cuadra: gasto.cuadra && fi.cuadra,
      // Para el diagrama: de dónde sale y adónde llega cada monto.
      flujos: [
        { cuenta: 'Y', de: 'empresas', a: 'hogares', monto: v.Y },
        { cuenta: 'C', de: 'hogares', a: 'empresas', monto: v.C },
        { cuenta: 'S', de: 'hogares', a: 'financiero', monto: v.S },
        { cuenta: 'I', de: 'financiero', a: 'empresas', monto: v.I },
        { cuenta: 'T', de: 'hogares', a: 'gobierno', monto: v.T },
        { cuenta: 'G', de: 'gobierno', a: 'empresas', monto: v.G },
        { cuenta: 'M', de: 'empresas', a: 'resto del mundo', monto: v.M },
        { cuenta: 'X', de: 'resto del mundo', a: 'empresas', monto: v.X }
      ]
    };
  }

  /**
   * Modo «sigue un sueldo» de L3: cómo se reparte un sueldo entre impuestos,
   * ahorro, compras nacionales y compras importadas, y adónde llega cada parte.
   * Si las partes no suman el sueldo, dice cuánto falta o sobra.
   */
  function recorridoSueldo(e) {
    if (!e || typeof e !== 'object' || Array.isArray(e)) return mal('Faltan los datos del sueldo.');
    var partes = [
      { clave: 'impuestos', destino: 'gobierno', cuenta: 'T' },
      { clave: 'ahorro', destino: 'financiero', cuenta: 'S' },
      { clave: 'comprasNacionales', destino: 'empresas', cuenta: 'C' },
      { clave: 'comprasImportadas', destino: 'resto del mundo', cuenta: 'M' }
    ];
    if (!esFinito(e.sueldo) || e.sueldo <= 0) return mal('El sueldo debe ser un número mayor que cero.');
    var suma = 0;
    for (var i = 0; i < partes.length; i++) {
      var x = e[partes[i].clave] === undefined ? 0 : e[partes[i].clave];
      if (!esFinito(x) || x < 0) return mal('Cada parte del sueldo debe ser un número mayor o igual que cero.');
      partes[i].monto = x;
      partes[i].fraccion = x / e.sueldo;
      suma += x;
    }
    var dif = e.sueldo - suma;
    return {
      ok: true,
      sueldo: e.sueldo,
      partes: partes,
      repartido: suma,
      cuadra: cerca(suma, e.sueldo),
      falta: dif > 0 && !cerca(suma, e.sueldo) ? dif : 0,
      sobra: dif < 0 && !cerca(suma, e.sueldo) ? -dif : 0
    };
  }


  // ── L4 · Ventaja comparativa ───────────────────────────────────────
  /**
   * Dos partes y dos bienes, X e Y.
   * e: { partes: [{ nombre, H, x, y }, { … }],  x, y: unidades por hora
   *      precio,       unidades de Y por unidad de X (términos de intercambio)
   *      envio,        unidades de X que entrega quien tiene menor costo de X
   *      flete, paga,  Y que se gastan por unidad de X enviada; paga 'vende'
   *                    (quien entrega X) o 'compra'
   *      produccion }  [X1, X2] fabricadas; sin ella, especialización completa
   *
   * `extra` compara el consumo con la frontera propia al mismo consumo de X:
   * es la mejora en unidades de Y. null si ese consumo de X no se podía
   * producir en casa.
   */
  function ventajaComparativa(e) {
    if (!e || !Array.isArray(e.partes) || e.partes.length !== 2) return mal('Faltan las dos partes.');
    var ps = [], i;
    for (i = 0; i < 2; i++) {
      var q = e.partes[i] || {}, de = ' de ' + (q.nombre || 'la parte ' + (i + 1));
      if (!esFinito(q.H) || q.H <= 0) return mal('Las horas' + de + ' deben ser un número mayor que cero.');
      if (!esFinito(q.x) || q.x <= 0 || !esFinito(q.y) || q.y <= 0) return mal('Los rendimientos' + de + ' deben ser números mayores que cero.');
      ps.push({ nombre: q.nombre, H: q.H, x: q.x, y: q.y, Xmax: q.x * q.H, Ymax: q.y * q.H, coX: q.y / q.x, coY: q.x / q.y });
    }
    var iguales = cerca(ps[0].coX, ps[1].coX);
    var v = ps[0].coX <= ps[1].coX ? 0 : 1, c = 1 - v;   // v entrega X; c entrega Y
    var conjunta = fpp({ recursos: ps.map(function (p) { return { H: p.H, e: p.x, p: p.y }; }) });
    var flete = e.flete === undefined || e.flete === null ? 0 : e.flete;
    if (!esFinito(flete) || flete < 0) return mal('El flete debe ser un número mayor o igual que cero.');
    var pagaVende = e.paga !== 'compra';
    var absoluta = function (k) { return cerca(ps[0][k], ps[1][k]) ? null : ps[0][k] > ps[1][k] ? 0 : 1; };
    var out = { ok: true, partes: ps, conjunta: conjunta, iguales: iguales, vende: v, compra: c,
      absoluta: { x: absoluta('x'), y: absoluta('y') }, comparativa: iguales ? { x: null, y: null } : { x: v, y: c },
      // Precio bruto de X con que cada parte queda igual que sola, según quién pague el flete.
      minimo: ps[v].coX + (pagaVende ? flete : 0), maximo: ps[c].coX - (pagaVende ? 0 : flete), flete: flete };
    out.hayIntervalo = out.maximo > out.minimo && !cerca(out.maximo, out.minimo);

    var X = e.produccion;
    if (X && (X[0] !== null && X[0] !== undefined || X[1] !== null && X[1] !== undefined)) {
      X = [0, 1].map(function (k) { return X[k] === null || X[k] === undefined ? (k === v ? ps[k].Xmax : 0) : X[k]; });
    } else X = [0, 1].map(function (k) { return k === v ? ps[k].Xmax : 0; });
    for (i = 0; i < 2; i++) {
      if (!esFinito(X[i]) || X[i] < 0 || X[i] > ps[i].Xmax * (1 + EPS)) {
        return mal('La producción de X de ' + (ps[i].nombre || 'la parte ' + (i + 1)) + ' debe estar entre 0 y su máximo.');
      }
    }
    out.produccion = X.map(function (x, k) { return { X: x, Y: Math.max(0, ps[k].Ymax - ps[k].coX * x) }; });

    var envio = e.envio, precio = e.precio;
    if (envio === null || envio === undefined || precio === null || precio === undefined) { out.trato = null; return out; }
    if (!esFinito(envio) || envio < 0) return mal('Las unidades entregadas deben ser un número mayor o igual que cero.');
    if (!esFinito(precio) || precio <= 0) return mal('El precio del trato debe ser un número mayor que cero.');
    var pago = envio * precio, gasto = envio * flete, P = out.produccion;
    var cons = [];
    cons[v] = { X: P[v].X - envio, Y: P[v].Y + pago - (pagaVende ? gasto : 0) };
    cons[c] = { X: P[c].X + envio, Y: P[c].Y - pago - (pagaVende ? 0 : gasto) };
    var factible = [0, 1].every(function (k) { return cons[k].X >= -EPS * ps[k].Xmax && cons[k].Y >= -EPS * ps[k].Ymax; });
    if (!factible) {
      return mal(cons[v].X < 0 ? 'No se puede entregar más de lo que se produce: baja las unidades entregadas o sube la producción.'
        : 'Quien paga no produce suficiente para ese trato: baja las unidades entregadas o el precio.');
    }
    var extra = [0, 1].map(function (k) {
      return cons[k].X > ps[k].Xmax * (1 + EPS) ? null : cons[k].Y - (ps[k].Ymax - ps[k].coX * cons[k].X);
    });
    // Lo que el trato mismo deja, por unidad de X: precio neto menos el costo propio.
    var margen = [];
    margen[v] = precio - (pagaVende ? flete : 0) - ps[v].coX;
    margen[c] = ps[c].coX - precio - (pagaVende ? 0 : flete);
    var estado = margen.map(function (g, k) { return cerca(g + ps[k].coX, ps[k].coX) ? 'empata' : g > 0 ? 'gana' : 'pierde'; });
    out.trato = { envio: envio, precio: precio, pago: pago, gastoFlete: gasto, consumo: cons, extra: extra, margen: margen, estado: estado,
      ambosGanan: estado[0] === 'gana' && estado[1] === 'gana' };
    return out;
  }

  // ── L5 · Comercio con distintos instrumentos ───────────────────────
  /**
   * Economía pequeña con precio mundial Pw (notación del curso).
   * inst: { tipo, valor, titular }
   *   arancel, impuesto_exp          valor = monto por unidad
   *   arancel_pct, impuesto_exp_pct  valor = tasa en puntos porcentuales
   *   cuota, cuota_exp               valor = unidades autorizadas
   *   titular de los permisos: 'estado' (los subasta y cobra la renta),
   *   'nacional' (se la queda quien los recibe dentro del país) o 'extranjero'
   *
   * El precio interno nunca cruza el de autarquía. `perdidaMundial` son los
   * dos triángulos; `perdidaNacional` les suma la renta que sale del país.
   */
  var INSTRUMENTOS = { arancel: 'importar', arancel_pct: 'importar', cuota: 'importar',
    impuesto_exp: 'exportar', impuesto_exp_pct: 'exportar', cuota_exp: 'exportar' };

  function comercio(r, Pw, inst) {
    var eq = equilibrio(r);
    if (!eq.ok) return eq;
    if (eq.P <= 0 || eq.Q <= 0) return mal('Sin comercio, el mercado interno debe tener un precio y una cantidad mayores que cero.');
    if (!esFinito(Pw) || Pw < 0) return mal('El precio mundial debe ser un número mayor o igual que cero.');
    inst = inst || {};
    var sentidoInst = INSTRUMENTOS[inst.tipo];
    if (inst.tipo && !sentidoInst) return mal('Ese instrumento no existe.');
    var valor = inst.valor === null || inst.valor === undefined ? 0 : inst.valor;
    if (!esFinito(valor) || valor < 0) return mal('El valor del instrumento debe ser un número mayor o igual que cero.');

    var Qd = function (P) { return Math.max(0, cantidadDemandada(r, P)); };
    var Qo = function (P) { return Math.max(0, cantidadOfrecida(r, P)); };
    function foto(P) {
      var d = Qd(P), o = Qo(P);
      return { P: P, Qd: d, Qo: o,
        EC: d > 0 ? excedenteConsumidor(r, P, d).EC : 0, EP: o > 0 ? excedenteProductor(r, P, o).EP : 0,
        poligonoEC: d > 0 ? poligonoEC(r, P, d) : [], poligonoEP: o > 0 ? poligonoEP(r, P, o) : [] };
    }
    var aut = foto(eq.P); aut.flujo = 0; aut.BS = aut.EC + aut.EP;
    var sentido = cerca(Pw, eq.P) ? 'ninguno' : Pw < eq.P ? 'importar' : 'exportar';
    var s = sentido === 'exportar' ? -1 : 1;                      // signo de la brecha compras − producción
    var libre = foto(sentido === 'ninguno' ? eq.P : Pw);
    libre.flujo = sentido === 'ninguno' ? 0 : s * (libre.Qd - libre.Qo); libre.BS = libre.EC + libre.EP;

    var esCuota = /^cuota/.test(inst.tipo || ''), porTasa = /_pct$/.test(inst.tipo || '');
    var efecto = 'limita', P = libre.P, monto = porTasa ? Pw * valor / 100 : valor;
    if (!inst.tipo || sentido === 'ninguno') efecto = 'ninguno';
    else if (sentidoInst !== sentido) efecto = 'otro_sentido';
    else if (esCuota) {
      if (valor >= libre.flujo * (1 - EPS)) efecto = 'holgada';
      else {
        // Precio al que la brecha es igual a la cuota. Si en ese precio una de
        // las dos cantidades ya es cero, la brecha la pone la otra sola.
        P = (r.a - r.c - s * valor) / (r.b + r.d);
        if (sentido === 'importar' && cantidadOfrecida(r, P) < 0) P = (r.a - valor) / r.b;
        if (sentido === 'exportar' && cantidadDemandada(r, P) < 0) P = (valor - r.c) / r.d;
        if (valor <= EPS) { P = eq.P; efecto = 'cierra'; }
      }
    } else if (monto <= EPS) efecto = 'ninguno';
    else {
      P = Pw + s * monto;
      if (s * (P - eq.P) >= -EPS * Math.max(1, eq.P)) { P = eq.P; efecto = 'cierra'; }
    }

    var fin = foto(P);
    fin.flujo = efecto === 'cierra' ? 0 : s * (fin.Qd - fin.Qo);
    if (sentido === 'ninguno') fin.flujo = 0;
    var cobra = efecto === 'limita' ? Math.abs(P - Pw) * fin.flujo : 0;
    var titular = !esCuota ? 'estado' : ['nacional', 'extranjero'].indexOf(inst.titular) >= 0 ? inst.titular : 'estado';
    // La misma suma entra en una sola cuenta: fisco, titular local o no residente.
    fin.G = titular === 'estado' ? cobra : 0;
    fin.rentaNacional = titular === 'nacional' ? cobra : 0;
    fin.rentaExterior = titular === 'extranjero' ? cobra : 0;
    fin.BS = fin.EC + fin.EP + fin.G + fin.rentaNacional;

    // Áreas entre el precio mundial y las curvas, en el tramo que se pierde.
    var triProd = [], triCons = [], base = [];
    if (efecto === 'limita' || efecto === 'cierra') {
      triProd = Areas.limpiar([[libre.Qo, Pw], [libre.Qo, precioOferta(r, libre.Qo)], [fin.Qo, P], [fin.Qo, Pw]]);
      triCons = Areas.limpiar([[libre.Qd, Pw], [libre.Qd, precioDemanda(r, libre.Qd)], [fin.Qd, P], [fin.Qd, Pw]]);
      if (cobra > 0) base = [[fin.Qo, Pw], [fin.Qd, Pw], [fin.Qd, P], [fin.Qo, P]];
    }
    var pProd = triProd.length ? Areas.shoelace(triProd) : 0, pCons = triCons.length ? Areas.shoelace(triCons) : 0;
    return { ok: true, sentido: sentido, instrumento: inst.tipo || null, esCuota: esCuota, titular: titular, efecto: efecto, Pw: Pw,
      monto: esCuota ? null : monto, porUnidad: efecto === 'limita' ? Math.abs(P - Pw) : 0, cobra: cobra,
      autarquia: aut, libre: libre, final: fin,
      perdidaProduccion: pProd, perdidaConsumo: pCons, perdidaMundial: pProd + pCons, perdidaNacional: libre.BS - fin.BS,
      triProduccion: triProd, triConsumo: triCons, rectangulo: base };
  }

  // ── Precio regulado: quién se queda con las unidades (§7.3) ────────
  /**
   * o: { tipo: 'max' | 'min', P,
   *      regla: 'eficiente' | 'fila' | 'sorteo' | 'reventa' | 'sancion',
   *      prob (0 a 1), multa,      sanción esperada por unidad k = prob · multa
   *      sancion: 'multa' (la recibe el Estado) | 'costo' (recursos gastados)
   *      respaldo: 'sorteo' | 'eficiente'   qué pasa si la sanción frena la reventa
   *      conoce: true si se prepara contra pedido (solo con precio mínimo) }
   *
   * En la reventa, intermediarios obtienen todas las unidades al precio
   * regulado. BS = EC + EP + revendedores + Estado; el tiempo de fila, el costo
   * real de una sanción y las unidades preparadas de más no son de nadie.
   */
  function precioRegulado(r, o) {
    var eq = equilibrio(r);
    if (!eq.ok) return eq;
    if (eq.P <= 0 || eq.Q <= 0) return mal('El mercado debe tener un precio y una cantidad de equilibrio mayores que cero.');
    if (!o || !esFinito(o.P) || o.P < 0) return mal('El precio regulado debe ser un número mayor o igual que cero.');
    var techo = o.tipo !== 'min', vincula = techo ? o.P < eq.P * (1 - EPS) : o.P > eq.P * (1 + EPS);
    var P = vincula ? o.P : eq.P;
    var Qd = vincula ? Math.max(0, cantidadDemandada(r, P)) : eq.Q, Qo = vincula ? Math.max(0, cantidadOfrecida(r, P)) : eq.Q;
    var ventas = Math.min(Qd, Qo);
    var ecEq = excedenteConsumidor(r, eq.P, eq.Q).EC, epEq = excedenteProductor(r, eq.P, eq.Q).EP;
    var ecEf = ventas > 0 ? excedenteConsumidor(r, P, ventas).EC : 0, ep = ventas > 0 ? excedenteProductor(r, P, ventas).EP : 0;
    var out = { ok: true, tipo: techo ? 'max' : 'min', vincula: vincula, P: P, Qd: Qd, Qo: Qo, ventas: ventas,
      equilibrio: { P: eq.P, Q: eq.Q, EC: ecEq, EP: epEq, BS: ecEq + epEq }, comprasPerdidas: eq.Q - ventas,
      EC: ecEf, EP: ep, revendedores: 0, estado: 0, tiempo: 0, malaAsignacion: 0, costoSancion: 0, costoExtra: 0,
      ECeficiente: ecEf, perdidaCantidad: ecEq + epEq - ecEf - ep };
    if (techo) {
      out.faltan = Qd - Qo;
      out.Pn = ventas > 0 ? precioDemanda(r, ventas) : eq.Pmax;       // lo que pagaría quien valora la última unidad
      out.brecha = vincula ? out.Pn - P : 0;
      out.renta = out.brecha * ventas;
      var regla = o.regla || 'eficiente', k = 0;
      if (['eficiente', 'fila', 'sorteo', 'reventa', 'sancion'].indexOf(regla) < 0) return mal('Esa regla de asignación no existe.');
      if (regla === 'sancion') {
        if (!esFinito(o.prob) || o.prob < 0 || o.prob > 1) return mal('La probabilidad de la sanción debe estar entre 0 y 100 %.');
        if (!esFinito(o.multa) || o.multa < 0) return mal('La multa debe ser un número mayor o igual que cero.');
        k = o.prob * o.multa;
      }
      out.regla = regla; out.k = k;
      out.hayReventa = vincula && ventas > 0 && (regla === 'reventa' || regla === 'sancion' && out.brecha > k && !cerca(out.brecha, k));
      out.asignacion = out.hayReventa ? 'reventa' : regla === 'sancion' ? (o.respaldo === 'eficiente' ? 'eficiente' : 'sorteo') : regla === 'reventa' ? 'eficiente' : regla;
      if (out.asignacion === 'fila') { out.tiempo = out.renta; out.EC = ecEf - out.tiempo; }
      if (out.asignacion === 'sorteo') { out.malaAsignacion = out.renta / 2; out.EC = ecEf - out.malaAsignacion; }
      if (out.hayReventa) {
        out.EC = ecEf - out.renta;
        out.revendedores = (out.brecha - k) * ventas;
        if (o.sancion === 'costo') out.costoSancion = k * ventas; else out.estado = k * ventas;
      }
    } else {
      out.sobran = Qo - Qd;
      out.sinVentaPorDemanda = eq.Q - Qd; out.sinVentaPorOferta = Qo - eq.Q;
      out.gasto = P * ventas; out.gastoInicial = eq.P * eq.Q;
      out.preparadas = vincula && o.conoce === false ? Qo : ventas;
      // Costo de lo preparado y no vendido: área bajo la oferta entre ventas y preparadas.
      var costo = function (q) { var x = Math.max(0, q - r.c), z = Math.max(0, -r.c); return (x * x - z * z) / (2 * r.d); };
      out.costoExtra = costo(out.preparadas) - costo(ventas);
      out.EP = ep - out.costoExtra;
    }
    out.BS = out.EC + out.EP + out.revendedores + out.estado;
    out.dEC = out.EC - ecEq; out.dEP = out.EP - epEq; out.perdida = out.equilibrio.BS - out.BS;
    return out;
  }

  // ── Cuña fiscal según a quién le cobra la ley (§7.4) ───────────────
  /**
   * o: { tipo: 'impuesto' | 'subsidio', monto, recaeEn: 'oferta' | 'demanda' }
   * Resuelve el mercado con la curva que la ley mueve. Con la oferta, el precio
   * del mercado es el que paga el comprador; con la demanda, el que recibe el
   * vendedor. El otro sale restando la cuña.
   */
  function cuna(r, o) {
    var eq = equilibrio(r);
    if (!eq.ok) return eq;
    if (eq.P <= 0 || eq.Q <= 0) return mal('El mercado debe tener un precio y una cantidad de equilibrio mayores que cero.');
    if (!o || !esFinito(o.monto) || o.monto < 0) return mal('El monto debe ser un número mayor o igual que cero.');
    var t = (o.tipo === 'subsidio' ? -1 : 1) * o.monto, enOferta = o.recaeEn !== 'demanda';
    var movida = enOferta ? { a: r.a, b: r.b, c: r.c - r.d * t, d: r.d } : { a: r.a - r.b * t, b: r.b, c: r.c, d: r.d };
    var m = equilibrio(movida);
    var Pc = enOferta ? m.P : m.P + t, Pv = enOferta ? m.P - t : m.P, Q = m.Q;
    // Impuesto que cierra el mercado, o subsidio que lleva un precio bajo cero.
    if (Q <= EPS * eq.Q) return mal('Con ese impuesto no se vende ninguna unidad: el monto supera la distancia entre lo máximo que pagaría el primer comprador y lo mínimo que aceptaría el primer vendedor.');
    if (Pc < -EPS || Pv < -EPS) return mal('Con ese monto uno de los dos precios sería negativo.');
    Pc = Math.max(0, Pc); Pv = Math.max(0, Pv);
    var ec = excedenteConsumidor(r, Pc, Q), ep = excedenteProductor(r, Pv, Q);
    if (!ec.ok) return ec;
    if (!ep.ok) return ep;
    var ecEq = excedenteConsumidor(r, eq.P, eq.Q).EC, epEq = excedenteProductor(r, eq.P, eq.Q).EP, G = t * Q;
    return { ok: true, equilibrio: { P: eq.P, Q: eq.Q, EC: ecEq, EP: epEq, BS: ecEq + epEq }, recaeEn: enOferta ? 'oferta' : 'demanda',
      movida: movida, t: t, Pc: Pc, Pv: Pv, Q: Q, G: G, EC: ec.EC, EP: ep.EP, BS: ec.EC + ep.EP + G,
      perdida: ecEq + epEq - ec.EC - ep.EP - G, parteComprador: r.d / (r.b + r.d), parteVendedor: r.b / (r.b + r.d) };
  }

  // ── L6 · Efectos sobre terceros ────────────────────────────────────
  /**
   * El tercero sufre un daño constante x por unidad (x > 0) o recibe un
   * beneficio constante (x < 0). Con una cuña t entre lo que paga el comprador
   * y lo que recibe el vendedor, se transa la cantidad en que la disposición a
   * pagar iguala el costo privado más t. El óptimo es ese mismo problema con t = x.
   */
  function cantidadConCuna(r, t) {
    var Q = (r.b * r.c + r.d * r.a - r.b * r.d * t) / (r.b + r.d);
    if (Q < r.c) Q = r.a - r.b * t;                  // las primeras c unidades se ofrecen a precio cero
    if (Q <= 1e-9 * Math.max(1, Math.abs(r.a))) return { ok: true, Q: 0, Pc: null, Pv: null };
    var Pc = precioDemanda(r, Q), Pv = Math.max(0, precioOferta(r, Q));
    if (Pc < -1e-9) return mal('Ese monto es tan grande que habría que pagarle al comprador por llevarse unidades. El laboratorio no cubre ese caso: usa un monto menor.');
    return { ok: true, Q: Q, Pc: Math.max(0, Pc), Pv: Pv };
  }

  /**
   * o: { efecto: 'dano' | 'beneficio', e, medida: 'ninguna' | 'corrige' |
   *      'impuesto' | 'subsidio', monto, q (unidad que se evalúa, opcional) }
   */
  function externalidad(r, o) {
    var eq = equilibrio(r);
    if (!eq.ok) return eq;
    if (eq.P <= 0 || eq.Q <= 0) return mal('El mercado debe tener un precio y una cantidad de equilibrio mayores que cero.');
    if (!esFinito(o.e) || o.e < 0) return mal('El daño o el beneficio por unidad debe ser un número mayor o igual que cero. El tipo de efecto se elige aparte.');
    var x = (o.efecto === 'beneficio' ? -1 : 1) * o.e, medida = o.medida || 'ninguna';
    var t = medida === 'corrige' ? x : medida === 'impuesto' ? o.monto : medida === 'subsidio' ? -o.monto : 0;
    if (!esFinito(t) || (medida === 'impuesto' || medida === 'subsidio') && o.monto < 0) return mal('Escribe el monto del impuesto o del subsidio: un número mayor o igual que cero.');
    var cuentas = function (tt) {
      var m = cantidadConCuna(r, tt);
      if (!m.ok) return m;
      var ec = m.Q ? excedenteConsumidor(r, m.Pc, m.Q).EC : 0, ep = m.Q ? excedenteProductor(r, m.Pv, m.Q).EP : 0;
      return { ok: true, Q: m.Q, Pc: m.Pc, Pv: m.Pv, t: tt, EC: ec, EP: ep, G: tt * m.Q || 0, externo: -x * m.Q || 0, BS: ec + ep + (tt - x) * m.Q };
    };
    var mercado = cuentas(0), optimo = cuentas(x), final = cuentas(t);
    if (!optimo.ok) return optimo;
    if (!final.ok) return final;
    // Costo (o disposición) social por unidad: costo privado más el efecto externo.
    var social = function (q) { return Math.max(0, precioOferta(r, q)) + x; };
    var franja = function (q1, q2) {                 // entre la demanda y el costo social
      var lo = Math.min(q1, q2), hi = Math.max(q1, q2);
      if (hi - lo < 1e-9 * Math.max(1, hi)) return [];
      var v = [[lo, precioDemanda(r, lo)], [hi, precioDemanda(r, hi)], [hi, social(hi)]];
      if (r.c > lo && r.c < hi) v.push([r.c, social(r.c)]);
      if (Math.abs(social(lo) - precioDemanda(r, lo)) > 1e-9 * Math.max(1, Math.abs(social(lo)))) v.push([lo, social(lo)]);
      return v;
    };
    var out = { ok: true, x: x, t: t, medida: medida, mercado: mercado, optimo: optimo, final: final, esquina: optimo.Q === 0,
      perdidaMercado: optimo.BS - mercado.BS, perdidaFinal: optimo.BS - final.BS, mejora: final.BS - mercado.BS,
      areaMercado: franja(mercado.Q, optimo.Q), areaFinal: franja(final.Q, optimo.Q), social: social };
    if (o.q !== null && o.q !== undefined) {
      if (!esFinito(o.q) || o.q < 0) return mal('La unidad que se evalúa debe ser un número mayor o igual que cero.');
      var bm = Math.max(0, precioDemanda(r, o.q)), cp = Math.max(0, precioOferta(r, o.q));
      out.unidad = { q: o.q, beneficio: bm, privado: cp, social: cp + x, neto: bm - cp - x };
    }
    return out;
  }

  // ── L6 · Bien público: suma vertical por tramos ────────────────────
  /**
   * p: { tipos: [{ n, alfa, beta }], k, h (cantidad que se evalúa, opcional) }
   * Cada persona del tipo i valora la unidad h en max(0, alfa − beta·h). Todas
   * usan la misma cantidad: por eso se suman valoraciones y no cantidades.
   */
  function bienPublico(p) {
    var T = p.tipos || [];
    if (T.length < 2 || T.length > 5) return mal('Completa entre dos y cinco tipos de usuarios.');
    for (var i = 0; i < T.length; i++) {
      if (!esFinito(T[i].n) || T[i].n < 1 || Math.floor(T[i].n) !== T[i].n) return mal('Tipo ' + (i + 1) + ': la cantidad de usuarios debe ser un número entero, de 1 en adelante.');
      if (!esFinito(T[i].alfa) || T[i].alfa <= 0) return mal('Tipo ' + (i + 1) + ': lo que vale la primera unidad debe ser mayor que cero.');
      if (!esFinito(T[i].beta) || T[i].beta <= 0) return mal('Tipo ' + (i + 1) + ': lo que baja el valor con cada unidad debe ser mayor que cero.');
    }
    if (!esFinito(p.k) || p.k <= 0) return mal('El costo por unidad debe ser mayor que cero.');
    var uno = function (t, h) { return Math.max(0, t.alfa - t.beta * h); };
    var suma = function (h) { return T.reduce(function (s, t) { return s + t.n * uno(t, h); }, 0); };
    var cortes = [0].concat(T.map(function (t) { return t.alfa / t.beta; })).sort(function (x, y) { return x - y; })
      .filter(function (x, j, l) { return !j || x - l[j - 1] > 1e-12 * Math.max(1, x); });
    var beneficio = function (h) {                    // área bajo la suma, tramo a tramo
      return T.reduce(function (s, t) { var m = Math.min(h, t.alfa / t.beta); return s + t.n * (t.alfa * m - t.beta * m * m / 2); }, 0);
    };
    var neto = function (h) { return beneficio(h) - p.k * h; };
    var Q = 0;
    for (var j = 1; j < cortes.length; j++) {
      var s0 = suma(cortes[j - 1]), s1 = suma(cortes[j]);
      if (s0 <= p.k) break;
      Q = s1 > p.k ? cortes[j] : cortes[j - 1] + (s0 - p.k) * (cortes[j] - cortes[j - 1]) / (s0 - s1);
    }
    var voluntaria = Math.max(0, Math.max.apply(null, T.map(function (t) { return (t.alfa - p.k) / t.beta; })));
    var linea = function (lo, hi) {                   // la suma vertical entre lo y hi, con sus quiebres
      return [lo].concat(cortes.filter(function (c) { return c > lo && c < hi; }), [hi]).map(function (h) { return [h, suma(h)]; });
    };
    var out = { ok: true, k: p.k, Q: Q, voluntaria: voluntaria, sumaCero: suma(0), hMax: cortes[cortes.length - 1],
      beneficio: beneficio(Q), costo: p.k * Q, neto: neto(Q), netoVoluntario: neto(voluntaria), mejora: neto(Q) - neto(voluntaria),
      curva: linea(0, cortes[cortes.length - 1]),
      area: Q - voluntaria > 1e-9 ? linea(voluntaria, Q).concat([[Q, p.k], [voluntaria, p.k]]).filter(function (v, n, l) { return !n || Math.abs(v[0] - l[n - 1][0]) + Math.abs(v[1] - l[n - 1][1]) > 1e-12; }) : [],
      aportes: T.map(function (t) { var a = uno(t, Q); return { n: t.n, porUnidad: a, total: a * Q, grupo: t.n * a * Q, valora: uno(t, 0) }; }),
      suma: suma, uno: uno };
    if (p.h !== null && p.h !== undefined) {
      if (!esFinito(p.h) || p.h < 0) return mal('La cantidad que se evalúa debe ser un número mayor o igual que cero.');
      out.enH = { h: p.h, suma: suma(p.h), sinTruncar: T.reduce(function (s, t) { return s + t.n * (t.alfa - t.beta * p.h); }, 0) };
    }
    return out;
  }

  /** Rivalidad según la capacidad: usar no estorba mientras quepan todos. */
  function clasificarBien(excluye, usuarios, capacidad) {
    if (!esFinito(usuarios) || usuarios < 0 || !esFinito(capacidad) || capacidad <= 0) return mal('Escribe cuántas personas lo usan a la vez y cuántas caben sin estorbarse (más de cero).');
    var rival = usuarios > capacidad;
    return { ok: true, rival: rival, excluye: !!excluye, clase: rival ? (excluye ? 'privado' : 'comun') : (excluye ? 'club' : 'publico') };
  }

  // ── L7 · Empresa y costos ──────────────────────────────────────────
  /**
   * Q(L) = A·L² − B·L³ entre 0 y 2A/(3B), donde el producto llega a su máximo.
   * o: { A, B, P, w, CF, sueldo, capital   costos de oportunidad por día
   *      cupo      máximo que se puede vender (opcional)
   *      jornadas  'enteras' | 'divisibles'
   *      L         contratación que se quiere evaluar (opcional) }
   *
   * No basta igualar P·PMg con w: esa ecuación tiene dos raíces y la menor es
   * el peor punto cercano. Se comparan la raíz mayor, los extremos y no operar.
   */
  function empresa(o) {
    if (!esFinito(o.A) || o.A <= 0 || !esFinito(o.B) || o.B <= 0) return mal('A y B deben ser números mayores que cero.');
    if (!esFinito(o.P) || o.P < 0) return mal('El precio debe ser un número mayor o igual que cero.');
    if (!esFinito(o.w) || o.w < 0) return mal('Escribe el pago por jornada: el laboratorio no supone uno.');
    if (!esFinito(o.CF) || o.CF < 0) return mal('El costo fijo debe ser un número mayor o igual que cero.');
    var sueldo = o.sueldo || 0, capital = o.capital || 0;
    if (!esFinito(sueldo) || sueldo < 0 || !esFinito(capital) || capital < 0) return mal('Los costos de oportunidad deben ser números mayores o iguales que cero.');
    var hayCupo = o.cupo !== null && o.cupo !== undefined;
    if (hayCupo && (!esFinito(o.cupo) || o.cupo < 0)) return mal('El máximo que se puede vender debe ser un número mayor o igual que cero.');
    var A = o.A, B = o.B, w = o.w, Lmax = 2 * A / (3 * B), enteras = o.jornadas !== 'divisibles';
    if (enteras && Lmax < 1) return mal('Con jornadas enteras no cabe ninguna antes del máximo físico. Prueba con jornadas divisibles.');
    var hayL = o.L !== null && o.L !== undefined;
    if (hayL && (!esFinito(o.L) || o.L < 0 || o.L > Lmax * (1 + EPS))) return mal('Las jornadas deben estar entre 0 y ' + String(Math.round(Lmax * 100) / 100).replace('.', ',') + ', donde el producto llega a su máximo.');
    if (hayL && enteras && Math.floor(o.L) !== o.L) return mal('Escribe una cantidad entera de jornadas, o elige jornadas divisibles.');
    var Q = function (L) { return A * L * L - B * L * L * L; };
    var pmg = function (L) { return Math.max(0, 2 * A * L - 3 * B * L * L); };
    var en = function (L) {                                     // todas las cuentas de una contratación
      var q = Q(L), vende = hayCupo ? Math.min(q, o.cupo) : q, ingreso = o.P * vende, CV = w * L, con = q > 0, m = pmg(L);
      return { L: L, Q: q, vende: vende, PMe: L > 0 ? A * L - B * L * L : null, PMg: m, dQ: L >= 1 ? q - Q(L - 1) : null,
        ingreso: ingreso, CV: CV, CT: o.CF + CV, CFMe: con ? o.CF / q : null, CVMe: con ? CV / q : null, CMe: con ? (o.CF + CV) / q : null,
        CMg: m > 1e-9 * A * Lmax ? w / m : null, contribucion: ingreso - CV, contable: ingreso - CV - o.CF, economico: ingreso - CV - o.CF - sueldo - capital };
    };
    // Candidatos continuos: raíz mayor de P·PMg = w, tope de ventas, máximo físico y no operar.
    var c = [0, Lmax], disc = o.P > 0 ? 4 * A * A - 12 * B * w / o.P : -1;
    if (disc >= 0) c.push((2 * A + Math.sqrt(disc)) / (6 * B));
    if (hayCupo && o.cupo < Q(Lmax)) {
      var lo = 0, hi = Lmax;
      for (var i = 0; i < 200; i++) { var m = (lo + hi) / 2; if (Q(m) < o.cupo) lo = m; else hi = m; }
      var Lc = Math.abs(hi - Math.round(hi)) < 1e-9 * Math.max(1, hi) ? Math.round(hi) : hi;
      c.push(Lc);
    }
    if (enteras) c = c.reduce(function (l, x) { var r = Math.round(x); if (Math.abs(x - r) < 1e-9 * Math.max(1, x)) return l.concat([r]); return l.concat([Math.floor(x), Math.ceil(x)]); }, []).filter(function (x) { return x <= Lmax * (1 + EPS); });
    var escala = Math.max(1, o.P * Q(Lmax), w * Lmax);
    var mejor = en(0);
    c.slice().sort(function (x, y) { return x - y; }).forEach(function (x) { var k = en(x); if (k.contribucion > mejor.contribucion + 1e-10 * escala) mejor = k; });
    // Empate con no operar: el precio iguala el mínimo del costo variable medio.
    var activo = c.map(en).filter(function (k) { return k.L > 0; }).sort(function (x, y) { return y.contribucion - x.contribucion; })[0];
    var empate = !!activo && mejor.L === 0 && activo.Q > 0 && Math.abs(activo.contribucion) <= 1e-9 * escala;
    var elegida = hayL ? en(o.L) : empate ? activo : mejor;
    var signo = function (x) { return Math.abs(x) <= 1e-9 * escala ? 0 : x > 0 ? 1 : -1; };
    var oportunidad = sueldo + capital, base = empate ? activo : mejor;
    return { ok: true, Lmax: Lmax, Qmax: Q(Lmax), LpmgMax: A / (3 * B), pmgMax: A * A / (3 * B), LpmeMax: A / (2 * B), pmeMax: A * A / (4 * B),
      minCVMe: 4 * B * w / (A * A), Q: Q, pmg: pmg, en: en, optimo: mejor, empate: empate, elegida: elegida, propia: hayL,
      parar: -o.CF, oportunidad: oportunidad,
      hoy: empate ? 'indiferente' : mejor.L > 0 ? 'abrir' : 'suspender',
      vence: ['salir', 'indiferente', 'renovar'][signo(base.economico) + 1],
      fijoUmbral: Math.max(0, base.contribucion) - oportunidad };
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
    clasificar: clasificar,
    fpp: fpp,
    asignacion: asignacion,
    flujoCircular: flujoCircular,
    recorridoSueldo: recorridoSueldo,
    precioRegulado: precioRegulado,
    cuna: cuna,
    empresa: empresa,
    externalidad: externalidad,
    bienPublico: bienPublico,
    clasificarBien: clasificarBien,
    comercio: comercio,
    ventajaComparativa: ventajaComparativa
  };
}));
