/*!
 * MercaLab · shared/mercalab-externalidades.js
 * L6 · Externalidades y bienes públicos (#/externalidades). Dibuja y escribe lo
 * que calculan MercaLabModel.externalidad(), bienPublico() y clasificarBien();
 * la economía no vive aquí.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function () {
  'use strict';
  if (!window.MERCALAB_SHARED_OK || !window.MercaLabLab) return;
  var K = window.MercaLabLab, M = window.MercaLabModel, C = K.COLOR, fmt = K.fmt;
  function $(id) { return document.getElementById(id); }
  function precio(x) { return x === null ? 'sin ventas' : fmt(x); }

  // ── Efectos sobre terceros ────────────────────────────────────────
  // «Generadora» es el mercado del Ciclo 11; el daño de partida (10) no es el
  // de ninguna variante personal.
  var TERCEROS = {
    generadora: { a: 100, b: 1, c: -20, d: 1, efecto: 'dano', e: 10, medida: 'ninguna', monto: 10 },
    huerto: { a: 80, b: 1, c: -10, d: 1, efecto: 'beneficio', e: 10, medida: 'ninguna', monto: 10 },
    descargas: { a: 30, b: 0.5, c: -12, d: 1, efecto: 'dano', e: 9, medida: 'ninguna', monto: 9, q: 14 }
  };
  var NOTA_T = {
    generadora: 'Curvas y daño ilustrativos, en miles de pesos por unidad de energía. La tasa del impuesto verde está por verificar: no la leas en este ejemplo.',
    huerto: 'Caso ficticio: cada colmena que mantiene el apicultor también poliniza el huerto vecino, que no paga por eso.',
    descargas: 'Caso ficticio: un taller produce y descarga residuos que ensucian el agua de los vecinos.'
  };
  /** «100 − Q», «60 − 2·Q»: la recta en función de Q. */
  function recta(corte, k) {
    var q = Math.abs(k) === 1 ? 'Q' : fmt(Math.abs(k), 4) + '·Q';
    return K.menos(corte) + (k < 0 ? ' − ' : ' + ') + q;
  }

  function lecturaTerceros(r) {
    var m = r.mercado, s = r.optimo, f = r.final, dano = r.x > 0, partes = [];
    if (!r.x) partes.push('Sin efecto sobre terceros, el mercado ya llega a la cantidad eficiente: ' + fmt(m.Q) + '.');
    else if (r.esquina) partes.push('El daño de cada unidad supera lo que gana el intercambio: lo eficiente es no producir ninguna.');
    else partes.push('Por su cuenta se producen ' + fmt(m.Q) + ' y lo eficiente son ' + fmt(s.Q) + ': ' + (dano ? 'sobran' : 'faltan') + ' ' + fmt(Math.abs(m.Q - s.Q)) + ', porque nadie ' + (dano ? 'paga el daño.' : 'cobra el beneficio.'));
    if (r.medida === 'ninguna') { if (r.x) partes.push('Se pierden ' + fmt(r.perdidaMercado) + '.'); return partes.join(' '); }
    var nombre = r.t > 0 ? 'El impuesto' : r.t < 0 ? 'El subsidio' : 'La medida';
    if (Math.abs(r.perdidaFinal) < 1e-9 * Math.max(1, Math.abs(s.BS))) partes.push(nombre + ' lleva a la cantidad eficiente. El bienestar pasa de ' + K.menos(m.BS) + ' a ' + K.menos(f.BS) + ': una mejora de ' + fmt(r.mejora) + '.');
    else partes.push(nombre + ' lleva a ' + fmt(f.Q) + ' y el bienestar ' + (r.mejora > 1e-9 ? 'mejora ' : r.mejora < -1e-9 ? 'empeora ' : 'cambia ') + fmt(Math.abs(r.mejora)) + '.' + (r.x ? ' Frente a lo eficiente todavía se pierden ' + fmt(r.perdidaFinal) + '.' : ''));
    if (f.G > 0) partes.push('La recaudación de ' + fmt(f.G) + ' cambia de manos: no es ' + (r.mejora > 1e-9 ? 'la' : 'una') + ' mejora' + (dano ? ' ni una compensación a los afectados.' : '.'));
    if (f.G < 0) partes.push('El gasto fiscal de ' + fmt(-f.G) + ' tampoco es la pérdida ni la mejora: llega a compradores y vendedores.');
    return partes.join(' ');
  }

  function pintarTerceros(r, v) {
    var m = r.mercado, s = r.optimo, f = r.final, dano = r.x >= 0;
    var fila = function (n, k, g) { return [n].concat([m, s, f].map(function (x) { return (g || K.menos)(x[k]); })); };
    K.filas('extCuentas', [fila('Cantidad', 'Q'), fila('Paga el comprador (Pc)', 'Pc', precio), fila('Recibe el vendedor (Pp)', 'Pv', precio),
      fila('Compradores (EC)', 'EC'), fila('Productores (EP)', 'EP'), fila('Estado (G)', 'G'), fila(dano ? 'Daño a terceros' : 'Beneficio a terceros', 'externo'), fila('Bienestar total', 'BS')]);
    var u = r.unidad;
    K.texto('extUnidad', !u ? '' : 'Unidad ' + fmt(u.q) + ': vale ' + fmt(u.beneficio) + ' para quien la compra, cuesta ' + fmt(u.privado) + ' a quien la produce y ' + K.menos(u.social) +
      ' al contar al tercero. ' + (u.neto > 1e-9 ? 'Conviene producirla: deja ' + fmt(u.neto) + '.' : u.neto < -1e-9 ? 'Producirla resta ' + fmt(-u.neto) + ', aunque a las dos partes les ' + (u.beneficio >= u.privado ? 'convenga.' : 'cueste más de lo que vale.') : 'Da lo mismo producirla o no.'));
    $('extUnidad').hidden = !u;
    K.texto('extLectura', lecturaTerceros(r));

    var g = K.grafico('extChart', { xMax: Math.max(v.a, s.Q), yMax: v.a / v.b, yMin: Math.min(0, r.social(0)), ejeX: 'Cantidad (Q)', ejeY: 'Valor por unidad',
      titulo: 'Costo privado y costo social', desc: 'Cantidad sin medida ' + fmt(m.Q) + ', eficiente ' + fmt(s.Q) + ' y con la medida ' + fmt(f.Q) + '. La tabla trae los mismos valores.' });
    if (f.Q && f.G) {
      var lo = Math.min(f.Pc, f.Pc - r.t), hi = Math.max(f.Pc, f.Pc - r.t);
      g.area([[0, lo], [f.Q, lo], [f.Q, hi], [0, hi]], K.AREA.fisco, 'G');
    }
    var logra = r.medida !== 'ninguna' && r.perdidaFinal < 1e-9 * Math.max(1, Math.abs(s.BS));
    if (logra) g.area(r.areaMercado, K.AREA.ganancia, 'M'); else g.area(r.areaFinal, K.AREA.perdida, 'D');
    g.linea(K.recta(function (q) { return (v.a - q) / v.b; }, g.xMax, g.yMax), C.demanda, { siempre: true });
    if (v.c > 0) g.linea([[0, 0], [v.c, 0]], C.oferta, { siempre: true });
    g.linea(K.recta(function (q) { return (q - v.c) / v.d; }, g.xMax, g.yMax), C.oferta, { siempre: true });
    if (r.x) {
      if (v.c > 0) g.linea([[0, r.x], [v.c, r.x]], C.violeta, { ancho: 2.5, trazo: '8 4', siempre: true });
      g.linea(K.recta(function (q) { return (q - v.c) / v.d + r.x; }, g.xMax, g.yMax, v.c > 0 ? r.x : Math.min(0, r.social(0))), C.violeta, { ancho: 2.5, trazo: '8 4', siempre: true });
    }
    var hayS = r.x && s.Q, arriba = hayS && s.Pc < m.Pc ? 1 : -1;
    g.punto(m.Q, m.Pc, C.teal);
    if (hayS) g.punto(s.Q, s.Pc, C.violeta);
    if (u) { g.punto(u.q, u.beneficio, C.demanda); g.punto(u.q, u.social, C.violeta); }
    g.rotuloLibre(m.Q, m.Pc, 'Mercado', C.teal, arriba);
    if (hayS) g.rotuloLibre(s.Q, s.Pc, 'Eficiente', C.violeta, -arriba);
  }

  window.MercaLabTerceros = K.laboratorio({
    ambito: 'ext-panel', inicial: 'generadora', ejemplos: TERCEROS, svgs: ['extChart'], aviso: 'extAviso', rp: 'externalidades',
    campos: { a: 'ext_a', b: 'ext_b', c: 'ext_c', d: 'ext_d', e: 'ext_e', monto: 'ext_monto', q: 'ext_q' },
    opciones: { efecto: 'ext_efecto', medida: 'ext_medida' },
    salidas: ['extUnidad', 'extLectura'], tablas: ['extCuentas'],
    calcular: function (v, ejemplo) {
      K.texto('ext_nota', NOTA_T[ejemplo]);
      $('ext_monto_g').hidden = v.medida !== 'impuesto' && v.medida !== 'subsidio';
      var bien = v.b > 0 && v.d > 0 && isFinite(v.a) && isFinite(v.c) && v.a !== null && v.c !== null;
      K.texto('extCurvas', bien ? 'Beneficio marginal privado: ' + recta(v.a / v.b, -1 / v.b) + '. Costo marginal privado: ' + recta(-v.c / v.d, 1 / v.d) + '.' : '');
      if (!bien) return M.equilibrio({ a: v.a, b: v.b, c: v.c, d: v.d });
      return M.externalidad(v, v);
    },
    pintar: pintarTerceros,
    // Un enlace que no trae la unidad a evaluar la deja vacía, aunque el ejemplo la traiga.
    alAplicar: function (v) { if (v.a !== undefined && v.q === undefined) K.poner('ext_q', ''); },
    valoresRP: function (r) { return { Qm: r.mercado.Q, Qs: r.optimo.Q, perdida: r.perdidaMercado }; }
  });

  // ── Bienes públicos ───────────────────────────────────────────────
  var PUBLICO = {
    barrio: { n1: 1, alfa1: 9, beta1: 1, n2: 1, alfa2: 7, beta2: 1, n3: 1, alfa3: 5, beta3: 1, k: 9, usuarios: 3, capacidad: 40, excluye: 'no' },
    plaza: { n1: 10, alfa1: 6, beta1: 1, n2: 5, alfa2: 10, beta2: 2, n3: 4, alfa3: 3, beta3: 0.25, k: 30, usuarios: 19, capacidad: 200, excluye: 'no' }
  };
  var NOTA_P = {
    barrio: 'Caso ficticio: tres locales comparten un guardia que recorre la calle. Las valoraciones van en miles de pesos por hora.',
    plaza: 'Caso ficticio: los vecinos de una plaza deciden cuántos focos encender. Hay varios usuarios de cada tipo.'
  };
  var IDX = [1, 2, 3, 4, 5], TRAZO = [undefined, '9 4', '3 4', '12 4 3 4', '1 5'];
  function tipos(v) {
    return IDX.filter(function (i) { return v['n' + i] !== null || v['alfa' + i] !== null || v['beta' + i] !== null; })
      .map(function (i) { return { i: i, n: v['n' + i], alfa: v['alfa' + i], beta: v['beta' + i] }; });
  }
  var CLASE = { privado: 'un bien privado: quien no paga queda fuera y no hay lugar para todos', comun: 'un recurso común: nadie queda fuera y el uso de uno estorba a los demás',
    club: 'un bien de club: se puede cobrar la entrada y todavía hay lugar', publico: 'un bien público: nadie queda fuera y hay lugar para todos' };

  function pintarPublico(r, v) {
    var T = tipos(v), hay = r.Q > 0;
    K.filas('bpCuentas', [['Cantidad', fmt(r.voluntaria), fmt(r.Q)], ['Beneficio de todos', fmt(r.netoVoluntario + r.k * r.voluntaria), fmt(r.beneficio)],
      ['Costo', fmt(r.k * r.voluntaria), fmt(r.costo)], ['Beneficio neto', K.menos(r.netoVoluntario), fmt(r.neto)]]);
    K.filas('bpAportes', r.aportes.map(function (a, i) { return ['Tipo ' + T[i].i, fmt(a.porUnidad), fmt(a.total), fmt(a.grupo)]; })
      .concat([['Suma', fmt(r.aportes.reduce(function (s, a) { return s + a.n * a.porUnidad; }, 0)), '', fmt(r.aportes.reduce(function (s, a) { return s + a.grupo; }, 0))]]));
    var h = r.enH;
    K.texto('bpUnidad', h ? 'Al llegar a la cantidad ' + fmt(h.h) + ', una unidad más vale ' + fmt(h.suma) + ' entre todos y cuesta ' + fmt(r.k) + '.' +
      (h.sinTruncar < h.suma - 1e-9 ? ' Si te dio ' + K.menos(h.sinTruncar) + ', restaste a quienes ya no la valoran: ellos suman cero.' : '') : '');
    $('bpUnidad').hidden = !h;
    var personas = r.aportes.reduce(function (s, a) { return s + a.n; }, 0);
    K.texto('bpRevisa', hay ? 'Si te dio ' + fmt(personas * r.Q) + ' en vez de ' + fmt(r.Q) + ', sumaste cantidades. Todos usan las mismas unidades: se suman valoraciones.' : '');
    $('bpRevisa').hidden = !hay;
    K.texto('bpLectura', !hay ? 'Ni sumando lo que vale para todos se cubre el costo de la primera unidad: lo eficiente es no proveer el bien.'
      : (r.voluntaria > 0 ? 'Quien más valora el bien pagaría por su cuenta ' + fmt(r.voluntaria) + ' y los demás las usarían sin pagar. ' : 'Nadie pagaría solo la primera unidad: a cada uno le cuesta más de lo que vale para él, o lo mismo. ') +
        (r.mejora > 1e-9 ? 'Entre todos conviene llegar a ' + fmt(r.Q) + ' y ganan ' + fmt(r.mejora) + ' más. Los aportes de la tabla cubren el costo, pero cada usuario tiene motivos para decir que lo valora menos y esperar que paguen los otros.' : 'Esa cantidad ya es la eficiente.'));

    var g = K.grafico('bpChart', { xMax: r.hMax, yMax: Math.max(r.sumaCero, r.k), ejeX: 'Unidades compartidas (h)', ejeY: 'Valor por unidad',
      titulo: 'Valoraciones de cada tipo y suma vertical', desc: 'Suma en la primera unidad ' + fmt(r.sumaCero) + ', costo ' + fmt(r.k) + ', cantidad eficiente ' + fmt(r.Q) + '. Las tablas traen los mismos valores.' });
    g.area(r.area, K.AREA.ganancia, 'M');
    T.forEach(function (t, i) { g.linea([[0, t.alfa], [t.alfa / t.beta, 0]], C.demanda, { siempre: true, ancho: 2, trazo: TRAZO[i] }); });
    g.linea(r.curva, C.navy2, { ancho: 3 });
    g.linea([[0, r.k], [g.xMax, r.k]], C.oferta, { siempre: true, ancho: 2 });
    g.rotulo(g.xMax, r.k, 'Costo = ' + fmt(r.k), C.oferta, { siempre: true });
    if (hay) { g.punto(r.Q, r.suma(r.Q), C.navy2); g.rotulo(r.Q, r.suma(r.Q), 'h = ' + fmt(r.Q), C.navy2, { dy: -12 }); }
  }

  function clasificar(v) {
    var c = M.clasificarBien(v.excluye === 'si', v.usuarios, v.capacidad), evalua = !c.ok;
    K.texto('bpClase', evalua ? c.motivo : 'Lo usan ' + fmt(v.usuarios) + ' a la vez y caben ' + fmt(v.capacidad) + ': ' + (c.rival ? 'se estorban' : 'no se estorban') + '. Se comporta como ' + CLASE[c.clase] + '.');
    document.querySelectorAll('#bpMatriz [data-clase]').forEach(function (td) {
      var si = !evalua && td.dataset.clase === c.clase;
      td.classList.toggle('activa', si);
      if (si) td.setAttribute('aria-current', 'true'); else td.removeAttribute('aria-current');
    });
  }

  var campos = { k: 'bp_k', h: 'bp_h', usuarios: 'bp_usuarios', capacidad: 'bp_capacidad' };
  IDX.forEach(function (i) { ['n', 'alfa', 'beta'].forEach(function (c) { campos[c + i] = 'bp_' + c + i; }); });
  window.MercaLabPublico = K.laboratorio({
    ambito: 'bp-panel', inicial: 'barrio', ejemplos: PUBLICO, svgs: ['bpChart'], aviso: 'bpAviso', rp: 'publico',
    campos: campos, opciones: { excluye: 'bp_excluye' },
    salidas: ['bpUnidad', 'bpRevisa', 'bpLectura'], tablas: ['bpCuentas', 'bpAportes'],
    calcular: function (v, ejemplo) {
      K.texto('bp_nota', NOTA_P[ejemplo]);
      clasificar(v);
      return M.bienPublico({ tipos: tipos(v), k: v.k, h: v.h });
    },
    pintar: pintarPublico,
    // Un enlace con tipos trae todos los que usa: las filas que no nombra quedan vacías.
    alAplicar: function (v) {
      if (!IDX.some(function (i) { return v['alfa' + i] !== undefined; })) return;
      IDX.forEach(function (i) { ['n', 'alfa', 'beta'].forEach(function (c) { if (v[c + i] === undefined) K.poner('bp_' + c + i, ''); }); });
    },
    valoresRP: function (r) { return { Q: r.Q, voluntaria: r.voluntaria }; }
  });
})();
