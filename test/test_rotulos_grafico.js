// Los rótulos de los gráficos de política no se enciman (Ciclo 10: con un
// impuesto chico, Pc, P* y Pp quedan a pocos píxeles). jsdom no mide texto:
// el ancho se estima con holgura a partir del número de letras.
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { abrirMercaLab } = require('./helpers/dom.js');

const MERCADOS = [[58, 1, -6, 3], [100, 2, 10, 1], [120, 1, -30, 2], [260, 4, 10, 6]];

function cajas(svg) {
  return [...svg.querySelectorAll('text[style*="font-size:1"]')].filter((t) => !/16px/.test(t.getAttribute('style'))).map((t) => {
    const px = /font-size:(\d+)px/.exec(t.getAttribute('style'))[1] * 1;
    const ancho = t.textContent.length * px * 0.55, x = +t.getAttribute('x'), y = +t.getAttribute('y');
    const ancla = t.getAttribute('text-anchor');
    const x0 = ancla === 'end' ? x - ancho : ancla === 'middle' ? x - ancho / 2 : x;
    return { texto: t.textContent, x0, x1: x0 + ancho, y0: y - px * 0.75, y1: y };
  });
}
// Rótulos sin tamaño declarado en el estilo: se toman 11 px.
function cajasDe(svg, cual) {
  return [...svg.querySelectorAll('text')].filter((t) => cual.test(t.textContent)).map((t) => {
    const ancho = t.textContent.length * 5.5, x = +t.getAttribute('x'), y = +t.getAttribute('y'), a = t.getAttribute('text-anchor');
    const x0 = a === 'end' ? x - ancho : a === 'middle' ? x - ancho / 2 : x;
    return { texto: t.textContent, x0, x1: x0 + ancho, y0: y - 7, y1: y };
  });
}
function encimados(svg) {
  const c = cajas(svg), fuera = [];
  c.forEach((a, i) => c.slice(i + 1).forEach((b) => {
    if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) fuera.push(a.texto + ' / ' + b.texto);
  }));
  return fuera;
}

describe('rótulos del gráfico de impuestos y subsidios', () => {
  let ml;
  before(async () => { ml = await abrirMercaLab({ silenciar: true }); });
  after(() => ml.cerrar && ml.cerrar());
  const poner = (id, v) => { ml.document.getElementById(id).value = String(v); };

  for (const tipo of ['impuesto', 'subsidio']) {
    test(`${tipo}: ningún rótulo tapa a otro`, () => {
      const radios = [...ml.document.querySelectorAll('input[name="impType"]')];
      radios.forEach((x) => { x.checked = (x.value === 'sub') === (tipo === 'subsidio'); });
      const vistos = new Set();
      for (const [a, b, c, d] of MERCADOS) for (const t of [0.5, 2, 6, 15]) {
        poner('imp_A', a); poner('imp_B', b); poner('imp_C', c); poner('imp_D', d); poner('imp_amount', t);
        ml.document.getElementById('imp_amount').dispatchEvent(new ml.window.Event('input', { bubbles: true }));
        const svg = ml.document.getElementById('impChart');
        assert.ok(cajas(svg).length >= 10, 'el gráfico tiene sus rótulos');
        assert.deepEqual(encimados(svg), [], `mercado ${[a, b, c, d]}, monto ${t}`);
        vistos.add(svg.innerHTML);
      }
      assert.equal(vistos.size, MERCADOS.length * 4, 'cada caso dibuja un gráfico distinto');
    });
  }

  test('«¿A quién le cobra la ley?»: ninguna curva pasa por los rótulos Pc y Pp', () => {
    const casos = new Set();
    for (const recae of ['vendedores', 'compradores']) for (const tipo of ['tax', 'sub']) {
      ml.document.getElementById('lado_recae').value = recae;
      ml.document.querySelectorAll('input[name="impType"]').forEach((x) => { x.checked = (x.value === 'sub') === (tipo === 'sub'); });
      for (const [a, b, c, d] of MERCADOS) for (const t of [0.5, 2, 6, 15]) {
        poner('imp_A', a); poner('imp_B', b); poner('imp_C', c); poner('imp_D', d); poner('imp_amount', t);
        ml.document.getElementById('imp_amount').dispatchEvent(new ml.window.Event('input', { bubbles: true }));
        const svg = ml.document.getElementById('ladoChart');
        casos.add(svg.innerHTML);
        const rot = [...svg.querySelectorAll('text')].filter((x) => /^P[cp] = /.test(x.textContent));
        assert.equal(rot.length, 2);
        for (const r of rot) {
          const x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = r.textContent.length * 13 * 0.55;
          for (const l of svg.querySelectorAll('polyline')) {
            const [p, q] = l.getAttribute('points').split(' ').map((v) => v.split(',').map(Number));
            for (let k = 0; k <= 400; k++) {
              const px = p[0] + (q[0] - p[0]) * k / 400, py = p[1] + (q[1] - p[1]) * k / 400;
              assert.ok(!(px > x && px < x + w && py > y - 10 && py < y), `${r.textContent} · ${[a, b, c, d]} · ${tipo} ${t} · ${recae}`);
            }
          }
        }
      }
    }
    assert.equal(casos.size, 4 * MERCADOS.length * 4);
  });

  test('precio regulado en miles: ningún rótulo se sale ni tapa el título del eje', () => {
    const v = { preg_A: 10000, preg_B: 0.5, preg_C: -1500, preg_D: 0.75, preg_Preg: 5000 };
    ml.document.querySelectorAll('input[name="pregType"]').forEach((x) => { x.checked = x.value === 'max'; });
    Object.keys(v).forEach((k) => poner(k, v[k]));
    ml.document.getElementById('preg_Preg').dispatchEvent(new ml.window.Event('input', { bubbles: true }));
    const svg = ml.document.getElementById('pregChart');
    const c = cajas(svg);
    assert.ok(c.some((x) => x.texto === 'Pd(Qo)=15.500'), c.map((x) => x.texto).join(' · '));
    for (const x of c) assert.ok(x.x0 >= 20 && x.x1 <= 760, x.texto + ' se sale');
    assert.deepEqual(encimados(svg), []);
  });

  test('la oferta no sube en vertical por el borde derecho', () => {
    poner('imp_A', 58); poner('imp_B', 1); poner('imp_C', -6); poner('imp_D', 3); poner('imp_amount', 2);
    ml.document.getElementById('imp_amount').dispatchEvent(new ml.window.Event('input', { bubbles: true }));
    const oferta = ml.document.querySelectorAll('#impChart polyline')[1].getAttribute('points').split(' ');
    assert.ok(oferta.filter((p) => Math.abs(p.split(',')[0] - 736) < 1e-6).length <= 1);
  });
});

describe('rótulos de aranceles y de efectos sobre terceros', () => {
  let ml;
  before(async () => { ml = await abrirMercaLab({ silenciar: true }); });
  after(() => ml.cerrar && ml.cerrar());

  test('aranceles: nada se encima, nada tapa un punto y las cantidades van en orden', () => {
    const el = (id) => ml.document.getElementById(id), vistos = new Set();
    const PEN = [[60, 1, 10, 1], [300, 10, 60, 5], [200, 0.5, 40, 0.5], [12000, 3, 1500, 2]];
    for (const [A, B, C, D] of PEN) for (const f of [0.6, 0.86, 0.94, 1.3]) for (const g of [0, 0.03, 0.09, 0.3]) {
      const pe = (A * D + B * C) / (B + D);
      Object.entries({ A, B, C, D, Pw: +(pe * f).toPrecision(4), t: +(pe * g).toPrecision(3) }).forEach(([k, v]) => { el('ci_' + k).value = String(v); });
      el('ci_t').dispatchEvent(new ml.window.Event('input', { bubbles: true }));
      const svg = el('ci_chart').querySelector('svg'), caso = `${[A, B, C, D]} · Pw ${f} · t ${g}`;
      vistos.add(svg.innerHTML);
      assert.deepEqual(encimados(svg), [], caso);
      const c = cajas(svg);
      svg.querySelectorAll('circle').forEach((p) => { const x = +p.getAttribute('cx'), y = +p.getAttribute('cy');
        assert.deepEqual(c.filter((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1).map((r) => r.texto), [], caso + ': punto tapado'); });
      const q = c.filter((r) => /^Q\S+=/.test(r.texto)).sort((a, b) => a.x0 - b.x0).map((r) => +r.texto.split('=')[1].replace(/\./g, '').replace(',', '.'));
      assert.deepEqual(q, q.slice().sort((a, b) => a - b), caso + ': orden de las cantidades');
    }
    assert.ok(vistos.size > 40, 'los casos dibujan gráficos distintos');
  });

  test('efectos sobre terceros: ninguna curva cruza «Mercado» ni «Eficiente»', () => {
    const el = (id) => ml.document.getElementById(id);
    let n = 0;
    for (const efecto of ['dano', 'beneficio']) for (const e of [2, 10, 25]) {
      el('ext_efecto').value = efecto; el('ext_e').value = String(e);
      el('ext_efecto').dispatchEvent(new ml.window.Event('change', { bubbles: true }));
      el('ext_e').dispatchEvent(new ml.window.Event('input', { bubbles: true }));
      const svg = el('extChart');
      const rot = cajasDe(svg, /^(Mercado|Eficiente)$/);
      assert.equal(rot.length, 2);
      svg.querySelectorAll('polyline').forEach((p) => {
        const z = p.getAttribute('points').trim().split(/\s+/).map((k) => k.split(',').map(Number));
        for (let i = 1; i < z.length; i++) for (let k = 0; k <= 200; k++) {
          const x = z[i - 1][0] + (z[i][0] - z[i - 1][0]) * k / 200, y = z[i - 1][1] + (z[i][1] - z[i - 1][1]) * k / 200;
          n++;
          assert.ok(!rot.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1), `${efecto} ${e}: una curva cruza un rótulo`);
        }
      });
    }
    assert.ok(n > 1000, 'se recorrieron las curvas');
  });

  test('sin efecto sobre terceros, la pérdida del impuesto se dice una vez', () => {
    const el = (id) => ml.document.getElementById(id);
    ml.window.location.hash = '#/externalidades?a=100&b=1&c=-20&d=1&efecto=dano&e=0&medida=impuesto&monto=10';
    ml.window.dispatchEvent(new ml.window.Event('hashchange'));
    assert.equal(el('extLectura').textContent, 'Sin efecto sobre terceros, el mercado ya llega a la cantidad eficiente: 40. El impuesto lleva a 35 y el bienestar empeora 25. La recaudación de 350 cambia de manos: no es una mejora.');
    el('ext_e').value = '4'; el('ext_e').dispatchEvent(new ml.window.Event('input', { bubbles: true }));
    assert.match(el('extLectura').textContent, /todavía se pierden/);
  });

  test('en Comercio, los paneles de una cuadrícula empiezan a la misma altura', () => {
    const [izq, der] = ml.document.querySelectorAll('#ins-panel > .grid > .card');
    assert.equal(ml.window.getComputedStyle(der).marginTop.replace('px', ''), '0');
    assert.ok(['', '0px', '0'].includes(ml.window.getComputedStyle(izq).marginTop));
  });
});
