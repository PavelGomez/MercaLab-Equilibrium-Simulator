// Bitácora .pdf (intro/exportar-pdf.js, §8.8): abre, tiene texto seleccionable
// y contiene la primera narración completa.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const Pdf = require('../exportar-pdf.js');
const B = require('../bitacora.js');
const { jsPDF } = require('../../vendor/jspdf/jspdf.umd.min.js');

const RAIZ = path.join(__dirname, '..', '..');
const TTF = path.join(RAIZ, 'vendor', 'fuentes', 'NotoSans-Regular.ttf');
const FUENTE = fs.readFileSync(TTF).toString('base64');
const MD = fs.readFileSync(path.join(RAIZ, 'tools', 'consolidador', 'tests', 'fixtures', 'C04_revision_sin_ia.md'), 'utf8');

/**
 * Texto de un PDF de jsPDF: descomprime los flujos, lee el mapa ToUnicode de
 * la fuente y traduce cada «<hex> Tj». Una línea por Tj, página por página.
 */
function textoDelPdf(binario) {
  const flujos = [];
  const re = />>\s*stream\r?\n/g;
  let m;
  while ((m = re.exec(binario))) {
    const dicc = binario.slice(binario.lastIndexOf(' obj', m.index), m.index);
    const largo = Number(/\/Length (\d+)/.exec(dicc)[1]);
    const inicio = m.index + m[0].length;
    let datos = Buffer.from(binario.slice(inicio, inicio + largo), 'latin1');
    if (/FlateDecode/.test(dicc)) datos = zlib.inflateSync(datos);
    flujos.push(datos.toString('latin1'));
  }
  const mapa = {};
  for (const f of flujos.filter((x) => x.includes('beginbfchar'))) {
    for (const [, g, u] of f.matchAll(/<([0-9a-f]{4})><([0-9a-f]{4,})>/gi)) mapa[g.toLowerCase()] = String.fromCodePoint(parseInt(u, 16));
  }
  const lineas = [];
  for (const f of flujos.filter((x) => /\bBT\b/.test(x))) {
    for (const [, hex] of f.matchAll(/<([0-9a-fA-F]+)> Tj/g)) {
      lineas.push(hex.toLowerCase().match(/.{4}/g).map((g) => mapa[g] ?? '?').join(''));
    }
  }
  return lineas.join('\n');
}
const plano = (s) => s.replace(/\s+/g, ' ').trim();

describe('bitácora .pdf (§8.8)', () => {
  const { doc, reemplazados } = Pdf.construir(jsPDF, FUENTE, MD);
  const binario = doc.output();
  const texto = textoDelPdf(binario);
  const d = B.importarMd(MD).datos;

  test('abre como PDF, tamaño carta, con la fuente embebida y su mapa de caracteres', () => {
    assert.match(binario, /^%PDF-1\.\d/);
    assert.match(binario, /%%EOF\s*$/);
    assert.deepEqual([doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight()], [612, 792]);
    assert.match(binario, /\/FontFile2/);
    assert.match(binario, /\/ToUnicode/);
    assert.equal(Math.round(Pdf.MARGEN * 100) / 100, 56.69, '2 cm');
    assert.equal(Pdf.TAMANO, 11);
    assert.equal(reemplazados, 0);
  });

  test('el texto se puede leer y trae la primera narración completa', () => {
    assert.ok(plano(texto).includes(plano(d.pasos.narracion_primera.texto)), texto.slice(0, 400));
    assert.ok(plano(texto).includes(plano(d.revision.narracion_revisada)));
    assert.match(texto, /## 4|Formalización/);
  });

  test('encabezado con código, ciclo, fecha y huella del .md; pie con página', () => {
    const n = doc.getNumberOfPages();
    assert.ok(n >= 2);
    assert.equal((texto.match(/MercaLab · Trayectoria · Código IE27-7KQM-4RTD · Ciclo 4 · Exportado el 30-03-2027 09:30/g) || []).length, n);
    assert.equal((texto.match(new RegExp('Huella del archivo \\.md: ' + d.huella_archivo, 'g')) || []).length, n);
    for (let i = 1; i <= n; i++) assert.ok(texto.includes(`Página ${i} de ${n}`));
  });

  test('los caracteres que la fuente no tiene no se pierden en silencio', () => {
    const otro = MD.replaceAll('Reescribí todo:', 'Reescribí todo 🙂 → ≥:');
    const r = Pdf.construir(jsPDF, FUENTE, otro);
    const t = textoDelPdf(r.doc.output());
    assert.equal(r.reemplazados, 1);
    assert.ok(plano(t).includes('Reescribí todo \uFFFD -> >=:'));
    assert.ok(plano(t).includes(plano(Pdf.NOTA_CARACTERES)));
  });

  // Bitácora exportada en Safari por Pável (19-12-2026) en «Probar un ciclo»,
  // Ciclo 4, con la predicción sin sellar: el PDF no se creaba porque la
  // lectura del .md rechazaba el código de demostración.
  const DEMO = fs.readFileSync(path.join(__dirname, 'fixtures', 'C04_demostracion_sin_sellar.md'), 'utf8');

  test('la bitácora del modo demostración también da su PDF', () => {
    const r = Pdf.construir(jsPDF, FUENTE, DEMO);
    const t = plano(textoDelPdf(r.doc.output()));
    assert.ok(t.includes('Código: IE27-DEMO-0000'));
    assert.ok(t.includes('(demostración)'));
    assert.ok(t.includes('2 · Predicción (sin sellar)'));
    assert.equal(r.reemplazados, 0);
  });

  test('cargar una bitácora anterior sigue rechazando la de demostración', () => {
    assert.equal(B.importarMd(DEMO).ok, false);
    assert.equal(B.importarMd(DEMO).aviso, 'Es una bitácora del modo demostración: no cuenta para tu avance. Carga las que exportaste con tu código.');
    assert.equal(B.importarMd(DEMO, { demostracion: true }).ok, true);
    const enSala = DEMO.replace('  modo: "demostracion"', '  modo: "en_sala"');
    assert.equal(B.importarMd(enSala, { demostracion: true }).ok, false, 'el código de demostración exige el modo demostración');
  });

  test('nombre del archivo: el mismo del .md', () => {
    assert.equal(Pdf.nombreArchivo({ ciclo: 4, codigo: 'IE27-7KQM-4RTD' }), 'MercaLab_Intro_C04_IE27-7KQM-4RTD.pdf');
  });
});

describe('vendor/ (§3, regla 2)', () => {
  const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(RAIZ, 'vendor', f))).digest('hex');
  const leeme = fs.readFileSync(path.join(RAIZ, 'vendor', 'README.md'), 'utf8');

  test('los archivos son los que declara vendor/README.md, con su licencia', () => {
    for (const f of ['jspdf/jspdf.umd.min.js', 'fuentes/NotoSans-Regular.ttf']) assert.ok(leeme.includes(`\`${f}\`: \`${sha(f)}\``), f);
    assert.match(fs.readFileSync(path.join(RAIZ, 'vendor', 'jspdf', 'LICENSE'), 'utf8'), /Permission is hereby granted/);
    assert.match(fs.readFileSync(path.join(RAIZ, 'vendor', 'fuentes', 'OFL.txt'), 'utf8'), /SIL Open Font License, Version 1\.1/);
  });

  test('NotoSans-Regular.js es el .ttf en base64', () => {
    const js = fs.readFileSync(path.join(RAIZ, 'vendor', 'fuentes', 'NotoSans-Regular.js'), 'utf8');
    assert.equal(/MercaLabFuentePDF = '([^']+)'/.exec(js)[1], FUENTE);
  });
});
