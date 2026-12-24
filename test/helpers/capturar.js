// Captura el estado visible de MercaLab para un escenario dado.
//
// Lo usan tanto el generador de la instantánea como las pruebas de
// caracterización, de modo que ambos lean exactamente lo mismo. Si divergieran,
// la prueba compararía peras con manzanas.

const { SALIDAS, GRAFICOS } = require('./escenarios.js');

const normalizar = (s) => s.replace(/\s+/g, ' ').trim();

/** ¿El elemento está oculto por style.display o por un ancestro oculto? */
function estaOculto(window, el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    if (n.style && n.style.display === 'none') return true;
  }
  return false;
}

/**
 * Lee todas las salidas y polígonos que declara un escenario.
 * @returns {{salidas: object, poligonos: object, visibilidad?: object}}
 */
function capturar(ml, escenario) {
  const { window, document } = ml;
  const salidas = {};
  const poligonos = {};

  for (const pestana of escenario.pestanas || []) {
    for (const id of SALIDAS[pestana] || []) {
      const el = document.getElementById(id);
      salidas[id] = el === null ? null : normalizar(el.textContent);
    }
    for (const idGrafico of GRAFICOS[pestana] || []) {
      const svg = document.getElementById(idGrafico);
      if (!svg) { poligonos[idGrafico] = null; continue; }
      poligonos[idGrafico] = {
        polygons: [...svg.querySelectorAll('polygon')].map((p) => p.getAttribute('points')),
        polylines: [...svg.querySelectorAll('polyline')].map((p) => p.getAttribute('points')),
        textos: [...svg.querySelectorAll('text')].map((t) => normalizar(t.textContent)),
      };
    }
  }

  // Paneles cuyo contenido se inyecta sin ids (Cadenas).
  if (escenario.textoDeSeccion) {
    const sec = document.getElementById(escenario.textoDeSeccion);
    // El botón «▶ Ver cómo se hace» (shared/mercalab-videos.js) aparece cuando el video de la pestaña
    // está publicado: no es una salida del panel, así que no entra en la comparación.
    let copia = null;
    if (sec !== null) { copia = sec.cloneNode(true); copia.querySelectorAll('.ml-video-boton').forEach((b) => b.remove()); }
    salidas['__seccion__' + escenario.textoDeSeccion] =
      copia === null ? null : normalizar(copia.textContent);
  }

  const resultado = { salidas, poligonos };

  // Visibilidad: para el modo Evaluación, lo que importa es qué se oculta.
  if (escenario.visibilidad) {
    resultado.visibilidad = {};
    for (const id of escenario.visibilidad) {
      const el = document.getElementById(id);
      resultado.visibilidad[id] = el === null ? null : !estaOculto(window, el);
    }
  }

  return resultado;
}

module.exports = { capturar, normalizar, estaOculto };
