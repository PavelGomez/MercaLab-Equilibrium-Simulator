// Detector de cifras escritas con punto decimal en el texto que ve el usuario
// (§7.6.4 del encargo: «añade una prueba de que ninguna cifra visible contiene
// un punto decimal»).
//
// En la escritura chilena el punto solo separa miles: «1.500», «1.234.567». Un
// punto entre dígitos que no forma grupos de tres es un punto decimal: «39.8»,
// «0.75», «1.0».

// Textos que llevan un punto entre dígitos y no son cifras: nombres propios que
// no se traducen. Cada entrada necesita su razón.
const PERMITIDOS = [
  // Nombre oficial de la licencia, tal como lo escribe Creative Commons.
  'CC BY-NC-SA 4.0',
];

/** Fichas de dígitos y puntos («39.8», «1.500», «4.0») dentro de un texto. */
const FICHA = /\d[\d.]*\d/g;
const MILES = /^\d{1,3}(\.\d{3})+$/;

/**
 * Devuelve las cifras de `texto` que usan punto decimal.
 * @param {string} texto
 * @returns {string[]}  vacío si todo está bien escrito
 */
function cifrasConPuntoDecimal(texto) {
  let t = String(texto);
  for (const p of PERMITIDOS) t = t.split(p).join(' ');
  return (t.match(FICHA) || []).filter((f) => f.includes('.') && !MILES.test(f));
}

/**
 * Todos los nodos de texto del <body>, también los de pestañas que no están a
 * la vista (se ven al cambiar de pestaña) y los rótulos de los SVG. Quedan
 * fuera <script>, <style> y <noscript>, que no son texto para el usuario.
 * @returns {Array<{donde: string, texto: string}>}
 */
function textosDeLaPagina(document) {
  const fuera = [];
  const NodeFilter = document.defaultView.NodeFilter;
  const caminante = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = caminante.nextNode(); n; n = caminante.nextNode()) {
    const padre = n.parentElement;
    if (!padre || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(padre.tagName)) continue;
    const texto = n.textContent.replace(/\s+/g, ' ').trim();
    if (!texto) continue;
    const conId = padre.closest('[id]');
    fuera.push({ donde: conId ? '#' + conId.id : padre.tagName.toLowerCase(), texto });
  }
  return fuera;
}

/**
 * Lista legible de todas las cifras mal escritas de la página.
 * @returns {string[]}  p. ej. ['#simEpd: «-0.85» en «-0.85»']
 */
function cifrasMalEscritas(document) {
  const fuera = [];
  for (const { donde, texto } of textosDeLaPagina(document)) {
    for (const c of cifrasConPuntoDecimal(texto)) {
      fuera.push(`${donde}: «${c}» en «${texto.slice(0, 90)}»`);
    }
  }
  return fuera;
}

/**
 * Lee una cifra tal como la escribe la interfaz («-1.234,5», «−0,8», «2.125»)
 * y devuelve el número. Estricta: si el texto no es exactamente una cifra bien
 * escrita, devuelve NaN, para que una prueba no lea por error «1.500» como 1,5.
 * @param {string} texto
 * @returns {number}
 */
function leerCifra(texto) {
  const t = String(texto).trim().replace(/^[−–]/, '-').replace(/^\+/, '');
  if (!/^-?\d{1,3}(\.\d{3})*(,\d+)?$/.test(t)) return NaN;
  return Number(t.replace(/\./g, '').replace(',', '.'));
}

module.exports = {
  cifrasConPuntoDecimal, textosDeLaPagina, cifrasMalEscritas, leerCifra, PERMITIDOS,
};
