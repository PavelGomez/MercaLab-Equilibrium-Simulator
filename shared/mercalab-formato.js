/*!
 * MercaLab · shared/mercalab-formato.js
 * Una sola forma de escribir números en toda la interfaz.
 *
 * Regla 7 del encargo y §7.6.4: en todo lo que ve el usuario, coma decimal,
 * punto como separador de miles y un espacio antes del signo de porcentaje
 * («39,8»; «1.500»; «80,0 %»). En los archivos de datos, en las URL y en los
 * valores internos de los campos numéricos se sigue usando punto decimal: por
 * eso este módulo solo produce texto para mostrar y nunca se usa para escribir
 * en un <input>, en una URL ni en un atributo de SVG.
 *
 * No usa toLocaleString ni Intl a propósito. En español, Intl no agrupa los
 * números de cuatro cifras (escribe «1500», no «1.500»), y el resultado cambia
 * según el navegador y su versión de ICU. Una cifra no puede verse distinta en
 * Safari y en Chrome.
 *
 * El redondeo es el de Number.prototype.toFixed, el mismo que usaba la
 * interfaz hasta la v1.1.0, para que ninguna cifra cambie de valor: solo cambia
 * cómo se escribe.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MercaLabFormato = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Lo que se muestra cuando no hay número que mostrar. */
  var SIN_VALOR = '—';

  /** Espacio duro: el signo % nunca queda solo al comienzo de una línea. */
  var ESPACIO_DURO = '\u00a0';

  /** «-0», «-0.0», «-0.00»… no significan nada para quien lee. */
  function sinCeroNegativo(s) {
    return /^-0(\.0*)?$/.test(s) ? s.slice(1) : s;
  }

  /**
   * Pasa un número ya escrito con toFixed («-1234.5») a la escritura chilena
   * («-1.234,5»). Recibe texto con punto decimal y sin separador de miles.
   */
  function aEscrituraChilena(s) {
    var signo = '';
    if (s.charAt(0) === '-') { signo = '-'; s = s.slice(1); }
    var partes = s.split('.');
    var entera = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return signo + entera + (partes.length > 1 ? ',' + partes[1] : '');
  }

  function decimalesValidos(d, porDefecto) {
    if (d === undefined) return porDefecto;
    d = Number(d);
    return (Number.isInteger(d) && d >= 0 && d <= 20) ? d : porDefecto;
  }

  /**
   * Número para mostrar, con hasta `decimales` decimales. Recorta los ceros
   * finales igual que el antiguo fmt de index.html: con 2 decimales, 40,00 se
   * escribe «40» y 39,80 se escribe «39,8».
   *
   * @param {number} x
   * @param {number} [decimales=2]
   * @returns {string}  p. ej. numero(1500) → «1.500»; numero(39.8) → «39,8»
   */
  function numero(x, decimales) {
    if (!Number.isFinite(x)) return SIN_VALOR;
    var d = decimalesValidos(decimales, 2);
    var s = Number(x).toFixed(d).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
    return aEscrituraChilena(sinCeroNegativo(s));
  }

  /**
   * Número para mostrar con exactamente `decimales` decimales, sin recortar
   * ceros: fijo(80, 1) → «80,0». Es la forma de Comercio y de los porcentajes.
   *
   * @param {number} x
   * @param {number} [decimales=1]
   * @returns {string}
   */
  function fijo(x, decimales) {
    if (!Number.isFinite(x)) return SIN_VALOR;
    var d = decimalesValidos(decimales, 1);
    var v = Math.abs(x) < 1e-9 ? 0 : x;
    return aEscrituraChilena(sinCeroNegativo(Number(v).toFixed(d)));
  }

  /**
   * Porcentaje para mostrar. Recibe el porcentaje, no la fracción:
   * porcentaje(80) → «80,0 %» (con espacio duro antes del signo).
   *
   * @param {number} x
   * @param {number} [decimales=1]
   * @returns {string}
   */
  function porcentaje(x, decimales) {
    if (!Number.isFinite(x)) return SIN_VALOR;
    return fijo(x, decimalesValidos(decimales, 1)) + ESPACIO_DURO + '%';
  }

  return {
    numero: numero,
    fijo: fijo,
    porcentaje: porcentaje,
    SIN_VALOR: SIN_VALOR
  };
}));
