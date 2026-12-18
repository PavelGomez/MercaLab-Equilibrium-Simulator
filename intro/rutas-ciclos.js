/*
 * MercaLab · Trayectoria — INTRO_ROUTES (§8.11).
 *
 * Cada ruta declara sus listas de parámetros, el orden de los índices y
 * derivar(), que calcula las respuestas esperadas con aritmética exacta, y
 * además sus textos, preguntas, laboratorio y diagnósticos (más abajo,
 * «Contenido de las rutas»). Las rutas 7 a 13 van en borrador.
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

  // ── Contenido de las rutas (§8.11, Anexos A y A2) ─────────────────────
  //
  // Copiado del Anexo A: títulos, fechas, laboratorio y URL, diagnósticos y
  // las consignas de narración, transferencia y salida (textual).
  //
  // Redactado en la fase 1 a partir del Anexo A, porque la guía semanal
  // (Volumen II) no estaba en el repositorio: la situación (resumen del
  // Anexo A), el texto de cada pregunta y su unidad, las variables de la
  // predicción de las Rutas 3 y 5, y las reglas de presencia. Esas rutas
  // llevan textos_provisorios: true hasta que el profesor los reemplace.
  //
  // contraste: qué valores de la formalización anota el estudiante al leer el
  // laboratorio (paso 4). Redactado en la fase 1, como las preguntas.
  //
  // Sin dato en el encargo, y por eso null: unidad (salvo la Ruta 4),
  // rasgos_foco (salvo la Ruta 4) y el rasgo de cada pregunta (salvo P1 de la
  // Ruta 4). No se inventan.
  //
  // En los textos, {clave} se reemplaza por el valor personal del estudiante.

  var DIRECCION = ['sube', 'baja', 'no cambia', 'no sé'];
  var GUIA = ['¿Qué representa?', '¿Por qué tiene ese signo o ese tamaño?', '¿Qué pasa si cambia?'];

  // Fecha ISO menos n días, sin depender de la zona horaria.
  function menosDias(iso, n) {
    var d = new Date(iso + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() - n);
    return d.toISOString().slice(0, 10);
  }

  function num(id, texto, unidad, extra) {
    var q = { id: id, tipo: 'numero', texto: texto, unidad: unidad, esperado: id, rasgo: null };
    for (var k in extra) q[k] = extra[k];
    return q;
  }
  function opc(id, texto, opciones, extra) {
    var q = { id: id, tipo: 'opcion', texto: texto, opciones: opciones, esperado: id, rasgo: null };
    for (var k in extra) q[k] = extra[k];
    return q;
  }
  function vis(clave, etiqueta, unidad) { return { clave: clave, etiqueta: etiqueta, unidad: unidad }; }
  // Un número exacto (fracción) para la URL: con punto decimal, como pide
  // §4. Las combinaciones de las listas dan enteros en todos los casos.
  function n(x) { return String(+x.valor().toFixed(6)); }

  var CONTENIDO = {
    1: {
      contraste: ['Pmax', 'CO_emp', 'dE', 'umbral_mp'],
      id: 'c01-eleccion-horno', semana: 1, fechas: { martes: '2027-03-09', miercoles: '2027-03-10' },
      titulo: 'Escasez, elección y costo de oportunidad',
      laboratorio: { tab: 'eleccion', nombre: 'L1 · Elección', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/eleccion?H=' + n(v.H) + '&e=' + n(v.e) + '&p=' + n(v.p) + '&mE=' + n(v.me) + '&mP=' + n(v.mp) + '&pedido=' + n(v.X);
      },
      situacion: '«Horno de Barrio» (pyme ficticia en Maipú): Camila y su hermano tienen un horno; en una hora hacen e empanadas o p panes. Un almacén les ofrece comprar X panes extra por semana. Cada empanada deja m_E y cada pan m_P de margen.',
      prediccion: {
        enunciado: 'Si aceptan el pedido de panes del almacén, ¿qué pasa con las empanadas?',
        variables: [
          { id: 'empanadas', etiqueta: 'Empanadas por semana', opciones: ['sube', 'se mantiene', 'baja', 'no sé'] },
          { id: 'por10', etiqueta: '¿Cuántas empanadas por cada 10 panes?', tipo: 'numero', unidad: 'empanadas' },
        ],
      },
      visibles: [vis('H', 'Horas por semana (H)', 'horas'), vis('e', 'Empanadas por hora (e)', 'empanadas'),
        vis('p', 'Panes por hora (p)', 'panes'), vis('X', 'Pedido del almacén (X)', 'panes por semana'),
        vis('me', 'Margen por empanada (m_E)', 'pesos'), vis('mp', 'Margen por pan (m_P)', 'pesos')],
      preguntas: [
        num('Pmax', 'Si solo hacen panes, ¿cuántos panes hacen por semana? Es el intercepto de tu frontera.', 'panes por semana'),
        num('CO_emp', '¿Cuántos panes cuesta una empanada? Es el número que multiplica a E en tu frontera, sin el signo.', 'panes por empanada'),
        num('CO_pan', '¿Cuántas empanadas cuesta un pan?', 'empanadas por pan'),
        num('dE', 'Si aceptan el pedido de {X} panes, ¿cuánto cambian las empanadas por semana? Usa signo negativo si bajan.', 'empanadas por semana'),
        num('umbral_mp', '¿Desde qué margen por pan conviene aceptar el pedido?', 'pesos por pan'),
        opc('decision', 'Con un margen por pan de ${mp}, ¿qué conviene?', ['aceptar', 'rechazar', 'indiferente']),
      ],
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
      reglas_presencia: { parametros: ['H', 'e', 'p', 'r', 'X', 'm_E', 'm_P'], unidades: ['empanada', 'pan', 'hora', 'peso'] },
    },
    2: {
      contraste: ['exceso', 'horas_fila', 'V_precio', 'V_sorteo'],
      id: 'c02-asignacion-entradas', semana: 2, fechas: { martes: '2027-03-16', miercoles: '2027-03-17' },
      titulo: 'Procesos asignativos, sistemas y agentes',
      laboratorio: { tab: 'asignacion', nombre: 'L2 · Asignación', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/asignacion?K=' + n(v.K) + '&a=' + n(v.a) + '&b=' + n(v.b) + '&p0=' + n(v.p0) + '&w=' + n(W_HORA);
      },
      situacion: '«Sonido Sur» (productora ficticia de Santiago) tiene K entradas. El precio que vacía el mercado es P* y el precio popular, p0. ¿Precio, fila virtual o sorteo?',
      prediccion: {
        enunciado: 'Con el precio popular, ¿quién termina con las entradas? ¿Aparece la reventa?',
        variables: [
          { id: 'quien', etiqueta: '¿Quién termina con las entradas?', opciones: ['los que más valoran', 'los primeros', 'los con suerte', 'no sé'] },
          { id: 'reventa', etiqueta: '¿Aparece la reventa?', opciones: ['sí', 'no', 'no sé'] },
        ],
      },
      visibles: [vis('K', 'Entradas disponibles (K)', 'entradas'), vis('b', 'Pendiente de la demanda (b)', 'personas por cada mil pesos'),
        vis('Pstar', 'Precio que vacía el mercado (P*)', 'miles de pesos'), vis('p0', 'Precio popular (p0)', 'miles de pesos')],
      fijos: [{ clave: 'w', etiqueta: 'Costo del tiempo (w)', valor: W_HORA, unidad: 'miles de pesos por hora' }],
      preguntas: [
        num('a', 'Intercepto de la demanda (a): cuántas personas querrían entrada a precio cero.', 'personas'),
        num('exceso', 'Con el precio popular, ¿cuántas personas quedan sin entrada?', 'personas'),
        num('horas_fila', '¿Cuántas horas dura la fila con el precio popular?', 'horas'),
        num('prima_reventa', 'Prima de reventa por entrada.', 'miles de pesos'),
        num('V_precio', 'Valoración total de quienes obtienen entrada si se vende a P*.', 'miles de pesos'),
        num('V_sorteo', 'Valoración total de quienes obtienen entrada si se sortea al precio popular.', 'miles de pesos'),
        num('perdida_sorteo', 'Pérdida del sorteo frente a la venta a P*.', 'miles de pesos'),
      ],
      diagnosticos: ['Coincide.', 'Confundí el número de interesados con el exceso de demanda.', 'Calculé las horas con el precio popular en vez de la diferencia de precios.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explica qué significa el número b de tu demanda, por qué con precio popular la fila dura cerca de t horas y qué pasaría con la fila si la productora subiera el precio popular. Después responde: ¿cuál mecanismo te parece más justo? Separa con claridad lo que muestra el cálculo de lo que es tu opinión.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'La productora sube el precio popular en 5 mil pesos. ¿Cuántas horas dura ahora la fila? ¿Cuántas personas quedan sin entrada?',
        preguntas: [num('transf_horas', 'Horas de fila con el nuevo precio popular.', 'horas'), num('transf_exceso', 'Personas que quedan sin entrada.', 'personas')],
      },
      salida: { consigna: 'En dos líneas: ¿qué mecanismo le recomiendas a Sonido Sur? Di qué sacrifica y qué condición te haría cambiar de recomendación.' },
      trabajo_autonomo: { texto: 'Recorrido de un sueldo de $800.000 en L3 Flujo circular (sin bitácora aparte; se registra en la salida).', tab: 'flujo' },
      reglas_presencia: { parametros: ['K', 'a', 'b', 'P*', 'p0', 'w'], unidades: ['entrada', 'persona', 'hora', 'peso'] },
    },
    3: {
      contraste: ['P1', 'Q1'],
      id: 'c03-demanda-oferta-dolar', semana: 3, fechas: { martes: '2027-03-23', miercoles: '2027-03-24' },
      titulo: 'Demanda, oferta y el precio como señal',
      laboratorio: { tab: 'comparador', nombre: 'Simulador y Comparador', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/comparador?a=' + n(v.a) + '&b=' + n(v.b) + '&c=' + n(v.c) + '&d=' + n(v.d) + '&c1=' + n(v.c1);
      },
      situacion: '«Digitec Sur» (importadora ficticia de notebooks, Región Metropolitana) recibe tres noticias: alza del dólar, ingreso de los hogares y precio de las tablets. ¿Qué variable vigilar?',
      prediccion: {
        enunciado: 'Si sube el dólar, ¿qué pasa con el precio y la cantidad de notebooks?',
        variables: [{ id: 'precio', etiqueta: 'Precio', opciones: DIRECCION }, { id: 'cantidad', etiqueta: 'Cantidad', opciones: DIRECCION }],
      },
      visibles: [vis('a', 'Intercepto de la demanda (a)', 'notebooks'), vis('b', 'Pendiente de la demanda (b)', 'notebooks por cada mil pesos'),
        vis('c', 'Intercepto de la oferta (c)', 'notebooks'), vis('d', 'Pendiente de la oferta (d)', 'notebooks por cada mil pesos'),
        vis('m', 'Alza del precio por el dólar (m)', 'miles de pesos'), vis('n', 'Para la transferencia (n)', 'miles de pesos')],
      preguntas: [
        opc('noticia_dolar', 'Alza del dólar: ¿qué curva mueve?', ['demanda', 'oferta', 'ninguna'], { esperado_fijo: 'oferta' }),
        opc('noticia_ingreso', 'Sube el ingreso de los hogares: ¿qué curva mueve?', ['demanda', 'oferta', 'ninguna'], { esperado_fijo: 'demanda' }),
        opc('noticia_tablets', 'Cambia el precio de las tablets: ¿qué curva mueve?', ['demanda', 'oferta', 'ninguna'], { esperado_fijo: 'demanda' }),
        num('c1', 'Nuevo intercepto de la oferta después del alza del dólar (c1).', 'notebooks'),
        num('P1', 'Nuevo precio de equilibrio.', 'miles de pesos por notebook'),
        num('Q1', 'Nueva cantidad de equilibrio.', 'notebooks'),
      ],
      diagnosticos: ['Coincide.', 'Moví la demanda en vez de la oferta.', 'Ingresé b1 con signo negativo o a1 con signo positivo.', 'Error aritmético.', 'Otro (explica).'],
      narracion: { consigna: 'Explica qué representa c en la oferta de notebooks, por qué el alza del dólar lo reduce y por qué eso sube el precio pero baja la cantidad. Explica también por qué la misma noticia no mueve la demanda.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Ahora, en cambio, el ingreso de los hogares sube y el intercepto de la demanda aumenta en (b + d)·n unidades. El dólar no cambia. ¿Cuáles son el nuevo precio y la nueva cantidad?',
        preguntas: [num('transf_P', 'Nuevo precio.', 'miles de pesos por notebook'), num('transf_Q', 'Nueva cantidad.', 'notebooks')],
      },
      salida: { consigna: 'En dos líneas: ¿qué variable le recomiendas vigilar al gerente y por qué? Di qué deja de mirar con esa recomendación y cuándo la cambiarías.' },
      reglas_presencia: { parametros: ['a', 'b', 'c', 'd', 'm'], unidades: ['notebook', 'peso', 'dólar'] },
    },
    4: {
      contraste: ['P1', 'Q1'],
      id: 'c04-equilibrio-helada', semana: 4, fechas: { martes: '2027-03-30', miercoles: '2027-03-31' },
      unidad: 2, rasgos_foco: ['A1', 'A2', 'N1'],
      titulo: 'Equilibrio y cambios en el equilibrio',
      laboratorio: { tab: 'comparador', nombre: 'Comparador', resuelve_primero: true },
      url_laboratorio: function (v) {
        return '#/comparador?a=' + n(v.a) + '&b=' + n(v.b) + '&c=' + n(v.c) + '&d=' + n(v.d) + '&c1=' + n(v.c1) + '&resuelve=1';
      },
      situacion: '«Frutas del Valle» (distribuidora ficticia) compra cada semana el s % de lo que se transa en el mercado mayorista de uva. Una helada temprana daña la cosecha. ¿Cuánto pedir?',
      prediccion: {
        enunciado: 'Después de la helada, ¿qué pasa con el precio y la cantidad de uva?',
        variables: [{ id: 'precio', etiqueta: 'Precio', opciones: DIRECCION }, { id: 'cantidad', etiqueta: 'Cantidad', opciones: DIRECCION }],
      },
      visibles: [vis('a', 'Intercepto de la demanda (a)', 'toneladas por semana'), vis('b', 'Pendiente de la demanda (b)', 'toneladas por cada cien pesos'),
        vis('c', 'Intercepto de la oferta (c)', 'toneladas por semana'), vis('d', 'Pendiente de la oferta (d)', 'toneladas por cada cien pesos'),
        vis('m', 'Efecto de la helada (m)', 'cientos de pesos por kilo'), vis('s', 'Participación de la distribuidora (s)', '%')],
      preguntas: [
        num('c1', 'Nuevo intercepto de la oferta después de la helada (c1).', 'toneladas por semana'),
        num('P1', 'Nuevo precio de equilibrio.', 'cientos de pesos por kilo', { rasgo: 'A2' }),
        num('Q1', 'Nueva cantidad de equilibrio.', 'toneladas por semana'),
        num('pedido0', 'Pedido de la distribuidora antes de la helada.', 'toneladas por semana'),
        num('pedido1', 'Pedido de la distribuidora después de la helada.', 'toneladas por semana'),
      ],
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
      contraste: ['EC0', 'EP0', 'P1', 'Q1'],
      id: 'c05-excedentes-arroz', semana: 5, fechas: { martes: '2027-04-06', miercoles: '2027-04-07' },
      titulo: 'Excedentes',
      laboratorio: { tab: 'excedentes', nombre: 'Excedentes y Comparador', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/excedentes?a=' + n(v.a) + '&b=' + n(v.b) + '&c=' + n(v.c) + '&d=' + n(v.d);
      },
      url_laboratorio_2: function (v) {
        return '#/comparador?a=' + n(v.a) + '&b=' + n(v.b) + '&c=' + n(v.c) + '&d=' + n(v.d) + '&c1=' + n(v.c1);
      },
      situacion: 'Una cadena de supermercados ficticia de la Región de Valparaíso abre un centro de distribución y baja su costo de llevar arroz a las salas. ¿Cuánto bajar el precio y quién gana?',
      prediccion: {
        enunciado: 'Cuando baja el costo de llevar el arroz a las salas, ¿qué pasa con el precio y la cantidad?',
        variables: [{ id: 'precio', etiqueta: 'Precio', opciones: DIRECCION }, { id: 'cantidad', etiqueta: 'Cantidad', opciones: DIRECCION }],
      },
      visibles: [vis('a', 'Intercepto de la demanda (a)', 'toneladas por semana'), vis('b', 'Pendiente de la demanda (b)', 'toneladas por cada cien pesos'),
        vis('c', 'Intercepto de la oferta (c)', 'toneladas por semana'), vis('d', 'Pendiente de la oferta (d)', 'toneladas por cada cien pesos'),
        vis('m', 'Efecto de la baja de costos (m)', 'cientos de pesos por kilo')],
      preguntas: [
        num('EC0', 'Excedente del consumidor antes del cambio.', 'cientos de miles de pesos por semana'),
        num('EP0', 'Excedente del productor antes del cambio.', 'cientos de miles de pesos por semana'),
        num('P1', 'Nuevo precio de equilibrio.', 'cientos de pesos por kilo'),
        num('Q1', 'Nueva cantidad de equilibrio.', 'toneladas por semana'),
        num('EC1', 'Excedente del consumidor después del cambio.', 'cientos de miles de pesos por semana'),
        num('EP1', 'Excedente del productor después del cambio.', 'cientos de miles de pesos por semana'),
        num('baja_costo', '¿En cuánto bajó el costo por kilo?', 'cientos de pesos por kilo'),
        num('traspaso', '¿Qué fracción de la baja del costo llega al precio?', 'fracción'),
      ],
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
      contraste: ['Q0', 'eps0'],
      id: 'c06-elasticidad-tarifa', semana: 6, fechas: { martes: '2027-04-13', miercoles: '2027-04-14' },
      titulo: 'Elasticidades',
      laboratorio: { tab: 'simulador', nombre: 'Elasticidad por tramos', resuelve_primero: false },
      url_laboratorio: function (v) {
        return '#/simulador?a=' + n(v.a) + '&b=' + n(v.b) + '&P=' + n(v.P0) + '&dP=' + n(v.dP) + '&panel=tramos';
      },
      situacion: 'Una aerolínea de bajo costo ficticia en la ruta Santiago–Calama: ¿subir o bajar la tarifa en $10.000?',
      prediccion: {
        enunciado: '¿Conviene subir o bajar la tarifa?',
        variables: [{ id: 'tarifa', etiqueta: 'Tarifa', opciones: ['subir', 'bajar', 'depende'] }],
      },
      visibles: [vis('a', 'Intercepto de la demanda (a)', 'pasajeros'), vis('b', 'Pendiente de la demanda (b)', 'pasajeros por cada mil pesos'),
        vis('P0', 'Tarifa actual (P0)', 'miles de pesos'), vis('dP', 'Cambio de tarifa que se evalúa (ΔP)', 'miles de pesos')],
      preguntas: [
        num('Q0', 'Pasajeros a la tarifa actual.', 'pasajeros'),
        num('IT0', 'Ingreso total a la tarifa actual.', 'miles de pesos'),
        num('eps0', 'Elasticidad precio en la tarifa actual.', 'sin unidad'),
        opc('tramo', '¿En qué tramo está la tarifa actual?', ['elástico', 'inelástico']),
        num('Q1', 'Pasajeros con la nueva tarifa.', 'pasajeros'),
        num('IT1', 'Ingreso total con la nueva tarifa.', 'miles de pesos'),
        num('dIT', 'Cambio del ingreso total.', 'miles de pesos'),
        num('arco', 'Elasticidad arco entre las dos tarifas.', 'sin unidad'),
      ],
      diagnosticos: ['Coincide.', 'Usé la pendiente (−b) como si fuera la elasticidad.', 'Calculé la elasticidad con P y Q del equilibrio en vez de la tarifa actual.', 'Error en el ingreso total.', 'Otro (explica).'],
      narracion: { consigna: 'Explica qué mide la elasticidad precio en tu tarifa actual, por qué tu |ε| es mayor o menor que 1 y qué significa eso para el ingreso de la aerolínea. Explica también por qué una misma recta de demanda tiene un tramo elástico y otro inelástico.', preguntas_guia: GUIA },
      transferencia: {
        texto: 'Entra un competidor a la ruta. Al precio actual tu aerolínea sigue vendiendo Q0 pasajes, pero ahora pierde el doble de pasajeros por cada mil pesos de alza (b se duplica). ¿Cuál es la nueva elasticidad en la tarifa actual? ¿Sigue conviniendo el cambio de tarifa que calculaste?',
        preguntas: [num('eps_t', 'Nueva elasticidad en la tarifa actual.', 'sin unidad'), num('a_t', 'Nuevo intercepto de la demanda.', 'pasajeros'),
          num('Pm_t', 'Tarifa que maximiza el ingreso.', 'miles de pesos'), num('IT1_t', 'Ingreso total con la nueva tarifa.', 'miles de pesos')],
      },
      salida: { consigna: 'En dos líneas: ¿qué tarifa recomiendas y por qué? Di qué sacrifica la aerolínea y qué haría cambiar tu recomendación.' },
      reglas_presencia: { parametros: ['a', 'b', 'ε', 'P0', 'Q0'], unidades: ['pasajero', 'pasaje', 'peso'] },
    },
  };

  // Anexo A2: estructura completa, contenido pendiente. Se crean en borrador.
  var BORRADORES = [
    [7, 'c07-ventaja-comparativa', 8, '2027-04-27', '2027-04-28', 'Ventaja absoluta y comparativa', 'L4 · Ventaja comparativa', 'Exportadora frutícola: cerezas para China o fruta para el mercado interno.'],
    [8, 'c08-comercio-aranceles', 9, '2027-05-04', '2027-05-05', 'Comercio internacional y aranceles', 'Comercio Internacional', 'Importador de bicicletas ante el arancel general y la preferencia de un tratado.'],
    [9, 'c09-sobretasas', 10, '2027-05-11', '2027-05-12', 'Impuestos a la exportación, cuotas, sobretasas', 'L5 · Comercio ampliado', 'Sobretasas de 2024 a barras y bolas de acero chinas: qué piden la siderúrgica y la minera compradora.'],
    [10, 'c10-precios-regulados', 11, '2027-05-18', '2027-05-19', 'Precios regulados, mercado negro, impuestos y subsidios', 'Intervenciones', 'Pyme ante el alza del ingreso mínimo; embotelladora ante el impuesto a las bebidas azucaradas.'],
    [11, 'c11-externalidades', 12, '2027-05-25', '2027-05-26', 'Externalidades y bienes públicos', 'L6 · Externalidades y bienes públicos', 'Generadora ante el impuesto verde; comerciantes de un barrio que financian su seguridad.'],
    [12, 'c12-produccion-costos', 15, '2027-06-15', '2027-06-16', 'Producción y costos', 'L7 · Empresa y costos', 'Viña en vendimia: cuántos temporeros contratar.'],
    [13, 'c13-cierre-salida', 16, '2027-06-22', '2027-06-23', 'Costo económico, cierre y salida', 'L7 · Empresa y costos', 'Panadería familiar: ¿sigue o cierra? Incluye la salida espejo del diagnóstico de entrada (Forma B).'],
  ];

  Object.keys(CONTENIDO).forEach(function (k) {
    var r = INTRO_ROUTES[k], c = CONTENIDO[k];
    for (var campo in c) r[campo] = c[campo];
    if (!('unidad' in r)) r.unidad = null;
    if (!('rasgos_foco' in r)) r.rasgos_foco = null;
    r.disponible_desde = menosDias(r.fechas.martes, 7);
    r.textos_provisorios = true;
    r.estado = 'publicada';
  });
  BORRADORES.forEach(function (b) {
    INTRO_ROUTES[b[0]] = {
      id: b[1], ciclo: b[0], semana: b[2], fechas: { martes: b[3], miercoles: b[4] }, disponible_desde: menosDias(b[3], 7),
      unidad: null, titulo: b[5], rasgos_foco: null, contraste: [], laboratorio: { tab: null, nombre: b[6], resuelve_primero: false },
      situacion: b[7], prediccion: null, parametros: null, derivar: null, visibles: [], preguntas: [], url_laboratorio: null,
      diagnosticos: [], narracion: null, transferencia: null, salida: null, reglas_presencia: null,
      textos_provisorios: true, estado: 'borrador',
    };
  });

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

  return { INTRO_ROUTES: INTRO_ROUTES, parametrosPersonales: parametrosPersonales, W_HORA: W_HORA, menosDias: menosDias };
});
