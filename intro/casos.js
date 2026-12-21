/*
 * MercaLab · Trayectoria · datos chilenos de cada ciclo (§8.10).
 *
 * La fuente es intro/data/casos-chile-2027.json, que el profesor edita.
 * La página lo lee de intro/data/casos-chile-2027.js, una copia que genera
 * `npm run casos` (valida el JSON antes de escribirla), porque Safari no deja
 * leer un .json con fetch desde file://. Las pruebas fallan si la copia y el
 * JSON no coinciden.
 *
 * Solo se muestra un dato con estado «verificado», valor, fuente y fecha.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MercaLabCasos = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SCHEMA = 'mercalab-intro-casos/1.0';
  var ESTADOS = ['verificado', 'por_verificar', 'borrador'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
    'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var RE_FECHA = /^\d{4}(-\d{2}(-\d{2})?)?$/;
  var RE_DIA = /^\d{4}-\d{2}-\d{2}$/;

  function lleno(s) { return typeof s === 'string' && s.trim() !== ''; }

  /** «2026-05-01» → «01-05-2026»; «2026-10» → «octubre de 2026»; «2024» → «2024». */
  function fecha(s) {
    if (!lleno(s) || !RE_FECHA.test(s)) return '';
    var p = s.split('-');
    if (p.length === 3) return p[2] + '-' + p[1] + '-' + p[0];
    if (p.length === 2) return MESES[+p[1] - 1] + ' de ' + p[0];
    return p[0];
  }

  /** Errores del archivo de casos; lista vacía si está bien. */
  function validar(j) {
    var e = [];
    if (!j || typeof j !== 'object') return ['El archivo no es un objeto JSON.'];
    if (j.schema !== SCHEMA) e.push('schema debe ser «' + SCHEMA + '».');
    if (!RE_DIA.test(j.actualizado_en || '')) e.push('actualizado_en debe ser una fecha aaaa-mm-dd.');
    if (!Array.isArray(j.ciclos)) return e.concat('Falta la lista «ciclos».');
    var vistos = {};
    j.ciclos.forEach(function (c, i) {
      var q = 'Ciclo ' + (c && c.ciclo != null ? c.ciclo : '(posición ' + (i + 1) + ')') + ': ';
      if (!c || !Number.isInteger(c.ciclo) || c.ciclo < 1 || c.ciclo > 13) { e.push(q + 'el número de ciclo va de 1 a 13.'); return; }
      if (vistos[c.ciclo]) e.push(q + 'aparece dos veces.');
      vistos[c.ciclo] = true;
      if (ESTADOS.indexOf(c.estado) < 0) e.push(q + 'estado debe ser ' + ESTADOS.join(', ') + '.');
      var d = c.dato;
      if (!d || typeof d !== 'object') { e.push(q + 'falta «dato».'); return; }
      if (lleno(d.url) && !/^https:\/\//.test(d.url)) e.push(q + 'url debe empezar con https:// o quedar vacía.');
      ['fecha_dato', 'publicado_en', 'verificado_en'].forEach(function (k) {
        if (d[k] != null && d[k] !== '' && !RE_FECHA.test(d[k])) e.push(q + k + ' debe ser aaaa, aaaa-mm o aaaa-mm-dd.');
      });
      if (c.estado === 'verificado') {
        if (typeof d.valor !== 'number' || !isFinite(d.valor)) e.push(q + 'un dato verificado necesita un valor numérico.');
        ['descripcion', 'unidad', 'fuente'].forEach(function (k) { if (!lleno(d[k])) e.push(q + 'un dato verificado necesita «' + k + '».'); });
        if (!lleno(d.fecha_dato) && !lleno(d.publicado_en)) e.push(q + 'un dato verificado necesita fecha_dato o publicado_en.');
        if (!RE_DIA.test(d.verificado_en || '')) e.push(q + 'un dato verificado necesita verificado_en (aaaa-mm-dd).');
      } else if (d.valor != null) {
        e.push(q + 'un dato que no está verificado va sin valor (null).');
      }
    });
    return e;
  }

  /**
   * El registro de un ciclo cuyo dato espera revisión, si ya trae su fuente:
   * se muestra como contexto, con el enlace y sin ninguna cifra.
   */
  function pendiente(casos, ciclo) {
    var c = casos && Array.isArray(casos.ciclos) && casos.ciclos.filter(function (x) { return x.ciclo === ciclo; })[0];
    if (!c || c.estado !== 'por_verificar') return null;
    var d = c.dato || {};
    return d.valor == null && lleno(d.fuente) && lleno(d.descripcion) && lleno(d.url) ? c : null;
  }

  /** El registro del ciclo si se puede mostrar; si no, null. */
  function visible(casos, ciclo) {
    if (!casos || !Array.isArray(casos.ciclos)) return null;
    for (var i = 0; i < casos.ciclos.length; i++) {
      var c = casos.ciclos[i];
      if (c.ciclo !== ciclo) continue;
      var d = c.dato || {};
      var ok = c.estado === 'verificado' && typeof d.valor === 'number' && lleno(d.fuente) &&
        lleno(d.descripcion) && (lleno(d.fecha_dato) || lleno(d.publicado_en));
      return ok ? c : null;
    }
    return null;
  }

  /** Textos para la tarjeta del paso 1. `numero` formatea la cifra (MercaLabFormato.numero). */
  function textos(c, numero) {
    var d = c.dato;
    var cifra = numero(d.valor) + ' ' + d.unidad;
    var partes = ['Fuente: ' + d.fuente + '.'];
    if (lleno(d.fecha_dato)) partes.push('Dato de ' + fecha(d.fecha_dato) + '.');
    if (lleno(d.publicado_en)) partes.push('Publicado el ' + fecha(d.publicado_en) + '.');
    if (lleno(d.verificado_en)) partes.push('Verificado el ' + fecha(d.verificado_en) + '.');
    return { descripcion: d.descripcion, cifra: cifra, fuente: partes.join(' '), url: lleno(d.url) ? d.url : '' };
  }

  /** Contenido del archivo .js que lee la página. */
  function comoScript(j) {
    return '/* Generado por `npm run casos` desde casos-chile-2027.json. No lo edites: edita el JSON. */\n' +
      '(function (r) { r.MercaLabCasosChile = ' + JSON.stringify(j, null, 2) + '; }(typeof self !== \'undefined\' ? self : this));\n';
  }

  return { SCHEMA: SCHEMA, fecha: fecha, validar: validar, visible: visible, pendiente: pendiente, textos: textos, comoScript: comoScript };
}));
