// Continuidad entre ciclos, secciones, falta justificada y fin del curso (C06 a C13).

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const T = require('../trayectoria.js');
const B = require('../bitacora.js');
const { INTRO_ROUTES, parametrosPersonales } = require('../rutas-ciclos.js');
const { abrirTrayectoria } = require('../../test/helpers/trayectoria.js');

const CODIGO = 'IE27-7KQM-4RTD';
const PY = spawnSync('python3', ['--version']).status === 0;
const cl = (x) => String(x).replace('.', ',');

// Una bitácora completa, armada con el motor y no con la página.
function bitacora(k, { seccion = 'martes', sesion = 'K7P2', codigo = CODIGO, demo = false } = {}) {
  const r = INTRO_ROUTES[k], h = (m) => `${r.fechas[seccion]}T10:${m}:00-04:00`;
  const b = T.nuevoBorrador(codigo, k, h('00'));
  T.leerSituacion(b, h('01'));
  const s = T.fijarSesion(b, seccion, sesion, { demostracion: demo });
  assert.ok(s.ok, s.aviso);
  const v = parametrosPersonales(codigo, k, demo ? 'SIN-SESION' : b.sesion.codigo);
  const dir = Object.fromEntries(r.prediccion.variables.map((q) => [q.id, q.opciones[0]]));
  assert.ok(T.sellarPrediccion(b, { direcciones: dir, confianza: 'media', texto: 'Creo que cambia el costo.' }, h('05')).ok);
  const val = (id) => cl(typeof v[id] === 'string' ? v[id] : v[id].valor());
  for (const q of r.preguntas) T.intentar(b, 'formalizacion', q.id, val(q.id), h('15'));
  for (const id of r.contraste) T.escribir(b, 'contraste', 'valores_leidos.' + id, val(id), h('20'));
  T.escribir(b, 'contraste', 'diagnostico', 'Coincide.');
  T.escribir(b, 'narracion_primera', 'texto', 'Cambia lo que se sacrifica y por eso la decisión es otra.');
  T.sellarNarracion(b, h('30'));
  for (const q of r.transferencia.preguntas) T.intentar(b, 'transferencia', q.id, val(q.id));
  T.escribir(b, 'transferencia', 'explicacion', 'Cambia un supuesto.');
  for (const c of ['recomendacion', 'sacrificio', 'condicion_de_cambio']) T.escribir(b, 'salida', c, 'Lo digo con mis palabras.');
  return { nombre: B.nombreArchivo(b), md: B.exportarMd(b, { ahora: h('40') }) };
}

describe('continuidad C06 a C13', () => {
  test('cada ciclo suma al avance: 6→7, 11→12 y 12→13; el orden de carga no importa y repetir no duplica', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: '2027-06-23T10:00:00-04:00', previo: { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) } });
    try {
      const cargar = async (...xs) => {
        const input = t.$('archivoBitacoras');
        Object.defineProperty(input, 'files', { configurable: true, value: xs.map((x) => new t.window.File([x.md], x.nombre, { type: 'text/markdown' })) });
        input.dispatchEvent(new t.window.Event('change'));
        for (let i = 0; i < 100 && t.$('avisosCarga').children.length < xs.length; i++) await new Promise((r) => setTimeout(r, 10));
        await new Promise((r) => setTimeout(r, 20));
      };
      const ciclos = () => [...t.document.querySelectorAll('#tablaAvance tbody tr')].map((f) => Number(f.cells[0].textContent)).sort((x, y) => x - y);
      await cargar(bitacora(6)); assert.deepEqual(ciclos(), [6]);
      await cargar(bitacora(7)); assert.deepEqual(ciclos(), [6, 7]);
      await cargar(bitacora(11), bitacora(10), bitacora(9), bitacora(8)); assert.deepEqual(ciclos(), [6, 7, 8, 9, 10, 11]);
      await cargar(bitacora(12)); await cargar(bitacora(13)); assert.deepEqual(ciclos(), [6, 7, 8, 9, 10, 11, 12, 13]);
      await cargar(bitacora(12)); assert.equal(ciclos().length, 8, 'repetir no duplica');
      const filas = [...t.document.querySelectorAll('#tablaAvance tbody tr')];
      assert.ok(filas.every((f) => f.cells[5].textContent === 'Sin cambios'));
      for (const n of [7, 8, 9, 10, 11, 12, 13]) assert.match(t.$('explicacionesPrediccion').textContent, new RegExp('Ciclo ' + n));
      // La demostración no entra, tampoco en los ciclos nuevos.
      await cargar(bitacora(13, { codigo: T.CODIGO_DEMO, demo: true }));
      assert.match(t.$('avisosCarga').textContent, /modo demostración: no cuenta para tu avance/);
      assert.equal(ciclos().length, 8);
      assert.deepEqual(t.errores.map((e) => e.message), []);
      // El curso termina en el Ciclo 13.
      // El ciclo de práctica (data-ciclo="0") va aparte y no es del curso.
      assert.equal(t.document.querySelectorAll('#listaCiclos button[data-ciclo]:not(.practica)').length, 13);
      assert.equal(t.document.querySelectorAll('#listaCiclos button.practica[data-ciclo="0"]').length, 1);
      assert.equal(INTRO_ROUTES[14], undefined);
      assert.doesNotMatch(t.document.body.textContent, /Ciclo 14/);
    } finally { t.cerrar(); }
  });

  test('las dos secciones y la falta justificada: la app y el ingreso docente recalculan lo mismo', () => {
    const casos = [];
    for (let k = 7; k <= 13; k++) {
      casos.push([k, 'martes', 'en_sala', bitacora(k)], [k, 'miercoles', 'en_sala', bitacora(k, { seccion: 'miercoles', sesion: 'Q4T8' })],
        [k, 'miercoles', 'falta_justificada', bitacora(k, { seccion: 'miercoles', sesion: 'SIN-SESION' })]);
    }
    for (const [k, sec, modo, x] of casos) {
      const r = B.importarMd(x.md);
      assert.ok(r.ok && r.huella_ok, x.nombre);
      assert.deepEqual([r.datos.ciclo, r.datos.seccion, r.datos.sesion.modo], [k, sec, modo]);
      if (modo === 'falta_justificada') assert.equal(r.datos.parametros.texto_semilla, `${CODIGO}|C${String(k).padStart(2, '0')}|SIN-SESION`);
    }
    if (!PY) return;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mercalab-'));
    try {
      casos.forEach(([, , , x], i) => fs.writeFileSync(path.join(dir, `${String(i).padStart(2, '0')}.md`), x.md));
      const py = spawnSync('python3', ['-c', `
import json, pathlib, sys, bitacora as bit
xs = [bit.verificar(p.read_text(encoding='utf-8'), p.name, None) for p in sorted(pathlib.Path(sys.argv[1]).glob('*.md'))]
print(json.dumps(xs, ensure_ascii=False, default=str))`, dir],
      { cwd: path.join(__dirname, '..', '..', 'tools', 'consolidador'), encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
      assert.equal(py.status, 0, py.stderr);
      JSON.parse(py.stdout).forEach((f, i) => {
        const [k, sec] = casos[i], r = INTRO_ROUTES[k];
        assert.deepEqual([f.ciclo, f.seccion, f.huella_archivo_ok, f.huella_prediccion_ok, f.narracion_huella_ok, f.parametros_recalculados_ok], [k, sec, 'si', 'si', 'si', 'si'], f.observacion);
        assert.equal(f.items_correctos_final, r.preguntas.length + r.transferencia.preguntas.length);
      });
    } finally { fs.rmSync(dir, { recursive: true }); }
  });
});

describe('lo que no puede estar en el sitio', () => {
  test('ningún archivo publicado trae controles, pautas ni claves de la Forma B', () => {
    const raiz = path.join(__dirname, '..', '..');
    const archivos = ['index.html', 'intro/index.html',
      ...fs.readdirSync(path.join(raiz, 'shared')).filter((f) => /\.js$/.test(f)).map((f) => 'shared/' + f),
      ...fs.readdirSync(path.join(raiz, 'intro')).filter((f) => /\.(js|json)$/.test(f)).map((f) => 'intro/' + f),
      ...fs.readdirSync(path.join(raiz, 'intro', 'data')).map((f) => 'intro/data/' + f)];
    assert.ok(archivos.length > 25);
    for (const a of archivos) {
      const s = fs.readFileSync(path.join(raiz, a), 'utf8');
      assert.doesNotMatch(s, /clave reservada|respuesta modelo|pauta de correcci[oó]n|Vectores_docentes/i, a);
      // Solo una mención: el recordatorio del Ciclo 13, que dice que va en papel.
      assert.equal((s.match(/Forma B/g) || []).length, a === 'intro/rutas-ciclos.js' ? 1 : 0, a);
    }
    assert.match(INTRO_ROUTES[13].recordatorio_salida, /en papel.*No está en MercaLab/);
  });
});
