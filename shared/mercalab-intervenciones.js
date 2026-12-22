/*!
 * MercaLab · shared/mercalab-intervenciones.js
 * Dos extensiones de Intervenciones: quién se queda con las unidades bajo un
 * precio regulado, y a quién le cobra la ley un impuesto. Leen los mismos
 * campos que las tablas de arriba y usan MercaLabModel.precioRegulado() y
 * MercaLabModel.cuna(); la economía no vive aquí.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function () {
  'use strict';
  if (!window.MERCALAB_SHARED_OK || !window.MercaLabLab) return;
  var K = window.MercaLabLab, M = window.MercaLabModel, C = K.COLOR, fmt = K.fmt;
  function $(id) { return document.getElementById(id); }
  function sel(id) { return $(id).value; }
  function radio(n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : null; }
  function rectas(p) { return { a: K.leer(p + '_A'), b: K.leer(p + '_B'), c: K.leer(p + '_C'), d: K.leer(p + '_D') }; }
  function vacio(v) { return Object.keys(v).some(function (k) { return v[k] === null; }); }

  function borrar(svg) {
    [].slice.call($(svg).childNodes).forEach(function (n) { if (!/^(title|desc)$/i.test(n.nodeName)) $(svg).removeChild(n); });
  }
  /** Sin datos o con un error: se limpia todo y, si hay motivo, se dice. */
  function sinResultado(p, tablas, textos, motivo) {
    tablas.forEach(function (id) { $(id).textContent = ''; });
    textos.forEach(function (id) { K.texto(id, '—'); });
    borrar(p + 'Chart'); K.texto(p + 'ChartD', 'Sin gráfico: revisa los valores.');
    K.texto(p + 'Aviso', motivo || ''); $(p + 'Aviso').style.display = motivo ? 'block' : 'none';
  }

  function curvas(g, r) {
    g.linea(K.recta(function (q) { return (r.a - q) / r.b; }, g.xMax, g.yMax), C.demanda, { siempre: true });
    if (r.c > 0) g.linea([[0, 0], [r.c, 0]], C.oferta, { siempre: true });
    g.linea(K.recta(function (q) { return (q - r.c) / r.d; }, g.xMax, g.yMax), C.oferta, { siempre: true });
  }

  // ── Precio regulado ───────────────────────────────────────────────
  var LEYENDA = {
    fila: [['rgba(183,121,31,.55)', 'T: tiempo gastado en la fila']],
    sorteo: [['rgba(183,121,31,.55)', 'S: valor que se pierde por repartir al azar']],
    reventa: [['rgba(183,121,31,.55)', 'R: renta de la reventa']]
  };

  function dibujarRegulado(id, r, x) {
    var pMax = r.a / r.b, techo = x.tipo === 'max', qMax = Math.max(r.a, x.Qo);
    var g = K.grafico(id, { xMax: qMax, yMax: pMax, ejeX: 'Cantidad (Q)', ejeY: 'Precio (P)',
      desc: 'Precio regulado ' + fmt(x.P) + ', unidades vendidas ' + fmt(x.ventas) + ', equilibrio en ' + fmt(x.equilibrio.P) + ' y ' + fmt(x.equilibrio.Q) + '. La tabla trae las cuentas.' });
    var q = x.ventas, P = x.P, e = x.equilibrio;
    if (q > 0) {
      // EC con la regla elegida; el EP va sin el costo de lo que no se vendió.
      if (x.asignacion === 'sorteo' && x.vincula) {
        g.area([[0, P], [0, pMax], [q, P]], K.AREA.ec, 'EC');
        g.area([[0, pMax], [q, x.Pn], [q, P]], K.AREA.fisco, 'S');
      } else if (techo && x.vincula && (x.asignacion === 'fila' || x.hayReventa)) {
        g.area(M.poligonoEC(r, x.Pn, q), K.AREA.ec, 'EC');
        g.area([[0, P], [q, P], [q, x.Pn], [0, x.Pn]], K.AREA.fisco, x.hayReventa ? 'R' : 'T');
      } else g.area(M.poligonoEC(r, P, q), K.AREA.ec, 'EC');
      g.area(M.poligonoEP(r, P, q), K.AREA.ep, 'EP');
    }
    if (x.vincula) {
      // Unidades que dejan de transarse: entre la demanda y la oferta.
      g.area([[q, M.precioDemanda(r, q)], [e.Q, e.P], [q, M.precioOferta(r, q)]], K.AREA.perdida, 'D');
      if (x.costoExtra > 0) g.area([[q, 0], [q, M.precioOferta(r, q)], [x.preparadas, M.precioOferta(r, x.preparadas)], [x.preparadas, 0]], K.AREA.neutra, 'J');
    }
    curvas(g, r);
    g.linea([[0, P], [g.xMax, P]], C.rojo, { siempre: x.vincula, ancho: 2 });
    g.rotulo(g.xMax, P, (x.vincula ? (techo ? 'Pmáx = ' : 'Pmín = ') : 'P* = ') + fmt(P), C.rojo, { siempre: x.vincula, dy: techo ? 16 : -8 });
    g.punto(e.Q, e.P, C.teal);
    if (x.vincula && techo && q > 0) {
      g.linea([[q, 0], [q, x.Pn]], C.verde, { ancho: 1.5, trazo: '4 3' });
      g.linea([[0, x.Pn], [q, x.Pn]], C.navy2, { ancho: 1.5, trazo: '3 3' });
      g.punto(q, x.Pn, C.navy2);
      g.rotulo(q, x.Pn, 'Pn = ' + fmt(x.Pn), C.navy2);
    }
  }

  function leerRegulado() {
    return { r: rectas('preg'), P: K.leer('preg_Preg'), tipo: radio('pregType') === 'min' ? 'min' : 'max', conoce: radio('pregKnows') !== 'no',
      regla: sel('asg_regla'), prob: K.leer('asg_prob'), multa: K.leer('asg_multa'), sancion: sel('asg_sancion'), respaldo: sel('asg_respaldo') };
  }

  function lecturaRegulado(x, v, laboral) {
    if (!x.vincula) return 'El precio regulado no restringe: el mercado sigue en su equilibrio, con ' + fmt(x.ventas) + ' unidades a ' + fmt(x.P) + '.';
    if (x.tipo === 'max') {
      if (!x.ventas) return 'A ese precio nadie ofrece: no hay ventas y se pierde todo el excedente del mercado.';
      var inicio = 'Se quieren comprar ' + fmt(x.Qd) + ' y se venden ' + fmt(x.ventas) + '. ';
      if (x.asignacion === 'fila') return inicio + 'La fila gasta ' + fmt(x.tiempo) + ' en tiempo: nadie recibe ese valor.';
      if (x.hayReventa) return inicio + 'Las unidades se revenden a ' + fmt(x.Pn) + '. La renta de ' + fmt(x.renta) + ' cambia de manos, no se gasta' +
        (x.costoSancion > 0 ? ', salvo ' + fmt(x.costoSancion) + ' que se pierden en el costo de la sanción.' : x.estado > 0 ? ': ' + fmt(x.revendedores) + ' quedan en los revendedores y ' + fmt(x.estado) + ' son multas para el Estado.' : '.');
      var freno = x.regla === 'sancion' ? 'La sanción esperada, ' + fmt(x.k) + ' por unidad, alcanza lo que se ganaría al revender, ' + fmt(x.brecha) + ': nadie revende. ' : '';
      if (x.asignacion === 'sorteo') return inicio + freno + 'El sorteo le da unidades a quien las valora menos: el excedente esperado cae otros ' + fmt(x.malaAsignacion) + '.';
      return inicio + freno + 'Si compran quienes más valoran las unidades y nadie espera, el excedente del consumidor ' +
        (x.dEC > 1e-9 ? 'sube ' : x.dEC < -1e-9 ? 'baja ' : 'cambia en ') + fmt(Math.abs(x.dEC)) + '.';
    }
    if (laboral) return 'Se contratan ' + fmt(x.ventas) + ' y se ofrecen a trabajar ' + fmt(x.Qo) + '. De los ' + fmt(x.sobran) + ' sin contrato, ' + fmt(x.sinVentaPorDemanda) +
      ' son puestos que ya no se piden y ' + fmt(x.sinVentaPorOferta) + ' son ofertas nuevas. En este modelo se llama «desempleo» a esa diferencia: no es la tasa que mide una encuesta. Los pagos totales pasan de ' +
      fmt(x.gastoInicial) + ' a ' + fmt(x.gasto) + '.';
    return 'Se ofrecen ' + fmt(x.Qo) + ' y se venden ' + fmt(x.ventas) + ': quedan ' + fmt(x.sobran) + ' sin comprador. ' +
      (x.costoExtra > 0 ? 'Se prepararon todas y las que no se venden costaron ' + fmt(x.costoExtra) + '. Ese costo ya está descontado del excedente del productor.' : 'Se produce contra pedido: nadie gasta en unidades que no vende.');
  }

  // La sanción inicial es la ganancia de revender una unidad, Pn − Pmáx, en el
  // mercado en pantalla: con 50 % de probabilidad quita la mitad y no frena la
  // reventa. Deja de seguir al mercado cuando alguien la escribe o la trae un enlace.
  var multaPropia = false;
  function sugerirMulta() {
    if (multaPropia || radio('pregType') === 'min') return;
    var r = rectas('preg'), P = K.leer('preg_Preg');
    if (vacio(r) || P === null) return;
    var x = M.precioRegulado(r, { tipo: 'max', P: P, regla: 'eficiente' });
    if (x.ok && x.vincula && x.ventas > 0) K.poner('asg_multa', Number(x.brecha.toPrecision(3)));
  }

  function renderRegulado() {
    sugerirMulta();
    var v = leerRegulado(), techo = v.tipo === 'max', laboral = !techo && sel('asg_mercado') === 'laboral';
    $('asg_regla_g').hidden = !techo; $('asg_mercado_g').hidden = techo;
    document.querySelectorAll('[data-asg="sancion"]').forEach(function (e) { e.hidden = !(techo && v.regla === 'sancion'); });
    K.texto('asgTitulo', techo ? '¿Quién se queda con las unidades?' : laboral ? '¿Quién consigue contrato?' : '¿Qué pasa con lo que no se vende?');
    K.texto('asgNota', techo ? 'Con precio máximo no alcanza para todos. Elige cómo se reparten las unidades y mira quién gana, quién pierde y qué se gasta sin que nadie lo reciba.'
      : 'Con precio mínimo se ofrece más de lo que se compra. Arriba eliges si los productores preparan contra pedido o antes de saber cuánto venderán.');
    var tablas = ['asgCantidades', 'asgCuentas'];
    if (vacio(v.r) || v.P === null) { sinResultado('asg', tablas, ['asgLectura']); $('asgLeyenda').textContent = ''; return; }
    var x = M.precioRegulado(v.r, { tipo: v.tipo, P: v.P, regla: v.regla, prob: v.prob === null ? NaN : v.prob / 100, multa: v.multa === null ? NaN : v.multa,
      sancion: v.sancion, respaldo: v.respaldo, conoce: v.conoce });
    if (!x.ok) { sinResultado('asg', tablas, ['asgLectura'], x.motivo); $('asgLeyenda').textContent = ''; return; }
    $('asgAviso').style.display = 'none';
    var e = x.equilibrio, L = laboral ? ['Contratos sin regular', 'Se quieren contratar', 'Se ofrecen a trabajar', 'Se contratan', 'Sin contrato', 'Contratos que se pierden']
      : ['Ventas sin regular', 'Se quieren comprar', 'Se ofrecen', 'Se venden', techo ? 'Faltan' : 'Sin comprador', 'Ventas que se pierden'];
    var n = [e.Q, x.Qd, x.Qo, x.ventas, techo ? x.faltan : x.sobran, x.comprasPerdidas];
    var filas = L.map(function (t, i) { return [t, fmt(n[i])]; });
    if (!techo && x.vincula) filas.splice(4, 0, ['Se preparan', fmt(x.preparadas)]);
    K.filas('asgCantidades', filas);
    var fila = function (t, a, b) { return [t, fmt(a), K.menos(b), K.conSigno(b - a)]; }, c = [];
    c.push(fila(laboral ? 'Empleadores (excedente)' : 'Compradores (EC)', e.EC, x.EC), fila(laboral ? 'Trabajadores (excedente)' : 'Productores (EP)', e.EP, x.EP));
    if (x.hayReventa) c.push(fila('Revendedores', 0, x.revendedores));
    if (x.estado > 0) c.push(fila('Estado (multas)', 0, x.estado));
    c.push(fila('Bienestar total', e.BS, x.BS));
    if (x.tiempo > 0) c.push(['Tiempo de fila, ya descontado', '0', fmt(x.tiempo), '']);
    if (x.costoSancion > 0) c.push(['Costo de la sanción, ya descontado', '0', fmt(x.costoSancion), '']);
    if (x.costoExtra > 0) c.push(['Costo de lo no vendido, ya descontado', '0', fmt(x.costoExtra), '']);
    K.filas('asgCuentas', c);
    K.texto('asgLectura', lecturaRegulado(x, v, laboral));
    dibujarRegulado('asgChart', v.r, x);
    var ley = [['rgba(53,92,222,.35)', 'EC'], ['rgba(15,118,110,.35)', 'EP'], ['rgba(217,79,59,.5)', 'D: lo que se pierde por vender menos']];
    if (techo && x.vincula && x.ventas > 0) ley = ley.concat(LEYENDA[x.asignacion] || []);
    if (x.costoExtra > 0) ley.push(['rgba(36,74,123,.3)', 'J: costo de lo no vendido']);
    var caja = $('asgLeyenda'); caja.textContent = '';
    ley.forEach(function (l) {
      var s = document.createElement('span'), i = document.createElement('i');
      i.className = 'swatch'; i.style.background = l[0];
      s.appendChild(i); s.appendChild(document.createTextNode(' ' + l[1])); caja.appendChild(s);
    });
  }

  // ── A quién le cobra la ley ───────────────────────────────────────
  function renderLado() {
    var r = rectas('imp'), monto = K.leer('imp_amount'), sub = radio('impType') === 'sub', enOferta = sel('lado_recae') !== 'compradores';
    var salidas = ['ladoIncidencia', 'ladoLectura'];
    if (vacio(r) || monto === null) { sinResultado('lado', ['ladoCuentas'], salidas); return; }
    var de = function (lado) { return M.cuna(r, { tipo: sub ? 'subsidio' : 'impuesto', monto: monto, recaeEn: lado }); };
    var v = de('oferta'), c = de('demanda'), x = enOferta ? v : c;
    if (!x.ok) { sinResultado('lado', ['ladoCuentas'], salidas, x.motivo); return; }
    $('ladoAviso').style.display = 'none';
    var e = x.equilibrio;
    K.filas('ladoCuentas', [['Precio que paga el comprador (Pc)', e.P, 'Pc'], ['Precio que recibe el vendedor (Pp)', e.P, 'Pv'], ['Cantidad', e.Q, 'Q'],
      ['Compradores (EC)', e.EC, 'EC'], ['Productores (EP)', e.EP, 'EP'], ['Estado (G)', 0, 'G'], ['Bienestar total', e.BS, 'BS']].map(function (f) {
      return [f[0], K.menos(f[1]), K.menos(v[f[2]]), K.menos(c[f[2]])];
    }));
    var carga = sub ? 'recibe' : 'absorbe';
    K.texto('ladoIncidencia', 'De cada peso ' + (sub ? 'de subsidio' : 'de impuesto') + ', el comprador ' + carga + ' ' + fmt(x.parteComprador * 100) + ' centavos, d/(b + d), y el vendedor ' +
      fmt(x.parteVendedor * 100) + ', b/(b + d). En total: ' + fmt(Math.abs(x.Pc - e.P)) + ' y ' + fmt(Math.abs(e.P - x.Pv)) + ' por unidad.');
    K.texto('ladoLectura', 'La ley ' + (sub ? 'entrega el subsidio a' : 'cobra a') + ' ' + (enOferta ? 'los vendedores: se mueve la oferta' : 'los compradores: se mueve la demanda') +
      '. Las dos columnas son idénticas: cambia quién hace el trámite, no quién lo ' + (sub ? 'aprovecha' : 'paga') + '.');
    var m = x.movida, qMax = Math.max(r.a, m.a, x.Q), pMax = Math.max(r.a / r.b, m.a / m.b);
    var g = K.grafico('ladoChart', { xMax: qMax, yMax: pMax, ejeX: 'Cantidad (Q)', ejeY: 'Precio (P)',
      titulo: 'La ley mueve ' + (enOferta ? 'la oferta' : 'la demanda'),
      desc: 'El comprador paga ' + fmt(x.Pc) + ', el vendedor recibe ' + fmt(x.Pv) + ' y se transan ' + fmt(x.Q) + '. La tabla trae los mismos valores.' });
    var lo = Math.min(x.Pc, x.Pv), hi = Math.max(x.Pc, x.Pv);
    g.area([[0, lo], [x.Q, lo], [x.Q, hi], [0, hi]], K.AREA.fisco, 'G');
    g.area([[x.Q, x.Pc], [e.Q, e.P], [x.Q, x.Pv]], K.AREA.perdida, 'D');
    curvas(g, r);
    var mov = enOferta ? function (q) { return (q - m.c) / m.d; } : function (q) { return (m.a - q) / m.b; };
    g.linea(K.recta(mov, g.xMax, g.yMax), C.violeta, { ancho: 2.5, trazo: '8 4' });
    g.punto(x.Q, x.Pc, C.demanda);
    g.punto(x.Q, x.Pv, C.oferta);
    g.punto(e.Q, e.P, C.teal);
    var arriba = x.Pc >= x.Pv ? 1 : -1;
    g.rotuloLibre(x.Q, x.Pc, 'Pc = ' + fmt(x.Pc), C.demanda, arriba);
    g.rotuloLibre(x.Q, x.Pv, 'Pp = ' + fmt(x.Pv), C.oferta, -arriba);
  }

  // ── La apuesta: primero se elige, después se ve ───────────────────
  var SEGUNDO = { r: { a: 10000, b: 0.5, c: -1500, d: 0.75 }, P: 5000 };
  function reiniciarApuesta() {
    document.querySelectorAll('input[name="apuesta"]').forEach(function (e) { e.checked = false; });
    $('apuVer').disabled = true; $('apuRes').hidden = true;
  }
  function verApuesta() {
    var a = radio('apuesta');
    if (!a) return;
    var x = M.precioRegulado(SEGUNDO.r, { tipo: 'max', P: SEGUNDO.P, regla: 'eficiente' });
    $('apuRes').hidden = false;
    dibujarRegulado('apuChart', SEGUNDO.r, x);
    var ahorro = (x.equilibrio.P - x.P) * x.ventas, pierden = ahorro - x.dEC, real = x.dEC > 0 ? 'sube' : x.dEC < 0 ? 'baja' : 'igual';
    var dice = { sube: 'que sube', baja: 'que baja', igual: 'que queda igual' };
    K.texto('apuLectura', 'Apostaste ' + dice[a] + '. En este mercado ' + { sube: 'sube', baja: 'baja', igual: 'queda igual' }[real] + ': quienes siguen comprando ahorran ' + fmt(ahorro) +
      ' y quienes ya no encuentran pierden ' + fmt(pierden) + '. El excedente del consumidor cambia en ' + K.conSigno(x.dEC) + ' y el mercado pierde ' + fmt(x.perdida) +
      '. El signo depende de cuántas unidades se dejan de vender y de cuánto valían, no de una sola pendiente. No sumes las cuentas de los dos mercados: sus unidades son distintas.');
  }

  function render() { renderRegulado(); renderLado(); }

  function aplicarURL(v) {
    if (v.panel === 'impuestos') $('lado_recae').value = v.recae || 'vendedores';
    else {
      $('asg_regla').value = v.asigna || 'eficiente';
      $('asg_mercado').value = v.mercado || 'bienes';
      $('asg_sancion').value = v.sancion || 'multa';
      $('asg_respaldo').value = v.respaldo || 'sorteo';
      if (typeof v.prob === 'number') K.poner('asg_prob', v.prob);
      multaPropia = typeof v.multa === 'number';
      if (multaPropia) K.poner('asg_multa', v.multa);
    }
    render();
  }
  /** Solo lo que se aparta del caso base: los enlaces de siempre no cambian. */
  function valoresURL(panel) {
    var out = {};
    if (panel === 'impuestos') { if (sel('lado_recae') === 'compradores') out.recae = 'compradores'; return out; }
    if (radio('pregType') === 'min') { if (sel('asg_mercado') === 'laboral') out.mercado = 'laboral'; return out; }
    if (sel('asg_regla') === 'eficiente') return out;
    out.asigna = sel('asg_regla');
    if (out.asigna === 'sancion') {
      ['prob', 'multa'].forEach(function (k) { var x = K.leer('asg_' + k); if (x !== null && isFinite(x)) out[k] = x; });
      out.sancion = sel('asg_sancion'); out.respaldo = sel('asg_respaldo');
    }
    return out;
  }

  function iniciar() {
    // Antes que los avisos del panel, para que el primer dibujo ya la respete.
    ['input', 'change'].forEach(function (ev) { $('asg_multa').addEventListener(ev, function () { multaPropia = true; }); });
    ['preg-panel', 'imp-panel'].forEach(function (id) {
      ['input', 'change', 'click'].forEach(function (ev) {
        $(id).addEventListener(ev, function (e) {
          if (e.target.closest('.rp') || e.target.closest('#apuesta')) return;
          if (ev === 'click' && !e.target.closest('button')) return;
          render();
        });
      });
    });
    document.querySelectorAll('input[name="apuesta"]').forEach(function (e) { e.addEventListener('change', function () { $('apuVer').disabled = false; $('apuRes').hidden = true; }); });
    $('apuVer').addEventListener('click', verApuesta);
    reiniciarApuesta();
    if (window.ResizeObserver) {
      var ancho = {}, ro = new ResizeObserver(function (l) {
        var cambio = false;
        l.forEach(function (x) { var w = Math.round(x.contentRect.width); if (w && Math.abs(w - (ancho[x.target.id] || 0)) > 2) { ancho[x.target.id] = w; cambio = true; } });
        if (cambio) (window.requestAnimationFrame || setTimeout)(function () { render(); if (!$('apuRes').hidden) verApuesta(); });
      });
      ['asgChart', 'ladoChart', 'apuChart'].forEach(function (id) { ro.observe($(id)); });
    }
    render();
  }
  window.MercaLabIntervenciones = { render: render, aplicarURL: aplicarURL, valoresURL: valoresURL };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
