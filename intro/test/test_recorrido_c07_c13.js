// Recorrido completo de cada ciclo nuevo, en la página real (jsdom): registro,
// los siete pasos, exportación .md y .pdf, revisión, reexportación, recarga,
// reimportación, y el ingreso del .md con el consolidador en Python.

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const T = require('../trayectoria.js');
const B = require('../bitacora.js');
const Rutas = require('../../shared/mercalab-routes.js');
const { INTRO_ROUTES, parametrosPersonales } = require('../rutas-ciclos.js');
const { abrirTrayectoria } = require('../../test/helpers/trayectoria.js');
const { PUBLICADAS } = require('../../test/helpers/publicadas.js');

const NUEVAS = PUBLICADAS.filter((k) => k > 6);
const CODIGO = 'IE27-7KQM-4RTD', SESION = 'K7P2';
const PY = spawnSync('python3', ['--version']).status === 0;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const cl = (x) => String(x).replace('.', ',');

for (const k of NUEVAS) {
  describe(`recorrido del ciclo ${k}`, () => {
    const r = INTRO_ROUTES[k], v = parametrosPersonales(CODIGO, k, SESION);
    const ahora = r.fechas.martes + 'T10:00:00-04:00';
    const valor = (id) => (typeof v[id] === 'string' ? v[id] : v[id].valor());

    test('de la situación al ingreso docente', async () => {
      const t = await abrirTrayectoria({ silenciar: true, ahora, previo: { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) } });
      const texto = (id) => t.$(id).textContent.replace(/\s+/g, ' ').trim();
      const b = () => t.window.MercaLabTrayectoriaUI.borrador();
      try {
        t.document.querySelector(`#listaCiclos button[data-ciclo="${k}"]`).click();
        assert.equal(texto('tCiclo'), `Ciclo ${k} · ${r.titulo}`);
        // 1 · Situación: contexto sin cifras y andamiaje; el dato va por actualizar.
        assert.equal(t.$('datoCaso'), null);
        assert.match(texto('datoPendiente'), /^Dato chileno: por actualizar/);
        assert.ok(t.$('datoPendiente').querySelector('a').href.startsWith('https://'));
        assert.ok(t.$('competencia'));
        assert.doesNotMatch(t.document.body.textContent, /Forma B|salida espejo/i, 'el recordatorio solo sale después de exportar');
        t.clic('btnLei');
        // 2 · Predicción, sin nada marcado de antemano
        t.escribir('f-seccion', 'martes'); t.escribir('f-sesion', SESION); t.clic('btnSesion');
        assert.equal(t.document.querySelectorAll('#paso-prediccion input[type=radio]:checked').length, 0);
        for (const q of r.prediccion.variables) t.marcar(`input[name="pv-${q.id}"][value="${q.opciones[0]}"]`);
        t.marcar('input[name=pv-confianza][value=media]');
        t.escribir('pv-texto', 'Creo que ocurre eso por el costo que cambia.');
        t.clic('btnSellarPrediccion'); t.clic('btnSellarSi');
        assert.equal(b().pasos.prediccion.estado, 'sellada');
        // 3 · Formalización: ningún campo viene lleno; la primera se falla una vez
        for (const q of r.preguntas) assert.equal(t.$('q-' + q.id) ? t.$('q-' + q.id).value : '', '', q.id);
        const p0 = r.preguntas.find((q) => q.tipo === 'numero');
        t.escribir('q-' + p0.id, '987654'); t.clic('b-' + p0.id);
        assert.match(texto('r-' + p0.id), /Te quedan 2 intentos/);
        for (const q of r.preguntas) { t.escribir('q-' + q.id, cl(valor(q.id))); t.clic('b-' + q.id); assert.match(texto('r-' + q.id), /✓ Correcto/, q.id); }
        // 4 · Contraste: enlaces que MercaLab lee sin avisos y comprobación manual
        const enlaces = [t.$('linkLab'), t.$('linkLab2')].filter(Boolean);
        assert.equal(enlaces.length, r.url_laboratorio_2 ? 2 : 1);
        for (const a of enlaces) {
          const h = a.getAttribute('href');
          assert.doesNotMatch(h, /IE27|K7P2|codigo|sesion/i);
          assert.deepEqual(Rutas.leer(h.slice(h.indexOf('#'))).avisos, []);
        }
        assert.ok(r.contraste.length >= 2, 'al menos dos lecturas');
        for (const id of r.contraste) t.escribir('f-contraste-valores_leidos-' + id, cl(valor(id)));
        t.$('f-manual').click();
        assert.equal(b().pasos.contraste.url_usada, 'comprobación manual');
        assert.match(texto('retroContraste'), /en tu comprobación manual\. Coinciden\./);
        enlaces[0].dispatchEvent(new t.window.MouseEvent('click', { bubbles: true, cancelable: true }));
        assert.match(b().pasos.contraste.url_usada, /^\.\.\/index\.html#\//);
        assert.equal(t.$('f-manual').checked, false);
        t.escribir('f-diagnostico', 'Coincide.');
        // 5 · Narración
        const narra = 'Con mis números, ' + cl(valor(r.contraste[0])) + ' ' + r.reglas_presencia.unidades[0] + 's por ' + r.reglas_presencia.parametros[0] +
          ': cambia lo que se sacrifica y por eso la otra parte acepta, si los demás supuestos se mantienen.';
        t.escribir('f-narracion_primera-texto', narra); t.clic('btnSellarNarracion'); t.clic('btnNarracionSi');
        assert.match(texto('retroNarracion'), /Tu narración menciona estos conceptos o parámetros: /);
        assert.match(texto('retroNarracion'), /Encontré una unidad de medida/);
        // 6 · Transferencia
        for (const q of r.transferencia.preguntas) { t.escribir('q-' + q.id, cl(valor(q.id))); t.clic('b-' + q.id); assert.match(texto('r-' + q.id), /✓ Correcto/, q.id); }
        t.escribir('f-transferencia-explicacion', 'Cambia un solo supuesto.');
        // 7 · Salida
        t.escribir('f-salida-recomendacion', 'Firmar.'); t.escribir('f-salida-sacrificio', 'Se deja otra opción.');
        t.escribir('f-salida-condicion_de_cambio', 'Si cambia el costo.');
        for (const p of T.PASOS) assert.equal(texto('estado-' + p), 'Completo', p);
        // Exporta, revisa y vuelve a exportar
        assert.doesNotMatch(t.document.body.textContent, /Forma B|en papel, en la sala/i);
        t.clic('btnExportar');
        for (let i = 0; i < 400 && !/^Descargaste/.test(texto('exportadoPdf')); i++) await espera(20);
        const base = `MercaLab_Intro_C${String(k).padStart(2, '0')}_${CODIGO}`;
        assert.deepEqual(t.descargas.map((d) => d.nombre), [base + '.md', base + '.pdf']);
        // El diagnóstico de salida va en papel: solo se recuerda, después de exportar C13.
        const aviso = t.$('recordatorioSalida');
        if (k === 13) { assert.equal(aviso.hidden, false); assert.match(aviso.textContent, /en papel, .* 25 minutos/); } else assert.equal(aviso, null);
        const md1 = await t.leerDescarga(0);
        t.escribir('f-revision', narra + ' Además, agrego un límite.');
        t.document.querySelector('input[name=uso-ia][value=no_use]').click();
        t.clic('btnExportar');
        const i2 = t.descargas.findLastIndex((d) => d.nombre.endsWith('.md'));
        const md2 = await t.leerDescarga(i2);
        assert.doesNotMatch(md2, /Forma B/);
        const d1 = B.importarMd(md1), d2 = B.importarMd(md2);
        assert.ok(d1.ok && d1.huella_ok && d2.ok && d2.huella_ok);
        assert.equal(d1.datos.pasos.narracion_primera.huella_sha256, d2.datos.pasos.narracion_primera.huella_sha256, 'la primera narración no cambia');
        assert.equal(d1.datos.parametros.texto_semilla, `${CODIGO}|C${String(k).padStart(2, '0')}|${SESION}`);
        assert.ok(!('letra' in d1.datos.parametros.valores));
        const res = B.resumen(d2.datos, d2.huella_ok);
        assert.ok(res.explicacion);
        assert.deepEqual(res.primer_intento, { correctos: r.preguntas.length - 1, total: r.preguntas.length });
        assert.deepEqual(t.errores.map((e) => e.message), []);
        assert.deepEqual(t.peticionesDeRed, []);
        // Recarga: el borrador sigue y conserva el sello
        const previo = Object.fromEntries(Object.keys(t.window.localStorage).map((c) => [c, t.window.localStorage.getItem(c)]));
        const t2 = await abrirTrayectoria({ silenciar: true, ahora, previo });
        try {
          t2.document.querySelector(`#listaCiclos button[data-ciclo="${k}"]`).click();
          assert.equal(t2.window.MercaLabTrayectoriaUI.borrador().pasos.narracion_primera.huella_sha256, d1.datos.pasos.narracion_primera.huella_sha256);
        } finally { t2.cerrar(); }
        if (!PY) return;
        // Ingreso docente
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mercalab-'));
        fs.mkdirSync(path.join(dir, 'buzon'));
        fs.writeFileSync(path.join(dir, 'buzon', base + '.md'), md2);
        const py = spawnSync('python3', ['-c', `
import json, sys, bitacora as bit
t = open(sys.argv[1], encoding='utf-8').read()
f = bit.verificar(t, '${base}.md', None)
print(json.dumps(f, ensure_ascii=False, default=str))`, path.join(dir, 'buzon', base + '.md')],
        { cwd: path.join(__dirname, '..', '..', 'tools', 'consolidador'), encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
        fs.rmSync(dir, { recursive: true });
        assert.equal(py.status, 0, py.stderr);
        const f = JSON.parse(py.stdout);
        assert.deepEqual([f.ciclo, f.huella_archivo_ok, f.huella_prediccion_ok, f.narracion_huella_ok, f.parametros_recalculados_ok], [k, 'si', 'si', 'si', 'si'], f.observacion);
        const total = r.preguntas.length + r.transferencia.preguntas.length;
        assert.deepEqual([f.items_correctos_final, f.items_correctos_primer_intento], [total, total - 1]);
      } finally { t.cerrar(); }
    });
  });
}
