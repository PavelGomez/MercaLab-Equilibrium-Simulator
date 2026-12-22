// Sin desborde horizontal a 360 y 375 px (§7.6.3, etapa 4).
//
// jsdom no calcula el diseño, así que esta prueba revisa lo declarado: lo que
// en un navegador real hizo desbordar MercaLab (medido en Chrome a 360 y
// 375 px el 19-12-2026) y la forma en que se contuvo.
//   1. Cada hijo de una cuadrícula puede achicarse (min-width:0); si no, la
//      columna crece hasta el ancho de su contenido más ancho.
//   2. Cada tabla y cada <pre> se desplaza dentro de su contenedor.
//   3. Ningún ancho fijo pasa de 328 px (360 − 2 × 16) sin una regla para
//      pantallas angostas que lo reemplace.
//   4. Los gráficos se escalan al ancho.

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { abrirMercaLab } = require('./helpers/dom.js');
const { abrirTrayectoria } = require('./helpers/trayectoria.js');

const RAIZ = path.join(__dirname, '..');
const ANCHO_UTIL = 360 - 2 * 16;
const DESLIZA = '.tabla-desliza, .elec-tabla, .tramos-tabla-wrap, .ml-cadenas__rep';

/** Reglas CSS de los <style> de la página, con la media que las contiene. */
function reglasCSS(archivo) {
  const html = fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const reglas = []; const pila = []; const re = /([^{}]+)\{|\}/g; let m;
  while ((m = re.exec(css))) {
    if (m[0] === '}') {
      const tope = pila.pop();
      if (tope && !tope.media) {
        reglas.push({
          selectores: tope.sel.split(',').map((s) => s.trim().replace(/\s+/g, ' ')),
          cuerpo: css.slice(tope.ini, m.index),
          media: pila.filter((p) => p.media).map((p) => p.sel).join(' '),
        });
      }
      continue;
    }
    const sel = m[1].trim();
    pila.push({ sel, media: sel.startsWith('@'), ini: re.lastIndex });
  }
  return reglas;
}
const declara = (r, prop, patron) => new RegExp('(?:^|[;{\\s])' + prop + '\\s*:\\s*' + patron).test(r.cuerpo);
const conSelector = (reglas, sel) => reglas.filter((r) => r.selectores.includes(sel));

function cuadriculasSinMinimo(reglas, documento) {
  const faltan = [];
  for (const r of reglas.filter((x) => declara(x, 'display', '(inline-)?grid'))) {
    for (const sel of r.selectores) {
      let usado; try { usado = documento.querySelector(sel); } catch { usado = null; }
      if (!usado) continue;
      const cubierto = conSelector(reglas, sel + ' > *').some((x) => declara(x, 'min-width', '0'));
      if (!cubierto) faltan.push(sel);
    }
  }
  return faltan;
}

/** Ancho mínimo en px que exige la declaración; en una cuadrícula, la suma de
    sus columnas (repeat(n, …) cuenta n veces; auto-fit y auto-fill, una). */
function minimoPx(prop, valor) {
  let v = valor.replace(/min\(\s*100%\s*,[^)]*\)/g, '0px');
  const px = (t) => { const m = t.match(/^\s*(?:minmax\(\s*)?(\d+(?:\.\d+)?)px/); return m ? +m[1] : 0; };
  if (prop !== 'grid-template-columns') return Math.max(0, ...[...v.matchAll(/(\d+(?:\.\d+)?)px/g)].map((n) => +n[1]));
  let total = 0;
  v = v.replace(/repeat\(\s*(\d+|auto-fit|auto-fill)\s*,\s*((?:[^()]|\([^()]*\))+)\)/g, (_, n, pista) => {
    total += (/^\d+$/.test(n) ? +n : 1) * px(pista); return '';
  });
  for (const pista of v.match(/minmax\([^)]*\)|\S+/g) || []) total += px(pista);
  return total;
}

function anchosFijos(reglas, documento) {
  const usado = (sel) => { try { return !!documento.querySelector(sel.replace(/::?[a-z-]+(\([^)]*\))?/g, '')); } catch { return true; } };
  const fuera = [];
  for (const r of reglas) {
    if (/min-width/.test(r.media)) continue; // solo aplica en pantallas anchas
    for (const [, prop, valor] of r.cuerpo.matchAll(/(?:^|[;{\s])(width|min-width|flex-basis|grid-template-columns)\s*:\s*([^;]+)/g)) {
      if (minimoPx(prop, valor) <= ANCHO_UTIL) continue;
      if (!r.selectores.some(usado)) continue;
      const reemplazo = r.selectores.filter(usado).every((sel) => reglas.some((x) => x !== r && /max-width/.test(x.media) && x.selectores.includes(sel) && declara(x, prop, '')));
      if (!reemplazo) fuera.push(r.selectores.join(', ') + ' { ' + prop + ': ' + valor.trim() + ' }');
    }
  }
  return fuera;
}

describe('desborde · MercaLab', () => {
  const reglas = reglasCSS('index.html');
  let ml;
  before(async () => {
    ml = await abrirMercaLab({ silenciar: true });
    const w = ml.window;
    // Que se dibuje todo lo que crea tablas o gráficos al abrir su pestaña.
    for (const id of ['eleccion', 'asignacion', 'flujo', 'simulador', 'comparador', 'excedentes', 'intervenciones', 'externalidades', 'empresa', 'ventaja', 'comercio', 'casos', 'marco-teorico', 'cadenas']) w.activateTab(id);
    const dP = ml.document.getElementById('sim_tramDP');
    dP.value = '5'; dP.dispatchEvent(new w.Event('input', { bubbles: true }));
    ml.document.querySelectorAll('details').forEach((d) => { d.open = true; });
  });
  after(() => ml && ml.cerrar());

  test('la página declara el ancho del dispositivo', () => {
    assert.ok(ml.document.querySelector('meta[name="viewport"][content*="width=device-width"]'));
  });

  test('cada hijo de una cuadrícula en uso puede achicarse (min-width:0)', () => {
    assert.deepEqual(cuadriculasSinMinimo(reglas, ml.document), []);
  });

  test('lo que el código oculta no se ve, aunque su clase declare display', () => {
    const r = conSelector(reglas.filter((x) => !x.media), '[hidden]');
    assert.ok(r.some((x) => declara(x, 'display', 'none\\s*!important')));
  });

  test('los menús de los laboratorios respetan el alto de los campos en Safari', () => {
    const r = conSelector(reglas.filter((x) => !x.media), '.lab-campos select');
    assert.ok(r.some((x) => declara(x, 'min-height', '40px')));
    assert.ok(r.some((x) => declara(x, '-webkit-appearance', 'none')), 'con su aspecto propio, Safari ignora el alto');
  });

  test('en escritorio los paneles tampoco pasan del ancho de la pantalla', () => {
    const siempre = reglas.filter((r) => !r.media);
    for (const sel of ['.grid > *', '#comercio .grid > *', '.abcd-grid > *']) {
      assert.ok(conSelector(siempre, sel).some((r) => declara(r, 'min-width', '0')), sel + ' sin límite de ancho');
    }
  });

  test('cada tabla se desplaza dentro de su contenedor', () => {
    const tablas = [...ml.document.querySelectorAll('table')];
    assert.ok(tablas.length >= 20, 'hay ' + tablas.length + ' tablas');
    const sueltas = tablas.filter((t) => !t.closest(DESLIZA)).map((t) => t.id || t.className || t.closest('[id]').id);
    assert.deepEqual(sueltas, []);
    for (const clase of DESLIZA.split(', ')) {
      assert.ok(conSelector(reglas, clase).some((r) => declara(r, 'overflow-x', 'auto')), clase + ' con overflow-x:auto');
    }
  });

  test('cada <pre> se desplaza dentro de su caja', () => {
    const pres = [...ml.document.querySelectorAll('pre')];
    assert.ok(pres.length > 0);
    const sueltos = pres.filter((p) => !/overflow-x\s*:\s*auto/.test(p.getAttribute('style') || '') && !p.closest(DESLIZA));
    assert.equal(sueltos.length, 0);
  });

  test('ningún ancho fijo pasa de 328 px sin regla para pantallas angostas', () => {
    assert.deepEqual(anchosFijos(reglas, ml.document), []);
  });

  test('los gráficos se escalan al ancho', () => {
    assert.ok(conSelector(reglas, 'svg').some((r) => declara(r, 'width', '100%') && declara(r, 'height', 'auto')));
    const fijos = [...ml.document.querySelectorAll('svg')].filter((s) => /(?:^|;)\s*(min-)?width\s*:\s*\d{3,}px/.test(s.getAttribute('style') || ''));
    assert.equal(fijos.length, 0);
  });
});

describe('desborde · Trayectoria', () => {
  const reglas = reglasCSS('intro/index.html');

  test('ancho del dispositivo, cuadrículas y anchos fijos', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: '2027-03-30T10:15:00-03:00' });
    try {
      assert.ok(t.document.querySelector('meta[name="viewport"][content*="width=device-width"]'));
      t.clic('btnDemo');
      t.document.querySelector('#listaCiclos button[data-ciclo="4"]').click();
      assert.deepEqual(cuadriculasSinMinimo(reglas, t.document), []);
      assert.deepEqual(anchosFijos(reglas, t.document), []);
      const tablas = [...t.document.querySelectorAll('table')];
      assert.ok(tablas.length > 0);
      assert.deepEqual(tablas.filter((x) => !x.closest('.desborde')).map((x) => x.className), []);
      assert.ok(conSelector(reglas, '.desborde').some((r) => declara(r, 'overflow-x', 'auto')));
    } finally { t.cerrar(); }
  });
});
