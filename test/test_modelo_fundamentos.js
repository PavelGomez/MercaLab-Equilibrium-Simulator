// Modelo compartido · Fundamentos: fpp (L1), asignacion (L2), flujoCircular y
// recorridoSueldo (L3). Secciones 6.1 a 6.3 del encargo.
//
// Además de las calibraciones del encargo, cada combinación de parámetros de
// los Ciclos 1 y 2 se compara con las respuestas exactas de la Trayectoria
// (intro/rutas-ciclos.js, que reproduce el Anexo B).

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const M = require('../shared/mercalab-model.js');
const R = require('../intro/rutas-ciclos.js');

const cerca = (x, y, msg) => assert.ok(Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y)), `${msg}: ${x} ≠ ${y}`);
const v = (f) => f.valor();

function cadaCombinacion(ciclo, fn) {
  const { listas, orden } = R.INTRO_ROUTES[ciclo].parametros;
  let combos = [{}];
  for (const k of orden) combos = combos.flatMap((p) => listas[k].map((x) => ({ ...p, [k]: x })));
  combos.forEach((p) => fn(p, R.INTRO_ROUTES[ciclo].derivar(p)));
  return combos.length;
}

describe('fpp · L1 Elección', () => {
  test('calibración del Ciclo 1: Horno de Barrio', () => {
    const f = M.fpp({ recursos: [{ H: 42, e: 30, p: 120 }], pedido: { dY: 240 }, margenes: { mX: 700, mY: 250 } });
    assert.equal(f.ok, true);
    assert.equal(f.Ymax, 5040);      // P = 5.040 − 4E
    assert.equal(f.Xmax, 1260);
    assert.equal(f.tramos.length, 1);
    assert.equal(f.tramos[0].r, 4);
    assert.equal(f.pedido.dX, -60);
    assert.equal(f.pedido.umbralMY, 175);
    assert.equal(f.pedido.decision, 'aceptar');
  });

  test('las 4.096 combinaciones del Ciclo 1 dan las respuestas de la Trayectoria', () => {
    const n = cadaCombinacion(1, (p, r) => {
      const f = M.fpp({ recursos: [{ H: p.H, e: p.e, p: p.e * p.r }], pedido: { dY: p.X },
        margenes: { mX: p.me, mY: p.mp } });
      cerca(f.Xmax, v(r.Emax), 'Emax');
      cerca(f.Ymax, v(r.Pmax), 'Pmax');
      cerca(f.tramos[0].r, v(r.CO_emp), 'CO_emp');
      cerca(f.tramos[0].rY, v(r.CO_pan), 'CO_pan');
      cerca(f.pedido.dX, v(r.dE), 'dE');
      cerca(f.pedido.umbralMY, v(r.umbral_mp), 'umbral_mp');
      assert.equal(f.pedido.decision, r.decision);
      // Transferencia: la bandeja duplica las empanadas por hora.
      const t = M.fpp({ recursos: [{ H: p.H, e: 2 * p.e, p: p.e * p.r }], pedido: { dY: p.X },
        margenes: { mX: p.me, mY: p.mp } });
      cerca(t.tramos[0].rY, v(r.transf_CO_pan), 'transf_CO_pan');
      cerca(t.pedido.umbralMY, v(r.transf_umbral_mp), 'transf_umbral_mp');
      assert.equal(t.pedido.decision, r.transf_decision);
    });
    assert.equal(n, 4096);
  });

  test('dos hornos: frontera cóncava, X primero en el de menor costo de oportunidad', () => {
    const f = M.fpp({ recursos: [{ H: 40, e: 30, p: 120 }, { H: 40, e: 30, p: 60 }] });
    assert.deepEqual(f.vertices, [[0, 7200], [1200, 4800], [2400, 0]]);
    assert.deepEqual(f.tramos.map((t) => t.r), [2, 4], 'el costo de oportunidad crece');
    assert.deepEqual(f.tramos.map((t) => t.recurso), [1, 0], 'el horno antiguo hace X primero');
    assert.equal(f.yFrontera(600), 6000);
    assert.equal(f.yFrontera(1800), 2400);
    assert.equal(f.xFrontera(6000), 600);
  });

  test('pedido que cruza un quiebre: usa los dos costos de oportunidad', () => {
    const f = M.fpp({ recursos: [{ H: 40, e: 30, p: 120 }, { H: 40, e: 30, p: 60 }],
      pedido: { dY: 6000, desdeX: 2400 }, margenes: { mX: 10, mY: 3 } });
    // 4.800 de Y con r = 4 (1.200 de X) y 1.200 más con r = 2 (600 de X).
    assert.equal(f.pedido.X1, 600);
    assert.equal(f.pedido.dX, -1800);
    assert.deepEqual(f.pedido.tramos, [2, 4]);
    assert.equal(f.pedido.umbralMY, 3);
    assert.equal(f.pedido.decision, 'indiferente');
  });

  test('taller de costura: poleras y chaquetas', () => {
    const f = M.fpp({ recursos: [{ H: 40, e: 8, p: 2 }], pedido: { dY: 10 }, margenes: { mX: 3000, mY: 10000 } });
    assert.equal(f.Xmax, 320);
    assert.equal(f.Ymax, 80);
    assert.equal(f.tramos[0].r, 0.25);
    assert.equal(f.pedido.dX, -40);
    assert.equal(f.pedido.umbralMY, 12000);
    assert.equal(f.pedido.decision, 'rechazar');
  });

  test('clasifica un punto: eficiente, ineficiente o inalcanzable', () => {
    const clase = (X, Y) => M.fpp({ recursos: [{ H: 42, e: 30, p: 120 }], punto: { X, Y } }).punto.clase;
    assert.equal(clase(100, 4640), 'eficiente');
    assert.equal(clase(100, 4000), 'ineficiente');
    assert.equal(clase(100, 4700), 'inalcanzable');
    assert.equal(clase(1300, 0), 'inalcanzable');
    assert.equal(clase(0, 0), 'ineficiente');
  });

  test('un pedido mayor que la frontera no es factible y dice cuánto falta', () => {
    const f = M.fpp({ recursos: [{ H: 42, e: 30, p: 120 }], pedido: { dY: 6000 } });
    assert.equal(f.pedido.factible, false);
    assert.equal(f.pedido.falta, 960);
  });

  test('entradas inválidas: ok:false con un motivo en español', () => {
    for (const e of [null, {}, { recursos: [] }, { recursos: [1, 2, 3, 4].map(() => ({ H: 1, e: 1, p: 1 })) },
      { recursos: [{ H: 0, e: 1, p: 1 }] }, { recursos: [{ H: 1, e: -1, p: 1 }] }, { recursos: [{ H: 1, e: 1, p: NaN }] },
      { recursos: [{ H: 1, e: 1, p: 1 }], pedido: { dY: 0 } }, { recursos: [{ H: 1, e: 1, p: 1 }], punto: { X: -1, Y: 0 } }]) {
      const r = M.fpp(e);
      assert.equal(r.ok, false, JSON.stringify(e));
      assert.equal(typeof r.motivo, 'string');
    }
  });
});

describe('asignacion · L2 Asignación', () => {
  test('calibración del Ciclo 2: Sonido Sur', () => {
    const r = M.asignacion({ K: 12000, a: 27000, b: 250, p0: 30, w: 3 });
    assert.equal(r.Pstar, 60);
    assert.equal(r.Pmax, 108);
    assert.equal(r.exceso, 7500);
    assert.equal(r.horasFila, 10);
    assert.equal(r.primaReventa, 30);
    assert.equal(r.mecanismos.precio.valor, 1008000);
    assert.equal(r.mecanismos.sorteo.valor, 828000);
    assert.equal(r.mecanismos.sorteo.perdida, 180000);
    assert.equal(r.mecanismos.fila.tiempoPerdido, 360000);
    assert.equal(r.mecanismos.autoridad, null, 'sin θ no se inventa el resultado de la autoridad');
  });

  test('las 192 combinaciones del Ciclo 2 dan las respuestas de la Trayectoria', () => {
    const n = cadaCombinacion(2, (p, r) => {
      const a = p.K + p.b * p.Ps;
      const x = M.asignacion({ K: p.K, a, b: p.b, p0: p.p0, w: 3 });
      cerca(x.a, v(r.a), 'a');
      cerca(x.Pstar, v(r.Pstar), 'Pstar');
      cerca(x.Pmax, v(r.Pmax), 'Pmax');
      cerca(x.exceso, v(r.exceso), 'exceso');
      cerca(x.horasFila, v(r.horas_fila), 'horas_fila');
      cerca(x.primaReventa, v(r.prima_reventa), 'prima_reventa');
      cerca(x.mecanismos.precio.valor, v(r.V_precio), 'V_precio');
      cerca(x.mecanismos.sorteo.valor, v(r.V_sorteo), 'V_sorteo');
      cerca(x.mecanismos.sorteo.perdida, v(r.perdida_sorteo), 'perdida_sorteo');
      // Transferencia: el precio popular sube 5 mil pesos.
      const t = M.asignacion({ K: p.K, a, b: p.b, p0: p.p0 + 5, w: 3 });
      cerca(t.horasFila, v(r.transf_horas), 'transf_horas');
      cerca(t.exceso, v(r.transf_exceso), 'transf_exceso');
    });
    assert.equal(n, 192);
  });

  test('autoridad: θ = 1 es el valor con precio y θ = 0 el del sorteo', () => {
    const e = { K: 12000, a: 27000, b: 250, p0: 30, w: 3 };
    assert.equal(M.asignacion({ ...e, theta: 1 }).mecanismos.autoridad.valor, 1008000);
    assert.equal(M.asignacion({ ...e, theta: 0 }).mecanismos.autoridad.valor, 828000);
    assert.equal(M.asignacion({ ...e, theta: 0.5 }).mecanismos.autoridad.valor, 918000);
  });

  test('taller deportivo municipal: 60 cupos, Qd = 180 − 4P, inscripción 10', () => {
    const r = M.asignacion({ K: 60, a: 180, b: 4, p0: 10, w: 3 });
    assert.equal(r.Pstar, 30);
    assert.equal(r.Pmax, 45);
    assert.equal(r.interesados, 140);
    assert.equal(r.exceso, 80);
  });

  test('entradas inválidas: ok:false con un motivo en español', () => {
    const base = { K: 12000, a: 27000, b: 250, p0: 30, w: 3 };
    for (const cambio of [{ K: 0 }, { b: 0 }, { w: 0 }, { a: 12000 }, { p0: 60 }, { p0: 70 }, { p0: -1 },
      { theta: 1.5 }, { theta: NaN }, { K: 'mil' }]) {
      const r = M.asignacion({ ...base, ...cambio });
      assert.equal(r.ok, false, JSON.stringify(cambio));
      assert.equal(typeof r.motivo, 'string');
    }
    assert.equal(M.asignacion(null).ok, false);
  });
});

describe('flujoCircular · L3 Flujo circular', () => {
  const CAL = { Y: 100, C: 60, I: 20, G: 15, X: 30, M: 25, T: 15, S: 25 };

  test('calibración por defecto: filtraciones 65 = inyecciones 65', () => {
    const f = M.flujoCircular(CAL);
    assert.equal(f.cuadra, true);
    assert.equal(f.filtraciones, 65);
    assert.equal(f.inyecciones, 65);
    assert.deepEqual(f.identidades.map((i) => i.cuadra), [true, true]);
    assert.equal(f.flujos.length, 8);
    for (const fl of f.flujos) assert.equal(fl.monto, CAL[fl.cuenta]);
  });

  test('economía cerrada sin gobierno: las cuentas que faltan valen cero', () => {
    const f = M.flujoCircular({ Y: 100, C: 80, I: 20, S: 20 });
    assert.equal(f.cuadra, true);
    assert.deepEqual([f.cuentas.G, f.cuentas.T, f.cuentas.X, f.cuentas.M], [0, 0, 0, 0]);
  });

  test('si no cuadra, dice cuánto falta y en qué identidad', () => {
    const f = M.flujoCircular({ ...CAL, S: 20 });
    assert.equal(f.cuadra, false);
    const [gasto, fi] = f.identidades;
    assert.equal(gasto.cuadra, true);
    assert.equal(fi.cuadra, false);
    assert.equal(fi.diferencia, -5, 'a las filtraciones les faltan 5');
  });

  test('las dos identidades juntas implican Y = C + S + T', () => {
    // Con datos al azar que cumplen las dos, el presupuesto de los hogares cuadra.
    for (let k = 0; k < 500; k++) {
      const r = () => Math.round(Math.random() * 1000) / 10;
      const C = r(), I = r(), G = r(), X = r(), M2 = Math.min(r(), C + I + G + X);
      const Y = C + I + G + X - M2, T = r();
      const S = I + G + X - T - M2;
      const f = M.flujoCircular({ Y, C, I, G, X, M: M2, T, S });
      assert.equal(f.cuadra, true);
      assert.ok(Math.abs(Y - (C + S + T)) < 1e-9);
    }
  });

  test('entradas inválidas: ok:false con un motivo en español', () => {
    for (const cambio of [{ Y: -1 }, { C: -1 }, { M: NaN }, { G: '15' }]) {
      const r = M.flujoCircular({ ...CAL, ...cambio });
      assert.equal(r.ok, false, JSON.stringify(cambio));
      assert.equal(typeof r.motivo, 'string');
    }
    assert.equal(M.flujoCircular({ ...CAL, S: -5, T: -3 }).ok, true, 'S y T pueden ser negativos');
    assert.equal(M.flujoCircular({ C: 60 }).ok, false, 'Y es obligatorio');
  });
});

describe('recorridoSueldo · L3 modo «sigue un sueldo»', () => {
  test('un sueldo de 800.000 repartido completo', () => {
    const r = M.recorridoSueldo({ sueldo: 800000, impuestos: 80000, ahorro: 100000,
      comprasNacionales: 520000, comprasImportadas: 100000 });
    assert.equal(r.cuadra, true);
    assert.deepEqual(r.partes.map((p) => p.destino), ['gobierno', 'financiero', 'empresas', 'resto del mundo']);
    assert.equal(r.partes[2].fraccion, 0.65);
  });

  test('dice cuánto falta o sobra por repartir', () => {
    const base = { sueldo: 800000, impuestos: 80000, ahorro: 100000, comprasImportadas: 100000 };
    assert.equal(M.recorridoSueldo({ ...base, comprasNacionales: 500000 }).falta, 20000);
    assert.equal(M.recorridoSueldo({ ...base, comprasNacionales: 550000 }).sobra, 30000);
  });

  test('entradas inválidas: ok:false con un motivo en español', () => {
    for (const e of [null, { sueldo: 0 }, { sueldo: 800000, ahorro: -1 }, { sueldo: 800000, impuestos: NaN }]) {
      const r = M.recorridoSueldo(e);
      assert.equal(r.ok, false, JSON.stringify(e));
      assert.equal(typeof r.motivo, 'string');
    }
  });
});

test('ninguna función nueva lanza errores, reciba lo que reciba', () => {
  const raros = [undefined, null, 0, '', 'x', [], {}, NaN, Infinity, { recursos: 'x' }, { recursos: [null] },
    { K: Infinity, a: 1, b: 1, p0: 0, w: 1 }, { Y: {} }, { sueldo: [] }];
  for (const fn of ['fpp', 'asignacion', 'flujoCircular', 'recorridoSueldo']) {
    for (const x of raros) {
      const r = M[fn](x);
      assert.equal(r.ok, false, `${fn}(${JSON.stringify(x)})`);
    }
  }
});
