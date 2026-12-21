/*!
 * MercaLab · shared/mercalab-ventaja.js
 * L4 · Ventaja comparativa (#/ventaja). Dibuja y escribe lo que calcula
 * MercaLabModel.ventajaComparativa(); la economía no vive aquí.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function () {
  'use strict';
  if (!window.MERCALAB_SHARED_OK || !window.MercaLabLab) return;
  var K = window.MercaLabLab, M = window.MercaLabModel, C = K.COLOR, fmt = K.fmt;

  // «Dos predios» es la calibración del Ciclo 7. La entrega de partida (500)
  // no es la de ninguna variante personal.
  var EJEMPLOS = {
    predios: { H1: 400, x1: 10, y1: 8, H2: 400, x2: 4, y2: 6, precio: 1, envio: 500, unidad: 'porhora' },
    // Ricardo da las horas por unidad. Las horas totales son las que cada país
    // usaría para hacer una unidad de cada bien: 100 + 120 y 90 + 80.
    ricardo: { H1: 220, x1: 100, y1: 120, H2: 170, x2: 90, y2: 80, precio: 1, envio: 1, unidad: 'horas' },
    estudiantes: { H1: 10, x1: 6, y1: 3, H2: 10, x2: 2, y2: 2, precio: 0.75, envio: 8, unidad: 'porhora' }
  };
  var NOMBRES = {
    predios: { partes: ['Norte', 'Sur'], X: ['caja de cereza', 'cajas de cereza'], Y: ['caja de uva', 'cajas de uva'],
      nota: 'Caso ficticio de aula: la fruta tiene igual calidad y toda se aprovecha.' },
    ricardo: { partes: ['Inglaterra', 'Portugal'], X: ['paño', 'paños'], Y: ['barril de vino', 'barriles de vino'],
      nota: 'Horas por unidad del ejemplo de Ricardo (1817). Las horas totales de cada país son un supuesto para poder dibujar.' },
    estudiantes: { partes: ['Ana', 'Benja'], X: ['lámina', 'láminas'], Y: ['página', 'páginas'],
      nota: 'Caso ficticio: dos estudiantes se reparten un informe de láminas y páginas.' }
  };
  var N = NOMBRES.predios;
  function $(id) { return document.getElementById(id); }
  function u(x, b) { return fmt(x) + ' ' + (Math.abs(x) === 1 ? b[0] : b[1]); }
  function mayus(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function unidadHoras() { return $('vc_unidad').value === 'horas'; }

  function rotulos() {
    [1, 2].forEach(function (i) {
      K.texto('vc_parte' + i, N.partes[i - 1]);
      K.texto('vc_x' + i + '_r', unidadHoras() ? 'Horas por ' + N.X[0] : mayus(N.X[1]) + ' por hora');
      K.texto('vc_y' + i + '_r', unidadHoras() ? 'Horas por ' + N.Y[0] : mayus(N.Y[1]) + ' por hora');
      K.texto('vc_prod' + i + '_r', mayus(N.X[1]) + ' que produce ' + N.partes[i - 1]);
    });
    K.texto('vc_precio_r', 'Precio: ' + N.Y[1] + ' por ' + N.X[0]);
    K.texto('vc_envio_r', mayus(N.X[1]) + ' que se entregan');
    K.texto('vc_flete_r', 'Transporte: ' + N.Y[1] + ' por ' + N.X[0]);
    K.texto('vc_nota', N.nota);
    ['vc_hX', 'vc_cX'].forEach(function (id) { K.texto(id, id === 'vc_hX' ? 'Máximo de ' + N.X[1] : '1 ' + N.X[0] + ' cuesta'); });
    ['vc_hY', 'vc_cY'].forEach(function (id) { K.texto(id, id === 'vc_hY' ? 'Máximo de ' + N.Y[1] : '1 ' + N.Y[0] + ' cuesta'); });
    K.texto('vc_eX', mayus(N.Y[1]) + ' de más o de menos');
  }

  function calcular(v) {
    rotulos();
    var h = unidadHoras();
    var parte = function (i) {
      var x = v['x' + i], y = v['y' + i];
      return { nombre: N.partes[i - 1], H: v['H' + i], x: h ? (x > 0 ? 1 / x : x) : x, y: h ? (y > 0 ? 1 / y : y) : y };
    };
    var r = M.ventajaComparativa({ partes: [parte(1), parte(2)], precio: v.precio, envio: v.envio, flete: v.flete,
      paga: v.paga, produccion: [v.prod1, v.prod2] });
    return r;
  }

  function cuales(i) { return i === null ? 'empatan' : N.partes[i]; }

  function pintar(r) {
    var p = r.partes, t = r.trato;
    K.filas('vcCostos', p.map(function (q, i) {
      return [N.partes[i], fmt(q.Xmax), fmt(q.Ymax), u(q.coX, N.Y), u(q.coY, N.X)];
    }));
    K.texto('vcAbsoluta', 'Ventaja absoluta (produce más por hora): en ' + N.X[1] + ', ' + cuales(r.absoluta.x) + '; en ' + N.Y[1] + ', ' +
      cuales(r.absoluta.y) + '. Ventaja comparativa (sacrifica menos): en ' + N.X[1] + ', ' + cuales(r.comparativa.x) + '; en ' +
      N.Y[1] + ', ' + cuales(r.comparativa.y) + '.');
    K.texto('vcQuiebre', r.iguales ? 'La frontera conjunta es una recta: no hay quiebre.'
      : 'Quiebre de la frontera conjunta: (' + fmt(p[r.vende].Xmax) + '; ' + fmt(p[r.compra].Ymax) + ').');
    K.texto('vcIntervalo', r.iguales ? 'Los costos de oportunidad son iguales: ningún precio deja ganando a ambas partes.'
      : r.hayIntervalo ? 'Ambas partes ganan con un precio mayor que ' + fmt(r.minimo) + ' y menor que ' + fmt(r.maximo) + ' ' + N.Y[1] + ' por ' + N.X[0] +
        '. En cada extremo, una de las dos empata.'
        : 'El transporte se come toda la ganancia: ningún precio deja ganando a ambas partes.');

    if (t) {
      K.filas('vcTrato', p.map(function (q, i) {
        var vende = i === r.vende, pr = r.produccion[i];
        return [N.partes[i], u(pr.X, N.X) + ' y ' + u(pr.Y, N.Y),
          vende ? u(t.envio, N.X) : u(t.pago, N.Y), vende ? u(t.pago, N.Y) : u(t.envio, N.X),
          u(t.consumo[i].X, N.X) + ' y ' + u(t.consumo[i].Y, N.Y),
          t.extra[i] === null ? 'sola no llegaba a ese consumo' : K.conSigno(t.extra[i])];
      }));
      var v = r.vende, frase;
      var dice = function (i) { return N.partes[i] + ' ' + { gana: 'gana', empata: 'queda igual', pierde: 'pierde' }[t.estado[i]]; };
      if (t.ambosGanan) frase = 'Con ese precio ambas partes ganan: ' + N.partes[v] + ' recibe más de lo que le cuesta cada ' + N.X[0] +
        ' y ' + N.partes[1 - v] + ' paga menos de lo que sacrificaría produciendo por su cuenta.';
      else if (r.iguales) frase = 'Las dos partes sacrifican lo mismo por cada ' + N.X[0] + ': intercambiar no ahorra recursos.';
      else frase = 'Ese trato no se firma: ' + dice(v) + ' y ' + dice(1 - v) + '. Busca un precio dentro del intervalo.';
      if (t.gastoFlete > 0) frase += ' El transporte gasta ' + u(t.gastoFlete, N.Y) + ' que nadie consume.';
      K.texto('vcLectura', frase);
    } else {
      $('vcTrato').textContent = '';
      K.texto('vcLectura', 'Escribe un precio y una cantidad entregada para ver qué consume cada parte.');
    }
    dibujar(r);
  }

  function dibujar(r) {
    var p = r.partes, j = r.conjunta, t = r.trato;
    var g = K.grafico('vcChart', { xMax: j.Xmax, yMax: j.Ymax, ejeX: mayus(N.X[1]), ejeY: mayus(N.Y[1]),
      titulo: 'Fronteras de ' + N.partes[0] + ', de ' + N.partes[1] + ' y conjunta',
      desc: 'Máximos conjuntos: ' + u(j.Xmax, N.X) + ' o ' + u(j.Ymax, N.Y) + '. Los puntos marcan lo que consume cada parte después del trato. Las tablas traen los mismos valores.' });
    g.area([[0, 0]].concat(j.vertices), K.AREA.neutra, 'conjunta');
    g.linea(j.vertices, C.navy2, { ancho: 3, id: 'vcConjunta' });
    g.linea([[0, p[0].Ymax], [p[0].Xmax, 0]], C.violeta, { siempre: true, ancho: 2.5, trazo: '7 4' });
    g.linea([[0, p[1].Ymax], [p[1].Xmax, 0]], C.oro, { siempre: true, ancho: 2.5, trazo: '2 4' });
    if (!r.iguales) {
      g.punto(p[r.vende].Xmax, p[r.compra].Ymax, C.navy2);
      g.rotulo(p[r.vende].Xmax, p[r.compra].Ymax, 'Conjunta', C.navy2);
    }
    if (t) t.consumo.forEach(function (c, i) {
      g.punto(c.X, c.Y, i ? C.oro : C.violeta, { id: 'vcConsumo' + (i + 1) });
      g.rotulo(c.X, c.Y, N.partes[i], i ? C.oro : C.violeta);
    });
  }

  window.MercaLabVentaja = K.laboratorio({
    ambito: 'ventaja', inicial: 'predios', ejemplos: EJEMPLOS, svgs: ['vcChart'], aviso: 'vcAviso', rp: 'ventaja',
    campos: { H1: 'vc_H1', x1: 'vc_x1', y1: 'vc_y1', H2: 'vc_H2', x2: 'vc_x2', y2: 'vc_y2', precio: 'vc_precio', envio: 'vc_envio',
      flete: 'vc_flete', prod1: 'vc_prod1', prod2: 'vc_prod2' },
    opciones: { unidad: 'vc_unidad', paga: 'vc_paga' },
    salidas: ['vcAbsoluta', 'vcQuiebre', 'vcIntervalo', 'vcLectura'], tablas: ['vcCostos', 'vcTrato'],
    alCargar: function (e) { N = NOMBRES[e]; rotulos(); },
    calcular: calcular, pintar: pintar,
    valoresRP: function (r) { return { co1: r.partes[0].coX, co2: r.partes[1].coX }; }
  });
  window.MercaLabVentaja.nombres = function () { return N; };
})();
