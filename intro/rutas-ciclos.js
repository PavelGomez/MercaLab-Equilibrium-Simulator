/*
 * MercaLab · Trayectoria — INTRO_ROUTES (§8.11).
 *
 * Etapa 5 de la fase 1: por ahora cada ruta declara solo lo que necesita el
 * generador, es decir sus listas de parámetros, el orden de los índices y
 * derivar(), que calcula las respuestas esperadas con aritmética exacta. Los
 * textos (situación, preguntas, diagnósticos, narración…) se agregan en la
 * etapa del módulo intro/.
 *
 * derivar() replica ciclo1()…ciclo6() de tools/consolidador/ciclos_referencia.py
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
    return {
      Pstar: Ps, Qstar: Qs, a: a, b: b, c: c, d: d, m: m, s: s, dc: dc, c1: c.mas(dc), P1: Ps.mas(m), Q1: Q1,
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

  // Listas y orden de los índices: Anexo A. r = 5/2 se escribe 2.5 y F() lo
  // lee exacto.
  var INTRO_ROUTES = {
    1: { ciclo: 1, parametros: { listas: { H: [36, 40, 42, 48], e: [20, 24, 30, 40], r: [2, 2.5, 3, 4], X: [60, 120, 180, 240], me: [600, 700, 800, 900], mp: [150, 200, 250, 300] }, orden: ['H', 'e', 'r', 'X', 'me', 'mp'] }, derivar: ciclo1 },
    2: { ciclo: 2, parametros: { listas: { K: [8000, 10000, 12000, 15000], b: [100, 200, 250, 500], Ps: [40, 45, 50, 60], p0: [20, 25, 30] }, orden: ['K', 'b', 'Ps', 'p0'] }, derivar: ciclo2 },
    3: { ciclo: 3, parametros: { listas: { Ps: [380, 400, 420, 450], Qs: [1200, 1500, 1800, 2400], b: [2, 3, 4, 5], d: [1, 2, 3, 4], m: [10, 15, 20, 25], n: [10, 20] }, orden: ['Ps', 'Qs', 'b', 'd', 'm', 'n'] }, derivar: ciclo3 },
    4: { ciclo: 4, parametros: { listas: { Ps: [20, 22, 24, 25], Qs: [300, 360, 400, 480], b: [4, 5, 6, 8], d: [6, 8, 10, 12], m: [2, 3, 4], s: [2, 3, 4, 5] }, orden: ['Ps', 'Qs', 'b', 'd', 'm', 's'] }, derivar: ciclo4 },
    5: { ciclo: 5, parametros: { listas: { Ps: [14, 15, 16, 18], Qs: [240, 480], gs: [6, 8, 10], gd: [12, 16, 20, 24], m: [1, 2] }, orden: ['Ps', 'Qs', 'gs', 'gd', 'm'] }, derivar: ciclo5 },
    6: { ciclo: 6, parametros: { listas: { Pm: [45, 50, 55, 60], b: [20, 30, 40, 50], delta: [-20, -10, 10, 20] }, orden: ['Pm', 'b', 'delta'] }, derivar: ciclo6 },
  };

  /**
   * Parámetros personales y respuestas esperadas de un estudiante en un ciclo,
   * en forma exacta (fracciones y textos). Síncrono.
   */
  function parametrosPersonales(codigo, ciclo, sesion) {
    var ruta = INTRO_ROUTES[ciclo];
    if (!ruta || !ruta.derivar) throw new RangeError('Ciclo sin generador: ' + ciclo);
    var h = Gen.semilla(codigo, ciclo, sesion);
    return ruta.derivar(Gen.elegirParametros(h, ruta.parametros));
  }

  return { INTRO_ROUTES: INTRO_ROUTES, parametrosPersonales: parametrosPersonales, W_HORA: W_HORA };
});
