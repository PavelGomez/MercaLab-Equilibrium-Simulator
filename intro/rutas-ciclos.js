/*
 * MercaLab · Trayectoria — INTRO_ROUTES (§8.11).
 *
 * Cada ruta declara sus listas de parámetros, el orden de los índices y
 * derivar(), que calcula las respuestas esperadas con aritmética exacta, y
 * además sus textos, preguntas, laboratorio y diagnósticos (más abajo,
 * «Contenido de las rutas», tomados del Volumen II y del Anexo A). Las rutas
 * que aún no tienen contenido van en borrador (BORRADORES, al final).
 *
 * derivar() replica ciclo1()…ciclo13() de tools/consolidador/ciclos_referencia.py
 * línea por línea, con los mismos nombres de claves. Las pruebas comparan cada
 * combinación posible de parámetros con la versión de Python.
 *
 * UMD: window.MercaLabRutasCiclos en el navegador y module.exports en Node.
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./fraccion.js'), require('./generador.js'));
  } else {
    raiz.MercaLabRutasCiclos = fabrica(raiz.MercaLabFraccion, raiz.MercaLabGenerador);
  }
})(typeof self !== 'undefined' ? self : this, function (Fr, Gen) {
  'use strict';

  var F = Fr.F;

  // Decisión de la Ruta 1: aceptar, rechazar o indiferente según el margen.
  function decidir(mp, umbral) {
    var c = F(mp).cmp(umbral);
    return c > 0 ? 'aceptar' : c < 0 ? 'rechazar' : 'indiferente';
  }

  // ── Ciclo 1 · Elección (FPP lineal) ───────────────────────────────────
  function ciclo1(p) {
    var H = F(p.H), e = F(p.e), r = F(p.r), X = F(p.X), me = F(p.me), mp = F(p.mp);
    var umbral = me.entre(r);
    var umbral2 = F(2).por(me).entre(r);
    return {
      H: H, e: e, p: e.por(r), r: r, X: X, me: me, mp: mp,
      Emax: e.por(H), Pmax: e.por(r).por(H), CO_emp: r, CO_pan: F(1).entre(r), dE: X.neg().entre(r),
      umbral_mp: umbral, decision: decidir(mp, umbral),
      transf_CO_pan: F(2).entre(r), transf_umbral_mp: umbral2, transf_decision: decidir(mp, umbral2),
    };
  }

  // ── Ciclo de práctica · Elección (Taller de costura) ─────────────────
  // La misma frontera lineal del Ciclo 1 con otros bienes (poleras y
  // chaquetas). La transferencia es distinta: aquí se duplican las chaquetas
  // por hora, no las poleras. Fuera de los 13 ciclos y sin nota.
  function practica(p) {
    var b = ciclo1(p), r = F(p.r), me = F(p.me), mp = F(p.mp);
    var umbral2 = me.entre(F(2).por(r));
    b.transf_CO_pan = F(1).entre(F(2).por(r)); b.transf_umbral_mp = umbral2; b.transf_decision = decidir(mp, umbral2);
    return b;
  }

  // ── Ciclo 2 · Asignación (entradas) ───────────────────────────────────
  // w: miles de pesos por hora (ingreso mínimo ÷ horas de la jornada). Igual a
  // W_HORA del Anexo B; se actualiza cuando el profesor fije el de 2027.
  var W_HORA = F(3);
  function ciclo2(p) {
    var K = F(p.K), b = F(p.b), Ps = F(p.Ps), p0 = F(p.p0);
    var a = K.mas(b.por(Ps));
    var Pmax = a.entre(b);
    var brecha = Ps.menos(p0);
    return {
      K: K, b: b, Pstar: Ps, p0: p0, a: a, Pmax: Pmax, exceso: b.por(brecha), horas_fila: brecha.entre(W_HORA),
      prima_reventa: brecha, V_precio: K.por(Pmax.mas(Ps)).entre(2), V_sorteo: K.por(Pmax.mas(p0)).entre(2),
      perdida_sorteo: K.por(brecha).entre(2), transf_horas: brecha.menos(5).entre(W_HORA),
      transf_exceso: b.por(brecha.menos(5)),
    };
  }

  // ── Ciclo 3 · Demanda y oferta (dólar) ────────────────────────────────
  function ciclo3(p) {
    var Ps = F(p.Ps), Qs = F(p.Qs), b = F(p.b), d = F(p.d), m = F(p.m), n = F(p.n);
    var a = Qs.mas(b.por(Ps)), c = Qs.menos(d.por(Ps));
    var dc = b.mas(d).por(m).neg();
    return {
      Pstar: Ps, Qstar: Qs, a: a, b: b, c: c, d: d, m: m, dc: dc, c1: c.mas(dc), P1: Ps.mas(m), Q1: Qs.menos(b.por(m)),
      n: n, da: b.mas(d).por(n), transf_P: Ps.mas(n), transf_Q: Qs.mas(d.por(n)),
    };
  }

  // ── Ciclo 4 · Equilibrio y cambios (helada) ───────────────────────────
  function ciclo4(p) {
    var Ps = F(p.Ps), Qs = F(p.Qs), b = F(p.b), d = F(p.d), m = F(p.m), s = F(p.s);
    var a = Qs.mas(b.por(Ps)), c = Qs.menos(d.por(Ps));
    var dc = b.mas(d).por(m).neg();
    var Q1 = Qs.menos(b.por(m));
    var m1 = m.menos(1);
    // P0 y Q0: el equilibrio inicial que se pregunta en la letra a del Volumen II.
    return {
      Pstar: Ps, Qstar: Qs, P0: Ps, Q0: Qs, a: a, b: b, c: c, d: d, m: m, s: s, dc: dc, c1: c.mas(dc), P1: Ps.mas(m), Q1: Q1,
      pedido0: s.por(Qs).entre(100), pedido1: s.por(Q1).entre(100),
      transf_P: Ps.mas(m1), transf_Q: Qs.menos(b.por(m1)),
    };
  }

  // ── Ciclo 5 · Excedentes (costos logísticos) ──────────────────────────
  function excedentes(a, b, c, d) {
    var P = a.menos(c).entre(b.mas(d)), Q = a.menos(b.por(P));
    var Pmax = a.entre(b), Pmin = c.neg().entre(d);
    var medio = F(1, 2);
    return { P: P, Q: Q, EC: medio.por(Pmax.menos(P)).por(Q), EP: medio.por(P.menos(Pmin)).por(Q), Pmax: Pmax, Pmin: Pmin };
  }
  function ciclo5(p) {
    var Ps = F(p.Ps), Qs = F(p.Qs), gs = F(p.gs), gd = F(p.gd), m = F(p.m);
    var Pmin = Ps.menos(gs), Pmax = Ps.mas(gd);
    var d = Qs.entre(gs), b = Qs.entre(gd);
    var a = b.por(Pmax), c = d.neg().por(Pmin);
    var x0 = excedentes(a, b, c, d);
    var dc = b.mas(d).por(m);
    var x1 = excedentes(a, b, c.mas(dc), d);
    var dMedio = d.entre(2);
    var traspasoT = dMedio.entre(b.mas(dMedio));
    return {
      Pstar: x0.P, Qstar: x0.Q, a: a, b: b, c: c, d: d, Pmax: Pmax, Pmin: Pmin, m: m, dc: dc, c1: c.mas(dc), Pmin1: x1.Pmin,
      P1: x1.P, Q1: x1.Q, EC0: x0.EC, EP0: x0.EP, EC1: x1.EC, EP1: x1.EP, dEC: x1.EC.menos(x0.EC), dEP: x1.EP.menos(x0.EP),
      baja_costo: dc.entre(d), traspaso: d.entre(b.mas(d)),
      transf_traspaso: traspasoT, transf_baja_precio: dc.entre(d).por(traspasoT),
    };
  }

  // ── Ciclo 6 · Elasticidad por tramos (tarifa) ─────────────────────────
  function ciclo6(p) {
    var Pm = F(p.Pm), b = F(p.b), dl = F(p.delta);
    var a = F(2).por(b).por(Pm);
    var P0 = Pm.mas(dl), Q0 = a.menos(b.por(P0));
    var eps0 = b.neg().por(P0).entre(Q0);
    var dP = F(dl.cmp(0) > 0 ? -10 : 10);
    var P1 = P0.mas(dP), Q1 = a.menos(b.por(P1));
    var IT0 = P0.por(Q0), IT1 = P1.por(Q1);
    var arco = Q1.menos(Q0).entre(Q1.mas(Q0)).entre(P1.menos(P0).entre(P1.mas(P0)));
    // Transferencia: entra un competidor; la sensibilidad al precio se duplica
    // (b' = 2b) y, a la tarifa actual, la aerolínea sigue vendiendo Q0 pasajes
    // (a' = Q0 + 2b·P0).
    var b2 = F(2).por(b);
    var epsT = F(2).por(eps0);
    var aT = Q0.mas(b2.por(P0));
    var uno = F(1);
    // Como en el Anexo B: tramo con dos ramas (|ε| = 1 cuenta como inelástico);
    // tramo_t con tres.
    return {
      Pm: Pm, a: a, b: b, delta: dl, P0: P0, Q0: Q0, eps0: eps0,
      tramo: eps0.abs().cmp(uno) > 0 ? 'elástico' : 'inelástico',
      dP: dP, P1: P1, Q1: Q1, IT0: IT0, IT1: IT1, dIT: IT1.menos(IT0), arco: arco, Pmax_IT: Pm, b_t: b2, a_t: aT,
      Pm_t: aT.entre(F(2).por(b2)), IT1_t: P1.por(aT.menos(b2.por(P1))), Q0_t: Q0, eps_t: epsT,
      tramo_t: epsT.abs().cmp(uno) > 0 ? 'elástico' : epsT.abs().cmp(uno) < 0 ? 'inelástico' : 'unitario',
    };
  }

  // ── Ciclo 7 · Ventaja comparativa (dos predios) ───────────────────────
  // Rendimientos y horas fijos del caso; x son las cajas de cereza que entrega
  // Norte por igual número de cajas de uva.
  function ciclo7(p) {
    var x = F(p.x), H = F(400), nx = F(10), ny = F(8), sx = F(4), sy = F(6), flete = F(1, 4);
    var coN = ny.entre(nx), coS = sy.entre(sx);
    return {
      x: x, co_norte: coN, co_sur: coS, quiebre_x: nx.por(H), quiebre_y: sy.por(H),
      extra_norte: x.por(F(1).menos(coN)), extra_sur: x.por(coS.menos(1)),
      saldo_norte_flete: x.por(F(1).menos(flete).menos(coN)), limite_inferior: coN.mas(flete), limite_superior: coS,
    };
  }

  // ── Ciclo 8 · Arancel sobre bicicletas ────────────────────────────────
  // La tasa va en puntos porcentuales y se convierte una sola vez a monto (t).
  function ciclo8(p) {
    var tasa = F(p.arancel_pct), a = F(400), b = F(2), c = F(-80), d = F(2), pw = F(100);
    var t = pw.por(tasa).entre(100), pa = a.menos(c).entre(b.mas(d));
    var qdL = a.menos(b.por(pw)), qoL = c.mas(d.por(pw));
    var P = pw.mas(t), qd = a.menos(b.por(P)), qo = c.mas(d.por(P)), m = qd.menos(qo);
    var ec = qd.por(qd).entre(b.por(2)), ep = qo.por(qo).entre(d.por(2)), g = t.por(m);
    return {
      arancel_pct: tasa, t: t, p_autarquia: pa, m_libre: qdL.menos(qoL), precio: P, qd: qd, qo: qo, importaciones: m,
      ec: ec, ep: ep, fisco: g, bs: ec.mas(ep).mas(g), ahorro_neto: t.por(10).menos(45),
    };
  }

  // ── Ciclo 9 · Sobretasa, cuota y licencias ────────────────────────────
  // Monto específico por lote. La transferencia es otro mercado externo.
  function ciclo9(p) {
    var t = F(p.t), a = F(100), b = F(1), c = F(-20), d = F(1), pw = F(40), dos = F(2);
    var P = pw.mas(t), qd = a.menos(b.por(P)), qo = c.mas(d.por(P)), k = qd.menos(qo), renta = t.por(k);
    var perdida = t.por(t).por(b.mas(d)).entre(dos);
    var pwx = F(80), tx = F(10), Px = pwx.menos(tx), x = c.mas(d.por(Px)).menos(a.menos(b.por(Px)));
    return {
      t: t, precio: P, qd: qd, qo: qo, cuota: k, renta: renta, perdida_renta_nacional: perdida, perdida_renta_extranjera: perdida.mas(renta),
      p_exportacion: Px, exportaciones: x, fisco_exportacion: tx.por(x), perdida_exportacion: tx.por(tx).por(b.mas(d)).entre(dos),
    };
  }

  // ── Ciclo 10 · Piso laboral, impuesto y subsidio ──────────────────────
  // La magnitud es la cuña por caja. El subsidio parte otra vez del caso libre.
  // Las pendientes son distintas a propósito: el comprador carga d/(b + d) = 3/4
  // de la cuña y el vendedor 1/4, y no la mitad cada uno.
  function ciclo10(p) {
    var w = F(p.magnitud), a = F(58), b = F(1), c = F(-6), d = F(3), bd = b.mas(d), base = a.menos(c).entre(bd);
    function con(t) {
      var pc = base.mas(d.por(t).entre(bd)), pv = pc.menos(t), q = a.menos(b.por(pc)), g = t.por(q);
      var ec = q.por(q).entre(b.por(2)), ep = q.por(q).entre(d.por(2));
      return { pc: pc, pv: pv, q: q, g: g, bs: ec.mas(ep).mas(g) };
    }
    var i = con(w), s = con(w.neg());
    var piso = F(24), contratos = F(100).menos(F(2).por(piso)), ofertas = F(20).mas(F(2).por(piso));
    var techo = F(14), qo = c.mas(d.por(techo)), pn = a.menos(qo).entre(b), renta = pn.menos(techo).por(qo);
    var ec = qo.por(qo).entre(b.por(2)), ep = qo.por(qo).entre(d.por(2));
    return {
      magnitud: w, contratos: contratos, sin_contrato: ofertas.menos(contratos),
      pc_imp: i.pc, pv_imp: i.pv, q_imp: i.q, g_imp: i.g, bs_imp: i.bs, pc_sub: s.pc, pv_sub: s.pv, q_sub: s.q, g_sub: s.g, bs_sub: s.bs,
      precio_reventa: pn, renta_reventa: renta, bs_reventa: ec.mas(ep).mas(renta),
    };
  }

  // ── Ciclo 11 · Un daño por unidad y una ronda compartida ──────────────
  function ciclo11(p) {
    var e = F(p.e), bm = F(100), cm = F(20), dos = F(2), qm = bm.menos(cm).entre(dos), qs = bm.menos(cm).menos(e).entre(dos);
    var pc = bm.menos(qs), pv = pc.menos(e);
    // Vigilancia: suma vertical de 9 − h, 7 − h y 5 − h; las cuatro horas caen donde los tres la valoran.
    var valora = [9, 7, 5].map(function (x) { return F(x); }), k = F(9), horas = valora[0].mas(valora[1]).mas(valora[2]).menos(k).entre(F(3));
    var qb = bm.menos(cm).mas(F(12)).entre(dos), qi = bm.menos(cm).menos(F(12)).entre(dos), falta = qb.menos(qi);
    return {
      e: e, qm: qm, qs: qs, pc: pc, pv: pv, fisco: e.por(qs), dano_final: e.por(qs), mejora: e.por(qm.menos(qs)).entre(dos),
      horas: horas, aporte1: valora[0].menos(horas), aporte2: valora[1].menos(horas), aporte3: valora[2].menos(horas),
      qs_beneficio: qb, gasto_subsidio: F(12).por(qb), perdida_con_impuesto: falta.por(F(24)).entre(dos),
    };
  }

  // ── Ciclos 12 y 13 · Q = 3L² − 0,05L³, con precio de $1.000 ───────────
  // Se comparan las 41 contrataciones enteras en aritmética exacta.
  function producto(L) { return F(3).por(F(L * L)).menos(F(1, 20).por(F(L * L * L))); }
  function mejorJornada(w, tope) {
    var mejor = { L: 0, Q: F(0), aporte: F(0) };
    for (var L = 1; L <= 40; L++) {
      var Q = producto(L), vende = tope && Q.cmp(tope) > 0 ? tope : Q, aporte = vende.menos(w.por(F(L)));
      if (aporte.cmp(mejor.aporte) > 0) mejor = { L: L, Q: Q, aporte: aporte };
    }
    return mejor;
  }

  // ── Ciclo 12 · Contratar para la vendimia (miles de pesos por día) ────
  function ciclo12(p) {
    var w = F(p.jornal_pesos).entre(F(1000)), fijo = F(400), A = F(3), B = F(1, 20);
    var x = mejorJornada(w, null), y = mejorJornada(w, F(1350));
    return {
      jornal_pesos: F(p.jornal_pesos), L_pmg_max: A.entre(F(3).por(B)), L_pme_max: A.entre(F(2).por(B)), L_q_max: F(2).por(A).entre(F(3).por(B)),
      L_opt: F(x.L), q_opt: x.Q, cv: w.por(F(x.L)), aporte: x.aporte, resultado: x.aporte.menos(fijo),
      L_cupo: F(y.L), resultado_cupo: y.aporte.menos(fijo),
    };
  }

  // ── Ciclo 13 · Abrir mañana, renovar después (miles de pesos por día) ─
  function ciclo13(p) {
    var f = F(p.fijo_miles), w = F(38400).entre(F(1000)), otra = F(120), x = mejorJornada(w, null);
    var minimo = F(4).por(F(1, 20)).por(F(38400)).entre(F(9)), manana = F(800);     // 4B·w/A²
    var c = manana.cmp(minimo);
    return {
      fijo_miles: f, resultado_parar: f.neg(), resultado_abrir: x.aporte.menos(f), resultado_renovar: x.aporte.menos(f).menos(otra),
      arriendo_umbral: x.aporte.menos(otra), min_cvme_pesos: minimo, decision_800: c > 0 ? 'abrir' : c < 0 ? 'suspender' : 'da lo mismo',
    };
  }

  // Listas y orden de los índices: Anexo A. r = 5/2 se escribe 2.5 y F() lo
  // lee exacto.
  var INTRO_ROUTES = {
    1: { ciclo: 1, parametros: { listas: { H: [36, 40, 42, 48], e: [20, 24, 30, 40], r: [2, 2.5, 3, 4], X: [60, 120, 180, 240], me: [600, 700, 800, 900], mp: [150, 200, 250, 300] }, orden: ['H', 'e', 'r', 'X', 'me', 'mp'] }, derivar: ciclo1 },
    2: { ciclo: 2, parametros: { listas: { K: [8000, 10000, 12000, 15000], b: [100, 200, 250, 500], Ps: [40, 45, 50, 60], p0: [20, 25, 30] }, orden: ['K', 'b', 'Ps', 'p0'] }, derivar: ciclo2 },
    3: { ciclo: 3, parametros: { listas: { Ps: [380, 400, 420, 450], Qs: [1200, 1500, 1800, 2400], b: [2, 3, 4, 5], d: [1, 2, 3, 4], m: [10, 15, 20, 25], n: [10, 20] }, orden: ['Ps', 'Qs', 'b', 'd', 'm', 'n'] }, derivar: ciclo3 },
    4: { ciclo: 4, parametros: { listas: { Ps: [20, 22, 24, 25], Qs: [300, 360, 400, 480], b: [4, 5, 6, 8], d: [6, 8, 10, 12], m: [2, 3, 4], s: [2, 3, 4, 5] }, orden: ['Ps', 'Qs', 'b', 'd', 'm', 's'] }, derivar: ciclo4 },
    5: { ciclo: 5, parametros: { listas: { Ps: [14, 15, 16, 18], Qs: [240, 480], gs: [6, 8, 10], gd: [12, 16, 20, 24], m: [1, 2] }, orden: ['Ps', 'Qs', 'gs', 'gd', 'm'] }, derivar: ciclo5 },
    6: { ciclo: 6, parametros: { listas: { Pm: [45, 50, 55, 60], b: [20, 30, 40, 50], delta: [-20, -10, 10, 20] }, orden: ['Pm', 'b', 'delta'] }, derivar: ciclo6 },
    7: { ciclo: 7, parametros: { listas: { x: [600, 800, 1000] }, orden: ['x'] }, derivar: ciclo7 },
    8: { ciclo: 8, parametros: { listas: { arancel_pct: [4, 6, 10] }, orden: ['arancel_pct'] }, derivar: ciclo8 },
    9: { ciclo: 9, parametros: { listas: { t: [6, 10, 14] }, orden: ['t'] }, derivar: ciclo9 },
    10: { ciclo: 10, parametros: { listas: { magnitud: [2, 4, 6] }, orden: ['magnitud'] }, derivar: ciclo10 },
    11: { ciclo: 11, parametros: { listas: { e: [8, 12, 16] }, orden: ['e'] }, derivar: ciclo11 },
    12: { ciclo: 12, parametros: { listas: { jornal_pesos: [38400, 30600, 21600] }, orden: ['jornal_pesos'] }, derivar: ciclo12 },
    13: { ciclo: 13, parametros: { listas: { fijo_miles: [50, 150, 300] }, orden: ['fijo_miles'] }, derivar: ciclo13 },
  };

  // ── Contenido de las rutas (§8.11, Anexos A y A2, Volumen II) ─────────
  //
  // Fuente principal de los textos: la guía semanal (Volumen II, semanas 1 a
  // 6, versión 1 del 17-12-2026). Copiados de ahí: el problema de negocio
  // (situacion), el enunciado de la predicción, la unidad, los rasgos foco,
  // el texto de cada pregunta y su rasgo, las unidades y la alternativa
  // cuando falta una pieza del laboratorio (pasada a segunda persona).
  //
  // Lo que el Anexo A fija manda: la lista de preguntas de cada ruta, las
  // variables de la predicción de las Rutas 1, 2, 4 y 6 con sus opciones,
  // los diagnósticos y las consignas de narración, transferencia y salida
  // (que coinciden con el Volumen II).
  //
  // Rasgo de cada pregunta: el que el Volumen II pone a la letra de la que
  // sale. P0 y Q0 de la Ruta 4 (letra a: A1, A2) van con A2, por indicación
  // del profesor (18-12-2026). Si la letra trae dos (Ruta 2 e: A2, B4; Ruta 4 b: A1, B1; Ruta 5 d:
  // A2, B2), va el primero. Las preguntas que el Volumen II no tiene (la
  // clasificación de noticias de la Ruta 3) y las de transferencia, sin rasgo.
  //
  // Redactado en la fase 1, sin fuente (sin_fuente): las preguntas guía de
  // la narración y las reglas de presencia. La lista «contraste» (los valores
  // que se anotan al leer el laboratorio) sigue lo que el Volumen II dice que
  // se lee en cada laboratorio, limitado a preguntas numéricas.
  //
  // El dato chileno de cada problema llega con los casos (etapa 15).
  //
  // En los textos, {clave} se reemplaza por el valor personal del estudiante.

  // Ciclos 7 a 13 (encargo complementario v1.0): la fuente es la segunda
  // edición de la guía (Volumen II v2.0) y la nota de estudio de cada sesión
  // (III-B v1.1). Esa edición no asigna un rasgo a cada actividad, así que sus
  // preguntas van sin rasgo. Cada ruta tiene un solo parámetro personal, el
  // del selector de la guía, con su lista en el orden A, B, C. La letra no se
  // guarda. Llevan además una alternativa manual por si el laboratorio no abre.
  function fuente(semana, nota) { return 'Volumen II v2.0, semana ' + semana + '; nota ' + nota + ' (III-B v1.1)'; }

  var DIRECCION = ['sube', 'baja', 'no cambia', 'no sé'];
  var GUIA = ['¿Qué representa?', '¿Por qué tiene ese signo o ese tamaño?', '¿Qué pasa si cambia?'];
  var SIN_FUENTE = ['narracion.preguntas_guia', 'reglas_presencia'];
  var CURVA = ['la demanda, a la derecha', 'la demanda, a la izquierda', 'la oferta, a la derecha', 'la oferta, a la izquierda'];

  // Fecha ISO menos n días, sin depender de la zona horaria.
  function menosDias(iso, n) {
    var d = new Date(iso + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() - n);
    return d.toISOString().slice(0, 10);
  }

  function num(id, texto, unidad, rasgo, extra) {
    var q = { id: id, tipo: 'numero', texto: texto, unidad: unidad, esperado: id, rasgo: rasgo || null };
    for (var k in extra) q[k] = extra[k];
    return q;
  }
  function opc(id, texto, opciones, rasgo, extra) {
    var q = { id: id, tipo: 'opcion', texto: texto, opciones: opciones, esperado: id, rasgo: rasgo || null };
    for (var k in extra) q[k] = extra[k];
    return q;
  }
  function vis(clave, etiqueta, unidad) { return { clave: clave, etiqueta: etiqueta, unidad: unidad }; }
  // Un número exacto (fracción) para la URL: con punto decimal, como pide
  // §4. Las combinaciones de las listas dan enteros en todos los casos.
  function n(x) { return String(+x.valor().toFixed(6)); }

  var CONTENIDO = {
    1: {
      id: 'c01-eleccion-horno', semana: 1, fechas: { martes: '2027-03-09', miercoles: '2027-03-10' },
      unidad: 1, rasgos_foco: ['A1', 'C1'],
      titulo: 'Escasez, elección y costo de oportunidad',
      laboratorio: { tab: 'eleccion', nombre: 'L1 · Elección', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/eleccion?H=' + n(v.H) + '&e=' + n(v.e) + '&p=' + n(v.p) + '&mE=' + n(v.me) + '&mP=' + n(v.mp) + '&pedido=' + n(v.X);
      },
      situacion_titulo: 'Un horno, dos productos',
      situacion: 'Camila y su hermano tienen una pyme en Maipú, «Horno de Barrio» (caso ficticio). Tienen un solo horno industrial, que pueden usar H horas a la semana. En una hora de horno salen e empanadas de pino o p panes amasados, pero no las dos cosas a la vez. Hoy venden todo lo que hornean. El almacén de la esquina les ofrece comprarles X panes amasados más por semana. Cada empanada les deja un margen de $m_E y cada pan, de $m_P (margen = precio de venta menos ingredientes). Camila no sabe si aceptar.',
      nota_parametros: 'Las letras del texto (H, e, p, X, m_E y m_P) son tus parámetros personales. Sus valores aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'Si Camila acepta el pedido de pan, ¿qué pasa con la cantidad de empanadas que puede hornear: sube, se mantiene o baja? Más o menos, ¿cuántas empanadas por cada 10 panes extra? Explica tu razonamiento en tres líneas y marca tu confianza: baja, media o alta.',
        variables: [
          { id: 'empanadas', etiqueta: 'Empanadas que puede hornear', opciones: ['sube', 'se mantiene', 'baja'] },
          { id: 'por10', etiqueta: '¿Cuántas empanadas por cada 10 panes extra?', tipo: 'numero', unidad: 'empanadas' },
        ],
      },
      visibles: [vis('H', 'Horas de horno por semana (H)', 'horas'), vis('e', 'Empanadas por hora (e)', 'empanadas'),
        vis('p', 'Panes por hora (p)', 'panes'), vis('X', 'Pedido del almacén (X)', 'panes por semana'),
        vis('me', 'Margen por empanada (m_E)', 'pesos'), vis('mp', 'Margen por pan (m_P)', 'pesos')],
      preguntas: [
        num('Pmax', 'a. Escribe tu frontera de posibilidades: cuántos panes (P) puede hacer la pyme si hace E empanadas. ¿Cuántos panes hace si no hace empanadas?', 'panes por semana', 'A1'),
        num('CO_emp', 'b. ¿Cuál es el costo de oportunidad de una empanada, medido en panes?', 'panes por empanada', 'A2'),
        num('CO_pan', 'b. ¿Y el de un pan, medido en empanadas?', 'empanadas por pan', 'A2'),
        num('dE', 'c. Si aceptan el pedido de {X} panes, ¿cuántas empanadas dejan de hacer? Escríbelo como cambio, con signo negativo.', 'empanadas por semana', 'A2'),
        num('umbral_mp', 'd. Compara el margen que se gana con el pan y el que se pierde en empanadas: ¿desde qué margen por pan conviene aceptar?', 'pesos por pan', 'C1'),
        opc('decision', 'd. Con un margen por pan de ${mp}, ¿conviene aceptar?', ['aceptar', 'rechazar', 'indiferente'], 'C1'),
      ],
      contraste: ['Pmax', 'CO_emp', 'dE', 'umbral_mp'],
      diagnosticos: ['Coincide.', 'Invertí la pendiente: usé e/p en vez de p/e.', 'Error aritmético.', 'Confundí horas con unidades.', 'Otro (explica).'],
      narracion: { minutos: 15, consigna: 'Explícale a Camila qué significa el número que multiplica a E en tu frontera: qué representa, por qué es negativo y qué pasaría con él si compraran una segunda bandeja que duplica las empanadas por hora. Usa tus números y no copies fórmulas sin explicarlas.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'La pyme compra la bandeja: ahora salen 2e empanadas por hora. ¿Cuál es el nuevo costo de oportunidad de un pan? ¿Sigue conviniendo el pedido del almacén?',
        autonoma: true,
        preguntas: [
          num('transf_CO_pan', 'Nuevo costo de oportunidad de un pan.', 'empanadas por pan'),
          num('transf_umbral_mp', 'Nuevo margen por pan desde el que conviene el pedido.', 'pesos por pan'),
          opc('transf_decision', 'Con un margen por pan de ${mp}, ¿qué conviene ahora?', ['aceptar', 'rechazar', 'indiferente']),
        ],
      },
      salida: { consigna: 'En dos líneas: ¿recomiendas aceptar el pedido? Di qué sacrifica Camila y qué condición te haría cambiar de opinión.' },
      reglas_presencia: { parametros: ['H', 'e', 'p', 'X', 'm_E', 'm_P'], unidades: ['empanada', 'pan', 'hora', 'peso'] },
    },
    2: {
      id: 'c02-asignacion-entradas', semana: 2, fechas: { martes: '2027-03-16', miercoles: '2027-03-17' },
      unidad: 1, rasgos_foco: ['B3', 'B4'],
      titulo: 'Procesos asignativos, sistemas y agentes',
      laboratorio: { tab: 'asignacion', nombre: 'L2 · Asignación', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/asignacion?K=' + n(v.K) + '&a=' + n(v.a) + '&b=' + n(v.b) + '&p0=' + n(v.p0) + '&w=' + n(W_HORA);
      },
      situacion_titulo: '¿Precio, fila virtual o sorteo?',
      situacion: '«Sonido Sur», una productora de Santiago (caso ficticio), organiza un concierto con K entradas. Al precio que vaciaría el mercado, P* miles de pesos, se venderían todas sin que nadie quede con ganas. La productora quiere un «precio popular» de p0 miles de pesos, más bajo, y duda entre venderlas por fila virtual (el primero que llega compra) o por sorteo entre los inscritos. Por cada mil pesos que baja el precio, b personas más quieren una entrada.',
      nota_parametros: 'Las letras del texto (K, P*, p0 y b) son tus parámetros personales. Sus valores aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'La productora vende a precio popular. ¿Qué crees que pasará? ¿Quiénes terminarán con las entradas: los que más las valoran, los que llegan primero o los que tienen suerte? ¿Aparecerá la reventa? Tres líneas y tu confianza.',
        variables: [
          { id: 'quien', etiqueta: '¿Quiénes terminarán con las entradas?', opciones: ['los que más valoran', 'los primeros', 'los que tienen suerte'] },
          { id: 'reventa', etiqueta: '¿Aparecerá la reventa?', opciones: ['sí', 'no'] },
        ],
      },
      visibles: [vis('K', 'Entradas disponibles (K)', 'entradas'), vis('b', 'Pendiente de la demanda (b)', 'personas por cada mil pesos'),
        vis('Pstar', 'Precio que vacía el mercado (P*)', 'miles de pesos'), vis('p0', 'Precio popular (p0)', 'miles de pesos')],
      fijos: [{ clave: 'w', etiqueta: 'Valor de una hora en la fila (w)', valor: W_HORA, unidad: 'miles de pesos por hora' }],
      preguntas: [
        num('a', 'a. Escribe tu demanda de entradas, Qd = a − bP, y verifica que a precio P* se piden K entradas. ¿Cuánto vale a?', 'personas', 'A1'),
        num('exceso', 'b. A precio popular, ¿cuántas personas quieren entrada y no la consiguen?', 'personas', 'A2'),
        num('horas_fila', 'c. Si en la fila virtual cada persona valora su hora en w miles de pesos, ¿cuántas horas de fila se forman?', 'horas', 'A2'),
        num('prima_reventa', 'd. Si se permite la reventa, ¿cuánto puede cobrar un revendedor por sobre el precio popular?', 'miles de pesos por entrada', 'B2'),
        num('V_precio', 'e. ¿Cuánto valor total obtienen los asistentes, sin restar lo que pagan, si las entradas se venden a P*?', 'miles de pesos', 'A2'),
        num('V_sorteo', 'e. ¿Y cuánto si se sortean a precio popular?', 'miles de pesos', 'A2'),
        num('perdida_sorteo', 'e. Sin reventa, ¿cuánto valor menos entrega el sorteo que la venta a P*?', 'miles de pesos', 'A2'),
      ],
      contraste: ['exceso', 'horas_fila', 'prima_reventa', 'V_precio', 'V_sorteo'],
      diagnosticos: ['Coincide.', 'Confundí el número de interesados con el exceso de demanda.', 'Calculé las horas con el precio popular en vez de la diferencia de precios.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explica qué significa el número b de tu demanda, por qué con precio popular la fila dura cerca de las horas que calculaste y qué pasaría con la fila si la productora subiera el precio popular. Después responde: ¿cuál mecanismo te parece más justo? Separa con claridad lo que muestra el cálculo de lo que es tu opinión.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'La productora sube el precio popular en 5 mil pesos. ¿Cuántas horas dura ahora la fila? ¿Cuántas personas quedan sin entrada?',
        preguntas: [num('transf_horas', 'Horas de fila con el nuevo precio popular.', 'horas'), num('transf_exceso', 'Personas que quedan sin entrada.', 'personas')],
      },
      salida: { consigna: 'En dos líneas: ¿qué mecanismo le recomiendas a Sonido Sur? Di qué sacrifica y qué condición te haría cambiar de recomendación.' },
      trabajo_autonomo: { texto: 'Recorrido de un sueldo de $800.000 en L3 Flujo circular (sin bitácora aparte; se registra en la salida).', tab: 'flujo' },
      reglas_presencia: { parametros: ['K', 'a', 'b', 'P*', 'p0', 'w'], unidades: ['entrada', 'persona', 'hora', 'peso'] },
    },
    3: {
      id: 'c03-demanda-oferta-dolar', semana: 3, fechas: { martes: '2027-03-23', miercoles: '2027-03-24' },
      unidad: 2, rasgos_foco: ['B1', 'A3'],
      titulo: 'Demanda, oferta y el precio como señal',
      laboratorio: { tab: 'comparador', nombre: 'Simulador y Comparador', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/comparador?a=' + n(v.a) + '&b=' + n(v.b) + '&c=' + n(v.c) + '&d=' + n(v.d) + '&c1=' + n(v.c1);
      },
      situacion_titulo: '¿Qué variable vigilar?',
      situacion: '«Digitec Sur» (caso ficticio) importa notebooks de gama media y los vende a tiendas de la Región Metropolitana. Su gerente lee tres noticias la misma semana: (1) el dólar subió; (2) el ingreso de los hogares creció; (3) bajó el precio de las tablets. Quiere saber cuál de las tres mueve la oferta, cuáles mueven la demanda y qué pasará con el precio y la cantidad de notebooks que se transan.',
      nota_parametros: 'Los números de tu caso son tus parámetros personales. Aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'Para cada noticia, ¿qué curva se mueve (demanda u oferta) y hacia dónde? ¿Qué pasa con el precio y la cantidad de notebooks? Explica la noticia 1 en tres líneas y marca tu confianza.',
        variables: [
          { id: 'noticia1', etiqueta: 'Noticia 1, el dólar subió: ¿qué curva se mueve y hacia dónde?', opciones: CURVA },
          { id: 'noticia2', etiqueta: 'Noticia 2, el ingreso de los hogares creció: ¿qué curva se mueve y hacia dónde?', opciones: CURVA },
          { id: 'noticia3', etiqueta: 'Noticia 3, bajó el precio de las tablets: ¿qué curva se mueve y hacia dónde?', opciones: CURVA },
          { id: 'precio', etiqueta: 'Con la noticia 1, el precio de los notebooks', opciones: DIRECCION },
          { id: 'cantidad', etiqueta: 'Con la noticia 1, la cantidad de notebooks', opciones: DIRECCION },
        ],
      },
      visibles: [vis('a', 'Intercepto de la demanda (a)', 'notebooks por semana'), vis('b', 'Pendiente de la demanda (b)', 'notebooks por cada mil pesos'),
        vis('c', 'Intercepto de la oferta (c)', 'notebooks por semana'), vis('d', 'Pendiente de la oferta (d)', 'notebooks por cada mil pesos'),
        vis('m', 'Efecto del alza del dólar (m)', 'miles de pesos'), vis('n', 'Para la transferencia (n)', 'miles de pesos')],
      preguntas: [
        opc('noticia_dolar', 'Noticia 1, el dólar subió: ¿qué curva mueve?', ['demanda', 'oferta', 'ninguna'], null, { esperado_fijo: 'oferta' }),
        opc('noticia_ingreso', 'Noticia 2, el ingreso de los hogares creció: ¿qué curva mueve?', ['demanda', 'oferta', 'ninguna'], null, { esperado_fijo: 'demanda' }),
        opc('noticia_tablets', 'Noticia 3, bajó el precio de las tablets: ¿qué curva mueve?', ['demanda', 'oferta', 'ninguna'], null, { esperado_fijo: 'demanda' }),
        num('c1', 'b. El alza del dólar reduce el intercepto de la oferta en (b + d)·m. ¿Cuál es el nuevo intercepto, c1?', 'notebooks por semana', 'B1'),
        num('P1', 'c. Calcula el nuevo precio.', 'miles de pesos por notebook', 'A2'),
        num('Q1', 'c. Calcula la nueva cantidad.', 'notebooks por semana', 'A2'),
      ],
      contraste: ['P1', 'Q1'],
      diagnosticos: ['Coincide.', 'Moví la demanda en vez de la oferta.', 'Ingresé b1 con signo negativo o a1 con signo positivo.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explica qué representa c en la oferta de notebooks, por qué el alza del dólar lo reduce y por qué eso sube el precio pero baja la cantidad. Explica también por qué la misma noticia no mueve la demanda.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Ahora, en cambio, el ingreso de los hogares sube y el intercepto de la demanda aumenta en (b + d)·n unidades. El dólar no cambia. ¿Cuáles son el nuevo precio y la nueva cantidad?',
        preguntas: [num('transf_P', 'Nuevo precio.', 'miles de pesos por notebook'), num('transf_Q', 'Nueva cantidad.', 'notebooks por semana')],
      },
      salida: { consigna: 'En dos líneas: ¿qué variable le recomiendas vigilar al gerente y por qué? Di qué deja de mirar con esa recomendación y cuándo la cambiarías.' },
      reglas_presencia: { parametros: ['a', 'b', 'c', 'd', 'm'], unidades: ['notebook', 'peso', 'dólar'] },
    },
    4: {
      id: 'c04-equilibrio-helada', semana: 4, fechas: { martes: '2027-03-30', miercoles: '2027-03-31' },
      unidad: 2, rasgos_foco: ['A1', 'A2', 'N1'],
      titulo: 'Equilibrio y cambios en el equilibrio',
      laboratorio: { tab: 'comparador', nombre: 'Comparador', resuelve_primero: true },
      url_laboratorio: function (v) {
        return '#/comparador?a=' + n(v.a) + '&b=' + n(v.b) + '&c=' + n(v.c) + '&d=' + n(v.d) + '&c1=' + n(v.c1) + '&resuelve=1';
      },
      situacion_titulo: '¿Cuánto stock pedir?',
      situacion: '«Frutas del Valle» (caso ficticio) es una distribuidora que compra uva de mesa en el mercado mayorista de Santiago y la vende a verdulerías. Compra cada semana el s % de todo lo que se transa en el mercado. Una helada temprana dañó parte de los parrones de la zona central (escenario hipotético). La gerenta debe decidir cuánta uva pedir la próxima semana y a qué precio espera comprarla.',
      nota_parametros: 'La letra s del texto es uno de tus parámetros personales. Su valor y el de los demás aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'Después de la helada, ¿qué pasa con el precio y con la cantidad de uva que se transa? ¿Debería la distribuidora pedir más o menos kilos que antes? Tres líneas y tu confianza.',
        variables: [{ id: 'precio', etiqueta: 'Precio', opciones: DIRECCION }, { id: 'cantidad', etiqueta: 'Cantidad', opciones: DIRECCION }],
      },
      visibles: [vis('a', 'Intercepto de la demanda (a)', 'toneladas por semana'), vis('b', 'Pendiente de la demanda (b)', 'toneladas por cada cien pesos'),
        vis('c', 'Intercepto de la oferta (c)', 'toneladas por semana'), vis('d', 'Pendiente de la oferta (d)', 'toneladas por cada cien pesos'),
        vis('m', 'Efecto de la helada (m)', 'cientos de pesos por kilo'), vis('s', 'Participación de la distribuidora (s)', '%')],
      preguntas: [
        num('P0', 'a. Resuelve el sistema Qd = a − bP, Qo = c + dP. ¿Cuál es el precio de equilibrio, P*?', 'cientos de pesos por kilo', 'A2'),
        num('Q0', 'a. ¿Y la cantidad de equilibrio, Q*?', 'toneladas por semana', 'A2'),
        num('c1', 'b. La helada reduce el intercepto de la oferta en (b + d)·m. Escribe la nueva oferta: ¿cuál es su intercepto, c1?', 'toneladas por semana', 'A1'),
        num('P1', 'c. Calcula el nuevo precio de equilibrio.', 'cientos de pesos por kilo', 'A2'),
        num('Q1', 'c. Calcula la nueva cantidad de equilibrio.', 'toneladas por semana', 'A2'),
        num('pedido0', 'd. ¿Cuántas toneladas debería pedir la distribuidora antes de la helada?', 'toneladas por semana', 'C1'),
        num('pedido1', 'd. ¿Y después de la helada?', 'toneladas por semana', 'C1'),
      ],
      contraste: ['P0', 'Q0', 'P1', 'Q1'],
      diagnosticos: ['Coincide.', 'Error al despejar P (sumé b y d con signo equivocado).', 'Calculé Q con la ecuación equivocada.', 'Moví la curva equivocada.', 'Otro (explica).'],
      narracion: { consigna: 'Explica por qué el precio de equilibrio es (a − c)/(b + d): qué representa el numerador, qué representa el denominador y por qué la helada, al bajar c en (b + d)·m, sube el precio exactamente en m y no en más.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'La helada resultó menos grave: el intercepto de la oferta bajó solo (b + d)·(m − 1). ¿Cuál es el nuevo equilibrio?',
        preguntas: [num('transf_P', 'Nuevo precio.', 'cientos de pesos por kilo'), num('transf_Q', 'Nueva cantidad.', 'toneladas por semana')],
      },
      salida: { consigna: 'En dos líneas: ¿cuántas toneladas recomiendas pedir y a qué precio? Di qué arriesga la distribuidora y qué información la haría cambiar el pedido.' },
      reglas_presencia: { parametros: ['a', 'b', 'c', 'd', 'm', 's'], unidades: ['tonelada', 'kilo', 'peso'] },
    },
    5: {
      id: 'c05-excedentes-arroz', semana: 5, fechas: { martes: '2027-04-06', miercoles: '2027-04-07' },
      unidad: 2, rasgos_foco: ['A2', 'A3'],
      titulo: 'Excedentes',
      laboratorio: { tab: 'excedentes', nombre: 'Excedentes y Comparador', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/excedentes?a=' + n(v.a) + '&b=' + n(v.b) + '&c=' + n(v.c) + '&d=' + n(v.d);
      },
      url_laboratorio_2: function (v) {
        return '#/comparador?a=' + n(v.a) + '&b=' + n(v.b) + '&c=' + n(v.c) + '&d=' + n(v.d) + '&c1=' + n(v.c1);
      },
      situacion_titulo: '¿Quién se queda con la ganancia?',
      situacion: 'Una cadena de supermercados de la Región de Valparaíso (caso ficticio) abre un nuevo centro de distribución y baja su costo de llevar arroz a las salas. El gerente comercial afirma: «Vamos a bajar el precio exactamente en lo que ahorramos». El gerente de finanzas responde: «Bajaremos menos, y aun así ganarán los clientes». ¿Quién tiene razón y cuánto gana cada parte?',
      nota_parametros: 'Los números de tu caso son tus parámetros personales. Aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'Si los supermercados bajan su costo por kilo, ¿el precio del arroz baja en el mismo monto, en menos o en más? ¿Quién gana más con el cambio: los clientes o los supermercados? Tres líneas y tu confianza.',
        variables: [
          { id: 'precio', etiqueta: 'El precio del arroz baja', opciones: ['en el mismo monto', 'en menos', 'en más'] },
          { id: 'gana', etiqueta: '¿Quién gana más con el cambio?', opciones: ['los clientes', 'los supermercados'] },
        ],
      },
      visibles: [vis('a', 'Intercepto de la demanda (a)', 'toneladas por semana'), vis('b', 'Pendiente de la demanda (b)', 'toneladas por cada cien pesos'),
        vis('c', 'Intercepto de la oferta (c)', 'toneladas por semana'), vis('d', 'Pendiente de la oferta (d)', 'toneladas por cada cien pesos'),
        vis('m', 'Efecto de la baja de costos (m)', 'cientos de pesos por kilo')],
      preguntas: [
        num('EC0', 'a. Calcula el excedente del consumidor (EC) antes del cambio. Cada unidad de área vale $100.000.', 'cientos de miles de pesos por semana', 'A2'),
        num('EP0', 'a. Calcula el excedente del productor (EP) antes del cambio.', 'cientos de miles de pesos por semana', 'A2'),
        num('P1', 'b. La baja de costos aumenta el intercepto de la oferta en (b + d)·m. Calcula el nuevo precio de equilibrio.', 'cientos de pesos por kilo', 'A2'),
        num('Q1', 'b. Calcula la nueva cantidad de equilibrio.', 'toneladas por semana', 'A2'),
        num('EC1', 'b. Calcula el nuevo excedente del consumidor.', 'cientos de miles de pesos por semana', 'A2'),
        num('EP1', 'b. Calcula el nuevo excedente del productor.', 'cientos de miles de pesos por semana', 'A2'),
        num('baja_costo', 'c. ¿En cuánto bajó el costo por kilo?', 'cientos de pesos por kilo', 'A2'),
        num('traspaso', 'c. ¿Qué fracción de la baja de costos llegó a los clientes?', 'fracción', 'A2'),
      ],
      contraste: ['EC0', 'EP0', 'P1', 'Q1'],
      diagnosticos: ['Coincide.', 'Usé como base del triángulo del productor el precio cero en vez del precio mínimo de la oferta.', 'Calculé el área con Q* en vez de Q1 después del cambio.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explica por qué el precio baja menos que el costo: qué representan b y d, por qué la fracción traspasada es d/(b + d) y por qué, aunque el precio baja, los supermercados también ganan.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Suponte que la oferta reacciona la mitad (la pendiente d se reduce a la mitad) y que el costo baja lo mismo por kilo. ¿En cuánto bajaría ahora el precio?',
        preguntas: [num('transf_traspaso', 'Nueva fracción traspasada al precio.', 'fracción'), num('transf_baja_precio', '¿En cuánto baja ahora el precio?', 'cientos de pesos por kilo')],
      },
      salida: { consigna: 'En dos líneas: ¿qué le recomiendas anunciar a la cadena sobre el precio del arroz? Di qué sacrifica con ese anuncio y qué la haría cambiarlo.' },
      reglas_presencia: { parametros: ['a', 'b', 'c', 'd', 'm'], unidades: ['tonelada', 'kilo', 'peso'] },
    },
    6: {
      id: 'c06-elasticidad-tarifa', semana: 6, fechas: { martes: '2027-04-13', miercoles: '2027-04-14' },
      unidad: 2, rasgos_foco: ['A2', 'C1', 'N1'],
      titulo: 'Elasticidades',
      laboratorio: { tab: 'simulador', nombre: 'Elasticidad por tramos', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/simulador?a=' + n(v.a) + '&b=' + n(v.b) + '&P=' + n(v.P0) + '&dP=' + n(v.dP) + '&panel=tramos';
      },
      situacion_titulo: '¿Subir o bajar la tarifa?',
      situacion: 'Una aerolínea de bajo costo (caso ficticio) opera la ruta Santiago–Calama. Su gerente quiere aumentar el ingreso semanal de la ruta y duda entre subir o bajar la tarifa en $10.000 por tramo. Sabe cuántos pasajes vende hoy y, por estudios anteriores, cuántos pasajes pierde por cada mil pesos de alza.',
      nota_parametros: 'Los números de tu caso son tus parámetros personales. Aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'Para aumentar su ingreso en la ruta, ¿le conviene a la aerolínea subir o bajar la tarifa? ¿De qué depende la respuesta? Tres líneas y tu confianza.',
        variables: [{ id: 'tarifa', etiqueta: 'Tarifa', opciones: ['subir', 'bajar', 'depende'] }],
      },
      // dP no se muestra: decidir si subir o bajar es parte de la pregunta c.
      visibles: [vis('a', 'Intercepto de la demanda (a)', 'pasajes por semana'), vis('b', 'Pasajes que pierde por cada mil pesos de alza (b)', 'pasajes por cada mil pesos'),
        vis('P0', 'Tarifa actual (P0)', 'miles de pesos por tramo')],
      preguntas: [
        num('Q0', 'a. ¿Cuántos pasajes vende hoy?', 'pasajes por semana', 'A2'),
        num('IT0', 'a. ¿Cuál es su ingreso total?', 'miles de pesos por semana', 'A2'),
        num('eps0', 'b. Calcula la elasticidad precio en la tarifa actual. Escríbela con su signo.', 'sin unidad', 'A2'),
        opc('tramo', 'b. ¿Está en el tramo elástico o en el inelástico?', ['elástico', 'inelástico'], 'A2'),
        num('Q1', 'c. Si |ε| > 1, evalúa bajar la tarifa en 10; si |ε| < 1, evalúa subirla en 10. ¿Cuántos pasajes vende con la nueva tarifa?', 'pasajes por semana', 'A2'),
        num('IT1', 'c. Calcula el nuevo ingreso total.', 'miles de pesos por semana', 'A2'),
        num('dIT', 'c. ¿Cuánto cambia el ingreso total?', 'miles de pesos por semana', 'A2'),
        num('arco', 'c. Calcula la elasticidad arco entre las dos tarifas. Escríbela con su signo.', 'sin unidad', 'A2'),
      ],
      contraste: ['eps0', 'IT0', 'IT1'],
      diagnosticos: ['Coincide.', 'Usé la pendiente (−b) como si fuera la elasticidad.', 'Calculé la elasticidad con P y Q del equilibrio en vez de la tarifa actual.', 'Error en el ingreso total.', 'Otro (explica).'],
      narracion: { consigna: 'Explica qué mide la elasticidad precio en tu tarifa actual, por qué tu |ε| es mayor o menor que 1 y qué significa eso para el ingreso de la aerolínea. Explica también por qué una misma recta de demanda tiene un tramo elástico y otro inelástico.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Entra un competidor a la ruta. Al precio actual tu aerolínea sigue vendiendo Q0 pasajes, pero ahora pierde el doble de pasajeros por cada mil pesos de alza (b se duplica). ¿Cuál es la nueva elasticidad en la tarifa actual? ¿Sigue conviniendo el cambio de tarifa que calculaste?',
        preguntas: [num('eps_t', 'Nueva elasticidad en la tarifa actual. Escríbela con su signo.', 'sin unidad'), num('a_t', 'Nuevo intercepto de la demanda.', 'pasajes por semana'),
          num('Pm_t', 'Tarifa que maximiza el ingreso.', 'miles de pesos por tramo'), num('IT1_t', 'Ingreso total si aplica el cambio de tarifa que calculaste en el paso 3.', 'miles de pesos por semana')],
      },
      salida: { consigna: 'En dos líneas: ¿qué tarifa recomiendas y por qué? Di qué sacrifica la aerolínea y qué haría cambiar tu recomendación.' },
      reglas_presencia: { parametros: ['a', 'b', 'ε', 'P0', 'Q0'], unidades: ['pasajero', 'pasaje', 'peso'] },
    },
    7: {
      id: 'c07-ventaja-comparativa', semana: 8, fechas: { martes: '2027-04-27', miercoles: '2027-04-28' },
      unidad: 3, rasgos_foco: ['A1', 'B3'], fuente_textos: fuente(8, 'U3-1'),
      titulo: 'Ventaja absoluta y comparativa',
      laboratorio: { tab: 'ventaja', nombre: 'L4 · Ventaja comparativa', resuelve_primero: false },
      url_laboratorio: function (v) { return '#/ventaja?envio=' + n(v.x) + '&precio=1'; },
      situacion_titulo: 'Dos predios y un embarque',
      situacion: 'La exportadora «Dos Valles» (caso ficticio) negocia cerezas para China y uva para el comercio interno. La fruta sale de dos predios. En una hora, el predio Norte cosecha más cajas que el predio Sur, tanto de cereza como de uva. Por eso la jefa de Norte propone que le reserven los dos pedidos. Sur hace otra oferta: encargarse de la uva y recibir cajas de cereza a cambio. ¿Qué trato firmarían los dos?',
      nota_parametros: 'La cantidad de cajas que se intercambia (x) es tu parámetro personal. Su valor y los rendimientos de cada predio aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'Si Norte es más rápido en ambas frutas, ¿le puede convenir comprarle uva a Sur? Anticipa en tres líneas qué sacrificará cada predio y marca tu confianza.',
        variables: [{ id: 'intercambio', etiqueta: '¿Puede ganar Norte si le compra uva a Sur?', opciones: ['sí', 'no', 'no sé'] }],
      },
      visibles: [vis('x', 'Cajas de cereza que entrega Norte, por igual número de cajas de uva (x)', 'cajas')],
      fijos: [{ clave: 'horas', etiqueta: 'Horas de cosecha de cada predio', valor: 400, unidad: 'horas' },
        { clave: 'nx', etiqueta: 'Norte, cereza', valor: 10, unidad: 'cajas por hora' }, { clave: 'ny', etiqueta: 'Norte, uva', valor: 8, unidad: 'cajas por hora' },
        { clave: 'sx', etiqueta: 'Sur, cereza', valor: 4, unidad: 'cajas por hora' }, { clave: 'sy', etiqueta: 'Sur, uva', valor: 6, unidad: 'cajas por hora' }],
      preguntas: [
        num('co_norte', 'a. ¿Cuántas cajas de uva sacrifica Norte por cada caja de cereza?', 'cajas de uva por caja de cereza'),
        num('co_sur', 'a. ¿Y cuántas sacrifica Sur?', 'cajas de uva por caja de cereza'),
        num('quiebre_x', 'b. Dibuja las fronteras con la cereza en el eje horizontal. Si cada predio hace solo la fruta en que sacrifica menos, ¿cuántas cajas de cereza hay en total?', 'cajas de cereza'),
        num('quiebre_y', 'b. ¿Y cuántas cajas de uva?', 'cajas de uva'),
        num('extra_norte', 'c. Con esa especialización, Norte entrega {x} cajas de cereza y recibe {x} de uva. ¿Cuánta uva más tiene que si produjera solo y consumiera la misma cereza?', 'cajas de uva'),
        num('extra_sur', 'c. ¿Y cuánta uva más tiene Sur, con la misma cereza que recibe?', 'cajas de uva'),
      ],
      contraste: ['co_norte', 'co_sur', 'extra_norte', 'extra_sur'],
      diagnosticos: ['Coincide.', 'Invertí el costo: escribí cerezas por uva en vez de uvas por cereza.', 'Sumé el envío en los dos predios, sin restárselo a quien lo entrega.',
        'Comparé con la cosecha total y no con el mismo consumo de cereza.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explícale a la jefa de Norte por qué puede convenirle cambiar una caja de cereza por una de uva, si en una hora cosecha más uva que Sur. Usa tus números, di qué representa el costo de una caja de cereza en cada predio y menciona qué falta saber del destino de la fruta.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Aparece un flete: cada caja de cereza que se envía consume el equivalente de 0,25 cajas de uva, a cargo de Norte. ¿Sigue sirviendo el cambio de una por una? ¿Hay otro trato posible? En la explicación, formula una contraoferta y di quién paga el flete.',
        preguntas: [
          num('saldo_norte_flete', 'Con el cambio de una por una y el flete a su cargo, ¿con cuánta uva más o menos queda Norte que si produjera solo? Usa signo negativo si pierde.', 'cajas de uva'),
          num('limite_inferior', '¿Sobre qué precio, en cajas de uva por caja de cereza, vuelve a ganar Norte?', 'cajas de uva por caja de cereza'),
        ],
      },
      salida: { consigna: 'Redacta la oferta a Sur en dos líneas: incluye quién paga el transporte, qué sacrifica cada predio y una condición para retirarla.' },
      reglas_presencia: { parametros: ['x', 'costo de oportunidad', 'frontera', 'precio'], unidades: ['caja', 'uva', 'cereza', 'hora'] },
      alternativa: 'Haz una tabla con una fila por predio: lo que produce, lo que entrega, lo que recibe y lo que consume. Dibuja la frontera de cada predio con la cereza en el eje horizontal y marca el consumo después del cambio. Compara, a la misma altura de cereza, la uva que tiene con la que le permitiría su propia frontera. Verifica que lo consumido por los dos sume lo producido.',
    },
    8: {
      id: 'c08-comercio-aranceles', semana: 9, fechas: { martes: '2027-05-04', miercoles: '2027-05-05' },
      unidad: 3, rasgos_foco: ['A3', 'B2'], fuente_textos: fuente(9, 'U3-2'),
      titulo: 'Comercio internacional y aranceles',
      laboratorio: { tab: 'comercio', nombre: 'Comercio Internacional', resuelve_primero: false },
      url_laboratorio: function (v) { return '#/comercio?a=400&b=2&c=-80&d=2&Pw=100&t=' + n(v.t); },
      url_laboratorio_2: function (v) { return '#/comercio?panel=instrumentos&instrumento=arancel_pct&a=400&b=2&c=-80&d=2&Pw=100&valor=' + n(v.arancel_pct); },
      laboratorio_2_texto: 'Abrir el panel que recibe la tasa en porcentaje',
      situacion_titulo: 'El certificado de las bicicletas',
      situacion: 'Una importadora de bicicletas de Valparaíso (caso ficticio) compara dos ofertas con idéntico costo puesto en puerto. Una de ellas podría acogerse a un trato preferente y entrar sin arancel. Su jefe multiplica todas las ventas del país por la tasa general y llama a eso el ahorro de su empresa. ¿A qué unidades se aplica una tasa que ya no corresponde? El país es pequeño: compra afuera todas las bicicletas que quiera al mismo precio mundial.',
      nota_parametros: 'La tasa del arancel es tu parámetro personal. Su valor y las curvas del mercado aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'El arancel pasa de positivo a cero. ¿Qué pasa con las bicicletas que se compran en total, con las que se fabrican en Chile y con las que se importan? Pronostica cada una por separado, en tres líneas, y marca tu confianza.',
        variables: [{ id: 'compras', etiqueta: 'Compras totales', opciones: DIRECCION }, { id: 'produccion', etiqueta: 'Producción en Chile', opciones: DIRECCION },
          { id: 'importaciones', etiqueta: 'Importaciones', opciones: DIRECCION }],
      },
      visibles: [vis('arancel_pct', 'Arancel de comparación', '% del precio mundial')],
      fijos: [{ clave: 'a', etiqueta: 'Intercepto de la demanda (a)', valor: 400, unidad: 'bicicletas por semana' },
        { clave: 'b', etiqueta: 'Pendiente de la demanda (b)', valor: 2, unidad: 'bicicletas por cada mil pesos' },
        { clave: 'c', etiqueta: 'Intercepto de la oferta (c)', valor: -80, unidad: 'bicicletas por semana' },
        { clave: 'd', etiqueta: 'Pendiente de la oferta (d)', valor: 2, unidad: 'bicicletas por cada mil pesos' },
        { clave: 'pw', etiqueta: 'Precio mundial (Pw)', valor: 100, unidad: 'miles de pesos por bicicleta' }],
      preguntas: [
        num('p_autarquia', 'a. Con Qd = a − bP y Qo = c + dP, ¿cuál sería el precio si no hubiera comercio?', 'miles de pesos por bicicleta'),
        num('m_libre', 'b. Con entrada libre al precio mundial, ¿cuántas bicicletas se importan?', 'bicicletas por semana'),
        num('precio', 'c. Con tu arancel, ¿cuál es el precio interno?', 'miles de pesos por bicicleta'),
        num('qd', 'c. ¿Cuántas bicicletas se compran?', 'bicicletas por semana'),
        num('qo', 'c. ¿Cuántas se fabrican en Chile?', 'bicicletas por semana'),
        num('importaciones', 'c. ¿Cuántas se importan?', 'bicicletas por semana'),
        num('ec', 'd. Dibuja el mercado y calcula el excedente del consumidor con el arancel.', 'miles de pesos por semana'),
        num('ep', 'd. ¿Y el del productor?', 'miles de pesos por semana'),
        num('fisco', 'd. ¿Cuánto recauda el Estado?', 'miles de pesos por semana'),
        num('bs', 'd. ¿Cuánto suma el bienestar del país?', 'miles de pesos por semana'),
      ],
      contraste: ['precio', 'importaciones', 'fisco', 'bs'],
      diagnosticos: ['Coincide.', 'Apliqué el arancel a todas las compras y no solo a las importaciones.', 'Leí la distancia entre las curvas como si fuera la producción.',
        'Escribí la tasa donde iba el monto, o la convertí dos veces.', 'Usé el precio mundial en vez del precio interno.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explícale al importador por qué, con tu arancel, se pierden más importaciones que compras. Usa tus números y di quién recibe cada parte de lo que pagan los compradores: fábricas del país, proveedores de afuera y Estado.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'La firma ya comprometió diez bicicletas y su precio de venta está pactado. Acreditar el origen cuesta 45 mil pesos por partida y elimina todo el arancel, si procede. ¿Cuándo conviene? En la explicación, di qué condición debe cumplir la mercadería y quién se queda con el ahorro. El país desde donde se despacha no basta para acreditar el origen.',
        preguntas: [num('ahorro_neto', 'Con tu arancel, ¿cuánto le queda a la firma después de pagar la acreditación? Usa signo negativo si pierde.', 'miles de pesos por partida')],
      },
      salida: { consigna: 'Escríbele al encargado de compras. Distingue el requisito documental, el costo desde el cual deja de convenir y lo que pasaría en el mercado si todos accedieran a la preferencia.' },
      reglas_presencia: { parametros: ['arancel', 'precio mundial', 'importaciones', 'tasa'], unidades: ['bicicleta', 'peso', 'mil'] },
      alternativa: 'Dibuja la demanda y la oferta con el precio en el eje vertical y traza dos horizontales: el precio mundial y el precio con arancel. Marca los cuatro cortes. Después arma una cuenta de pagos: lo que gastan los compradores debe ser igual a lo que reciben las fábricas, los proveedores de afuera y el Estado. Si no cierra, revisa a qué unidades aplicaste el arancel.',
    },
    9: {
      id: 'c09-sobretasas', semana: 10, fechas: { martes: '2027-05-11', miercoles: '2027-05-12' },
      unidad: 3, rasgos_foco: ['A2', 'B4', 'N1'], fuente_textos: fuente(10, 'U3-3'),
      titulo: 'Impuestos a la exportación, cuotas, sobretasas',
      laboratorio: { tab: 'comercio', nombre: 'L5 · Comercio ampliado', resuelve_primero: false },
      url_laboratorio: function (v) { return '#/comercio?panel=instrumentos&instrumento=arancel&a=100&b=1&c=-20&d=1&Pw=40&valor=' + n(v.t); },
      // La cuota la escribe el estudiante: el enlace no la adelanta.
      url_laboratorio_2: function () { return '#/comercio?panel=instrumentos&instrumento=cuota&titular=extranjero&a=100&b=1&c=-20&d=1&Pw=40&valor=0'; },
      laboratorio_2_texto: 'Abrir el panel de cuota (escribe ahí la que calculaste)',
      situacion_titulo: 'El precio de una licencia',
      situacion: 'Una siderúrgica pide protección. Una minera quiere reducir lo que gasta en moler mineral. En la mesa se mezclan dos productos: las barras de acero, que sirven para fabricar bolas de molienda, y las bolas ya listas. El caso es ficticio. ¿Puede un alza del precio de las barras perjudicar a una empresa protegida en el mercado de las bolas?',
      nota_parametros: 'El monto de la sobretasa (t) es tu parámetro personal. Su valor y las curvas del mercado aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'El Estado cobra una sobretasa. Ahora la reemplaza por permisos gratuitos para el proveedor extranjero que dejan entrar la misma cantidad. ¿Qué pasa con el precio interno, con lo que recibe el fisco y con el bienestar del país? Separa las tres respuestas, en tres líneas, y marca tu confianza.',
        variables: [{ id: 'precio', etiqueta: 'Precio interno', opciones: DIRECCION }, { id: 'fisco', etiqueta: 'Lo que recibe el fisco', opciones: DIRECCION },
          { id: 'bienestar_nacional', etiqueta: 'Bienestar del país', opciones: DIRECCION }],
      },
      visibles: [vis('t', 'Sobretasa por lote importado (t)', 'miles de pesos por lote')],
      fijos: [{ clave: 'a', etiqueta: 'Intercepto de la demanda (a)', valor: 100, unidad: 'lotes por semana' },
        { clave: 'b', etiqueta: 'Pendiente de la demanda (b)', valor: 1, unidad: 'lotes por cada mil pesos' },
        { clave: 'c', etiqueta: 'Intercepto de la oferta (c)', valor: -20, unidad: 'lotes por semana' },
        { clave: 'd', etiqueta: 'Pendiente de la oferta (d)', valor: 1, unidad: 'lotes por cada mil pesos' },
        { clave: 'pw', etiqueta: 'Precio mundial (Pw)', valor: 40, unidad: 'miles de pesos por lote' }],
      preguntas: [
        num('precio', 'a. Con la sobretasa t sobre el precio mundial, ¿cuál es el precio interno?', 'miles de pesos por lote'),
        num('qd', 'a. ¿Cuántos lotes se compran, con Qd = a − bP?', 'lotes por semana'),
        num('qo', 'a. ¿Cuántos se producen en el país, con Qo = c + dP?', 'lotes por semana'),
        num('cuota', 'b. ¿Qué cuota de importación dejaría ese mismo precio?', 'lotes por semana'),
        num('renta', 'b. Dibuja la renta de los permisos. ¿Cuánto suma?', 'miles de pesos por semana'),
        num('perdida_renta_nacional', 'c. Frente al comercio libre, ¿cuánto pierde el país si la renta queda adentro?', 'miles de pesos por semana'),
        num('perdida_renta_extranjera', 'c. ¿Y cuánto pierde si los permisos los recibe gratis una empresa no residente?', 'miles de pesos por semana'),
      ],
      contraste: ['precio', 'renta', 'perdida_renta_nacional', 'perdida_renta_extranjera'],
      diagnosticos: ['Coincide.', 'Me equivoqué en el signo: puse que las importaciones suben con la sobretasa.', 'Calculé la renta sobre las compras y no sobre los permisos usados.',
        'Conté dos veces la misma renta: como recaudación y como ganancia privada.', 'Olvidé restar la renta que sale del país.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explícale a la minera por qué puede pagar lo mismo con una sobretasa y con una cuota, aunque cambie la cuenta del país. Usa tus números. Distingue lo que mide el modelo del juicio sobre si conviene proteger una industria.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Cambia el sentido del comercio: ahora el precio mundial es 80 mil pesos por lote y el país exporta. Compara la exportación libre con un impuesto de 10 mil por lote exportado. En la explicación, di qué cambia si en vez del impuesto hay una cuota de exportación de veinte lotes, y a quién le toca la renta.',
        preguntas: [
          num('p_exportacion', 'Con el impuesto, ¿cuál es el precio dentro del país?', 'miles de pesos por lote'),
          num('exportaciones', '¿Cuántos lotes se exportan?', 'lotes por semana'),
          num('fisco_exportacion', '¿Cuánto recauda el Estado?', 'miles de pesos por semana'),
          num('perdida_exportacion', '¿Cuánto bienestar pierde el país frente a la exportación libre?', 'miles de pesos por semana'),
        ],
      },
      salida: { consigna: 'Recomiéndale un mecanismo a una asociación de compradores y di qué interés sacrifica. ¿Qué evidencia te haría reconsiderarlo?' },
      reglas_presencia: { parametros: ['t', 'cuota', 'renta', 'sobretasa', 'precio mundial'], unidades: ['lote', 'peso', 'mil'] },
      alternativa: 'Haz una tabla con una fila por escenario: comercio libre, sobretasa y cuota. Anota precio, compras, producción e importaciones. Busca el precio al que la distancia entre las curvas es igual a la cuota. Después agrega una columna con quién recibe la diferencia de precio: el Estado, una empresa del país o una no residente. Anota esa suma en una sola columna.',
    },
    10: {
      id: 'c10-precios-regulados', semana: 11, fechas: { martes: '2027-05-18', miercoles: '2027-05-19' },
      unidad: 4, rasgos_foco: ['B2', 'B3'], fuente_textos: fuente(11, 'U4-1'),
      titulo: 'Precios regulados, mercado negro, impuestos y subsidios',
      laboratorio: { tab: 'intervenciones', nombre: 'Intervenciones', resuelve_primero: false },
      url_laboratorio: function (v) { return '#/intervenciones?panel=impuestos&a=58&b=1&c=-6&d=3&t=' + n(v.magnitud); },
      url_laboratorio_2: function () { return '#/intervenciones?panel=precios&a=100&b=2&c=20&d=2&Preg=24&tipo=min&conoce=si&mercado=laboral'; },
      laboratorio_2_texto: 'Abrir el piso del mercado laboral',
      situacion_titulo: 'Dos precios para una botella',
      situacion: 'La dueña de una pyme (caso ficticio) acaba de saber que subirá el pago mínimo por jornada y recibe más postulantes que antes. Quiere contarlos como contrataciones nuevas. Su proveedor, una embotelladora, tiene otro problema: dice que, como ella declara el impuesto a las bebidas, ella lo paga entero. ¿Qué documento y qué precio pedirías en cada reunión?',
      nota_parametros: 'La magnitud del impuesto y del subsidio por caja es tu parámetro personal. Su valor y las curvas de los dos mercados aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: '¿Suben las contrataciones si más personas quieren trabajar a un pago mínimo más alto? Y si cambia quién le entrega el impuesto al Estado, ¿cambia el precio que sale del bolsillo del comprador? Da dos razones, en tres líneas, y marca tu confianza.',
        variables: [{ id: 'contrataciones', etiqueta: 'Contrataciones con un pago mínimo más alto', opciones: DIRECCION },
          { id: 'precio_bolsillo', etiqueta: 'Precio de bolsillo si cambia quién entera el impuesto', opciones: DIRECCION }],
      },
      visibles: [vis('magnitud', 'Impuesto, o subsidio, por caja', 'miles de pesos por caja')],
      fijos: [{ clave: 'ld', etiqueta: 'Jornadas que se piden: 100 − 2W, con piso W', valor: 24, unidad: 'miles de pesos por jornada' },
        { clave: 'lo', etiqueta: 'Jornadas que se ofrecen: 20 + 2W, con el mismo piso', valor: 24, unidad: 'miles de pesos por jornada' },
        { clave: 'a', etiqueta: 'Cajas: intercepto de la demanda (a)', valor: 58, unidad: 'cajas por semana' },
        { clave: 'b', etiqueta: 'Cajas: pendiente de la demanda (b)', valor: 1, unidad: 'cajas por cada mil pesos' },
        { clave: 'c', etiqueta: 'Cajas: intercepto de la oferta (c)', valor: -6, unidad: 'cajas por semana' },
        { clave: 'd', etiqueta: 'Cajas: pendiente de la oferta (d)', valor: 3, unidad: 'cajas por cada mil pesos' }],
      preguntas: [
        num('contratos', 'a. La pyme: con el piso, ¿cuántas jornadas se contratan?', 'jornadas por día'),
        num('sin_contrato', 'a. ¿Cuántas jornadas ofrecidas por los trabajadores quedan sin contrato?', 'jornadas por día'),
        num('pc_imp', 'b. La embotelladora, con Qd = a − bPc y Qo = c + dPp: con el impuesto, ¿cuánto paga el comprador por caja (Pc)?', 'miles de pesos por caja'),
        num('pv_imp', 'b. ¿Cuánto recibe el vendedor por caja (Pp)?', 'miles de pesos por caja'),
        num('q_imp', 'b. ¿Cuántas cajas se venden?', 'cajas por semana'),
        num('g_imp', 'b. ¿Cuánto recauda el Estado?', 'miles de pesos por semana'),
        num('bs_imp', 'b. ¿Cuánto suma el bienestar, con los excedentes y el Estado?', 'miles de pesos por semana'),
        num('pc_sub', 'c. Vuelve al mercado sin intervención y aplica un subsidio del mismo monto. ¿Cuánto paga el comprador?', 'miles de pesos por caja'),
        num('pv_sub', 'c. ¿Cuánto recibe el vendedor?', 'miles de pesos por caja'),
        num('q_sub', 'c. ¿Cuántas cajas se venden?', 'cajas por semana'),
        num('g_sub', 'c. ¿Cuál es el flujo del Estado? Usa signo negativo si gasta.', 'miles de pesos por semana'),
      ],
      contraste: ['contratos', 'pc_imp', 'pv_imp', 'g_sub'],
      diagnosticos: ['Coincide.', 'Conté a los postulantes como contratados.', 'Le cargué todo el impuesto a un solo lado.', 'Me equivoqué de signo en el subsidio.',
        'Apliqué el subsidio desde el mercado con impuesto, y no desde el mercado libre.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explícale a la embotelladora por qué la diferencia entre lo que paga el comprador y lo que ella recibe no es una utilidad. Usa tus dos precios. Apóyate en un dato institucional que habría que revisar y di un límite de tu explicación.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Ahora hay un precio máximo de 14 mil pesos por caja y ningún impuesto. Unos intermediarios consiguen las 36 cajas y las revenden a quienes más pagan, sin costos ni sanciones. En la explicación, distingue la renta de los intermediarios de un recurso que se gasta, y compárala con lo que pasaría si las cajas se consiguieran haciendo fila.',
        preguntas: [
          num('precio_reventa', '¿A qué precio se agotan esas cajas en la reventa?', 'miles de pesos por caja'),
          num('renta_reventa', '¿Cuánto suma la renta de los intermediarios?', 'miles de pesos por semana'),
          num('bs_reventa', '¿Cuánto suma el bienestar, con compradores, productores e intermediarios?', 'miles de pesos por semana'),
        ],
      },
      salida: { consigna: 'Envíale una recomendación a la dueña. Precisa qué contar en la planilla de personal, qué precio usar al presupuestar cada caja y qué dejarías sin resolver.' },
      reglas_presencia: { parametros: ['impuesto', 'subsidio', 'precio mínimo', 'cuña', 'contratos'], unidades: ['caja', 'jornada', 'peso', 'mil'] },
      alternativa: 'Haz el mismo ejercicio dos veces. Primero mueve la oferta y calcula Pp = Pc − t. Después mueve la demanda y calcula Pc = Pp + t. Los dos caminos deben dar la misma cantidad. Para el piso, dibuja las dos curvas del mercado laboral, traza la horizontal del pago mínimo y marca el lado corto. Para repartir unidades con un techo, escribe primero la regla de asignación y después suma las cuentas.',
    },
    11: {
      id: 'c11-externalidades', semana: 12, fechas: { martes: '2027-05-25', miercoles: '2027-05-26' },
      unidad: 4, rasgos_foco: ['B3', 'B4', 'C1'], fuente_textos: fuente(12, 'U4-2'),
      titulo: 'Externalidades y bienes públicos',
      laboratorio: { tab: 'externalidades', nombre: 'L6 · Externalidades y bienes públicos', resuelve_primero: false },
      url_laboratorio: function (v) { return '#/externalidades?a=100&b=1&c=-20&d=1&efecto=dano&e=' + n(v.e) + '&medida=corrige'; },
      url_laboratorio_2: function () { return '#/externalidades?panel=publico&h=7'; },
      laboratorio_2_texto: 'Abrir la ronda de vigilancia',
      situacion_titulo: 'La chimenea y la calle iluminada',
      situacion: 'Una generadora (caso ficticio) compara dos cuentas: cuánto gastaría en descontaminar y cuánto pagaría de tributo. En la misma comuna, tres comerciantes dicen que necesitan vigilancia, pero cada uno espera que la pague el vecino. ¿Qué cambia si el guardia recorre una calle o si controla el acceso a una sola bodega?',
      nota_parametros: 'El daño que causa cada unidad producida es tu parámetro personal. Su valor, las curvas de la generadora y las valoraciones de los tres locales aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: '¿Puede un impuesto cambiar la producción y dejar a la comuna mejor que antes? ¿Pueden los tres comerciantes valorar la vigilancia sin que ninguno quiera pagar solo la primera hora? Anota tu hipótesis, da dos razones, en tres líneas, y marca tu confianza.',
        variables: [{ id: 'produccion', etiqueta: 'Producción de la generadora con un impuesto igual al daño', opciones: DIRECCION },
          { id: 'bienestar', etiqueta: 'Bienestar de todos, contando el daño a los vecinos', opciones: DIRECCION },
          { id: 'vigilancia_voluntaria', etiqueta: 'La primera hora de vigilancia', opciones: ['alguno la pagaría solo', 'ninguno la pagaría solo', 'no sé'] }],
      },
      visibles: [vis('e', 'Daño a los vecinos por unidad producida', 'miles de pesos por unidad')],
      fijos: [{ clave: 'bm0', etiqueta: 'Generadora: beneficio marginal privado = 100 − Q; valor en Q = 0', valor: 100, unidad: 'miles de pesos por unidad' },
        { clave: 'cm0', etiqueta: 'Generadora: costo marginal privado = 20 + Q; valor en Q = 0', valor: 20, unidad: 'miles de pesos por unidad' },
        { clave: 'v1', etiqueta: 'Local 1: la hora h vale 9 − h, nunca menos de cero; valor en h = 0', valor: 9, unidad: 'miles de pesos por hora' },
        { clave: 'v2', etiqueta: 'Local 2: la hora h vale 7 − h, nunca menos de cero; valor en h = 0', valor: 7, unidad: 'miles de pesos por hora' },
        { clave: 'v3', etiqueta: 'Local 3: la hora h vale 5 − h, nunca menos de cero; valor en h = 0', valor: 5, unidad: 'miles de pesos por hora' },
        { clave: 'k', etiqueta: 'Costo de cada hora de vigilancia', valor: 9, unidad: 'miles de pesos por hora' }],
      preguntas: [
        num('qm', 'a. La generadora: sin ninguna medida, ¿cuántas unidades se producen?', 'unidades por día'),
        num('qs', 'a. Si se cuenta el daño, ¿cuántas unidades conviene producir?', 'unidades por día'),
        num('pc', 'b. Con un impuesto igual al daño por unidad, ¿cuánto paga el comprador?', 'miles de pesos por unidad'),
        num('pv', 'b. ¿Cuánto recibe la generadora por unidad, después del impuesto?', 'miles de pesos por unidad'),
        num('fisco', 'b. ¿Cuánto recauda el Estado?', 'miles de pesos por día'),
        num('dano_final', 'b. ¿Cuánto daño a los vecinos queda?', 'miles de pesos por día'),
        num('mejora', 'b. ¿Cuánto mejora el bienestar frente a no hacer nada?', 'miles de pesos por día'),
        num('horas', 'c. La vigilancia: ¿cuántas horas conviene contratar entre los tres?', 'horas por día'),
        num('aporte1', 'c. Si cada local aporta lo que vale para él la última hora, ¿cuánto pone el local 1?', 'miles de pesos por hora'),
        num('aporte2', 'c. ¿Cuánto pone el local 2?', 'miles de pesos por hora'),
        num('aporte3', 'c. ¿Cuánto pone el local 3?', 'miles de pesos por hora'),
      ],
      contraste: ['qs', 'fisco', 'mejora', 'horas'],
      diagnosticos: ['Coincide.', 'Dejé fuera el daño a los vecinos.', 'Confundí la recaudación con la mejora.', 'Sumé horas en vez de valoraciones.',
        'Resté valoraciones negativas.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explícale al concejo por qué el mismo triángulo que en los ciclos anteriores llamaste pérdida puede representar hoy una ganancia. Separa lo que calculas de lo que te parece justo.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'En lugar de un daño, cada unidad deja a los vecinos un beneficio constante de 12 mil pesos. Las curvas de la generadora son las mismas. En la explicación, di hacia dónde se mueve la cantidad eficiente y qué pasa si el municipio insiste en cobrar 12.',
        preguntas: [
          num('qs_beneficio', '¿Cuántas unidades conviene producir ahora?', 'unidades por día'),
          num('gasto_subsidio', '¿Cuánto gasta el Estado con un subsidio igual al beneficio por unidad?', 'miles de pesos por día'),
          num('perdida_con_impuesto', 'Si en su lugar cobra un impuesto de 12, ¿cuánto se pierde frente a la cantidad eficiente?', 'miles de pesos por día'),
        ],
      },
      salida: { consigna: 'Propón un convenio para la calle y una señal que obligaría a revisarlo. Distingue cuánto vale otra hora y cuánto paga cada vecino en total.' },
      reglas_presencia: { parametros: ['daño', 'beneficio', 'impuesto', 'subsidio', 'vigilancia'], unidades: ['unidad', 'hora', 'peso', 'mil'] },
      alternativa: 'Para la generadora, dibuja las dos rectas privadas y una tercera, paralela al costo, corrida hacia arriba en tu daño. Marca los dos cruces y sombrea el triángulo entre ellos. Para la vigilancia, haz una tabla con h = 0, 4, 5 y 7, una columna por local y otra con la suma; donde una valoración daría negativa, escribe cero. Después ubica la calle, la bodega con llave y un estacionamiento lleno en una matriz de rivalidad y exclusión.',
    },
    12: {
      id: 'c12-produccion-costos', semana: 15, fechas: { martes: '2027-06-15', miercoles: '2027-06-16' },
      unidad: 5, rasgos_foco: ['A1', 'A3'], fuente_textos: fuente(15, 'U5-1'),
      titulo: 'Producción y costos',
      laboratorio: { tab: 'empresa', nombre: 'L7 · Empresa y costos', resuelve_primero: false },
      url_laboratorio: function (v) { return '#/empresa?A=3&B=0.05&P=1000&w=' + n(v.jornal_pesos) + '&CF=400000'; },
      situacion_titulo: 'El último jornal de vendimia',
      situacion: 'La viña El Parrón (caso ficticio) decide esta noche el transporte de los temporeros de mañana. El administrador quiere cosechar lo máximo que se pueda. La jefa de cuadrilla propone detenerse cuando empiece a caer lo que rinde una jornada adicional. ¿Con cuál de los dos se quedaría el dueño?',
      nota_parametros: 'El pago por jornada es tu parámetro personal. Su valor, la producción de la viña y el precio aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'La siguiente jornada aporta menos cajas que la anterior. ¿Tiene que caer el total cosechado? ¿Ya es momento de dejar de contratar? Da dos razones, en tres líneas, anota qué dato falta y marca tu confianza.',
        variables: [{ id: 'producto_total', etiqueta: 'El total de cajas, si esa jornada se contrata', opciones: DIRECCION },
          { id: 'seguir_contratando', etiqueta: '¿Conviene contratarla?', opciones: ['sí', 'no', 'falta un dato', 'no sé'] }],
      },
      visibles: [vis('jornal_pesos', 'Pago por jornada', 'pesos por jornada')],
      fijos: [{ clave: 'A', etiqueta: 'Producción de un día: Q = A·L² − B·L³, con L entre 0 y 40 jornadas; valor de A', valor: 3, unidad: 'cajas, con L en jornadas' },
        { clave: 'B', etiqueta: 'Valor de B', valor: 0.05, unidad: 'cajas, con L en jornadas' },
        { clave: 'P', etiqueta: 'Precio, ya descontados los otros costos por caja', valor: 1000, unidad: 'pesos por caja' },
        { clave: 'CF', etiqueta: 'Costo fijo ya comprometido', valor: 400, unidad: 'miles de pesos por día' }],
      preguntas: [
        num('L_pmg_max', 'a. ¿Con cuántas jornadas es mayor lo que aporta una adicional? La tasa en cada punto es 2A·L − 3B·L².', 'jornadas por día'),
        num('L_pme_max', 'a. ¿Con cuántas jornadas es mayor el promedio de cajas por jornada?', 'jornadas por día'),
        num('L_q_max', 'a. ¿Con cuántas jornadas es mayor el total de cajas?', 'jornadas por día'),
        num('L_opt', 'b. ¿Cuántas jornadas enteras conviene contratar hoy?', 'jornadas por día'),
        num('q_opt', 'b. ¿Cuántas cajas se cosechan con ellas?', 'cajas de 20 kg por día'),
        num('cv', 'c. ¿Cuánto se paga en jornadas?', 'miles de pesos por día'),
        num('aporte', 'c. ¿Cuánto queda de las ventas después de pagar las jornadas?', 'miles de pesos por día'),
        num('resultado', 'c. ¿Cuál es el resultado del día, con el costo fijo? Usa signo negativo si es una pérdida.', 'miles de pesos por día'),
      ],
      contraste: ['L_opt', 'q_opt', 'resultado'],
      diagnosticos: ['Coincide.', 'Elegí el máximo físico.', 'Elegí el mayor promedio.', 'Usé la raíz menor de la igualdad.', 'Confundí pesos con miles de pesos.',
        'Confundí la tasa en el punto con lo que agrega la jornada completa.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Respóndele al administrador, que quiere cuarenta personas. ¿Qué significa lo que aporta la última jornada y por qué el promedio no decide cuántas contratar?', preguntas_guia: GUIA },
      transferencia: {
        texto: 'La bodega solo recibe 1.350 cajas por día. No guarda lo que sobra y cobra lo mismo por caja. En la explicación, di qué pasa con lo que se paga por las cajas que no se venden y qué haría cambiar el pedido de transporte.',
        preguntas: [
          num('L_cupo', '¿Cuántas jornadas enteras conviene contratar ahora?', 'jornadas por día'),
          num('resultado_cupo', '¿Cuál es el resultado del día? Usa signo negativo si es una pérdida.', 'miles de pesos por día'),
        ],
      },
      salida: { consigna: 'Confirma el transporte de mañana. Incluye cuántas jornadas, hasta qué pago por jornada mantendrías ese pedido y un hecho que lo cambiaría.' },
      reglas_presencia: { parametros: ['jornal', 'precio', 'costo fijo', 'producto', 'jornada'], unidades: ['caja', 'jornada', 'peso', 'mil'] },
      alternativa: 'Haz una hoja con una fila por cantidad de jornadas, de 0 a 40, y columnas para el total de cajas, lo que agrega la última jornada, las ventas, lo que se paga en jornadas y lo que queda. Busca la fila en que lo que queda es mayor y compárala con la fila cero. Después marca las filas del mayor aporte, del mayor promedio y del mayor total: son tres filas distintas.',
    },
    13: {
      id: 'c13-cierre-salida', semana: 16, fechas: { martes: '2027-06-22', miercoles: '2027-06-23' },
      unidad: 5, rasgos_foco: ['A2', 'C1', 'N1'], fuente_textos: fuente(16, 'U5-2'),
      titulo: 'Costo económico, cierre y salida',
      laboratorio: { tab: 'empresa', nombre: 'L7 · Empresa y costos', resuelve_primero: false },
      url_laboratorio: function (v) { return '#/empresa?ejemplo=panaderia&A=3&B=0.05&P=1000&w=38400&CF=' + n(v.fijo_miles.por(F(1000))) + '&sueldo=120000'; },
      situacion_titulo: 'La panadería y el contrato que vence',
      situacion: 'Una familia (caso ficticio) decide dos cosas: si prende el horno mañana y si renueva el local por otro año. La contadora muestra las facturas. Una hermana ofrece administrar sin sueldo, pero si se firma el contrato tendría que dejar una oferta de trabajo en otra parte. ¿Cuándo entra esa oferta en la cuenta?',
      nota_parametros: 'El arriendo por día es tu parámetro personal. Su valor, la producción de la panadería y la oferta que tiene la hermana aparecen en el paso 3, Formalización.',
      prediccion: {
        enunciado: 'Si la contabilidad muestra una ganancia, ¿renovarías el local? Si muestra una pérdida, ¿apagarías el horno mañana? Responde para cada plazo, da dos razones, en tres líneas, y marca tu confianza.',
        variables: [{ id: 'abrir', etiqueta: 'Con pérdida en las facturas, ¿abrirías mañana?', opciones: ['sí', 'no', 'depende', 'no sé'] },
          { id: 'renovar', etiqueta: 'Con ganancia en las facturas, ¿renovarías el local?', opciones: ['sí', 'no', 'depende', 'no sé'] }],
      },
      visibles: [vis('fijo_miles', 'Arriendo, ya comprometido hasta el vencimiento', 'miles de pesos por día')],
      fijos: [{ clave: 'A', etiqueta: 'Producción de un día: Q = A·L² − B·L³, con L entre 0 y 40 jornadas; valor de A', valor: 3, unidad: 'kilos, con L en jornadas' },
        { clave: 'B', etiqueta: 'Valor de B', valor: 0.05, unidad: 'kilos, con L en jornadas' },
        { clave: 'P', etiqueta: 'Precio, ya descontados harina, energía y otros insumos por kilo', valor: 1000, unidad: 'pesos por kilo' },
        { clave: 'w', etiqueta: 'Pago por jornada contratada', valor: 38400, unidad: 'pesos por jornada' },
        { clave: 'L', etiqueta: 'Jornadas contratadas si se abre, sin contar a la hermana', valor: 32, unidad: 'jornadas por día' },
        { clave: 'otra', etiqueta: 'Lo que ganaría la hermana en otra parte, desde la renovación', valor: 120, unidad: 'miles de pesos por día' }],
      preguntas: [
        num('resultado_parar', 'a. Mañana, si no se prende el horno, ¿cuál es el resultado del día? Usa signo negativo si es una pérdida.', 'miles de pesos por día'),
        num('resultado_abrir', 'a. Si se abre con las 32 jornadas, ¿cuál es el resultado contable del día?', 'miles de pesos por día'),
        num('resultado_renovar', 'b. Al vencer el contrato, si se renueva con el mismo arriendo y las mismas jornadas, ¿cuál es el resultado económico por día?', 'miles de pesos por día'),
        num('arriendo_umbral', 'b. ¿Con qué arriendo daría lo mismo renovar o salir?', 'miles de pesos por día'),
      ],
      contraste: ['resultado_parar', 'resultado_abrir', 'resultado_renovar'],
      diagnosticos: ['Coincide.', 'Traté el arriendo de mañana como si se pudiera evitar.', 'Olvidé lo que la hermana ganaría en otra parte.', 'Resté dos veces lo que la hermana ganaría en otra parte.',
        'Volví a restar insumos que el precio ya descontaba.', 'Confundí pesos con miles de pesos.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explícale a la hermana qué recomendarías para mañana y qué recomendarías cuando venza el contrato, y por qué podrían ser respuestas distintas. Indica qué monto se pierde de todos modos y cuál se puede evitar.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Solo por mañana, el precio neto cae a $800 por kilo. En la explicación, di si basta con elegir menos jornadas y qué dato haría cambiar tu decisión.',
        preguntas: [
          num('min_cvme_pesos', '¿Cuál es el costo variable medio más bajo que puede lograr la panadería?', 'pesos por kilo'),
          opc('decision_800', 'Con un precio de $800, ¿qué conviene mañana?', ['abrir', 'suspender', 'da lo mismo']),
        ],
      },
      salida: { consigna: 'Escribe dos verbos: uno para mañana y otro para el vencimiento. Justifica cada decisión y registra qué cambió desde tu predicción.' },
      recordatorio_salida: 'Queda el diagnóstico de salida (Forma B). Se responde en papel, en la sala, en 25 minutos y sin nota. No está en MercaLab.',
      reglas_presencia: { parametros: ['arriendo', 'contrato', 'jornada', 'precio', 'oferta'], unidades: ['kilo', 'jornada', 'peso', 'mil'] },
      alternativa: 'Haz una tabla con tres columnas: no abrir mañana, abrir mañana y renovar por un año. En las filas pon las ventas, las jornadas, el arriendo y lo que la hermana ganaría en otra parte. Escribe cero donde el monto no exista y marca las filas que son iguales en dos columnas: esas no deciden. Comprueba cada resultado restando dos columnas entre sí.',
    },
  };

  // Anexo A2: estructura completa, contenido pendiente. Se crean en borrador.
  var BORRADORES = [
  ];

  Object.keys(CONTENIDO).forEach(function (k) {
    var r = INTRO_ROUTES[k], c = CONTENIDO[k];
    for (var campo in c) r[campo] = c[campo];
    if (!('alternativa' in r)) r.alternativa = null;
    r.disponible_desde = menosDias(r.fechas.martes, 7);
    // C01 a C06 conservan su procedencia; las rutas nuevas declaran la suya.
    if (!r.fuente_textos) r.fuente_textos = 'Volumen II, versión 1 (17-12-2026)';
    r.sin_fuente = SIN_FUENTE.slice();
    r.estado = 'publicada';
  });
  BORRADORES.forEach(function (b) {
    INTRO_ROUTES[b[0]] = {
      id: b[1], ciclo: b[0], semana: b[2], fechas: { martes: b[3], miercoles: b[4] }, disponible_desde: menosDias(b[3], 7),
      unidad: null, titulo: b[5], rasgos_foco: null, contraste: [], laboratorio: { tab: null, nombre: b[6], resuelve_primero: false },
      situacion: b[7], nota_parametros: null, prediccion: null, parametros: null, derivar: null, visibles: [], preguntas: [], url_laboratorio: null,
      diagnosticos: [], narracion: null, transferencia: null, salida: null, reglas_presencia: null,
      alternativa: null, situacion_titulo: null, fuente_textos: null, sin_fuente: null, estado: 'borrador',
    };
  });

  // ── Ciclo de práctica (decisión 1C de los videos para estudiantes) ────
  // No es uno de los 13: no tiene fecha ni sesión ni nota. Se abre siempre y
  // queda primero en «Tus ciclos». Texto redactado para la práctica (no sale
  // del Volumen II); el caso es ficticio y usa el ejemplo «Taller de costura»
  // del laboratorio L1.
  var PRACTICA = {
    ciclo: 0, id: 'p00-eleccion-costura', practica: true, semana: null, fechas: null, disponible_desde: null,
    parametros: { listas: { H: [36, 40, 44, 48], e: [8, 12, 16, 20], r: [0.25, 0.5], X: [5, 10, 15, 20], me: [2000, 2500, 3000], mp: [8000, 10000, 12000] }, orden: ['H', 'e', 'r', 'X', 'me', 'mp'] },
    derivar: practica,
    unidad: 1, rasgos_foco: null,
    titulo: 'Ciclo de práctica · Taller de costura',
    laboratorio: { tab: 'eleccion', nombre: 'L1 · Elección', resuelve_primero: false },
    url_laboratorio: function (v) {
      return '#/eleccion?ejemplo=costura&H=' + n(v.H) + '&e=' + n(v.e) + '&p=' + n(v.p) + '&mE=' + n(v.me) + '&mP=' + n(v.mp) + '&pedido=' + n(v.X);
    },
    situacion_titulo: 'Un taller, dos prendas',
    situacion: 'Rosa tiene un taller de costura en Independencia, «Puntada Firme» (caso ficticio). El taller trabaja H horas a la semana. En una hora salen e poleras o p chaquetas, pero no las dos cosas a la vez. Hoy vende todo lo que cose. Una tienda le ofrece comprarle X chaquetas más por semana. Cada polera le deja un margen de $m_E y cada chaqueta, de $m_P (margen = precio de venta menos tela e hilo). Rosa no sabe si aceptar.',
    nota_parametros: 'Las letras del texto (H, e, p, X, m_E y m_P) son tus parámetros personales. Sus valores aparecen en el paso 3, Formalización. Es un ciclo de práctica: no tiene nota.',
    prediccion: {
      enunciado: 'Si Rosa acepta el pedido de chaquetas, ¿qué pasa con la cantidad de poleras que puede coser: sube, se mantiene o baja? Más o menos, ¿cuántas poleras por cada chaqueta extra? Explica tu razonamiento en tres líneas y marca tu confianza.',
      variables: [
        { id: 'poleras', etiqueta: 'Poleras que puede coser', opciones: ['sube', 'se mantiene', 'baja'] },
        { id: 'por1', etiqueta: '¿Cuántas poleras por cada chaqueta extra?', tipo: 'numero', unidad: 'poleras' },
      ],
    },
    visibles: [vis('H', 'Horas de taller por semana (H)', 'horas'), vis('e', 'Poleras por hora (e)', 'poleras'),
      vis('p', 'Chaquetas por hora (p)', 'chaquetas'), vis('X', 'Pedido de la tienda (X)', 'chaquetas por semana'),
      vis('me', 'Margen por polera (m_E)', 'pesos'), vis('mp', 'Margen por chaqueta (m_P)', 'pesos')],
    preguntas: [
      num('Pmax', 'a. Escribe tu frontera de posibilidades: cuántas chaquetas (P) puede coser el taller si cose E poleras. ¿Cuántas chaquetas cose si no cose poleras?', 'chaquetas por semana'),
      num('CO_emp', 'b. ¿Cuál es el costo de oportunidad de una polera, medido en chaquetas?', 'chaquetas por polera'),
      num('CO_pan', 'b. ¿Y el de una chaqueta, medido en poleras?', 'poleras por chaqueta'),
      num('dE', 'c. Si acepta el pedido de {X} chaquetas, ¿cuántas poleras deja de coser? Escríbelo como cambio, con signo negativo.', 'poleras por semana'),
      num('umbral_mp', 'd. Compara el margen que gana con las chaquetas y el que pierde en poleras: ¿desde qué margen por chaqueta conviene aceptar?', 'pesos por chaqueta'),
      opc('decision', 'd. Con un margen por chaqueta de ${mp}, ¿conviene aceptar?', ['aceptar', 'rechazar', 'indiferente']),
    ],
    contraste: ['Pmax', 'CO_emp', 'dE', 'umbral_mp'],
    diagnosticos: ['Coincide.', 'Invertí la razón: usé e/p en vez de p/e.', 'Error aritmético.', 'Confundí horas con unidades.', 'Otro (explica).'],
    narracion: { minutos: 15, consigna: 'Explícale a Rosa cuántas poleras le cuesta cada chaqueta del pedido: qué representa ese número, de dónde sale y qué le pasaría si una segunda máquina permitiera coser el doble de chaquetas por hora. Usa tus números y no copies fórmulas sin explicarlas.', preguntas_guia: GUIA },
    transferencia: {
      texto: 'Rosa compra una segunda máquina: ahora salen 2p chaquetas por hora y las poleras siguen igual. ¿Cuál es el nuevo costo de oportunidad de una chaqueta? ¿Conviene ahora el pedido de la tienda?',
      autonoma: true,
      preguntas: [
        num('transf_CO_pan', 'Nuevo costo de oportunidad de una chaqueta.', 'poleras por chaqueta'),
        num('transf_umbral_mp', 'Nuevo margen por chaqueta desde el que conviene el pedido.', 'pesos por chaqueta'),
        opc('transf_decision', 'Con un margen por chaqueta de ${mp}, ¿qué conviene ahora?', ['aceptar', 'rechazar', 'indiferente']),
      ],
    },
    salida: { consigna: 'En dos líneas: ¿recomiendas aceptar el pedido? Di qué sacrifica Rosa y qué condición te haría cambiar de opinión.' },
    reglas_presencia: { parametros: ['H', 'e', 'p', 'X', 'm_E', 'm_P'], unidades: ['polera', 'chaqueta', 'hora', 'peso'] },
    alternativa: null, fuente_textos: 'Ciclo de práctica de los videos para estudiantes (decisión 1C, 23-12-2026). Redactado para la práctica.',
    sin_fuente: ['situacion', 'prediccion', 'preguntas', 'narracion', 'transferencia', 'salida'], estado: 'publicada',
  };

  /** La ruta de un ciclo: 1 a 13, o 0 para el ciclo de práctica. */
  function ruta(ciclo) { return Number(ciclo) === 0 ? PRACTICA : INTRO_ROUTES[ciclo]; }

  /**
   * Parámetros personales y respuestas esperadas de un estudiante en un ciclo,
   * en forma exacta (fracciones y textos). Síncrono.
   */
  function parametrosPersonales(codigo, ciclo, sesion) {
    var r = ruta(ciclo);
    if (!r || !r.derivar) throw new RangeError('Ciclo sin generador: ' + ciclo);
    var h = Gen.semilla(codigo, ciclo, sesion);
    return r.derivar(Gen.elegirParametros(h, r.parametros));
  }

  return { INTRO_ROUTES: INTRO_ROUTES, PRACTICA: PRACTICA, ruta: ruta, parametrosPersonales: parametrosPersonales, W_HORA: W_HORA, menosDias: menosDias };
});
