// intro/index.html en jsdom: registro, ciclos y los siete pasos (§8.2–§8.6, §8.9).

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const { abrirTrayectoria } = require('../../test/helpers/trayectoria.js');
const { PUBLICADAS, BORRADORES } = require('../../test/helpers/publicadas.js');
const { cifrasMalEscritas } = require('../../test/helpers/cifras.js');
const T = require('../trayectoria.js');
const { INTRO_ROUTES } = require('../rutas-ciclos.js');

const CODIGO = 'IE27-7KQM-4RTD';
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const texto = (t, id) => t.$(id).textContent.replace(/\s+/g, ' ').trim();
const ciclo = (t, c) => t.document.querySelector(`#listaCiclos button[data-ciclo="${c}"]`);
const CON_CODIGO = { [T.CLAVE_CODIGO]: JSON.stringify(CODIGO) };
// Fechas fijas: la semana 4 (Ruta 4) y una semana antes de que se abra.
const SEMANA_4 = '2027-03-30T10:15:00-03:00';
const ANTES = '2027-03-22T23:59:00-03:00';

describe('registro (§8.2)', () => {
  let t;
  before(async () => { t = await abrirTrayectoria({ silenciar: true }); });
  after(() => t && t.cerrar());

  test('sin código guardado abre el registro, sin errores ni red', () => {
    assert.equal(t.visible('pantRegistro'), true);
    assert.equal(t.visible('pantCiclos'), false);
    assert.equal(t.visible('avisoAlmacen'), false);
    assert.deepEqual(t.errores.map((e) => e.message), []);
    assert.deepEqual(t.peticionesDeRed, []);
  });

  test('el consentimiento está completo y la pregunta no viene marcada', () => {
    const c = texto(t, 'consentimiento');
    for (const frase of ['Tus datos en Introducción a la Economía 2027-1', 'MercaLab no envía datos a ningún servidor',
      '6 % de la nota del curso', 'nunca de grupos de menos de cinco estudiantes', 'Ley 19.628', 'Ley 21.719',
      'Tu respuesta no cambia tu nota', 'Pável Gómez Valera, pgomez@uft.cl']) {
      assert.ok(c.includes(frase), frase);
    }
    assert.equal(t.document.querySelectorAll('input[name=investigacion]:checked').length, 0);
  });

  test('generar: el registro no se descarga hasta responder la pregunta', () => {
    t.clic('btnGenerar');
    const codigo = texto(t, 'codigoNuevo');
    assert.equal(T.validarCodigo(codigo).ok, true);
    assert.equal(t.$('btnDescargarRegistro').disabled, true);
    t.clic('btnDescargarRegistro');
    assert.equal(t.descargas.length, 0);
    t.marcar('input[name=investigacion][value=no]');
    t.clic('btnDescargarRegistro');
    assert.equal(t.descargas.length, 1);
    assert.equal(t.descargas[0].nombre, `MercaLab_registro_${codigo}.md`);
    assert.equal(t.window.localStorage.getItem(T.CLAVE_CODIGO), JSON.stringify(codigo));
  });

  test('el archivo descargado es el registro de §8.2', async () => {
    const md = await t.leerDescarga(0);
    const codigo = texto(t, 'codigoNuevo');
    assert.match(md, new RegExp(`^---\\nschema: mercalab-intro-registro/1.0\\ncodigo: ${codigo}\\ngenerado_en: \\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d[+-]\\d\\d:\\d\\d\\nconsentimiento_version: 2027-1-v1\\ninvestigacion: no\\napp_version: 1.0.0\\n---\\n`));
    assert.equal(T.codigoDeArchivo(md), codigo);
  });

  test('un segundo código pide aviso al profesor', () => {
    t.clic('btnGenerar');
    assert.equal(t.visible('avisoSegundo'), true);
    assert.match(texto(t, 'avisoSegundo'), /Ya tienes un código\. Si generas otro, avísale al profesor/);
  });

  test('escribir el código: avisa letras que no existen y normaliza', () => {
    t.escribir('codigoManual', 'ie27-7kqm-4rto');
    t.clic('btnUsarCodigo');
    assert.equal(texto(t, 'avisoCodigo'), T.AVISO_LETRAS);
    t.escribir('codigoManual', 'ie27 7kqm 4rtd');
    t.clic('btnUsarCodigo');
    assert.equal(t.visible('pantCiclos'), true);
    assert.equal(texto(t, 'codigoActual'), CODIGO);
  });
});

describe('lista de ciclos', () => {
  let t;
  before(async () => { t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO }); });
  after(() => t && t.cerrar());

  test('con código guardado entra directo a sus ciclos', () => {
    assert.equal(t.visible('pantCiclos'), true);
    assert.equal(texto(t, 'codigoActual'), CODIGO);
  });

  test('en la semana 4: ciclos 1 a 5 abiertos, los demás publicados con fecha y el resto en borrador', () => {
    // Los 13 del curso; el ciclo de práctica va primero y aparte (test_practica.js).
    const botones = [...t.document.querySelectorAll('#listaCiclos button:not(.practica)')];
    assert.equal(botones.length, 13);
    assert.deepEqual(botones.map((b) => b.disabled), [false, false, false, false, false, true, true, true, true, true, true, true, true]);
    assert.match(botones[5].textContent, /Disponible desde el 6 de abril/);
    for (const k of PUBLICADAS.filter((x) => x > 6)) assert.match(botones[k - 1].textContent, /Disponible desde el \d+ de (abril|mayo|junio)/);
    for (const k of BORRADORES) assert.match(botones[k - 1].textContent, /Contenido pendiente/);
    assert.match(botones[3].textContent, /Ciclo 4 · Equilibrio y cambios en el equilibrio.*martes 30 de marzo y miércoles 31 de marzo.*Sin empezar/);
  });

  test('el día antes de disponible_desde, el ciclo sigue cerrado', async () => {
    const t2 = await abrirTrayectoria({ silenciar: true, ahora: ANTES, previo: CON_CODIGO });
    try {
      assert.equal(ciclo(t2, 4).disabled, true);
      assert.match(ciclo(t2, 4).textContent, /Disponible desde el 23 de marzo/);
      assert.equal(ciclo(t2, 3).disabled, false);
    } finally { t2.cerrar(); }
  });

  test('ninguna cifra con punto decimal', () => {
    assert.deepEqual(cifrasMalEscritas(t.document), []);
  });
});

describe('los siete pasos · ejemplo resuelto de la Ruta 4', () => {
  let t, b;
  before(async () => {
    t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO });
    ciclo(t, 4).click();
    b = () => t.window.MercaLabTrayectoriaUI.borrador();
  });
  after(() => t && t.cerrar());

  test('al abrir, solo la situación está disponible', () => {
    assert.equal(texto(t, 'tCiclo'), 'Ciclo 4 · Equilibrio y cambios en el equilibrio');
    assert.equal(texto(t, 'tituloSituacion'), '¿Cuánto stock pedir?');
    assert.match(texto(t, 'textoSituacion'), /^«Frutas del Valle» \(caso ficticio\) es una distribuidora/);
    const estados = T.PASOS.map((p) => texto(t, 'estado-' + p));
    assert.deepEqual(estados, ['En curso', 'Bloqueado', 'Bloqueado', 'Bloqueado', 'Bloqueado', 'Bloqueado', 'Bloqueado']);
    assert.equal(t.$('btnSesion').disabled, true);
    const cerrados = T.PASOS.filter((p) => t.$('paso-' + p).classList.contains('cerrado'));
    assert.deepEqual(cerrados, T.PASOS.slice(1), 'los pasos bloqueados esconden su contenido');
  });

  test('la situación trae el dato chileno del ciclo, con fuente y fecha (§8.10)', () => {
    assert.equal(texto(t, 'tituloDatoCaso'), 'Dato chileno');
    const d = texto(t, 'datoCaso');
    assert.match(d, /Uva Thompson seedless de primera en el mercado mayorista Lo Valledor/);
    assert.match(d, /20\.000 pesos por bandeja de 8 kg/);
    assert.match(d, /Fuente: ODEPA, boletín diario de precios mayoristas\. Dato de 06-07-2026\. Verificado el 17-12-2026\./);
    assert.equal(t.$('datoCaso').querySelector('a'), null, 'sin enlace mientras el JSON no traiga uno');
    assert.ok(t.$('textoSituacion').compareDocumentPosition(t.$('datoCaso')) & t.window.Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('bajo la situación, una nota dice que la letra s es un parámetro personal y dónde aparece', () => {
    assert.equal(texto(t, 'notaParametros'),
      'La letra s del texto es uno de tus parámetros personales. Su valor y el de los demás aparecen en el paso 3, Formalización.');
    assert.ok(t.$('textoSituacion').compareDocumentPosition(t.$('notaParametros')) & t.window.Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('los ciclos publicados traen la nota; cada letra que nombra está en su tabla de parámetros', () => {
    const rutas = Object.values(INTRO_ROUTES).filter((r) => r.estado === 'publicada');
    assert.deepEqual(rutas.map((r) => r.ciclo), PUBLICADAS);
    for (const r of rutas) {
      assert.match(r.nota_parametros, /parámetros? personal(es)?\. .*[Aa]parecen? en el paso 3, Formalización\.$/, 'ciclo ' + r.ciclo);
      const etiquetas = r.visibles.map((x) => x.etiqueta).join(' ');
      const letras = (r.nota_parametros.match(/^Las? letras? (?:del texto )?\(?([^)]*?)\)? (?:del texto )?(?:son|es)/) || [, ''])[1]
        .split(/, | y /).filter(Boolean);
      for (const l of letras) {
        assert.ok(etiquetas.includes('(' + l + ')'), 'ciclo ' + r.ciclo + ': ' + l);
        assert.ok(r.situacion.includes(l), 'ciclo ' + r.ciclo + ': ' + l + ' en la situación');
      }
      if (/^Las? letras?/.test(r.nota_parametros)) assert.ok(letras.length > 0, 'ciclo ' + r.ciclo);
    }
  });

  test('situación leída abre la predicción; la sesión se valida', () => {
    t.clic('btnLei');
    assert.equal(texto(t, 'estado-situacion'), 'Completo');
    assert.equal(t.$('btnSesion').disabled, false);
    t.escribir('f-seccion', 'martes');
    t.escribir('f-sesion', 'k7po');
    t.clic('btnSesion');
    assert.equal(texto(t, 'avisoSesion'), T.AVISO_LETRAS);
    t.escribir('f-sesion', 'k7p2');
    t.clic('btnSesion');
    assert.equal(texto(t, 'sesionFijada'), 'Sesión: K7P2 · sección: martes.');
    assert.equal(b().parametros.texto_semilla, 'IE27-7KQM-4RTD|C04|K7P2');
  });

  test('sus parámetros personales son los del Anexo A', () => {
    const filas = [...t.document.querySelectorAll('#tablaParametros tbody tr')].map((tr) => [...tr.cells].map((c) => c.textContent));
    assert.deepEqual(filas.map((f) => f[1]), ['396', '4', '60', '10', '3', '4']);
    assert.equal(filas[0][0], 'Intercepto de la demanda (a)');
  });

  test('la tabla muestra solo a, b, c, d, m y s: P* y Q* no aparecen en el paso', () => {
    const etiquetas = [...t.document.querySelectorAll('#tablaParametros tbody th')].map((th) => th.textContent);
    assert.deepEqual(etiquetas.map((e) => e.match(/\((\w+)\)$/)[1]), ['a', 'b', 'c', 'd', 'm', 's']);
    // Ni en la tabla ni en el resto de la formalización está el equilibrio
    // inicial (24 y 300) antes de responder.
    const formalizacion = texto(t, 'cuerpo-formalizacion');
    assert.doesNotMatch(formalizacion, /\b24\b|\b300\b/);
    assert.match(formalizacion, /a\. Resuelve el sistema Qd = a − bP, Qo = c \+ dP\. ¿Cuál es el precio de equilibrio, P\*\?/);
    const ids = [...t.document.querySelectorAll('#cuerpo-formalizacion .item')].map((x) => x.dataset.item);
    assert.deepEqual(ids, ['P0', 'Q0', 'c1', 'P1', 'Q1', 'pedido0', 'pedido1']);
  });

  test('predicción: incompleta avisa; sellar pide confirmación y deja una huella', () => {
    assert.equal(t.$('btnExportar').disabled, true);
    assert.equal(t.visible('bloqueoExportar'), true);
    assert.equal(texto(t, 'bloqueoExportar'), 'Se activa cuando sellas tu predicción (o eliges seguir sin sellar).');
    t.clic('btnSellarPrediccion');
    assert.match(texto(t, 'avisoPrediccion'), /Completa: Precio/);
    t.marcar('input[name=pv-precio][value=sube]');
    t.marcar('input[name=pv-cantidad][value=baja]');
    t.marcar('input[name=pv-confianza][value=media]');
    t.escribir('pv-texto', 'Sube el precio.\nBaja la cantidad.\nPor la helada.');
    t.clic('btnSellarPrediccion');
    assert.equal(t.visible('confirmarSello'), true);
    assert.equal(b().pasos.prediccion.estado, 'abierta', 'todavía no');
    t.clic('btnSellarSi');
    const p = b().pasos.prediccion;
    assert.equal(p.estado, 'sellada');
    assert.equal(p.huella_sha256, sha(`mercalab-intro|${CODIGO}|C04|K7P2|prediccion|${p.sellada_en}|precio=sube;cantidad=baja|media|Sube el precio.\nBaja la cantidad.\nPor la helada.`));
    assert.equal(t.visible('formPrediccion'), false);
    assert.match(texto(t, 'prediccionSellada'), new RegExp(`Predicción sellada a las \\d\\d:\\d\\d\\..*Huella: ${p.huella_sha256}`));
    assert.match(texto(t, 'prediccionSellada'), /No es una firma/);
    assert.equal(t.$('btnExportar').disabled, false);
    assert.equal(t.visible('bloqueoExportar'), false, 'con el botón activo, la línea se oculta');
  });

  test('formalización: ✓ y ✗ sin mostrar el valor correcto', () => {
    assert.equal(texto(t, 'estado-formalizacion'), 'En curso');
    t.escribir('q-P1', '26');
    t.clic('b-P1');
    assert.equal(texto(t, 'r-P1'), '✗ Revisa tu cálculo. Te quedan 2 intentos.');
    assert.ok(!texto(t, 'paso-formalizacion').includes('27'), 'no muestra el valor correcto');
    t.escribir('q-P1', 'veintisiete');
    t.clic('b-P1');
    assert.match(texto(t, 'r-P1'), /Escribe un número/);
    t.escribir('q-P1', '27');
    t.clic('b-P1');
    assert.equal(texto(t, 'r-P1'), '✓ Correcto (intento 2)');
    assert.equal(t.$('q-P1').disabled, true);
    for (const [id, x] of [['P0', '24'], ['Q0', '300'], ['c1', '18'], ['Q1', '288'], ['pedido0', '12']]) { t.escribir('q-' + id, x); t.clic('b-' + id); }
    assert.equal(texto(t, 'r-P0'), '✓ Correcto');
    for (const x of ['1', '2', '3']) { t.escribir('q-pedido1', x); t.clic('b-pedido1'); }
    assert.equal(texto(t, 'r-pedido1'), '✗ Sin más intentos (3 de 3).');
    assert.equal(texto(t, 'estado-formalizacion'), 'Completo');
  });

  test('contraste: enlace al laboratorio con sus números y sin datos personales', () => {
    const a = t.$('linkLab');
    assert.equal(a.getAttribute('href'), '../index.html#/comparador?a=396&b=4&c=60&d=10&c1=18&resuelve=1');
    assert.equal(a.getAttribute('target'), '_blank');
    assert.equal(a.getAttribute('rel'), 'noopener');
    assert.equal(a.textContent, 'Abrir en el laboratorio con mis parámetros');
    // Etapa 13: «resuelve primero» ya existe, así que la ruta no muestra la
    // alternativa del Volumen II.
    assert.equal(t.$('alternativaLab'), null);
    t.escribir('f-contraste-valores_leidos-P1', '27');
    t.escribir('f-diagnostico', 'Otro (explica).');
    assert.equal(texto(t, 'estado-contraste'), 'En curso');
    t.escribir('f-contraste-explicacion', 'Coincide salvo el redondeo.');
    assert.equal(texto(t, 'estado-contraste'), 'Completo');
  });

  test('narración: contador, confirmación y sello', () => {
    t.escribir('f-narracion_primera-texto', 'El precio sube en m porque la oferta baja en (b + d)·m.');
    assert.equal(texto(t, 'contadorPalabras'), '13 palabras · orientativo: 80 a 200.');
    t.clic('btnSellarNarracion');
    t.clic('btnNarracionSi');
    const n = b().pasos.narracion_primera;
    assert.equal(n.huella_sha256, sha(`mercalab-intro|${CODIGO}|C04|K7P2|narracion_primera|${n.sellada_en}|${n.texto}`));
    assert.equal(t.visible('edicionNarracion'), false);
    assert.match(texto(t, 'narracionSellada'), /Narración sellada a las/);
  });

  test('transferencia y salida', () => {
    t.escribir('q-transf_P', '26'); t.clic('b-transf_P');
    t.escribir('q-transf_Q', '292'); t.clic('b-transf_Q');
    assert.equal(texto(t, 'estado-salida'), 'Bloqueado', 'falta la explicación');
    t.escribir('f-transferencia-explicacion', 'La oferta baja menos.');
    assert.equal(texto(t, 'estado-salida'), 'En curso');
    t.escribir('f-salida-recomendacion', 'Pedir 11,52 toneladas a 2.700 pesos el kilo.');
    t.escribir('f-salida-sacrificio', 'Vender menos.');
    t.escribir('f-salida-condicion_de_cambio', 'Si la helada es menor.');
    assert.equal(texto(t, 'estado-salida'), 'Completo');
    assert.ok(T.PASOS.every((p) => b().pasos[p].abierto_en), 'cada paso registra su hora de inicio');
  });

  test('retroalimentación por criterio: contraste, narración y salida, sin juzgar', () => {
    const texto = (t, id) => [...t.$(id).children].map((li) => li.textContent).join(' ');
    assert.match(texto(t, 'retroContraste'), /calculaste 27 y leíste 27 en el laboratorio\. Coinciden\./);
    assert.match(texto(t, 'retroNarracion'), /^Tu narración menciona estos parámetros: b, d, m\. No encontré una unidad de medida \(por ejemplo, «toneladas» o «kilos»\)\./);
    assert.match(texto(t, 'retroSalida'), /Tu salida dice qué se sacrifica: sí\. .*No encontré el valor, la fuente y la fecha del dato chileno que usaste\./);
    for (const id of ['retroContraste', 'retroNarracion', 'retroSalida']) assert.doesNotMatch(texto(t, id), /No explicaste|nivel|nota/i);
  });

  test('después de la sesión: revisión, registro de IA, alerta y autoevaluación', () => {
    assert.equal(t.$('f-revision').disabled, false);
    t.escribir('f-revision', 'Otra explicación completamente distinta sobre por qué conviene pedir menos uva esta semana.');
    const rv = b().revision;
    assert.equal(rv.proporcion_cambio, 1);
    assert.equal(rv.alerta, 'cambio_alto_sin_registro');
    assert.equal(texto(t, 'alertaRevision'), T.MENSAJE_ALERTA);
    assert.equal(t.visible('preguntasIA'), false);
    t.document.querySelector('input[name=uso-ia][value=si]').click();
    assert.equal(t.visible('preguntasIA'), true);
    for (const c of T.USO_IA_CAMPOS) t.escribir('f-ia-' + c, 'respuesta ' + c);
    assert.equal(b().revision.alerta, 'ninguna');
    assert.equal(texto(t, 'alertaRevision'), '');
    assert.equal(b().pasos.narracion_primera.texto, 'El precio sube en m porque la oferta baja en (b + d)·m.', 'la primera no cambia');
    t.clic('btnCopiarNarracion');
    assert.equal(b().revision.proporcion_cambio, 0);
    t.document.querySelector('input[name=ae-N1][value="3"]').click();
    t.escribir('f-ae-comentario', 'Explico el denominador.');
    assert.deepEqual(JSON.parse(JSON.stringify(b().autoevaluacion)), { N1: 3, comentario: 'Explico el denominador.' });
    assert.equal(t.document.querySelectorAll('#tablaN1 tbody tr').length, 4);
  });

  test('exportar bitácora: archivo .md válido; advierte un dato personal antes de exportar', async () => {
    const B = require('../bitacora.js');
    const antes = t.descargas.length;
    const mds = () => t.descargas.filter((x) => x.nombre.endsWith('.md')).length;
    const mdsAntes = mds();
    t.clic('btnExportar');
    assert.equal(t.descargas.length, antes + 1);
    assert.equal(t.descargas[antes].nombre, 'MercaLab_Intro_C04_IE27-7KQM-4RTD.md');
    const md = await t.leerDescarga(antes);
    // El PDF llega después: jsPDF y la fuente se cargan al exportar, desde vendor/.
    for (let i = 0; i < 300 && !/^Descargaste/.test(texto(t, 'exportadoPdf')); i++) await new Promise((r) => setTimeout(r, 20));
assert.equal(texto(t, 'exportadoPdf'), 'Descargaste MercaLab_Intro_C04_IE27-7KQM-4RTD.pdf.');
    assert.equal(t.descargas[antes + 1].nombre, 'MercaLab_Intro_C04_IE27-7KQM-4RTD.pdf');
    assert.equal(t.descargas[antes + 1].blob.type, 'application/pdf');
    assert.deepEqual(t.peticionesDeRed, []);
    const r = B.importarMd(md);
    assert.equal(r.ok && r.huella_ok, true);
    assert.equal(r.datos.pasos.narracion_primera.huella_sha256, b().pasos.narracion_primera.huella_sha256);
    assert.match(texto(t, 'exportado'), /^Descargaste MercaLab_Intro_C04_IE27-7KQM-4RTD\.md\./);
    t.escribir('f-salida-cambio_en_mi_forma', 'Mi correo es alguien@ejemplo.cl');
    t.clic('btnExportar');
    assert.equal(mds(), mdsAntes + 1, 'no exporta sin avisar');
    assert.equal(t.visible('avisoDatoPersonal'), true);
    assert.match(texto(t, 'avisoDatoPersonal'), /^Parece que escribiste un dato personal; tu bitácora solo debe llevar tu código\./);
    t.clic('btnRevisarTextos');
    t.escribir('f-salida-cambio_en_mi_forma', '');
    t.clic('btnExportar');
    assert.equal(mds(), mdsAntes + 2);
    // Si el PDF falla (por ejemplo, en un teléfono), el .md ya está descargado y la app lo explica.
    const construir = t.window.MercaLabPdf.construir;
    t.window.MercaLabPdf.construir = () => { throw new Error('sin memoria'); };
    t.clic('btnExportar');
    assert.equal(mds(), mdsAntes + 3);
    for (let i = 0; i < 100 && !/^No pude/.test(texto(t, 'exportadoPdf')); i++) await new Promise((r) => setTimeout(r, 10));
    assert.match(texto(t, 'exportadoPdf'), /^No pude crear el PDF en este dispositivo\. Tu \.md ya se descargó y es el archivo que se corrige: súbelo a Efinis\./);
    t.window.MercaLabPdf.construir = construir;
    globalThis.__bitacora = md;
  });

  test('cómo vas: carga la bitácora exportada y muestra el avance', async () => {
    t.clic('btnVolver');
    const input = t.$('archivoBitacoras');
    Object.defineProperty(input, 'files', { configurable: true,
      value: [new t.window.File([globalThis.__bitacora], 'MercaLab_Intro_C04_IE27-7KQM-4RTD.md', { type: 'text/markdown' })] });
    input.dispatchEvent(new t.window.Event('change'));
    for (let i = 0; i < 20 && !t.$('tablaAvance'); i++) await new Promise((r) => setTimeout(r, 10));
    assert.match(texto(t, 'avisosCarga'), /cargada \(Ciclo 4\)/);
    assert.match(texto(t, 'avancePredicciones'), /Acertaste la dirección en 1\. Calibración \(puntaje de Brier, de 0 a 1; más bajo es mejor\): 0,06\./);
    const fila = [...t.$('tablaAvance').querySelectorAll('tbody td')].map((x) => x.textContent);
    assert.deepEqual(fila.slice(0, 3), ['4', 'Acertada (confianza media)', '5 de 7']);
    assert.match(texto(t, 'explicacionesPrediccion'), /^Ciclo 4 ?La helada daña parrones/);
    ciclo(t, 4).click();
  });

  test('cómo vas: una bitácora del modo demostración se rechaza diciendo por qué', async () => {
    t.clic('btnVolver');
    const demo = require('node:fs').readFileSync(require('node:path').join(__dirname, 'fixtures', 'C04_demostracion_sin_sellar.md'), 'utf8');
    const input = t.$('archivoBitacoras');
    Object.defineProperty(input, 'files', { configurable: true,
      value: [new t.window.File([demo], 'MercaLab_Intro_C04_IE27-DEMO-0000.md', { type: 'text/markdown' })] });
    input.dispatchEvent(new t.window.Event('change'));
    for (let i = 0; i < 20 && !/DEMO/.test(texto(t, 'avisosCarga')); i++) await new Promise((r) => setTimeout(r, 10));
    assert.equal(texto(t, 'avisosCarga'),
      'MercaLab_Intro_C04_IE27-DEMO-0000.md: Es una bitácora del modo demostración: no cuenta para tu avance. Carga las que exportaste con tu código.');
    ciclo(t, 4).click();
  });

  test('el borrador queda en localStorage y se recupera al volver a abrir', async () => {
    const clave = T.claveBorrador(4, CODIGO);
    const guardado = t.window.localStorage.getItem(clave);
    assert.ok(guardado);
    const t2 = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: { ...CON_CODIGO, [clave]: guardado } });
    try {
      assert.match(ciclo(t2, 4).textContent, /Siete pasos completos/);
      ciclo(t2, 4).click();
      assert.equal(texto(t2, 'r-P1'), '✓ Correcto (intento 2)');
      assert.equal(t2.visible('formPrediccion'), false);
      assert.equal(t2.window.MercaLabTrayectoriaUI.borrador().pasos.narracion_primera.huella_sha256, b().pasos.narracion_primera.huella_sha256);
    } finally { t2.cerrar(); }
  });

  test('cada campo tiene su etiqueta; sin errores, sin red, sin punto decimal', () => {
    for (const e of t.document.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=file]), select, textarea')) {
      const etiqueta = t.document.querySelector(`label[for="${e.id}"]`) || e.closest('label');
      assert.ok(etiqueta, `#${e.id} sin etiqueta`);
    }
    for (const r of t.document.querySelectorAll('input[type=radio], input[type=checkbox]')) assert.ok(r.closest('label'), r.name);
    assert.deepEqual(t.errores.map((e) => e.message), []);
    assert.deepEqual(t.peticionesDeRed, []);
    assert.deepEqual(cifrasMalEscritas(t.document), []);
  });
});

describe('casos especiales', () => {
  test('sin localStorage (modo privado): avisa y funciona en memoria', async () => {
    const t = await abrirTrayectoria({ silenciar: true, almacen: 'bloqueado', ahora: SEMANA_4 });
    try {
      assert.equal(t.visible('avisoAlmacen'), true);
      assert.match(texto(t, 'avisoAlmacen'), /no permite guardar borradores/);
      t.escribir('codigoManual', CODIGO);
      t.clic('btnUsarCodigo');
      ciclo(t, 1).click();
      t.clic('btnLei');
      assert.equal(texto(t, 'estado-situacion'), 'Completo');
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('llegó tarde: sigue sin sellar, con confirmación', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO });
    try {
      ciclo(t, 3).click();
      t.clic('btnLei');
      t.escribir('f-seccion', 'miercoles');
      t.$('f-falta').checked = true;
      t.$('f-falta').dispatchEvent(new t.window.Event('change'));
      t.clic('btnSesion');
      assert.equal(texto(t, 'sesionFijada'), 'Sesión: SIN-SESION (falta justificada) · sección: miércoles.');
      t.clic('btnSinSellar');
      t.clic('btnSinSellarSi');
      assert.equal(t.window.MercaLabTrayectoriaUI.borrador().pasos.prediccion.estado, 'sin_sellar');
      assert.match(texto(t, 'prediccionSellada'), /sin predicción sellada/);
      assert.equal(texto(t, 'estado-formalizacion'), 'En curso');
    } finally { t.cerrar(); }
  });

  test('Ruta 2: enlaza a L2 Asignación con los parámetros personales, sin alternativa', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO });
    try {
      ciclo(t, 2).click();
      t.clic('btnLei');
      t.escribir('f-seccion', 'martes');
      t.escribir('f-sesion', 'K7P2');
      t.clic('btnSesion');
      const v = T.valores(t.window.MercaLabTrayectoriaUI.borrador());
      const href = t.$('linkLab').getAttribute('href');
      assert.equal(href, '../index.html' + INTRO_ROUTES[2].url_laboratorio(v));
      assert.match(href, /^\.\.\/index\.html#\/asignacion\?K=\d+&a=\d+&b=\d+&p0=\d+&w=3$/);
      assert.equal(t.$('labNoPublicado'), null);
      assert.equal(t.$('alternativaLab'), null);
    } finally { t.cerrar(); }
  });

  test('modo demostración: abre todo, no guarda nada, y las rutas en borrador lo dicen', async () => {
    const t = await abrirTrayectoria({ silenciar: true });
    t.window.MercaLabRutasCiclos.INTRO_ROUTES[9].estado = 'borrador';
    try {
      t.clic('btnDemo');
      assert.equal(t.visible('bandaDemo'), true);
      assert.equal(texto(t, 'codigoActual'), 'IE27-DEMO-0000');
      assert.ok([...t.document.querySelectorAll('#listaCiclos button')].every((x) => !x.disabled));
      t.document.querySelector('#listaCiclos button[data-ciclo="9"]').click();
      assert.equal(t.visible('avisoBorradorRuta'), true);
      assert.equal(t.$('pasos').children.length, 0);
      t.document.querySelector('#btnVolver').click();
      t.document.querySelector('#listaCiclos button[data-ciclo="1"]').click();
      t.clic('btnLei');
      t.escribir('f-seccion', 'sin_seccion');
      t.clic('btnSesion');
      assert.equal(texto(t, 'sesionFijada'), 'Sesión: demostración · sección: sin sección.');
      assert.equal(t.window.localStorage.length, 0, 'nada guardado');
    } finally { t.cerrar(); }
  });

  test('borrar los borradores pide confirmación y deja solo lo de otras páginas', async () => {
    const clave = T.claveBorrador(4, CODIGO);
    const t = await abrirTrayectoria({ silenciar: true, previo: { ...CON_CODIGO, [clave]: '{}', otra: 'x' } });
    try {
      t.clic('btnBorrar');
      assert.equal(t.visible('confirmarBorrar'), true);
      assert.ok(t.window.localStorage.getItem(clave));
      t.clic('btnBorrarSi');
      assert.equal(t.window.localStorage.getItem(clave), null);
      assert.equal(t.window.localStorage.getItem(T.CLAVE_CODIGO), null);
      assert.equal(t.window.localStorage.getItem('otra'), 'x');
      assert.equal(t.visible('pantRegistro'), true);
    } finally { t.cerrar(); }
  });
});

describe('ciclos sin alternativa', () => {
  test('Ruta 1 (L1 publicado) y Ruta 3: enlace al laboratorio, sin alternativa', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO });
    try {
      for (const c of [1, 3]) {
        ciclo(t, c).click();
        t.clic('btnLei');
        t.escribir('f-seccion', 'martes');
        t.escribir('f-sesion', 'K7P2');
        t.clic('btnSesion');
        assert.ok(t.$('linkLab'), `ciclo ${c}`);
        assert.equal(t.$('alternativaLab'), null, `ciclo ${c}`);
        t.clic('btnVolver');
      }
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });
});

describe('andamiaje: explicar, no solo calcular', () => {
  test('lista de ciclos: «Cómo se trabaja cada ciclo» con los seis movimientos', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO });
    try {
      assert.equal(t.$('detallesMetodo').querySelector('summary').textContent, 'Cómo se trabaja cada ciclo (y para qué)');
      assert.equal(t.$('movimientos').children.length, 6);
      assert.equal(t.$('detallesMetodo').open, false);
    } finally { t.cerrar(); }
  });

  test('ciclo 4: antes de empezar, lectura, contexto de P0 y pauta de narración', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4, previo: CON_CODIGO });
    try {
      ciclo(t, 4).click();
      const antes = t.$('antesDeEmpezar');
      assert.ok(antes.compareDocumentPosition(t.$('pasos')) & t.window.Node.DOCUMENT_POSITION_FOLLOWING);
      assert.match(texto(t, 'competencia'), /^Al terminar este ciclo deberías poder /);
      const mc = t.$('miniCaso');
      assert.equal(mc.open, false);
      assert.match(mc.querySelector('summary').textContent, /^Mini caso de la historia económica de Chile: El cobre cambió de precio/);
      assert.equal(t.$('miniCasoPorVerificar'), null);
      assert.doesNotMatch(texto(t, 'miniCaso'), /por verificar/);
      const dts = [...t.$('analisisMiniCaso').children].filter((x) => x.tagName === 'DT').map((x) => x.textContent);
      assert.deepEqual(dts, ['Lo que se observa', 'El modelo que elegimos, y por qué', 'Leer los hechos con el modelo',
        'Los efectos, eslabón por eslabón', 'La narración completa', 'Los límites del modelo']);
      assert.match(texto(t, 'ahoraTu'), /^Ahora tú\. Tu caso tiene otros hechos/);
      // Paso 1: la lectura viene después del texto de la situación y solo pregunta.
      assert.ok(t.$('textoSituacion').compareDocumentPosition(t.$('lecturaSituacion')) & t.window.Node.DOCUMENT_POSITION_FOLLOWING);
      for (const li of t.$('preguntasLectura').children) assert.match(li.textContent, /\?$/);
      // Paso 3: el contexto va antes de la pregunta.
      t.clic('btnLei');
      t.escribir('f-seccion', 'martes');
      t.escribir('f-sesion', 'K7P2');
      t.clic('btnSesion');
      const item = t.document.querySelector('[data-item=P0]');
      assert.equal(item.firstElementChild.id, 'ctx-P0');
      assert.doesNotMatch(texto(t, 'ctx-P0'), /\d/);
      assert.equal(t.document.querySelector('[data-item=pedido1] .contexto'), null);
      // Paso 5: las tres preguntas guía del encargo siguen, y se suma la pauta.
      assert.equal(t.$('pautaNarracion').children.length, 5);
      assert.match(texto(t, 'cuerpo-narracion_primera'), /¿Qué representa\?/);
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('ciclo 12: la escena va antes del análisis, y el análisis pregunta en cada parte', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: '2027-06-15T10:00:00-04:00', previo: CON_CODIGO });
    // Un mini caso sin revisar lleva el aviso antes de la escena.
    t.window.MercaLabAndamiaje.CICLOS[12].mini_caso.estado = 'por_verificar';
    try {
      ciclo(t, 12).click();
      assert.match(texto(t, 'miniCasoPorVerificar'), /^Relato por verificar/);
      const orden = ['miniCasoPorVerificar', 'esquemaEscena', 'vocesEscena', 'decisionEscena', 'respuestasEscena', 'analisisMiniCaso'].map((id) => t.$(id));
      for (let i = 1; i < orden.length; i++) assert.ok(orden[i - 1].compareDocumentPosition(orden[i]) & t.window.Node.DOCUMENT_POSITION_FOLLOWING);
      assert.equal(t.$('fichaEscena').querySelectorAll('dt').length, 5);
      assert.match(texto(t, 'miniCaso'), /personajes de esta escena y lo que dicen son imaginados/);
      assert.equal(t.$('esquemaEscena').querySelectorAll('li.cambia').length, 2);
      assert.equal(t.$('analisisMiniCaso').querySelectorAll('.pregunta-parte').length, 6);
      assert.ok(t.$('analisisMiniCaso').querySelectorAll('.cadena li').length >= 4);
      assert.deepEqual(t.errores.map((e) => e.message), []);
    } finally { t.cerrar(); }
  });

  test('una ruta en borrador no muestra andamiaje', async () => {
    const t = await abrirTrayectoria({ silenciar: true, ahora: SEMANA_4 });
    t.window.MercaLabRutasCiclos.INTRO_ROUTES[7].estado = 'borrador';
    try {
      t.clic('btnDemo');
      ciclo(t, 7).click();
      assert.equal(t.$('antesDeEmpezar').children.length, 0);
      assert.equal(t.$('competencia'), null);
    } finally { t.cerrar(); }
  });
});
