// Pruebas del modelo compartido (§5.4 del encargo). Sin DOM.
//
// El par en Python (tools/consolidador/tests/test_modelo.py) corre sobre los
// mismos vectores y llega en la fase 2a.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const M = require('../shared/mercalab-model.js');
const Areas = require('../shared/mercalab-areas.js');

const TOL = 1e-9;
const cerca = (x, y, tol = TOL) =>
  Math.abs(x - y) <= tol * Math.max(1, Math.abs(x), Math.abs(y));

function igual(real, esperado, mensaje, tol = TOL) {
  assert.ok(
    cerca(real, esperado, tol),
    `${mensaje}: se esperaba ${esperado} y se obtuvo ${real}`,
  );
}

describe('equilibrio', () => {
  test('caso de referencia Qd = 120 − P, Qo = −30 + 2P', () => {
    const r = M.equilibrio({ a: 120, b: 1, c: -30, d: 2 });
    assert.equal(r.ok, true);
    igual(r.P, 50, 'P*');
    igual(r.Q, 70, 'Q*');
    igual(r.Pmax, 120, 'Pmax = a/b');
    igual(r.Pmin, 15, 'Pmin = −c/d');
  });

  test('Pmin negativo cuando c > 0', () => {
    const r = M.equilibrio({ a: 260, b: 4, c: 10, d: 6 });
    igual(r.P, 25, 'P*');
    igual(r.Q, 160, 'Q*');
    igual(r.Pmin, -10 / 6, 'Pmin = −c/d es negativo');
  });

  test('rechaza pendientes inválidas con un motivo en español', () => {
    for (const [rectas, fragmento] of [
      [{ a: 120, b: 0, c: -30, d: 2 }, 'pendiente b'],
      [{ a: 120, b: 1, c: -30, d: -2 }, 'pendiente d'],
      [{ a: 120, b: 1, c: -30 }, 'parámetro d'],
      [{ a: 120, b: 1, c: NaN, d: 2 }, 'parámetro c'],
    ]) {
      const r = M.equilibrio(rectas);
      assert.equal(r.ok, false, `debía rechazar ${JSON.stringify(rectas)}`);
      assert.match(r.motivo, new RegExp(fragmento));
      assert.equal(typeof r.motivo, 'string');
    }
  });

  test('no lanza nunca, ni con basura', () => {
    for (const basura of [null, undefined, 42, 'hola', {}, []]) {
      assert.doesNotThrow(() => M.equilibrio(basura));
      assert.equal(M.equilibrio(basura).ok, false);
    }
  });
});

describe('excedentes', () => {
  test('CASO OBLIGATORIO §5.3 · Qd = 260 − 4P, Qo = 10 + 6P → EC 3.200, EP 2.125', () => {
    const r = M.excedentes({ a: 260, b: 4, c: 10, d: 6 });
    assert.equal(r.ok, true);
    igual(r.P, 25, 'P*');
    igual(r.Q, 160, 'Q*');
    igual(r.EC, 3200, 'EC');
    igual(r.EP, 2125, 'EP (trapecio; el cálculo anterior daba 2.000)');
    igual(r.BT, 5325, 'BT');
  });

  test('trapecio: con c > 0 y Q sobre la oferta, EP = ½·P·(c + Q)', () => {
    const casos = [
      { a: 260, b: 4, c: 10, d: 6 },
      { a: 500, b: 5, c: 50, d: 5 },
      { a: 1000, b: 10, c: 200, d: 20 },
      { a: 80, b: 2, c: 1, d: 1 },
    ];
    for (const r of casos) {
      const eq = M.equilibrio(r);
      const e = M.excedentes(r);
      igual(e.EP, 0.5 * eq.P * (r.c + eq.Q), `EP trapecio en ${JSON.stringify(r)}`);
    }
  });

  test('triángulo: con c ≤ 0, EP = ½·(P − Pmin)·Q', () => {
    const casos = [
      { a: 120, b: 1, c: -30, d: 2 },
      { a: 1080, b: 40, c: -720, d: 80 },
      { a: 260, b: 4, c: 0, d: 6 },
      { a: 50, b: 1, c: -10, d: 1 },
    ];
    for (const r of casos) {
      const eq = M.equilibrio(r);
      const e = M.excedentes(r);
      igual(e.EP, 0.5 * (eq.P - eq.Pmin) * eq.Q, `EP triángulo en ${JSON.stringify(r)}`);
    }
  });

  test('rectángulo: si c ≥ Q, todo el tramo tiene costo marginal cero y EP = P·Q', () => {
    // Oferta muy desplazada: a precio de equilibrio, Q < c es imposible en
    // equilibrio, así que se fuerza con un precio y una cantidad explícitos.
    const r = { a: 260, b: 4, c: 100, d: 6 };
    const e = M.excedentes(r, 10, 50); // Q = 50 < c = 100
    assert.equal(e.ok, true);
    igual(e.EP, 10 * 50, 'EP rectángulo');
  });

  test('ruta 5 del Anexo A · Qd = 1.080 − 40P, Qo = −720 + 80P', () => {
    const base = { a: 1080, b: 40, c: -720, d: 80 };
    const e0 = M.excedentes(base);
    igual(e0.P, 15, 'P*');
    igual(e0.Q, 480, 'Q*');
    igual(e0.EC, 2880, 'EC0');
    igual(e0.EP, 1440, 'EP0');

    // La baja de costos sube c en (b + d)·m con m = 2 → c1 = −720 + 240 = −480
    const post = { a: 1080, b: 40, c: -480, d: 80 };
    const e1 = M.excedentes(post);
    igual(e1.P, 13, 'P1');
    igual(e1.Q, 560, 'Q1');
    igual(e1.EC, 3920, 'EC1');
    igual(e1.EP, 1960, 'EP1');
  });

  test('precio y cantidad explícitos distintos del equilibrio (precio regulado)', () => {
    const r = { a: 120, b: 1, c: -30, d: 2 };
    // Precio máximo 40 < P* = 50: se transa lo que se ofrece, Qo(40) = 50.
    const e = M.excedentes(r, 40, 50);
    assert.equal(e.ok, true);
    igual(e.Q, 50, 'cantidad transada');
    // EC = ∫₀^50 [(120 − q)/1 − 40] dq = 80·50 − 50²/2 = 4000 − 1250
    igual(e.EC, 2750, 'EC bajo precio máximo');
    // EP = ½·(40 − 15)·50
    igual(e.EP, 625, 'EP bajo precio máximo');
  });

  test('rechaza una cantidad que no cabe en el mercado a ese precio', () => {
    const r = { a: 120, b: 1, c: -30, d: 2 };
    const demasiada = M.excedentes(r, 50, 200);
    assert.equal(demasiada.ok, false);
    assert.match(demasiada.motivo, /demanda|ofrece/);

    const negativa = M.excedentes(r, 50, -1);
    assert.equal(negativa.ok, false);

    const precioNegativo = M.excedentes(r, -5);
    assert.equal(precioNegativo.ok, false);
    assert.match(precioNegativo.motivo, /negativo/);
  });
});

describe('áreas: shoelace sobre los vértices que se dibujan', () => {
  // Regla 5 del encargo y criterio de aceptación 4.
  const casos = [
    { a: 260, b: 4, c: 10, d: 6 },      // trapecio, c > 0
    { a: 120, b: 1, c: -30, d: 2 },     // triángulo, c < 0
    { a: 1080, b: 40, c: -720, d: 80 }, // ruta 5
    { a: 500, b: 5, c: 50, d: 5 },      // trapecio
    { a: 260, b: 4, c: 0, d: 6 },       // caso límite c = 0
  ];

  for (const r of casos) {
    test(`EC y EP coinciden con su polígono · ${JSON.stringify(r)}`, () => {
      const e = M.excedentes(r);
      const ec = Areas.concuerda(e.EC, e.poligonoEC);
      const ep = Areas.concuerda(e.EP, e.poligonoEP);
      assert.ok(ec.ok, `EC ${e.EC} vs polígono ${ec.areaPoligono} (error ${ec.errorRelativo})`);
      assert.ok(ep.ok, `EP ${e.EP} vs polígono ${ep.areaPoligono} (error ${ep.errorRelativo})`);
    });
  }

  test('el polígono del EP incluye el quiebre en (c, 0) cuando c > 0', () => {
    const e = M.excedentes({ a: 260, b: 4, c: 10, d: 6 });
    const tieneQuiebre = e.poligonoEP.some(
      ([q, p]) => Math.abs(q - 10) < 1e-9 && Math.abs(p) < 1e-9,
    );
    assert.ok(tieneQuiebre, `falta el vértice (10, 0) en ${JSON.stringify(e.poligonoEP)}`);
  });

  test('con c < 0 el polígono del EP arranca en (0, Pmin), no en (0, 0)', () => {
    const e = M.excedentes({ a: 120, b: 1, c: -30, d: 2 });
    const tieneCero = e.poligonoEP.some(([q, p]) => Math.abs(q) < 1e-9 && Math.abs(p) < 1e-9);
    assert.equal(tieneCero, false, 'no debe haber vértice en el origen');
    const arranca = e.poligonoEP.some(([q, p]) => Math.abs(q) < 1e-9 && Math.abs(p - 15) < 1e-9);
    assert.ok(arranca, `falta el vértice (0, 15) en ${JSON.stringify(e.poligonoEP)}`);
  });

  test('shoelace sobre un cuadrado de lado 2 da 4', () => {
    igual(Areas.shoelace([[0, 0], [2, 0], [2, 2], [0, 2]]), 4, 'área del cuadrado');
  });

  test('shoelace no depende de la orientación', () => {
    const horario = [[0, 0], [0, 2], [2, 2], [2, 0]];
    const antihorario = [[0, 0], [2, 0], [2, 2], [0, 2]];
    igual(Areas.shoelace(horario), Areas.shoelace(antihorario), 'orientación');
  });
});

describe('elasticidades', () => {
  test('punto, demanda: ε = −b·P/Qd', () => {
    const r = M.elasticidadPunto({ tipo: 'demanda', a: 3300, b: 30 }, 35);
    assert.equal(r.ok, true);
    igual(r.Q, 2250, 'Q0');
    igual(r.epsilon, -7 / 15, 'ε0 de la ruta 6');
    assert.equal(r.clase, 'inelástica');
  });

  test('punto, oferta: ε = d·P/Qo', () => {
    const r = M.elasticidadPunto({ tipo: 'oferta', c: -30, d: 2 }, 50);
    igual(r.Q, 70, 'Qo');
    igual(r.epsilon, 100 / 70, 'ε oferta');
    assert.equal(r.clase, 'elástica');
  });

  test('indefinida cuando a ese precio no se transa nada', () => {
    const d = M.elasticidadPunto({ tipo: 'demanda', a: 100, b: 1 }, 100);
    assert.equal(d.ok, false);
    assert.match(d.motivo, /no se demanda/);

    const o = M.elasticidadPunto({ tipo: 'oferta', c: -30, d: 2 }, 10);
    assert.equal(o.ok, false);
    assert.match(o.motivo, /no se ofrece/);
  });

  test('arco por el punto medio: ruta 6 → −4/7', () => {
    const r = M.elasticidadArco(35, 2250, 45, 1950);
    assert.equal(r.ok, true);
    igual(r.epsilon, -4 / 7, 'arco');
  });

  test('el arco es simétrico en el orden de los puntos', () => {
    const ida = M.elasticidadArco(35, 2250, 45, 1950);
    const vuelta = M.elasticidadArco(45, 1950, 35, 2250);
    igual(ida.epsilon, vuelta.epsilon, 'simetría del arco');
  });

  test('rechaza dos precios iguales', () => {
    const r = M.elasticidadArco(35, 2250, 35, 2250);
    assert.equal(r.ok, false);
    assert.match(r.motivo, /iguales/);
  });

  test('clasificación en el punto unitario', () => {
    // En P = a/(2b) la elasticidad de la demanda es exactamente −1.
    const r = M.elasticidadPunto({ tipo: 'demanda', a: 3300, b: 30 }, 3300 / 60);
    igual(r.epsilon, -1, 'ε unitaria');
    assert.equal(r.clase, 'unitaria');
  });
});

describe('tramos e ingreso total', () => {
  test('ruta 6 · a = 3.300, b = 30', () => {
    const t = M.tramos({ a: 3300, b: 30 });
    assert.equal(t.ok, true);
    igual(t.Punitario, 55, 'precio de elasticidad unitaria a/(2b)');
    igual(t.Qunitario, 1650, 'cantidad en el punto unitario');
    igual(t.Pmax, 110, 'Pmax');
    assert.deepEqual(t.tramoInelastico, [0, 55]);
    assert.deepEqual(t.tramoElastico, [55, 110]);
  });

  test('el ingreso total es máximo en el punto unitario', () => {
    const curva = { a: 3300, b: 30 };
    const { Punitario } = M.tramos(curva);
    const enElPunto = M.ingresoTotal(curva, Punitario).IT;
    for (const P of [10, 25, 35, 45, 54, 56, 70, 90, 105]) {
      assert.ok(
        M.ingresoTotal(curva, P).IT <= enElPunto + 1e-9,
        `IT(${P}) no debe superar el máximo IT(${Punitario}) = ${enElPunto}`,
      );
    }
  });

  test('ruta 6 · IT0 = 78.750 e IT1 = 87.750', () => {
    const curva = { a: 3300, b: 30 };
    igual(M.ingresoTotal(curva, 35).IT, 78750, 'IT0');
    igual(M.ingresoTotal(curva, 45).IT, 87750, 'IT1');
  });

  test('el ingreso total no es negativo por encima de Pmax', () => {
    const r = M.ingresoTotal({ a: 100, b: 1 }, 150);
    assert.equal(r.ok, true);
    igual(r.IT, 0, 'IT por encima de Pmax');
  });
});

describe('conversión entre la forma directa y la inversa', () => {
  const casos = [
    { a: 260, b: 4, c: 10, d: 6 },
    { a: 120, b: 1, c: -30, d: 2 },
    { a: 1080, b: 40, c: -720, d: 80 },
    { a: 60, b: 1, c: -10, d: 1 },
  ];

  test('ida y vuelta devuelve los mismos parámetros', () => {
    for (const r of casos) {
      const inv = M.aInversa(r);
      assert.equal(inv.ok, true);
      const vuelta = M.aDirecta(inv);
      assert.equal(vuelta.ok, true);
      for (const k of ['a', 'b', 'c', 'd']) {
        igual(vuelta[k], r[k], `${k} tras ida y vuelta de ${JSON.stringify(r)}`);
      }
    }
  });

  test('los valores por defecto de Comercio (A=60, B=1, C=10, D=1)', () => {
    const dir = M.aDirecta({ A: 60, B: 1, C: 10, D: 1 });
    assert.equal(dir.ok, true);
    igual(dir.a, 60, 'a');
    igual(dir.b, 1, 'b');
    igual(dir.c, -10, 'c');
    igual(dir.d, 1, 'd');
    // La pestaña Comercio muestra hoy «Autarquía: P* = 35,0 · Q* = 25,0»
    // (60 − Q = 10 + Q → Q* = 25, P* = 35). El modelo debe reproducirlo.
    const eq = M.equilibrio(dir);
    igual(eq.P, 35, 'P* desde la forma inversa');
    igual(eq.Q, 25, 'Q* desde la forma inversa');
  });

  test('las dos formas dan el mismo equilibrio', () => {
    for (const r of casos) {
      const inv = M.aInversa(r);
      // Forma inversa: P = A' − B'·Q = C' + D'·Q  →  Q = (A' − C')/(B' + D')
      const Q = (inv.A - inv.C) / (inv.B + inv.D);
      const P = inv.A - inv.B * Q;
      const eq = M.equilibrio(r);
      igual(P, eq.P, `P* en ${JSON.stringify(r)}`);
      igual(Q, eq.Q, `Q* en ${JSON.stringify(r)}`);
    }
  });

  test('rechaza pendientes inválidas en la forma inversa', () => {
    assert.equal(M.aDirecta({ A: 60, B: 0, C: 10, D: 1 }).ok, false);
    assert.equal(M.aDirecta({ A: 60, B: 1, C: 10, D: 0 }).ok, false);
    assert.equal(M.aDirecta(null).ok, false);
  });
});
