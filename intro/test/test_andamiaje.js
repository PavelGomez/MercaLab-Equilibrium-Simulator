// Andamiaje para explicar, no solo calcular (intro/andamiaje.js).
//
// Pedido del profesor del 18-12-2026; la petición está en
// docs/encargo-intro-2027/Prompt_andamiaje_narrativo_v1.md (sección 7).

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const A = require('../andamiaje.js');
const { INTRO_ROUTES } = require('../rutas-ciclos.js');

const { PUBLICADAS } = require('../../test/helpers/publicadas.js');

// Lo que el caso propio pide mover (respuesta de la predicción y de la
// formalización). El mini caso de esas rutas debe usar otro desplazamiento,
// para mostrar el método sin dar la respuesta.
const DESPLAZAMIENTO_PROPIO = {
  3: ['la oferta, a la izquierda', 'la demanda, a la derecha', 'la demanda, a la izquierda'],
  4: ['la oferta, a la izquierda'],
  5: ['la oferta, a la derecha'],
};

function textos(x) {
  if (typeof x === 'string') return [x];
  if (Array.isArray(x)) return x.flatMap(textos);
  if (x && typeof x === 'object') return Object.values(x).flatMap(textos);
  return [];
}

describe('andamiaje · estructura', () => {
  test('solo los ciclos publicados', () => {
    assert.deepEqual(Object.keys(A.CICLOS).map(Number), PUBLICADAS);
    for (const k of PUBLICADAS) assert.equal(INTRO_ROUTES[k].estado, 'publicada');
  });

  test('método: seis movimientos, con nombre y texto', () => {
    assert.deepEqual(A.METODO.movimientos.map((m) => m.nombre),
      ['Observar', 'Elegir un modelo', 'Leer los hechos con el modelo', 'Deducir los efectos', 'Narrar', 'Marcar los límites']);
    assert.match(A.METODO.movimientos[2].texto, /ceteris paribus/);
    assert.equal(A.PAUTA_NARRACION.length, 5);
    for (const p of A.PAUTA_NARRACION) assert.match(p, /\?/);
  });

  for (const k of PUBLICADAS) {
    test(`ciclo ${k}: competencia, lectura, contextos y mini caso completos`, () => {
      const a = A.CICLOS[k];
      assert.match(a.competencia, /^Al terminar este ciclo deberías poder /);
      assert.ok(a.lectura.observa && a.lectura.modelo);
      assert.ok(a.lectura.preguntas.length >= 4);
      for (const p of a.lectura.preguntas) assert.match(p, /\?$/, p);
      const ids = INTRO_ROUTES[k].preguntas.map((q) => q.id);
      assert.ok(Object.keys(a.contextos).length >= 4);
      for (const id of Object.keys(a.contextos)) assert.ok(ids.includes(id), `${k}: ${id} no es una pregunta de la ruta`);
      const mc = a.mini_caso;
      assert.ok(mc.titulo && mc.epoca);
      assert.equal(mc.estado, 'verificado');
      assert.ok(mc.verificar.length >= 3);
      assert.ok(mc.relato.length >= 2 && mc.relato.length <= 4, `${k}: relato`);
      assert.ok(Array.isArray(mc.abiertas) && mc.docente.length >= 2, `${k}: abiertas y ficha docente`);
      for (const [clave] of A.PARTES) assert.ok(mc.analisis[clave], `${k}: falta ${clave}`);
      for (const [clave] of A.LECTURA) assert.ok(mc.analisis.lectura[clave], `${k}: falta lectura.${clave}`);
      assert.match(mc.analisis.lectura.supuestos, /ceteris paribus/);
    });
  }

  test('la ruta 4 da contexto a P0 y Q0, las preguntas nuevas', () => {
    assert.match(A.CICLOS[4].contextos.P0, /único precio en que esas dos cantidades coinciden/);
    assert.ok(A.CICLOS[4].contextos.Q0);
  });
});

describe('andamiaje · la escena de los mini casos', () => {
  for (const k of PUBLICADAS) {
    test(`ciclo ${k}: lugar, momento, cambio, voces, decisión y tres respuestas`, () => {
      const mc = A.CICLOS[k].mini_caso, s = mc.escena;
      for (const [c] of A.FICHA) assert.ok(s.ficha[c], `${k}: ficha.${c}`);
      assert.match(s.ficha.momento, /\b(18|19|20)\d\d\b/);
      const palabras = mc.relato.join(' ').split(/\s+/).length;
      assert.ok(palabras >= 160 && palabras <= 260, `${k}: ${palabras} palabras`);
      assert.ok(s.voces.length >= 3 && s.voces.every((v) => v.quien && v.dice));
      assert.match(s.decision, /decidir/);
      for (const [c] of A.RESPUESTAS) assert.ok(s.respuestas[c], `${k}: ${c}`);
      assert.ok(s.esquema.antes.length >= 2 && s.esquema.cambia.every((i) => s.esquema.despues[i]) && s.esquema.pie);
      // Los efectos van en eslabones, y «observa» separa lo documentado de lo imaginado.
      assert.ok(Array.isArray(mc.analisis.efectos) && mc.analisis.efectos.length >= 4);
      assert.match(mc.analisis.observa, /documentad/);
      assert.match(mc.analisis.observa, /imaginad/);
    });
  }
});

describe('andamiaje · reglas', () => {
  test('sin cifras en lo que se dice del caso propio', () => {
    for (const k of PUBLICADAS) {
      const a = A.CICLOS[k];
      for (const t of textos([a.competencia, a.lectura, a.contextos])) assert.doesNotMatch(t, /\d/, `${k}: ${t}`);
    }
  });

  test('los mini casos no traen cifras: solo años (en lo que ve el estudiante)', () => {
    for (const k of PUBLICADAS) {
      const mc = A.CICLOS[k].mini_caso;
      for (const t of textos([mc.titulo, mc.epoca, mc.relato, mc.analisis, { ...mc.escena, esquema: { ...mc.escena.esquema, cambia: null } }])) {
        for (const x of t.match(/\d+/g) || []) assert.match(x, /^(18|19|20)\d\d$/, `${k}: «${x}» en ${t}`);
      }
    }
  });

  test('antes del sello no se adelanta la dirección de los efectos (Ruta 3 en adelante)', () => {
    for (const k of PUBLICADAS.filter((x) => x >= 3)) {
      const a = A.CICLOS[k];
      const afirmaciones = [a.competencia, a.lectura.observa, a.lectura.modelo];
      for (const t of afirmaciones) {
        assert.doesNotMatch(t, /\b(sube|suben|baja|bajan|aumenta|aumentan|disminuye|disminuyen|se contrae|se expande)\b/, `${k}: ${t}`);
        assert.doesNotMatch(t, /(oferta|demanda),? a la (derecha|izquierda)/, `${k}: ${t}`);
      }
    }
  });

  test('el mini caso usa otro desplazamiento que el caso propio (Rutas 3, 4 y 5)', () => {
    for (const [k, propios] of Object.entries(DESPLAZAMIENTO_PROPIO)) {
      const d = A.CICLOS[k].mini_caso.desplazamiento;
      assert.ok(d, k);
      assert.ok(!propios.includes(d), `${k}: el mini caso mueve ${d}, como el caso propio`);
    }
    // Ruta 3: las opciones de la predicción usan las mismas palabras.
    for (const v of INTRO_ROUTES[3].prediccion.variables.filter((x) => x.id.startsWith('noticia'))) {
      assert.ok(v.opciones.includes(A.CICLOS[3].mini_caso.desplazamiento));
    }
  });

  test('cada afirmación por verificar dice qué la respalda y cita fuentes completas del mini caso', () => {
    assert.equal(A.FUENTES_CONSULTA, '2026-12-18');
    for (const k of PUBLICADAS) {
      const mc = A.CICLOS[k].mini_caso;
      const claves = Object.keys(mc.fuentes);
      for (const c of claves) {
        const f = mc.fuentes[c];
        for (const campo of ['autor', 'fecha', 'titulo', 'url', 'apa', 'localizador']) assert.ok(f[campo], `${k}.${c}: falta ${campo}`);
        assert.match(f.url, /^https:\/\//, `${k}.${c}`);
        assert.doesNotMatch(f.autor + f.apa, /Wikipedia/, `${k}.${c}: el dictamen pide sustituir Wikipedia`);
      }
      const usadas = new Set();
      const citar = (c, donde) => { assert.ok(claves.includes(c), `${k}: ${c} (${donde}) no está en las fuentes`); usadas.add(c); };
      for (const v of mc.verificar) {
        assert.ok(v.afirmacion, k);
        assert.ok(['confirma', 'parcial', 'sin_fuente'].includes(v.respaldo), `${k}: ${v.afirmacion}`);
        if (v.respaldo === 'sin_fuente') assert.equal(v.fuentes.length, 0, `${k}: ${v.afirmacion}`);
        else assert.ok(v.fuentes.length >= 1, `${k}: ${v.afirmacion}`);
        if (v.respaldo !== 'confirma') assert.ok(v.nota, `${k}: un respaldo parcial explica qué falta`);
        for (const c of v.fuentes) citar(c, 'verificar');
      }
      for (const d of mc.docente) {
        assert.ok(d.titulo && d.texto, k);
        for (const c of d.fuentes) citar(c, 'docente');
      }
      for (const c of claves) assert.ok(usadas.has(c), `${k}: la fuente ${c} no respalda nada`);
      assert.equal(mc.estado, 'verificado', `${k}: el profesor los dio por revisados el 22-12-2026`);
    }
  });

  test('las frases que el dictamen descartó no sobreviven en lo que ve el estudiante', () => {
    const descartadas = [/se cerró/, /calendario/, /primera vez que entendió/, /casi todos sin éxito/, /segundo productor/,
      /más accesible para los consumidores/, /se subió a un avión por primera vez/, /reserva con anticipación/,
      /sin crédito/, /grados Richter/, /nadie había ido a sembrar/, /su mejor resultado/];
    for (const k of PUBLICADAS) {
      const mc = A.CICLOS[k].mini_caso;
      for (const t of textos([mc.titulo, mc.relato, mc.analisis, { ...mc.escena, esquema: { ...mc.escena.esquema, cambia: null } }])) {
        for (const r of descartadas) assert.doesNotMatch(t, r, `${k}: ${t}`);
      }
    }
  });

  test('lo que sigue abierto queda registrado (salmón, debutantes aéreos, calendario)', () => {
    assert.match(A.CICLOS[3].mini_caso.abiertas.join(' '), /accesible/);
    assert.match(A.CICLOS[6].mini_caso.abiertas.join(' '), /primera vez/);
    assert.match(A.CICLOS[2].mini_caso.abiertas.join(' '), /calendario uniforme/);
  });

  test('procedencia marcada', () => {
    assert.match(A.FUENTE, /^Redactado por Claude a pedido del profesor \(18-12-2026\); por revisar$/);
  });
});
