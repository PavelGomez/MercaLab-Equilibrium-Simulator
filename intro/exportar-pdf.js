/*
 * MercaLab · Trayectoria — bitácora .pdf (§8.8)
 *
 * Versión imprimible de la bitácora .md, generada en el navegador con jsPDF
 * (vendor/jspdf/, licencia MIT) y Noto Sans (vendor/fuentes/, licencia OFL),
 * sin red. Se construye a partir del mismo texto .md que se descarga, así
 * que dice lo mismo: tamaño carta, márgenes de 2 cm, texto de 11 pt,
 * encabezado con código, ciclo, fecha y huella del archivo .md, y pie con
 * el número de página. El texto queda seleccionable (fuente embebida con
 * su mapa de caracteres).
 *
 * Los caracteres que la fuente no tiene no se pierden en silencio: unos
 * pocos símbolos se escriben con su equivalente («->», «>=») y el resto
 * aparece como «�», con una nota al final que remite al .md.
 *
 * Licencia: CC BY-NC-SA 4.0. Pável Gómez Valera, Universidad Finis Terrae.
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./bitacora.js'));
  } else {
    raiz.MercaLabPdf = fabrica(raiz.MercaLabBitacora);
  }
})(typeof self !== 'undefined' ? self : this, function (B) {
  'use strict';

  var CM = 72 / 2.54;
  var MARGEN = 2 * CM;
  var TAMANO = 11;
  var INTERLINEA = 1.35;
  var FUENTE = 'NotoSans';
  var ARCHIVO_FUENTE = 'NotoSans-Regular.ttf';
  var EQUIVALENTES = { '\u2192': '->', '\u2265': '>=', '\u2264': '<=', '\u2713': '(sí)', '\u2717': '(no)' };
  var NOTA_CARACTERES = 'Algunos caracteres no existen en la fuente del PDF y aparecen como «\uFFFD». El archivo .md los conserva: es el que se corrige.';

  function nombreArchivo(b) { return B.nombreArchivo(b).replace(/\.md$/, '.pdf'); }

  function fechaHora(iso) {
    var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(String(iso || ''));
    return m ? m[3] + '-' + m[2] + '-' + m[1] + ' ' + m[4] + ':' + m[5] : '';
  }

  /** Texto que la fuente puede escribir; cuenta lo que reemplazó por «�». */
  function escribible(texto, tiene, cuenta) {
    var out = '';
    Array.from(texto).forEach(function (c) {
      if (tiene(c)) out += c;
      else if (EQUIVALENTES[c]) out += EQUIVALENTES[c];
      else if (/\s/.test(c)) out += ' ';
      else { out += '\uFFFD'; cuenta.n++; }
    });
    return out;
  }

  /** Una línea del cuerpo Markdown: su estilo y su texto sin marcas. */
  function linea(l) {
    var limpia = function (s) { return s.replace(/\*\*/g, '').replace(/`/g, ''); };
    if (/^# /.test(l)) return { tipo: 'titulo', texto: limpia(l.slice(2)) };
    if (/^## /.test(l)) return { tipo: 'seccion', texto: limpia(l.slice(3)) };
    if (/^> ?/.test(l)) return { tipo: 'cita', texto: limpia(l.replace(/^> ?/, '')) };
    if (/^- /.test(l)) return { tipo: 'vineta', texto: limpia(l.slice(2)) };
    if (!l.trim()) return { tipo: 'blanco', texto: '' };
    return { tipo: 'parrafo', texto: limpia(l) };
  }

  /**
   * Construye el PDF de una bitácora .md.
   * @param {Function} JsPDF  el constructor jsPDF (window.jspdf.jsPDF)
   * @param {string} fuenteBase64  Noto Sans Regular en base64
   * @param {string} md  el archivo .md exportado
   * @returns {{doc, reemplazados: number}}
   */
  function construir(JsPDF, fuenteBase64, md) {
    var r = B.importarMd(md, { demostracion: true });
    if (!r.ok) throw new Error(r.aviso || 'Bitácora ilegible.');
    var d = r.datos;
    var cuerpo = md.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');

    var doc = new JsPDF({ unit: 'pt', format: 'letter', compress: true });
    doc.addFileToVFS(ARCHIVO_FUENTE, fuenteBase64);
    doc.addFont(ARCHIVO_FUENTE, FUENTE, 'normal');
    doc.setFont(FUENTE, 'normal');
    doc.setProperties({ title: B.nombreArchivo({ ciclo: d.ciclo, codigo: d.codigo }).replace(/\.md$/, ''),
      subject: 'MercaLab · Trayectoria', creator: 'MercaLab · Trayectoria' });
    var mapa = doc.getFont().metadata.cmap.unicode.codeMap;
    var tiene = function (c) { return !!mapa[c.codePointAt(0)]; };
    var cuenta = { n: 0 };

    var ancho = doc.internal.pageSize.getWidth(), alto = doc.internal.pageSize.getHeight();
    var util = ancho - 2 * MARGEN;
    var y = MARGEN;

    function escribir(texto, opciones) {
      var tam = opciones.tam || TAMANO, sangria = opciones.sangria || 0, colgante = opciones.colgante || 0;
      doc.setFontSize(tam);
      var lh = tam * INTERLINEA;
      var partes = doc.splitTextToSize(escribible(texto, tiene, cuenta), util - sangria - colgante);
      partes.forEach(function (p, i) {
        if (y + lh > alto - MARGEN) { doc.addPage(); y = MARGEN; }
        var x = MARGEN + sangria + (i === 0 ? 0 : colgante);
        if (i === 0 && opciones.prefijo) doc.text(opciones.prefijo, MARGEN + sangria, y + tam);
        doc.text(p, x + (i === 0 && opciones.prefijo ? colgante : 0), y + tam);
        y += lh;
      });
    }

    cuerpo.split('\n').forEach(function (l) {
      var x = linea(l);
      if (x.tipo === 'blanco') { y += TAMANO * 0.5; return; }
      if (x.tipo === 'titulo') { escribir(x.texto, { tam: 16 }); y += 4; return; }
      if (x.tipo === 'seccion') {
        if (y + 13 * INTERLINEA * 3 > alto - MARGEN) { doc.addPage(); y = MARGEN; }
        y += 6; escribir(x.texto, { tam: 13 }); y += 2; return;
      }
      if (x.tipo === 'cita') { escribir(x.texto || ' ', { sangria: 14 }); return; }
      if (x.tipo === 'vineta') { escribir(x.texto, { prefijo: '•', colgante: 12 }); return; }
      escribir(x.texto, {});
    });
    if (cuenta.n) { y += TAMANO; escribir(NOTA_CARACTERES, { tam: 9 }); }

    // Encabezado y pie en cada página, dentro de los márgenes de 2 cm.
    var total = doc.getNumberOfPages();
    var encabezado = 'MercaLab · Trayectoria · Código ' + d.codigo + ' · Ciclo ' + d.ciclo +
      ' · Exportado el ' + fechaHora(d.tiempos && d.tiempos.exportado_en);
    var huella = 'Huella del archivo .md: ' + d.huella_archivo;
    for (var i = 1; i <= total; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(encabezado, MARGEN, MARGEN - 22);
      doc.text(huella, MARGEN, MARGEN - 11);
      doc.text('Página ' + i + ' de ' + total, ancho - MARGEN, alto - MARGEN + 20, { align: 'right' });
    }
    return { doc: doc, reemplazados: cuenta.n };
  }

  return {
    construir: construir,
    nombreArchivo: nombreArchivo,
    NOTA_CARACTERES: NOTA_CARACTERES,
    MARGEN: MARGEN,
    TAMANO: TAMANO,
  };
});
