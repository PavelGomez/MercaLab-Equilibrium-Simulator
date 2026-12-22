/*!
 * MercaLab · shared/mercalab-lab.js
 * Kit común de los laboratorios L4 a L7: leer campos, aplicar una URL, cargar
 * ejemplos, escribir tablas y dibujar en SVG al ancho real de la columna.
 *
 * No calcula economía: cada laboratorio llama a shared/mercalab-model.js y le
 * pasa aquí el resultado. Los polígonos se reciben en coordenadas del modelo
 * [x, y]; el SVG guarda esos mismos vértices en `data-vertices` y su escala en
 * `data-escala`, para que las pruebas verifiquen cada área con shoelace.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MercaLabLab = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var COLOR = { demanda: '#355cde', oferta: '#c2410c', navy: '#183153', navy2: '#244a7b', gris: '#5d6b7c',
    verde: '#166534', teal: '#0f766e', oro: '#92400e', rojo: '#b91c1c', violeta: '#6d28d9', regla: '#e6ecf5' };
  var AREA = { ec: 'rgba(53,92,222,0.20)', ep: 'rgba(15,118,110,0.20)', fisco: 'rgba(183,121,31,0.30)',
    perdida: 'rgba(217,79,59,0.32)', ganancia: 'rgba(22,101,52,0.22)', neutra: 'rgba(36,74,123,0.10)' };

  function $(id) { return document.getElementById(id); }
  function el(tag, atr, txt) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(atr || {}).forEach(function (k) { if (atr[k] !== null && atr[k] !== undefined) n.setAttribute(k, atr[k]); });
    if (txt !== undefined) n.textContent = txt;
    return n;
  }
  function F() { return window.MercaLabFormato; }
  function fmt(x, d) { return F().numero(x, d === undefined ? 2 : d); }
  function conSigno(x, d) { return (x < 0 ? '−' : x > 0 ? '+' : '') + fmt(Math.abs(x), d); }
  /** Número con el signo menos tipográfico, para frases y tablas. */
  function menos(x, d) { return (x < 0 && fmt(Math.abs(x), d) !== '0' ? '−' : '') + fmt(Math.abs(x), d); }
  function texto(id, t) { var e = $(id); if (e) e.textContent = t; }

  function leer(id) {
    var e = $(id);
    if (!e || String(e.value).trim() === '') return null;
    var n = Number(e.value);
    return isFinite(n) ? n : NaN;
  }
  function poner(id, v) { var e = $(id); if (e) e.value = v === null || v === undefined ? '' : String(v); }

  /** Filas de una tabla: la primera celda es el encabezado de la fila. */
  function filas(id, lista) {
    var tb = $(id);
    tb.textContent = '';
    lista.forEach(function (f) {
      var tr = document.createElement('tr');
      f.forEach(function (c, i) {
        var td = document.createElement(i ? 'td' : 'th');
        if (!i) td.setAttribute('scope', 'row');
        td.textContent = c;
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
  }

  /** Paso «redondo» de los ejes para unas cinco marcas. */
  function paso(max) {
    var bruto = max / 5, pot = Math.pow(10, Math.floor(Math.log(bruto) / Math.LN10 + 1e-9)), m = bruto / pot;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * pot;
  }

  /** Deja el SVG con su título y su descripción. */
  function limpiarSVG(svg) {
    [].slice.call(svg.childNodes).forEach(function (n) {
      if (!/^(title|desc)$/i.test(n.nodeName)) svg.removeChild(n);
    });
  }

  /**
   * Prepara un gráfico cartesiano. o: { xMax, yMax, yMin (0 por defecto),
   * ejeX, ejeY, titulo, desc }. El viewBox va en píxeles de pantalla, así un
   * rótulo de 12 px se ve de 12 px también en un teléfono.
   */
  function grafico(id, o) {
    var svg = $(id);
    limpiarSVG(svg);
    var W = Math.round(svg.getBoundingClientRect().width) || 760;
    var H = Math.round(Math.max(300, Math.min(440, W * 0.62)));
    var m = { l: W < 420 ? 62 : 80, r: 24, t: 26, b: 58 };
    var yMin = o.yMin || 0;
    var px = paso(o.xMax * 1.05), py = paso((o.yMax - yMin) * 1.05);
    var xM = Math.ceil(o.xMax * 1.05 / px - 1e-9) * px, yM = Math.ceil(o.yMax * 1.05 / py - 1e-9) * py;
    var y0 = Math.floor(yMin / py + 1e-9) * py;
    var kx = (W - m.l - m.r) / xM, ky = (H - m.t - m.b) / (yM - y0);
    var sx = function (x) { return m.l + x * kx; };
    var sy = function (y) { return H - m.b - (y - y0) * ky; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('data-escala', kx + ' ' + ky);
    var t = svg.querySelector('title'), d = svg.querySelector('desc');
    if (t && o.titulo) t.textContent = o.titulo;
    if (d && o.desc) d.textContent = o.desc;

    var reja = el('g', { 'font-size': '12', fill: COLOR.gris });
    var saltoX = (W - m.l - m.r) / (xM / px) < 44 ? 2 : 1, i;
    for (i = 0; i * px <= xM + 1e-9 * xM; i++) {
      reja.appendChild(el('line', { x1: sx(i * px), x2: sx(i * px), y1: sy(y0), y2: sy(yM), stroke: COLOR.regla }));
      if (i % saltoX === 0) reja.appendChild(el('text', { x: sx(i * px), y: H - m.b + 18, 'text-anchor': 'middle' }, fmt(i * px)));
    }
    for (i = 0; y0 + i * py <= yM + 1e-9 * Math.abs(yM); i++) {
      reja.appendChild(el('line', { x1: sx(0), x2: sx(xM), y1: sy(y0 + i * py), y2: sy(y0 + i * py), stroke: COLOR.regla }));
      reja.appendChild(el('text', { x: m.l - 8, y: sy(y0 + i * py) + 4, 'text-anchor': 'end' }, menos(y0 + i * py)));
    }
    svg.appendChild(reja);
    svg.appendChild(el('line', { x1: sx(0), x2: sx(xM), y1: sy(0), y2: sy(0), stroke: COLOR.navy, 'stroke-width': '1.5' }));
    svg.appendChild(el('line', { x1: sx(0), x2: sx(0), y1: sy(y0), y2: sy(yM), stroke: COLOR.navy, 'stroke-width': '1.5' }));
    svg.appendChild(el('text', { x: (sx(0) + sx(xM)) / 2, y: H - 12, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: COLOR.navy }, o.ejeX));
    var ty = (sy(y0) + sy(yM)) / 2;
    svg.appendChild(el('text', { x: 16, y: ty, 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: COLOR.navy,
      transform: 'rotate(-90 16 ' + ty + ')' }, o.ejeY));

    function puntos(v) { return v.map(function (p) { return sx(p[0]) + ',' + sy(p[1]); }).join(' '); }
    function clase(op) { return op && op.siempre ? null : 'rp-oculta'; }
    // Lo ya dibujado, en píxeles: lo usa rotuloLibre para no quedar encima.
    var tramos = [], cajas = [];
    /** ¿El segmento s pasa por la caja c? (recorte de Liang-Barsky) */
    function cruza(s, c) {
      var dx = s[2] - s[0], dy = s[3] - s[1], a = 0, b = 1;
      return [[-dx, s[0] - c[0]], [dx, c[2] - s[0]], [-dy, s[1] - c[1]], [dy, c[3] - s[1]]].every(function (p) {
        if (Math.abs(p[0]) < 1e-12) return p[1] >= 0;
        var t = p[1] / p[0];
        if (p[0] < 0) a = Math.max(a, t); else b = Math.min(b, t);
        return a <= b;
      });
    }
    var g = {
      svg: svg, xMax: xM, yMax: yM, sx: sx, sy: sy, W: W,
      /** Área: polígono en coordenadas del modelo. `nombre` la identifica en las pruebas. */
      area: function (v, relleno, nombre) {
        if (v.length < 3) return;
        svg.appendChild(el('polygon', { points: puntos(v), fill: relleno, stroke: 'none', 'class': 'rp-oculta',
          'data-area': nombre, 'data-vertices': v.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') }));
      },
      /** Curva o recta. op: { ancho, trazo, siempre, id }. */
      linea: function (v, color, op) {
        op = op || {};
        for (var n = 1; n < v.length; n++) tramos.push([sx(v[n - 1][0]), sy(v[n - 1][1]), sx(v[n][0]), sy(v[n][1])]);
        svg.appendChild(el('polyline', { points: puntos(v), fill: 'none', stroke: color, 'stroke-width': op.ancho || 3,
          'stroke-dasharray': op.trazo, 'stroke-linejoin': 'round', 'class': clase(op), id: op.id }));
      },
      punto: function (x, y, color, op) {
        cajas.push([sx(x) - 6, sy(y) - 6, sx(x) + 6, sy(y) + 6]);
        svg.appendChild(el('circle', { cx: sx(x), cy: sy(y), r: '5', fill: color, 'class': clase(op), id: op && op.id }));
      },
      /** Rótulo junto a (x, y), corrido si se sale por la derecha o la izquierda. */
      rotulo: function (x, y, txt, color, op) {
        op = op || {};
        var ancho = txt.length * 13 * 0.56, X = sx(x) + (op.dx === undefined ? 8 : op.dx);
        X = Math.max(m.l + 4, Math.min(X, W - 6 - ancho));
        var Y = Math.max(14, Math.min(H - m.b - 6, sy(y) + (op.dy === undefined ? -8 : op.dy)));
        svg.appendChild(el('text', { x: X, y: Y, 'font-size': '13', 'font-weight': '700', fill: color, stroke: '#ffffff',
          'stroke-width': '4', 'paint-order': 'stroke', 'stroke-linejoin': 'round', 'class': clase(op) }, txt));
      },
      /**
       * Rótulo de un punto en el lugar libre más cercano: sin curvas, puntos ni
       * otros rótulos debajo. `lado`: 1 arriba, -1 abajo. Un trazo fino lo une
       * a su punto. Se llama después de dibujar las curvas y los puntos.
       */
      rotuloLibre: function (x, y, txt, color, lado) {
        var ancho = txt.length * 13 * 0.56, X = sx(x), Y = sy(y), mejor = null;
        for (var d = 14; d <= 110; d += 8) {
          for (var a = 0; a <= 180; a += 10) {
            var cx = X + Math.cos(a * Math.PI / 180) * (d + ancho / 2), cy = Y - lado * Math.sin(a * Math.PI / 180) * (d + 6);
            var c = [cx - ancho / 2 - 2, cy - 8, cx + ancho / 2 + 2, cy + 8];
            if (c[0] < m.l + 3 || c[2] > W - 4 || c[1] < 4 || c[3] > H - m.b - 3) continue;
            var guia = [X, Y, Math.max(c[0], Math.min(c[2], X)), Math.max(c[1], Math.min(c[3], Y))];
            var choques = tramos.filter(function (s) { return cruza(s, c); }).length * 200 +
              cajas.filter(function (o) { return c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1]; }).length * 400;
            var costo = choques + Math.sqrt(Math.pow(guia[2] - X, 2) + Math.pow(guia[3] - Y, 2)) + (lado * (Y - cy) < 8 ? 25 : 0);
            if (!mejor || costo < mejor.costo) mejor = { costo: costo, x: cx - ancho / 2, y: cy + 4.5, caja: c, guia: guia };
          }
        }
        if (!mejor) { g.rotulo(x, y, txt, color, { dy: lado > 0 ? -8 : 18 }); return; }
        cajas.push(mejor.caja);
        svg.appendChild(el('line', { x1: mejor.guia[0], y1: mejor.guia[1], x2: mejor.guia[2], y2: mejor.guia[3], stroke: color, 'class': 'rp-oculta' }));
        svg.appendChild(el('text', { x: mejor.x, y: mejor.y, 'font-size': '13', 'font-weight': '700', fill: color, stroke: '#ffffff',
          'stroke-width': '4', 'paint-order': 'stroke', 'stroke-linejoin': 'round', 'class': 'rp-oculta' }, txt));
      }
    };
    return g;
  }

  /**
   * Recta que pasa por los puntos (x, f(x)), recortada a 0 ≤ x ≤ xMax y
   * yMin ≤ y ≤ yMax. f debe ser lineal.
   */
  function recta(f, xMax, yMax, yMin) {
    var lo = 0, hi = xMax, f0 = f(0), k = (f(xMax) - f0) / xMax, piso = yMin || 0;
    if (Math.abs(k) < 1e-15) return [[0, f0], [xMax, f0]];
    var a = (piso - f0) / k, b = (yMax - f0) / k;
    lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b));
    return hi > lo ? [[lo, f(lo)], [hi, f(hi)]] : [];
  }

  /**
   * Conecta un laboratorio. c:
   *   ambito    id del contenedor (sección o panel)
   *   campos    { clave de la URL: id del input numérico }
   *   opciones  { clave de la URL: id del select }
   *   ejemplos  { nombre: { clave: valor } }; `inicial` es el que se carga primero
   *   svgs      ids de los gráficos; aviso: id del aviso; salidas: ids de texto;
   *             tablas: ids de tbody
   *   rp        clave de RP_VALORES
   *   calcular(v, ejemplo) → { ok, … }; pintar(r, v, ejemplo); valoresRP(r)
   *   alCargar(ejemplo) opcional: nombres propios del ejemplo
   */
  function laboratorio(c) {
    var ejemplo = c.inicial, anchos = {};
    var claves = Object.keys(c.campos), ops = Object.keys(c.opciones || {});

    function valores() {
      var v = {};
      claves.forEach(function (k) { v[k] = leer(c.campos[k]); });
      ops.forEach(function (k) { v[k] = $(c.opciones[k]).value; });
      return v;
    }
    function cargar(nombre) {
      ejemplo = c.ejemplos[nombre] ? nombre : c.inicial;
      var e = c.ejemplos[ejemplo];
      claves.forEach(function (k) { poner(c.campos[k], e[k]); });
      ops.forEach(function (k) {
        var s = $(c.opciones[k]);
        s.value = e[k] === undefined ? s.options[0].value : e[k];
      });
      if (c.alCargar) c.alCargar(ejemplo);
    }
    function render() {
      var v = valores(), r = c.calcular(v, ejemplo), aviso = $(c.aviso);
      window.RP_VALORES[c.rp] = r.ok ? c.valoresRP(r) : null;
      aviso.textContent = r.ok ? '' : r.motivo;
      aviso.style.display = r.ok ? 'none' : 'block';
      if (!r.ok) {
        (c.salidas || []).forEach(function (id) { texto(id, '—'); });
        (c.tablas || []).forEach(function (id) { $(id).textContent = ''; });
        c.svgs.forEach(function (id) {
          limpiarSVG($(id));
          var d = $(id).querySelector('desc');
          if (d) d.textContent = 'Sin gráfico: revisa los valores.';
        });
        return r;
      }
      c.svgs.forEach(function (id) { anchos[id] = Math.round($(id).getBoundingClientRect().width); });
      c.pintar(r, v, ejemplo);
      return r;
    }
    function aplicarURL(v) {
      cargar(v.ejemplo || c.inicial);
      claves.forEach(function (k) { if (typeof v[k] === 'number') poner(c.campos[k], v[k]); });
      ops.forEach(function (k) { if (v[k] !== undefined) $(c.opciones[k]).value = v[k]; });
      if (c.alAplicar) c.alAplicar(v);
      render();
    }
    function valoresURL() {
      var v = valores(), out = {};
      claves.forEach(function (k) { if (typeof v[k] === 'number' && isFinite(v[k])) out[k] = v[k]; });
      ops.forEach(function (k) { out[k] = v[k]; });
      if (ejemplo !== c.inicial) out.ejemplo = ejemplo;
      return out;
    }
    function restablecer() { cargar(c.inicial); render(); }

    function iniciar() {
      var a = $(c.ambito);
      cargar(c.inicial);
      render();
      a.querySelectorAll('[data-ejemplo]').forEach(function (b) {
        b.addEventListener('click', function () { cargar(b.dataset.ejemplo); render(); });
      });
      a.querySelectorAll('[data-restablecer]').forEach(function (b) { b.addEventListener('click', restablecer); });
      ['input', 'change'].forEach(function (ev) {
        a.addEventListener(ev, function (e) {
          if (e.target && /^(INPUT|SELECT)$/.test(e.target.tagName) && !e.target.closest('.rp')) render();
        });
      });
      var pendiente = false;
      function siCambia() {
        if (pendiente) return;
        pendiente = true;
        (window.requestAnimationFrame || setTimeout)(function () {
          pendiente = false;
          var cambio = c.svgs.some(function (id) {
            var w = Math.round($(id).getBoundingClientRect().width);
            return w && Math.abs(w - (anchos[id] || 0)) > 2;
          });
          if (cambio) render();
        });
      }
      if (window.ResizeObserver) {
        var ro = new ResizeObserver(siCambia);
        c.svgs.forEach(function (id) { ro.observe($(id)); });
      } else window.addEventListener('resize', siCambia);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();
    return { aplicarURL: aplicarURL, valoresURL: valoresURL, restablecer: restablecer, render: render, valores: valores };
  }

  return { COLOR: COLOR, AREA: AREA, el: el, fmt: fmt, menos: menos, conSigno: conSigno, texto: texto, leer: leer, poner: poner,
    filas: filas, grafico: grafico, recta: recta, laboratorio: laboratorio };
}));
