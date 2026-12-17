/*!
 * MercaLab · shared/mercalab-areas.js
 * Polígonos de áreas económicas y fórmula de shoelace.
 *
 * Regla 5 del encargo: toda área sombreada se dibuja como polígono que sigue
 * las curvas, nunca con rectángulos o líneas verticales aproximadas, y toda
 * área mostrada en número se verifica en prueba con shoelace sobre los mismos
 * vértices que se dibujan.
 *
 * Los vértices van siempre en coordenadas del modelo [q, p], no en píxeles.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MercaLabAreas = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /**
   * Área de un polígono simple por la fórmula de shoelace.
   * @param {Array<[number,number]>} vertices en orden, sin repetir el primero al final
   * @returns {number} área, siempre no negativa
   */
  function shoelace(vertices) {
    if (!Array.isArray(vertices) || vertices.length < 3) return 0;
    var suma = 0;
    for (var i = 0; i < vertices.length; i++) {
      var a = vertices[i];
      var b = vertices[(i + 1) % vertices.length];
      suma += a[0] * b[1] - b[0] * a[1];
    }
    return Math.abs(suma) / 2;
  }

  /** Convierte vértices [q,p] en el atributo `points` de un <polygon> de SVG. */
  function aPuntosSVG(vertices, xDeQ, yDeP) {
    return vertices
      .map(function (v) { return xDeQ(v[0]) + ',' + yDeP(v[1]); })
      .join(' ');
  }

  /** Quita vértices repetidos consecutivos (y el cierre redundante). */
  function limpiar(vertices, epsilon) {
    var eps = epsilon === undefined ? 1e-12 : epsilon;
    var fuera = [];
    for (var i = 0; i < vertices.length; i++) {
      var v = vertices[i];
      var u = fuera[fuera.length - 1];
      if (u && Math.abs(u[0] - v[0]) < eps && Math.abs(u[1] - v[1]) < eps) continue;
      fuera.push(v);
    }
    var primero = fuera[0];
    var ultimo = fuera[fuera.length - 1];
    if (fuera.length > 1 && primero &&
        Math.abs(primero[0] - ultimo[0]) < eps &&
        Math.abs(primero[1] - ultimo[1]) < eps) {
      fuera.pop();
    }
    return fuera;
  }

  /**
   * Compara un área calculada con la de su polígono.
   * @returns {{ok: boolean, area: number, areaPoligono: number, errorRelativo: number}}
   */
  function concuerda(area, vertices, tolerancia) {
    var tol = tolerancia === undefined ? 1e-9 : tolerancia;
    var areaPoligono = shoelace(vertices);
    var escala = Math.max(Math.abs(area), Math.abs(areaPoligono), 1);
    var errorRelativo = Math.abs(area - areaPoligono) / escala;
    return {
      ok: errorRelativo <= tol,
      area: area,
      areaPoligono: areaPoligono,
      errorRelativo: errorRelativo
    };
  }

  return {
    shoelace: shoelace,
    aPuntosSVG: aPuntosSVG,
    limpiar: limpiar,
    concuerda: concuerda
  };
}));
