// L2 · Asignación (§6.2) y L3 · Flujo circular (§6.3), en la página real (jsdom).
//
// La aritmética ya se prueba en test_modelo_fundamentos.js. Aquí se prueba lo
// que ve el estudiante: números del modelo, URL de la Ruta 2, enlaces que se
// releen, avisos cuando faltan datos o no cuadran, y lectura oculta en
// modo Evaluación.

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const R = require('../shared/mercalab-routes.js');
const { abrirMercaLab } = require('./helpers/dom.js');
const { cifrasMalEscritas } = require('./helpers/cifras.js');
const VECTORES = require('../intro/test/fixtures/vectores_referencia_C01-C06.json');

const texto = (ml, id) => ml.document.getElementById(id).textContent.replace(/\s+/g, ' ').trim();
const filas = (ml, id) => [...ml.document.querySelectorAll(`#${id} tr`)].map((tr) => [...tr.cells].map((c) => c.textContent));
function escribir(ml, id, valor) {
  const el = ml.document.getElementById(id);
  el.value = String(valor);
  el.dispatchEvent(new ml.window.Event('input', { bubbles: true }));
}
// Valor de un vector: número, o fracción {num, den}.
const valor = (x) => (typeof x === 'object' ? x.num / x.den : x);
const comoCL = (x) => {
  const [ent, dec] = Math.abs(x).toFixed(2).replace(/\.?0+$/, '').split('.');
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + dec : '');
};
function rotulosDe12(svg) {
  for (const t of svg.querySelectorAll('text')) {
    let n = t, tam = null;
    while (n && n.getAttribute && tam === null) { tam = n.getAttribute('font-size'); n = n.parentNode; }
    assert.ok(tam !== null && Number(tam) >= 12, `«${t.textContent}» con font-size ${tam}`);
  }
}

describe('L2 Asignación · valores por defecto (Sonido Sur)', () => {
  let ml;
  before(async () => { ml = await abrirMercaLab({ silenciar: true }); ml.window.activateTab('asignacion'); });
  after(() => ml && ml.cerrar());

  test('la pestaña se abre sin errores ni red', () => {
    assert.ok(ml.document.querySelector('#asignacion.section.active'));
    assert.deepEqual(ml.errores.map((e) => e.message), []);
    assert.deepEqual(ml.peticionesDeRed, []);
  });

  test('muestra el ejemplo resuelto de la Ruta 2 (§6.2)', () => {
    assert.equal(texto(ml, 'asigPstar'), '60 mil pesos');
    assert.equal(texto(ml, 'asigInteresados'), '19.500 personas');
    assert.equal(texto(ml, 'asigExceso'), '7.500 personas');
    assert.equal(texto(ml, 'asigHoras'), '10 horas');
    const f = filas(ml, 'asigTabla');
    assert.deepEqual(f.map((x) => x[2]), ['1.008.000', '1.008.000', '828.000', '—']);
    assert.match(f[1][3], /Se pierden 360\.000 en tiempo: 10 horas por persona/);
    assert.match(f[2][3], /180\.000 menos que con precio\. Prima de reventa: hasta 30 mil pesos por entrada/);
    assert.match(f[3][3], /Escribe θ/);
  });

  test('w viene del caso chileno del Ciclo 2, con su fuente', () => {
    assert.equal(ml.document.getElementById('asig_w').value, '3');
    assert.match(texto(ml, 'asigDatoW'), /^w = 3 mil pesos por hora: el costo del tiempo del caso chileno del Ciclo 2.*Fuente: Cálculo con la Ley 21\.830 y la Ley 21\.561\./);
  });

  test('la lectura separa lo que muestra el cálculo de lo que es opinión, y se oculta en Evaluación', () => {
    const l = ml.document.getElementById('asigLectura');
    assert.match(l.textContent, /^Lo que muestra el cálculo: a 30 mil pesos, 19\.500 personas quieren una entrada y hay 12\.000/);
    assert.match(l.textContent, /Lo que el cálculo no responde: cuál mecanismo es más justo/);
    ml.window.applyTeachingMode('evaluation');
    assert.equal(l.style.display, 'none');
    ml.window.applyTeachingMode('practice');
    assert.equal(l.style.display, '');
  });

  test('con θ aparece la autoridad, entre el sorteo y el precio', () => {
    escribir(ml, 'asig_theta', 0.5);
    const f = filas(ml, 'asigTabla');
    assert.equal(f[3][2], '918.000');
    assert.match(f[3][1], /θ = 0,5, supuesto/);
    escribir(ml, 'asig_theta', '');
  });

  test('el gráfico marca K, P*, p0, el exceso y la prima, con rótulos de 12 px o más', () => {
    const svg = ml.document.getElementById('asigChart');
    for (const id of ['asigDemanda', 'asigK', 'asigArea', 'asigExcesoLinea', 'asigPrima']) assert.ok(svg.querySelector('#' + id), id);
    const t = [...svg.querySelectorAll('text')].map((x) => x.textContent);
    for (const r of ['K = 12.000', 'P* = 60', 'p0 = 30', 'Exceso: 7.500', 'Prima: 30']) assert.ok(t.includes(r), r);
    rotulosDe12(svg);
    assert.match(texto(ml, 'asigChartTitulo'), /12\.000 disponibles, P\* = 60 mil pesos, p0 = 30 mil pesos/);
  });

  test('Taller deportivo municipal: 60 cupos, Qd = 180 − 4P, inscripción de 10 mil pesos', () => {
    ml.document.querySelector('#asignacion [data-ejemplo="taller"]').click();
    assert.equal(texto(ml, 'asigPstar'), '30 mil pesos');
    assert.equal(texto(ml, 'asigExceso'), '80 personas');
    assert.match(texto(ml, 'asigLectura'), /el valor para quienes se quedan con los cupos cae en 600 mil pesos/);
    assert.match(texto(ml, 'asigLectura'), /140 personas quieren un cupo y hay 60; quedan 80 personas sin cupo\. Con precio de mercado y con fila, los cupos terminan en quienes más los valoran/);
    assert.ok([...ml.document.querySelectorAll('#asigChart text')].some((t) => t.textContent === 'Personas que quieren un cupo'));
    ml.document.getElementById('asig_reset').click();
  });

  test('Cupos de un curso no inventa números: pide los datos', () => {
    ml.document.querySelector('#asignacion [data-ejemplo="curso"]').click();
    assert.equal(ml.document.getElementById('asig_K').value, '');
    assert.equal(ml.document.getElementById('asig_theta').value, '0.5');
    assert.match(texto(ml, 'asigAviso'), /^Ingresa K, a, b, p0/);
    assert.equal(texto(ml, 'asigPstar'), '—');
    ml.document.getElementById('asig_reset').click();
  });

  test('p0 sobre P* da un aviso del modelo y no muestra resultados', () => {
    escribir(ml, 'asig_p0', 70);
    assert.match(texto(ml, 'asigAviso'), /p0 debe ser menor que el que vacía el mercado/);
    assert.equal(filas(ml, 'asigTabla').length, 0);
    ml.document.getElementById('asig_reset').click();
    assert.equal(ml.document.getElementById('asigAviso').style.display, 'none');
  });

  test('ninguna cifra de la pestaña usa punto decimal', () => {
    assert.deepEqual(cifrasMalEscritas(ml.document).filter((c) => c.startsWith('#asig')), []);
  });
});

describe('L2 Asignación · URL de la Ruta 2', () => {
  // La misma forma que arma la Ruta 2 (intro/rutas-ciclos.js); la Trayectoria
  // prueba que su enlace es exactamente ese.
  for (const c of VECTORES.casos.filter((x) => x.ciclo === 2)) {
    test(`vector ${c.codigo_ingresado} · ${c.sesion_ingresada}`, async () => {
      const r = c.resultado;
      const ml = await abrirMercaLab({ hash: `#/asignacion?K=${r.K}&a=${r.a}&b=${r.b}&p0=${r.p0}&w=3`, silenciar: true });
      try {
        assert.ok(ml.document.querySelector('#asignacion.section.active'));
        assert.equal(texto(ml, 'asigPstar'), comoCL(r.Pstar) + ' mil pesos');
        assert.equal(texto(ml, 'asigExceso'), comoCL(r.exceso) + ' personas');
        assert.equal(texto(ml, 'asigHoras'), comoCL(valor(r.horas_fila)) + (valor(r.horas_fila) === 1 ? ' hora' : ' horas'));
        const f = filas(ml, 'asigTabla');
        assert.equal(f[0][2], comoCL(r.V_precio));
        assert.equal(f[2][2], comoCL(r.V_sorteo));
        assert.ok(f[2][3].startsWith(comoCL(r.perdida_sorteo) + ' menos'), f[2][3]);
        assert.ok(f[2][3].includes('hasta ' + comoCL(r.prima_reventa) + ' mil pesos'), f[2][3]);
        assert.deepEqual(ml.errores.map((e) => e.message), []);
      } finally { ml.cerrar(); }
    });
  }

  test('el enlace copiado se relee igual, sin claves prohibidas', async () => {
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      ml.window.activateTab('asignacion');
      ml.document.querySelector('#asignacion [data-ejemplo="taller"]').click();
      escribir(ml, 'asig_theta', 0.25);
      ml.document.querySelector('#asignacion .ml-enlace').click();
      await new Promise((r) => setTimeout(r, 20));
      const url = ml.portapapeles.at(-1);
      const hash = url.slice(url.indexOf('#'));
      const l = R.leer(hash);
      assert.equal(l.ruta, 'asignacion');
      assert.deepEqual(l.avisos, []);
      assert.deepEqual(l.valores, { ejemplo: 'taller', K: 60, a: 180, b: 4, p0: 10, w: 3, theta: 0.25 });
    } finally { ml.cerrar(); }
  });

  test('θ fuera de [0, 1] en la URL se rechaza con aviso', () => {
    const l = R.leer('#/asignacion?K=60&a=180&b=4&p0=10&w=3&theta=2');
    assert.ok(l.avisos.length > 0);
  });
});

describe('L3 Flujo circular', () => {
  let ml;
  before(async () => { ml = await abrirMercaLab({ silenciar: true }); ml.window.activateTab('flujo'); });
  after(() => ml && ml.cerrar());

  test('la calibración por defecto cuadra: filtraciones 65 = inyecciones 65', () => {
    assert.ok(ml.document.querySelector('#flujo.section.active'));
    assert.equal(texto(ml, 'flujoFiltraciones'), '65');
    assert.equal(texto(ml, 'flujoInyecciones'), '65');
    assert.deepEqual(filas(ml, 'flujoIdentidades'), [
      ['Y = C + I + G + X − M', '100', '100', 'Sí'], ['S + T + M = I + G + X', '65', '65', 'Sí']]);
    assert.equal(ml.document.getElementById('flujoAviso').style.display, 'none');
    assert.deepEqual(ml.errores.map((e) => e.message), []);
  });

  test('el diagrama tiene ocho flechas con grosor según el monto y rótulos de 12 px o más', () => {
    const svg = ml.document.getElementById('flujoChart');
    const fl = [...svg.querySelectorAll('.flujo-flecha')];
    assert.deepEqual(fl.map((f) => f.getAttribute('data-cuenta')).sort(), ['C', 'G', 'I', 'M', 'S', 'T', 'X', 'Y']);
    const ancho = (c) => Number(fl.find((f) => f.getAttribute('data-cuenta') === c).getAttribute('stroke-width'));
    assert.ok(ancho('Y') > ancho('C') && ancho('C') > ancho('X') && ancho('X') > ancho('S') && ancho('S') > ancho('G'));
    const t = [...svg.querySelectorAll('.flujo-rotulo')].map((x) => x.textContent);
    assert.ok(t.includes('Y = 100') && t.includes('M = 25'));
    rotulosDe12(svg);
  });

  test('nombres largos en dos líneas y puntas de flecha de 22 px como máximo', () => {
    const svg = ml.document.getElementById('flujoChart');
    const lineas = (n) => [...[...svg.querySelectorAll('text')].find((t) => t.textContent.replace(/\s/g, '') === n).querySelectorAll('tspan')]
      .map((x) => x.textContent);
    assert.deepEqual(lineas('Sistemafinanciero'), ['Sistema', 'financiero']);
    assert.deepEqual(lineas('Restodelmundo'), ['Resto del', 'mundo']);
    const puntas = [...svg.querySelectorAll('marker')];
    assert.equal(puntas.length, 8);
    for (const m of puntas) {
      assert.equal(m.getAttribute('markerUnits'), 'userSpaceOnUse');
      assert.ok(Number(m.getAttribute('markerWidth')) <= 22, m.id);
    }
    // La punta de Y (la flecha más gruesa) mide 22: con el tamaño anterior, 5 veces el grosor, medía 70.
    assert.equal(svg.querySelector('#flujoPuntaY').getAttribute('markerWidth'), '22.0');
  });

  test('sin sueldo escrito no quedan a la vista la barra, la tabla ni la lectura vacías', () => {
    ml.document.getElementById('flujo_reset').click();
    assert.equal(texto(ml, 'flujoSueldoEstado'), 'Escribe un sueldo para seguir su recorrido.');
    assert.equal(ml.document.getElementById('flujoSueldoTablaCaja').hidden, true);
    assert.equal(ml.document.getElementById('flujoSueldoBarra').childNodes.length, 0);
    assert.equal(texto(ml, 'flujoSueldoLectura'), '');
    const css = [...ml.document.querySelectorAll('style')].map((x) => x.textContent).join('\n');
    assert.match(css, /\.flujo-barra:empty, #flujoSueldoLectura:empty \{ display:none; \}/);
  });

  test('si no cuadran, el aviso dice cuánto falta', () => {
    escribir(ml, 'flujo_C', 55);
    const a = texto(ml, 'flujoAviso');
    assert.match(a, /Y es 100 y C \+ I \+ G \+ X − M suma 95: al gasto le faltan 5 para igualar el ingreso\./);
    assert.equal(filas(ml, 'flujoIdentidades')[0][3], 'No: diferencia de 5');
    ml.document.getElementById('flujo_reset').click();
    escribir(ml, 'flujo_S', 20);
    assert.match(texto(ml, 'flujoAviso'), /filtraciones \(S \+ T \+ M\) suman 60 y las inyecciones \(I \+ G \+ X\), 65: a las filtraciones les faltan 5\./);
    ml.document.getElementById('flujo_reset').click();
  });

  test('los ejemplos cerrada y con gobierno también cuadran, sin flechas en cero', () => {
    for (const [ej, cuentas] of [['cerrada', ['C', 'I', 'S', 'Y']], ['gobierno', ['C', 'G', 'I', 'S', 'T', 'Y']]]) {
      ml.document.querySelector(`#flujo [data-ejemplo="${ej}"]`).click();
      assert.ok(filas(ml, 'flujoIdentidades').every((f) => f[3] === 'Sí'), ej);
      const fl = [...ml.document.querySelectorAll('#flujoChart .flujo-flecha')].map((f) => f.getAttribute('data-cuenta')).sort();
      assert.deepEqual(fl, cuentas, ej);
    }
    ml.document.getElementById('flujo_reset').click();
  });

  test('sigue un sueldo: $800.000, dice cuánto falta repartir y adónde llega cada parte', () => {
    ml.document.querySelector('#flujo [data-ejemplo="sueldo"]').click();
    assert.equal(ml.document.getElementById('flujo_sueldo').value, '800000');
    assert.equal(ml.document.getElementById('flujo_impuestos').value, '', 'el reparto lo escribe el estudiante');
    escribir(ml, 'flujo_impuestos', 100000);
    escribir(ml, 'flujo_ahorro', 50000);
    escribir(ml, 'flujo_nacionales', 500000);
    assert.equal(texto(ml, 'flujoSueldoEstado'), 'Te faltan $150.000 por repartir: las partes suman $650.000.');
    escribir(ml, 'flujo_importadas', 150000);
    assert.equal(texto(ml, 'flujoSueldoEstado'), 'El reparto suma el sueldo: $800.000.');
    assert.deepEqual(filas(ml, 'flujoSueldoTabla').map((f) => [f[1], f[2], f[3]]), [
      ['$100.000', '12,5 %', 'El gobierno (T)'], ['$50.000', '6,3 %', 'El sistema financiero (S)'],
      ['$500.000', '62,5 %', 'Las empresas del país (C)'], ['$150.000', '18,8 %', 'El resto del mundo (M)']]);
    assert.equal(ml.document.querySelectorAll('#flujoSueldoBarra span').length, 4);
    assert.equal(ml.document.getElementById('flujoSueldoTablaCaja').hidden, false);
    assert.match(texto(ml, 'flujoSueldoLectura'), /^De tu sueldo de \$800\.000, \$500\.000 \(62,5 %\) vuelven a las empresas del país/);
  });

  test('el enlace copiado conserva el sueldo y su reparto', async () => {
    ml.document.querySelector('#flujo .ml-enlace').click();
    await new Promise((r) => setTimeout(r, 20));
    const url = ml.portapapeles.at(-1);
    const l = R.leer(url.slice(url.indexOf('#')));
    assert.equal(l.ruta, 'flujo');
    assert.deepEqual(l.avisos, []);
    assert.equal(l.valores.ejemplo, 'sueldo');
    assert.equal(l.valores.sueldo, 800000);
    assert.equal(l.valores.importadas, 150000);
    assert.equal(l.valores.Y, 100);
  });

  test('las lecturas se ocultan en modo Evaluación', () => {
    ml.window.applyTeachingMode('evaluation');
    for (const id of ['flujoLectura', 'flujoSueldoLectura']) assert.equal(ml.document.getElementById(id).style.display, 'none', id);
    ml.window.applyTeachingMode('practice');
    for (const id of ['flujoLectura', 'flujoSueldoLectura']) assert.equal(ml.document.getElementById(id).style.display, '', id);
  });

  test('ninguna cifra de la pestaña usa punto decimal', () => {
    assert.deepEqual(cifrasMalEscritas(ml.document).filter((c) => c.startsWith('#flujo')), []);
  });
});
