// Los textos que describen el excedente del productor dicen la verdad.
//
// Tras corregir el EP con c > 0, la fórmula impresa bajo los resultados seguía
// diciendo «EP = ½·(P* − max(0,−C/D))·Q*», que con C = 10 da 2.000 y contradecía
// el 2.125 que la propia página mostraba. Estas pruebas fijan que el texto y la
// cifra no puedan volver a separarse.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const M = require('../shared/mercalab-model.js');
const { abrirMercaLab, RAIZ } = require('./helpers/dom.js');
const { leerCifra } = require('./helpers/cifras.js');

async function conRectas(rectas, prefijo = 'exc') {
  const ml = await abrirMercaLab({ silenciar: true });
  for (const k of ['A', 'B', 'C', 'D']) {
    const el = ml.document.getElementById(`${prefijo}_${k}`);
    el.value = String(rectas[k]);
    el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
  }
  return ml;
}

const texto = (ml, id) =>
  ml.document.getElementById(id).textContent.replace(/\s+/g, ' ').trim();

/**
 * Del texto «… = 2.125 (trapecio…)» extrae el resultado.
 * Primero se quita el paréntesis explicativo del final, porque en la rama del
 * triángulo termina en «Ps_min = −C/D = 15» y ese 15 no es el resultado.
 */
function ultimoIgual(fragmento) {
  const sinNota = String(fragmento).replace(/\s*\([^()]*\)\s*$/, '');
  const nums = sinNota.match(/=\s*(-?[\d.,]*\d)/g) || [];
  if (!nums.length) return NaN;
  return leerCifra(nums[nums.length - 1].replace(/=\s*/, ''));
}

/** Aísla el trozo de la nota que habla del EP. */
function trozoEP(nota) {
  const partes = nota.split('|').map((s) => s.trim());
  return partes.find((s) => s.startsWith('EP')) || '';
}

describe('la fórmula mostrada da el mismo número que la cifra', () => {
  const CASOS = [
    { nombre: 'c > 0 · el caso del encargo', A: 260, B: 4, C: 10, D: 6, forma: 'trapecio' },
    { nombre: 'c < 0', A: 120, B: 1, C: -30, D: 2, forma: 'triángulo' },
    { nombre: 'ruta 5 del Anexo A', A: 1080, B: 40, C: -720, D: 80, forma: 'triángulo' },
    { nombre: 'c > 0 grande', A: 500, B: 5, C: 50, D: 5, forma: 'trapecio' },
    { nombre: 'c = 0 · límite', A: 260, B: 4, C: 0, D: 6, forma: 'triángulo' },
  ];

  for (const caso of CASOS) {
    test(`Excedentes · ${caso.nombre} (A=${caso.A} B=${caso.B} C=${caso.C} D=${caso.D})`, async () => {
      const ml = await conRectas(caso);
      try {
        const nota = texto(ml, 'excFormula');
        const mostradoEP = leerCifra(texto(ml, 'excEP'));
        const mostradoEC = leerCifra(texto(ml, 'excEC'));
        const mostradoBT = leerCifra(texto(ml, 'excBT'));

        // 1 · El número con el que cierra la fórmula del EP es el que se muestra.
        const delTextoEP = ultimoIgual(trozoEP(nota));
        assert.ok(
          Math.abs(delTextoEP - mostradoEP) < 0.01,
          `la fórmula termina en ${delTextoEP} pero la cifra dice ${mostradoEP}.\n  nota: ${nota}`,
        );

        // 2 · Y coincide con el modelo.
        const delModelo = M.excedentes({ a: caso.A, b: caso.B, c: caso.C, d: caso.D });
        assert.ok(Math.abs(delModelo.EP - mostradoEP) < 0.01,
          `modelo ${delModelo.EP} vs cifra ${mostradoEP}`);

        // 3 · La nota nombra la forma correcta del área.
        assert.match(nota, new RegExp(caso.forma),
          `con C = ${caso.C} el área es un ${caso.forma}; la nota dice: ${nota}`);

        // 4 · Ya no aparece max(0,−C/D) en ninguna parte de la nota.
        assert.equal(/max\(0/.test(nota), false,
          `la nota sigue usando max(0,−C/D): ${nota}`);

        // 5 · El EC y el BT también cierran.
        const trozoEC = nota.split('|').map((s) => s.trim()).find((s) => s.startsWith('EC'));
        assert.ok(Math.abs(ultimoIgual(trozoEC) - mostradoEC) < 0.01,
          `EC: la fórmula da ${ultimoIgual(trozoEC)} y la cifra ${mostradoEC}`);
        const trozoBT = nota.split('|').map((s) => s.trim()).find((s) => s.startsWith('BT'));
        assert.ok(Math.abs(ultimoIgual(trozoBT) - mostradoBT) < 0.01,
          `BT: la fórmula da ${ultimoIgual(trozoBT)} y la cifra ${mostradoBT}`);
      } finally {
        ml.cerrar();
      }
    });
  }

  test('con C = 10 la fórmula del trapecio es la que se imprime, no la del triángulo', async () => {
    const ml = await conRectas({ A: 260, B: 4, C: 10, D: 6 });
    try {
      const nota = texto(ml, 'excFormula');
      // Lo que debe decir: ½·P*·(C + Q*) = ½·25·(10 + 160) = 2.125
      assert.match(nota, /EP = ½·P\*·\(C \+ Q\*\)/);
      assert.match(nota, /½·25·\(10 \+ 160\) = 2\.125/);
      assert.match(nota, /a precio cero ya se ofrecen 10 unidades/);
      // Lo que NO debe decir: el triángulo, que daría 2.000 (con punto de miles
      // desde la v1.2.0; se busca también sin él, por si volviera el formato antiguo).
      assert.equal(/2\.?000/.test(nota), false, `la nota menciona 2.000: ${nota}`);
      assert.equal(/Ps_min/.test(nota), false,
        `con C > 0 la nota no debe hablar de Ps_min: ${nota}`);
    } finally {
      ml.cerrar();
    }
  });

  test('el Simulador imprime la misma nota, también con C > 0', async () => {
    // Qd = 260 − 4P, Qo = 10 + 6P en los parámetros nativos del Simulador.
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const set = (id, v) => {
        const el = ml.document.getElementById(id);
        el.value = String(v);
        el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
      };
      for (const [k, v] of Object.entries({
        a0: 260, a1: -4, a2: 0, a3: 0, a4: 0, a5: 0, Y: 0, Ps: 0, Pc: 0, Exp: 0,
        b0: 10, b1: 6, b2: 0, b3: 0, b4: 0, Pi: 0, Tec: 0, N: 0,
      })) set('sim_' + k, v);

      assert.equal(texto(ml, 'simEP'), '2.125');
      const nota = texto(ml, 'simFormula');
      assert.match(nota, /½·25·\(10 \+ 160\) = 2\.125/);
      assert.equal(/max\(0/.test(nota), false);
    } finally {
      ml.cerrar();
    }
  });
});

describe('los textos ya no llaman triángulo al área del EP', () => {
  test('la leyenda dice «área», no «triángulo»', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const leyenda = texto(ml, 'excLegend');
      assert.match(leyenda, /EC \(área azul\)/);
      assert.match(leyenda, /EP \(área verde\)/);
      assert.equal(/triángulo/i.test(leyenda), false, leyenda);
    } finally {
      ml.cerrar();
    }
  });

  test('la nota al pie explica los dos casos', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const pie = texto(ml, 'excFooter');
      assert.match(pie, /El área azul es el excedente del consumidor/);
      assert.match(pie, /trapecio/);
      assert.match(pie, /quiebre en \(C, 0\)/);
    } finally {
      ml.cerrar();
    }
  });

  test('el bloque «Concepto» da las dos ramas y no usa max(0,−C/D)', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      const concepto = texto(ml, 'excConceptoEP');
      assert.match(concepto, /C ≤ 0/);
      assert.match(concepto, /C > 0/);
      assert.match(concepto, /trapecio/);
      assert.match(concepto, /EP = ½·P\*·\(C \+ Q\*\)/);
      assert.equal(/max\(0/.test(concepto), false, concepto);
    } finally {
      ml.cerrar();
    }
  });

  test('en todo index.html no queda ningún max(0,−C/D) en texto visible', () => {
    const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
    // Se excluyen las líneas de código y los comentarios: Math.max(0,-C/D) es
    // legítimo como rótulo de dominio del eje, y los comentarios explican el
    // arreglo. Lo que no puede quedar es la fórmula del EP en prosa.
    const sospechosas = html.split('\n')
      .map((linea, i) => [i + 1, linea])
      .filter(([, l]) => /max\(0, ?−C\/D\)/.test(l))
      .filter(([, l]) => !/^\s*(\/\/|\*)/.test(l));
    assert.deepEqual(sospechosas, [],
      'quedan fórmulas del EP con max(0,−C/D) en texto visible:\n' +
      sospechosas.map(([n, l]) => `  línea ${n}: ${l.trim()}`).join('\n'));
  });
});
