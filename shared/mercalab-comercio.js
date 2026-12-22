/*!
 * MercaLab · shared/mercalab-comercio.js
 * L5 · Cuotas, sobretasas e impuesto a la exportación
 * (#/comercio?panel=instrumentos). Dibuja y escribe lo que calcula
 * MercaLabModel.comercio(); la economía no vive aquí.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function () {
  'use strict';
  if (!window.MERCALAB_SHARED_OK || !window.MercaLabLab) return;
  var K = window.MercaLabLab, M = window.MercaLabModel, C = K.COLOR, fmt = K.fmt;
  function $(id) { return document.getElementById(id); }

  // Las curvas son de aula en los cuatro casos: ninguna es una estimación.
  var EJEMPLOS = {
    cuota: { a: 100, b: 1, c: -20, d: 1, Pw: 40, instrumento: 'cuota', valor: 25, titular: 'estado' },
    bolas: { a: 200, b: 1, c: -40, d: 1, Pw: 80, instrumento: 'arancel_pct', valor: 33.5 },
    barras: { a: 180, b: 1, c: -30, d: 1, Pw: 80, instrumento: 'arancel_pct', valor: 24.9 },
    soja: { a: 100, b: 1, c: -20, d: 1, Pw: 80, instrumento: 'impuesto_exp_pct', valor: 20 }
  };
  var NOTAS = {
    cuota: 'Caso ficticio de aula: el precio va en miles de pesos por lote y la cantidad en lotes por semana.',
    bolas: 'Tasa provisional publicada el 20-04-2024 para bolas convencionales de molienda de menos de 4 pulgadas, de origen chino. Las curvas son ilustrativas, no una estimación. No supongas que la medida sigue vigente ni la sumes a la de las barras.',
    barras: 'Tasa provisional publicada el 20-04-2024 para barras de acero para fabricar bolas, de origen chino. Las curvas son ilustrativas, no una estimación. No supongas que la medida sigue vigente ni la sumes a la de las bolas.',
    soja: 'Tasa inventada para el ejercicio: la de un país exportador real está por verificar. Las curvas son ilustrativas.'
  };
  var NOMBRE = { cuota: 'la cuota', arancel: 'el arancel', arancel_pct: 'el arancel', cuota_exp: 'la cuota', impuesto_exp: 'el impuesto', impuesto_exp_pct: 'el impuesto' };

  function calcular(v, ejemplo) {
    var esCuota = /^cuota/.test(v.instrumento);
    K.texto('ins_valor_r', esCuota ? 'Unidades autorizadas' : /_pct$/.test(v.instrumento) ? 'Tasa (% del precio mundial)' : 'Monto por unidad');
    $('ins_titular_g').hidden = !esCuota;
    K.texto('ins_nota', NOTAS[ejemplo]);
    return M.comercio({ a: v.a, b: v.b, c: v.c, d: v.d }, v.Pw, { tipo: v.instrumento, valor: v.valor, titular: v.titular });
  }

  function lectura(r) {
    var exporta = r.sentido === 'exportar', f = r.final, l = r.libre, flujo = exporta ? 'exportaciones' : 'importaciones';
    var inst = NOMBRE[r.instrumento], Inst = inst.charAt(0).toUpperCase() + inst.slice(1);
    if (r.sentido === 'ninguno') return 'El precio mundial es igual al que habría sin comercio: nadie gana comprando o vendiendo afuera.';
    if (r.efecto === 'otro_sentido') return 'A este precio mundial el país ' + (exporta ? 'exporta' : 'importa') + ', y el instrumento elegido recae sobre las ' +
      (exporta ? 'importaciones' : 'exportaciones') + '. No cambia nada: revisa el sentido del flujo.';
    if (r.efecto === 'holgada') return 'La cuota no restringe: sin ella el flujo sería de ' + fmt(l.flujo) + ' unidades. El precio sigue siendo el mundial y el permiso no vale nada.';
    if (r.efecto === 'ninguno') return 'Sin gravamen, el precio interno es el mundial.';
    if (r.efecto === 'cierra') return Inst + ' corta el comercio: el precio vuelve al que habría sin comercio, no hay ' + flujo + ' y nadie recauda. El país pierde ' +
      fmt(r.perdidaNacional) + ' frente al comercio libre.';
    var quien = exporta ? 'Ganan los compradores del país y pierden los productores.' : 'Ganan los productores del país y pierden los compradores.';
    var renta = !r.esCuota ? 'El Estado recauda ' + fmt(f.G) + ': la diferencia de precio se cobra solo sobre las ' + flujo + ', no sobre todas las compras.'
      : r.titular === 'estado' ? 'El Estado cobra ' + fmt(f.G) + ' por los permisos, lo mismo que recaudaría un gravamen de ' + fmt(r.porUnidad) + ' por unidad.'
        : r.titular === 'nacional' ? 'Quien recibió los permisos dentro del país gana ' + fmt(f.rentaNacional) + ' y el fisco no recibe nada.'
          : 'La renta de ' + fmt(f.rentaExterior) + ' sale del país: por eso la pérdida nacional es mayor que la pérdida de eficiencia.';
    return 'Con ' + inst + ', el precio interno ' + (exporta ? 'baja' : 'sube') + ' de ' + fmt(l.P) + ' a ' + fmt(f.P) + ' y las ' + flujo + ' pasan de ' + fmt(l.flujo) +
      ' a ' + fmt(f.flujo) + '. ' + quien + ' ' + renta;
  }

  function pintar(r) {
    var a = r.autarquia, l = r.libre, f = r.final;
    K.texto('ins_hFlujo', r.sentido === 'exportar' ? 'Exportaciones' : 'Importaciones');
    K.filas('insFlujos', [['Sin comercio', a], ['Comercio libre', l], ['Con el instrumento', f]].map(function (x) {
      return [x[0], fmt(x[1].P), fmt(x[1].Qd), fmt(x[1].Qo), fmt(x[1].flujo)];
    }));
    var fila = function (n, x, y, z) { return [n, fmt(x), fmt(y), fmt(z), K.conSigno(z - y)]; };
    K.filas('insCuentas', [
      fila('Compradores (EC)', a.EC, l.EC, f.EC), fila('Productores (EP)', a.EP, l.EP, f.EP), fila('Estado (G)', 0, 0, f.G),
      fila('Titulares de permisos del país', 0, 0, f.rentaNacional), fila('Bienestar del país', a.BS, l.BS, f.BS),
      fila('Fuera del país: titulares no residentes', 0, 0, f.rentaExterior)
    ]);
    K.texto('insPerdida', 'Pérdida de eficiencia: ' + fmt(r.perdidaMundial) + ' (D, en la producción: ' + fmt(r.perdidaProduccion) + '; F, en las compras: ' + fmt(r.perdidaConsumo) +
      '). Pérdida del país frente al comercio libre: ' + fmt(r.perdidaNacional) + '.');
    K.texto('insLectura', lectura(r));
    dibujar(r);
  }

  function dibujar(r) {
    var v = window.MercaLabInstrumentos ? window.MercaLabInstrumentos.valores() : null;
    if (!v) { v = {}; ['a', 'b', 'c', 'd'].forEach(function (k) { v[k] = K.leer('ins_' + k); }); }
    var l = r.libre, f = r.final, eq = r.autarquia;
    var pTope = v.a / v.b, qTope = Math.max(v.a, l.Qo, eq.Qd);
    var g = K.grafico('insChart', { xMax: qTope, yMax: Math.max(pTope, r.Pw), ejeX: 'Cantidad (Q)', ejeY: 'Precio (P)',
      titulo: 'Mercado interno con precio mundial ' + fmt(r.Pw),
      desc: 'Precio interno ' + fmt(f.P) + ', compras ' + fmt(f.Qd) + ', producción ' + fmt(f.Qo) + '. Las tablas traen los mismos valores.' });
    g.area(f.poligonoEC, K.AREA.ec, 'EC');
    g.area(f.poligonoEP, K.AREA.ep, 'EP');
    g.area(r.rectangulo, K.AREA.fisco, 'R');
    g.area(r.triProduccion, K.AREA.perdida, 'D');
    g.area(r.triConsumo, K.AREA.perdida, 'F');
    g.linea(K.recta(function (q) { return (v.a - q) / v.b; }, g.xMax, g.yMax), C.demanda, { siempre: true });
    // La oferta con c > 0 entrega c unidades a precio cero: su curva parte en (c, 0).
    if (v.c > 0) g.linea([[0, 0], [v.c, 0]], C.oferta, { siempre: true });
    g.linea(K.recta(function (q) { return (q - v.c) / v.d; }, g.xMax, g.yMax), C.oferta, { siempre: true });
    g.linea([[0, r.Pw], [g.xMax, r.Pw]], C.gris, { siempre: true, ancho: 1.5, trazo: '6 4' });
    g.rotulo(g.xMax, r.Pw, 'Pw = ' + fmt(r.Pw), C.gris, { siempre: true, dy: f.P > r.Pw ? 16 : -8 });
    if (Math.abs(f.P - r.Pw) > 1e-9) {
      g.linea([[0, f.P], [g.xMax, f.P]], C.navy2, { ancho: 1.5, trazo: '3 3' });
      g.rotulo(g.xMax, f.P, 'P = ' + fmt(f.P), C.navy2, { dy: f.P > r.Pw ? -8 : 16 });
    }
    g.punto(f.Qd, f.P, C.demanda); g.punto(f.Qo, f.P, C.oferta);
    var letra = function (p, t, color) {
      if (p.length < 3) return;
      var x = 0, y = 0; p.forEach(function (q) { x += q[0] / p.length; y += q[1] / p.length; });
      g.rotulo(x, y, t, color, { dx: -5, dy: 5 });
    };
    letra(r.rectangulo, 'R', C.oro); letra(r.triProduccion, 'D', C.rojo); letra(r.triConsumo, 'F', C.rojo);
  }

  window.MercaLabInstrumentos = K.laboratorio({
    ambito: 'ins-panel', inicial: 'cuota', ejemplos: EJEMPLOS, svgs: ['insChart'], aviso: 'insAviso', rp: 'instrumentos',
    campos: { a: 'ins_a', b: 'ins_b', c: 'ins_c', d: 'ins_d', Pw: 'ins_Pw', valor: 'ins_valor' },
    opciones: { instrumento: 'ins_instrumento', titular: 'ins_titular' },
    salidas: ['insPerdida', 'insLectura'], tablas: ['insFlujos', 'insCuentas'],
    calcular: calcular, pintar: pintar,
    valoresRP: function (r) { return { precio: r.final.P, flujo: r.final.flujo, cobra: r.cobra }; }
  });
})();
