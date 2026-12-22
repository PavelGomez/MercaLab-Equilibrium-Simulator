/*!
 * MercaLab · shared/mercalab-empresa.js
 * L7 · Empresa y costos (#/empresa). Dibuja y escribe lo que calcula
 * MercaLabModel.empresa(); la economía no vive aquí.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function () {
  'use strict';
  if (!window.MERCALAB_SHARED_OK || !window.MercaLabLab) return;
  var K = window.MercaLabLab, M = window.MercaLabModel, C = K.COLOR, fmt = K.fmt;
  function $(id) { return document.getElementById(id); }

  // El pago por jornada de referencia para Chile está por verificar: los tres
  // ejemplos usan uno inventado, y ninguno es el de una variante personal.
  var EJEMPLOS = {
    vina: { A: 3, B: 0.05, P: 1000, w: 26250, CF: 400000, sueldo: 0, capital: 0 },
    panaderia: { A: 3, B: 0.05, P: 1000, w: 38400, CF: 100000, sueldo: 120000, capital: 0 },
    taller: { A: 1.2, B: 0.1, P: 15000, w: 30000, CF: 120000, sueldo: 50000, capital: 0 }
  };
  var NOMBRES = {
    vina: { u: ['caja de 20 kg', 'cajas de 20 kg'], nota: 'Caso ficticio: cajas de uva de 20 kg por día. El pago por jornada es inventado para el ejercicio, no una referencia de remuneración.' },
    panaderia: { u: ['kilo', 'kilos'], nota: 'Caso ficticio: kilos de pan por día. El arriendo ya está comprometido y la familia tiene una oferta de trabajo en otra parte. Todos los montos son inventados.' },
    taller: { u: ['reparación', 'reparaciones'], nota: 'Caso ficticio: reparaciones por día en un taller pequeño. Todos los montos son inventados.' }
  };
  var N = NOMBRES.vina, RAYA = '—';
  function o(x) { return x === null ? RAYA : fmt(x); }
  function u(x) { return fmt(x) + ' ' + (x === 1 ? N.u[0] : N.u[1]); }
  function jor(x) { return fmt(x) + (x === 1 ? ' jornada' : ' jornadas'); }

  function lectura(r, v) {
    var b = r.empate ? r.elegida : r.optimo, t = [];
    if (r.hoy === 'suspender') t.push('Hoy conviene no abrir: con ninguna cantidad de jornadas las ventas cubren lo que se paga por ellas. Se pierde solo el costo fijo, ' + fmt(v.CF) + '.');
    else if (r.hoy === 'indiferente') t.push('Hoy da lo mismo abrir o no: en el mejor caso las ventas cubren justo los costos variables.');
    else t.push('Hoy conviene abrir con ' + jor(b.L) + ' y producir ' + u(b.Q) + '. Después de pagar los costos variables quedan ' + fmt(b.contribucion) + (b.contable < 0 ? ', que no alcanzan para todo el costo fijo pero reducen la pérdida.' : '.'));
    if (r.propia && r.elegida.L !== r.optimo.L && !r.empate) t.push('Con ' + jor(r.elegida.L) + ' quedarían ' + K.menos(r.elegida.contribucion) + ': ' + fmt(r.optimo.contribucion - r.elegida.contribucion) + ' menos que lo mejor.');
    var e = b.economico;
    t.push('Cuando venza el contrato, ' + { renovar: 'conviene renovar: el resultado económico sería ' + K.conSigno(e) + ' por día.', salir: 'conviene salir: el resultado económico sería ' + K.conSigno(e) + ' por día' + (b.contable > 0 && r.hoy === 'abrir' ? ', aunque la contabilidad muestre ganancia.' : '.'),
      indiferente: 'da lo mismo renovar o salir: el resultado económico es cero.' }[r.vence]);
    if (r.fijoUmbral > 0) t.push('El costo fijo más alto con que convendría renovar es ' + fmt(r.fijoUmbral) + '.');
    return t.join(' ');
  }

  /** Puntos (x, y) de una curva; se corta donde se sale del gráfico. */
  function curva(g, puntos, color, op) {
    var tramo = [];
    puntos.concat([null]).forEach(function (p) {
      if (p && p[1] !== null && isFinite(p[1]) && p[1] <= g.yMax && p[1] >= 0) { tramo.push(p); return; }
      if (tramo.length > 1) g.linea(tramo, color, op);
      tramo = [];
    });
  }
  function muestra(r, f) {
    var l = [], n = 240;
    for (var i = 0; i <= n; i++) l.push(f(r.en(r.Lmax * i / n)));
    return l;
  }

  function pintar(r, v) {
    var x = r.elegida, b = r.empate ? r.elegida : r.optimo;
    K.filas('empDecision', [
      ['Hoy: ¿abrir?', K.menos(r.parar), K.menos(b.L ? b.contable : r.parar), { abrir: 'abrir', suspender: 'no abrir', indiferente: 'da lo mismo' }[r.hoy]],
      ['Al vencer: ¿renovar?', '0', K.menos(b.economico), { renovar: 'renovar', salir: 'salir', indiferente: 'da lo mismo' }[r.vence]]
    ]);
    K.texto('empLectura', lectura(r, v));
    var filas = [['Jornadas', fmt(x.L)], ['Unidades producidas', fmt(x.Q)]];
    if (x.vende < x.Q - 1e-9) filas.push(['Unidades vendidas', fmt(x.vende)]);
    K.filas('empCuentas', filas.concat([['Ventas', fmt(x.ingreso)], ['Costo variable: jornadas', K.menos(-x.CV)], ['Queda después de los variables', K.menos(x.contribucion)],
      ['Costo fijo', K.menos(-v.CF)], ['Resultado contable', K.menos(x.contable)], ['Se deja de ganar en otra parte', K.menos(-r.oportunidad)], ['Resultado económico', K.menos(x.economico)]]));
    K.texto('empMaximos', 'La jornada que más agrega está en ' + fmt(r.LpmgMax) + '. El promedio por jornada es máximo en ' + fmt(r.LpmeMax) + ' y el producto total en ' + fmt(r.Lmax) +
      '. El costo variable medio más bajo es ' + fmt(r.minCVMe) + ' pesos por ' + N.u[0] + '.');
    var paso = Math.max(1, Math.ceil(r.Lmax / 40 - 1e-9)), t = [];
    for (var L = 0; L <= r.Lmax * (1 + 1e-9); L += paso) {
      var k = r.en(Math.min(L, r.Lmax));
      t.push([fmt(L), fmt(k.Q), o(k.dQ), fmt(k.PMg), o(k.PMe), fmt(k.CV), fmt(k.CT), o(k.CFMe), o(k.CVMe), o(k.CMe), o(k.CMg)]);
    }
    K.filas('empTabla', t);

    var g = K.grafico('empChartQ', { xMax: r.Lmax, yMax: r.Qmax, ejeX: 'Jornadas (L)', ejeY: 'Unidades por día (Q)', titulo: 'Producto total',
      desc: 'Sube hasta ' + fmt(r.Qmax) + ' con ' + jor(r.Lmax) + '. Se muestran ' + jor(x.L) + ' y ' + u(x.Q) + '.' });
    g.linea(muestra(r, function (k) { return [k.L, k.Q]; }), C.navy2, { siempre: true });
    if (v.cupo !== null && v.cupo < r.Qmax) { g.linea([[0, v.cupo], [g.xMax, v.cupo]], C.rojo, { siempre: true, ancho: 1.5, trazo: '6 4' }); g.rotulo(g.xMax, v.cupo, 'Se venden hasta ' + fmt(v.cupo), C.rojo, { siempre: true }); }
    g.punto(x.L, x.Q, C.rojo); g.rotulo(x.L, x.Q, 'L = ' + fmt(x.L), C.rojo, { dy: 20 });

    g = K.grafico('empChartP', { xMax: r.Lmax, yMax: r.pmgMax, ejeX: 'Jornadas (L)', ejeY: 'Unidades por jornada', titulo: 'Producto medio y producto marginal',
      desc: 'El marginal llega a ' + fmt(r.pmgMax) + ' con ' + fmt(r.LpmgMax) + ' jornadas y cruza al medio en su máximo, ' + fmt(r.pmeMax) + ', con ' + fmt(r.LpmeMax) + '.' });
    curva(g, muestra(r, function (k) { return [k.L, k.PMe]; }), C.teal, { siempre: true });
    g.linea(muestra(r, function (k) { return [k.L, k.PMg]; }), C.violeta, { siempre: true, trazo: '8 4' });
    if (v.P > 0 && v.w / v.P <= g.yMax) {
      g.linea([[0, v.w / v.P], [g.xMax, v.w / v.P]], C.rojo, { siempre: true, ancho: 1.5, trazo: '3 3' });
      g.rotulo(g.xMax, v.w / v.P, 'w/P = ' + fmt(v.w / v.P), C.rojo, { siempre: true, dy: 18 });
    }
    g.punto(r.LpmeMax, r.pmeMax, C.teal);
    if (x.L) g.punto(x.L, x.PMg, C.rojo);

    var tope = Math.max(v.P, r.minCVMe, r.en(r.LpmeMax).CMe) * 1.9 || 1;
    g = K.grafico('empChartC', { xMax: r.Qmax, yMax: tope, ejeX: 'Unidades por día (Q)', ejeY: 'Pesos por unidad', titulo: 'Costos por unidad y precio',
      desc: 'Precio ' + fmt(v.P) + '. El costo variable medio más bajo es ' + fmt(r.minCVMe) + '. Con ' + u(x.Q) + ' el costo medio es ' + o(x.CMe) + '. La tabla trae los demás valores.' });
    if (x.Q > 0 && x.vende === x.Q) {
      var lo = Math.min(x.CVMe, v.P), hi = Math.max(x.CVMe, v.P);
      if (hi - lo > 1e-9 * hi) g.area([[0, lo], [x.Q, lo], [x.Q, hi], [0, hi]], x.contribucion > 0 ? K.AREA.ganancia : K.AREA.perdida, 'N');
    }
    curva(g, muestra(r, function (k) { return [k.Q, k.CFMe]; }), C.gris, { siempre: true, ancho: 2, trazo: '2 4' });
    curva(g, muestra(r, function (k) { return [k.Q, k.CVMe]; }), C.teal, { siempre: true });
    curva(g, muestra(r, function (k) { return [k.Q, k.CMe]; }), C.navy2, { siempre: true, trazo: '5 3' });
    curva(g, muestra(r, function (k) { return [k.Q, k.CMg]; }), C.violeta, { siempre: true, trazo: '10 4' });
    g.linea([[0, v.P], [g.xMax, v.P]], C.rojo, { siempre: true, ancho: 2 });
    g.rotulo(g.xMax, v.P, 'P = ' + fmt(v.P), C.rojo, { siempre: true });
    if (x.Q > 0) g.punto(x.Q, v.P, C.rojo);
  }

  window.MercaLabEmpresa = K.laboratorio({
    ambito: 'empresa', inicial: 'vina', ejemplos: EJEMPLOS, svgs: ['empChartQ', 'empChartP', 'empChartC'], aviso: 'empAviso', rp: 'empresa',
    campos: { A: 'emp_A', B: 'emp_B', P: 'emp_P', w: 'emp_w', CF: 'emp_CF', sueldo: 'emp_sueldo', capital: 'emp_capital', cupo: 'emp_cupo', L: 'emp_L' },
    opciones: { jornadas: 'emp_jornadas' },
    salidas: ['empLectura', 'empMaximos'], tablas: ['empDecision', 'empCuentas', 'empTabla'],
    alCargar: function (e) { N = NOMBRES[e]; K.texto('emp_nota', N.nota); K.texto('emp_P_r', 'Precio por ' + N.u[0]); },
    calcular: function (v) {
      K.texto('empDominio', v.A > 0 && v.B > 0 ? 'El producto llega a su máximo con ' + fmt(2 * v.A / (3 * v.B)) + ' jornadas. Más allá, la fórmula no describe el lugar de trabajo.' : '');
      return M.empresa(v);
    },
    pintar: pintar,
    valoresRP: function (r) { return { L: r.optimo.L, Q: r.optimo.Q, contable: r.optimo.contable }; }
  });
})();
