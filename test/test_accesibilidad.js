// Accesibilidad automática (§13): etiquetas, role, aria-live y contraste de la
// paleta, en MercaLab (index.html) y en la Trayectoria (intro/index.html).
//
// No reemplaza la revisión manual con teclado y lector de pantalla, que se
// documenta en el PR tal como la confirme el profesor.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { abrirMercaLab } = require('./helpers/dom.js');
const { abrirTrayectoria } = require('./helpers/trayectoria.js');

const RAIZ = path.join(__dirname, '..');
const HTML_ML = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const HTML_IN = fs.readFileSync(path.join(RAIZ, 'intro', 'index.html'), 'utf8');

// Nombre accesible de un campo. El title solo no cuenta: no todos los
// lectores de pantalla lo leen, y en el teléfono no se ve.
function nombreDeCampo(doc, e) {
  if ((e.getAttribute('aria-label') || '').trim()) return true;
  const ids = (e.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
  if (ids.length && ids.every((i) => doc.getElementById(i) && doc.getElementById(i).textContent.trim())) return true;
  if (e.id && [...doc.querySelectorAll('label')].some((l) => l.htmlFor === e.id && l.textContent.trim())) return true;
  const l = e.closest('label');
  return !!(l && l.textContent.trim());
}
function camposSinNombre(doc) {
  return [...doc.querySelectorAll('input:not([type=hidden]), select, textarea')]
    .filter((e) => !nombreDeCampo(doc, e))
    .map((e) => e.id || e.name || e.outerHTML.slice(0, 60));
}
function enRegionViva(e) {
  return !!e.closest('[aria-live], [role=status], [role=alert]');
}

describe('accesibilidad · MercaLab', () => {
  test('todos los campos tienen etiqueta', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      assert.deepEqual(camposSinNombre(ml.document), []);
      // Ninguna etiqueta apunta a un campo que no existe.
      const huerfanas = [...ml.document.querySelectorAll('label[for]')]
        .filter((l) => !ml.document.getElementById(l.htmlFor)).map((l) => l.htmlFor);
      assert.deepEqual(huerfanas, []);
    } finally { ml.cerrar(); }
  });

  test('cada gráfico SVG tiene role="img" y un nombre, o sale del árbol de accesibilidad', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const malos = [...ml.document.querySelectorAll('svg')].filter((s) => {
        if (s.getAttribute('aria-hidden') === 'true') return false;
        if (s.closest('button, a, summary, [aria-hidden=true]')) return false;   // íconos dentro de un control
        const nombre = s.getAttribute('aria-label') || s.getAttribute('aria-labelledby') || s.querySelector('title');
        return s.getAttribute('role') !== 'img' || !nombre;
      }).map((s) => s.id || s.outerHTML.slice(0, 60));
      assert.deepEqual(malos, []);
    } finally { ml.cerrar(); }
  });

  test('los resultados que cambian están en una región viva', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const RESULTADOS = ['simP', 'simQ', 'cmpDeltaP', 'excEC', 'excEP', 'pregResults', 'impResults', 'ci_kFlow', 'ci_verdict',
        'elecXmax', 'elecLectura', 'asigPstar', 'asigLectura', 'flujoFiltraciones', 'flujoLectura', 'simTramosDIT', 'simTramosLectura',
        'excTramosArco', 'vcLectura', 'insLectura', 'asgLectura', 'apuRes', 'ladoLectura', 'extLectura', 'bpLectura', 'empLectura'];
      const fuera = RESULTADOS.filter((id) => !ml.document.getElementById(id) || !enRegionViva(ml.document.getElementById(id)));
      assert.deepEqual(fuera, []);
      // Todo aviso que la página escribe (.warning con id) se anuncia. La
      // «Sugerencia de uso» del Comparador es texto fijo.
      const avisos = [...ml.document.querySelectorAll('.warning[id]')].filter((e) => !enRegionViva(e)).map((e) => e.id);
      assert.deepEqual(avisos, []);
      // Y el estado de «resuelve primero».
      assert.ok([...ml.document.querySelectorAll('.rp-estado')].every((e) => e.getAttribute('role') === 'status'));
    } finally { ml.cerrar(); }
  });

  test('la navegación por pestañas se puede usar con teclado', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const nav = ml.document.querySelector('nav[aria-label="Secciones de MercaLab"]');
      const botones = [...nav.querySelectorAll('button')];
      assert.ok(botones.length > 0);
      // Son <button> (enfocables y activables con Enter o Espacio) y ninguno sale del orden del tabulador.
      assert.ok(botones.every((b) => b.getAttribute('tabindex') !== '-1'));
      assert.ok([...ml.document.querySelectorAll('[tabindex]')].every((e) => Number(e.getAttribute('tabindex')) <= 0),
        'ningún tabindex positivo altera el orden');
    } finally { ml.cerrar(); }
  });
});

describe('accesibilidad · Trayectoria', () => {
  test('portada, registro y un ciclo abierto: campos con etiqueta y una sola h1 visible', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: '2027-03-30T10:15:00-03:00' });
    try {
      assert.deepEqual(camposSinNombre(t.document), []);
      const h1Visibles = () => [...t.document.querySelectorAll('h1')].filter((h) => !h.closest('[hidden]'));
      assert.equal(h1Visibles().length, 1);
      assert.equal(h1Visibles()[0].textContent, 'Introducción a la Economía · Trayectoria 2027');
      t.clic('btnDemo');
      t.document.querySelector('#listaCiclos button[data-ciclo="4"]').click();
      t.clic('btnLei');
      assert.deepEqual(camposSinNombre(t.document), []);
      assert.equal(h1Visibles().length, 1);
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('el foco se ve: hay un estilo :focus-visible para botones, enlaces y campos', () => {
    assert.match(HTML_IN, /button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible \{ outline:3px solid/);
  });
});

// ── Contraste de la paleta (WCAG 2.1: 4,5:1 para texto) ─────────────────
function lum(hex) {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c) : h.match(/../g);
  const [r, g, b] = v.map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
function variables(html) {
  const raiz = html.match(/:root\s*\{([^}]*)\}/)[1];
  return Object.fromEntries([...raiz.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})/g)].map((m) => [m[1], m[2]]));
}

describe('accesibilidad · contraste de la paleta', () => {
  test('funciones de contraste: negro sobre blanco 21:1', () => {
    assert.equal(Math.round(contraste('#000', '#fff')), 21);
  });

  test('MercaLab: texto de la paleta sobre sus fondos', () => {
    const v = variables(HTML_ML);
    const TEXTO = ['ink', 'muted', 'navy', 'navy-2'];
    const FONDOS = ['bg', 'card', 'soft-blue', 'soft-gold', 'soft-rose', 'soft-green', 'soft-teal'];
    const malos = [];
    for (const t of TEXTO) for (const f of FONDOS) {
      const c = contraste(v[t], v[f]);
      if (c < 4.5) malos.push(`${t} sobre ${f}: ${c.toFixed(2)}`);
    }
    assert.deepEqual(malos, []);
  });

  test('Trayectoria: texto de la paleta sobre sus fondos', () => {
    const v = variables(HTML_IN);
    const malos = [];
    for (const t of ['ink', 'muted', 'navy', 'ok', 'mal', 'aviso']) for (const f of ['bg', 'card', 'suave']) {
      const c = contraste(v[t], v[f]);
      if (c < 4.5) malos.push(`${t} sobre ${f}: ${c.toFixed(2)}`);
    }
    assert.deepEqual(malos, []);
  });

  test('colores sueltos de texto de las fases 0 y 1', () => {
    const PARES = [
      ['#ffffff', '#183153', 'botón principal'],
      ['#183153', '#eaf2ff', 'botón secundario de la Trayectoria'],
      ['#166534', '#ffffff', '«✓ Correcto» de «resuelve primero»'],
      ['#b91c1c', '#ffffff', '«✗ No coincide»'],
      ['#92400e', '#ffffff', 'aviso de «resuelve primero»'],
      ['#183153', '#ffffff', 'rótulos de los gráficos de tramos'],
      ['#0f766e', '#ffffff', 'rótulo P0 en tramos'],
      ['#6d28d9', '#ffffff', 'rótulo P1 en tramos'],
      ['#1f2a37', '#f1f5fb', 'frase de lectura de tramos'],
      ['#1f2a37', '#ecfdf5', '«Esta semana» en la portada'],
      ['#1f2a37', '#fff1f2', 'banda de demostración'],
      ['#555555', '#f4f7fb', 'pie de la Trayectoria'],
      ['#ffffff', '#0f1b2e', 'banda superior de la Trayectoria'],
    ];
    const malos = PARES.filter(([t, f]) => contraste(t, f) < 4.5).map(([t, f, q]) => `${q}: ${contraste(t, f).toFixed(2)}`);
    assert.deepEqual(malos, []);
  });

  test('los colores sueltos de la lista están en el código', () => {
    for (const c of ['#166534', '#b91c1c', '#92400e', '#6d28d9', '#f1f5fb', '#ecfdf5']) {
      assert.ok(HTML_ML.includes(c) || HTML_IN.includes(c), c);
    }
  });
});
