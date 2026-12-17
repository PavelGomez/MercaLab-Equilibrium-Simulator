#!/usr/bin/env node
// Genera test/snapshot/presets.json: el estado visible de cada ejemplo
// precargado de cada pestaña, leído desde index.html.
//
//   npm run instantanea
//
// Se ejecuta UNA VEZ sobre index.html intacto, antes del refactor de la fase 0.
// Después, test_caracterizacion.js compara contra este archivo. Si tras el
// refactor alguna cifra cambia, se reporta con el antes y el después: la
// instantánea NO se regenera para hacer pasar la prueba.

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { abrirMercaLab, RAIZ } = require('./dom.js');
const { ESCENARIOS } = require('./escenarios.js');
const { capturar } = require('./capturar.js');

const DESTINO = path.join(RAIZ, 'test', 'snapshot', 'presets.json');

function shaDeIndex() {
  try {
    return execFileSync('git', ['hash-object', 'index.html'], { cwd: RAIZ })
      .toString().trim();
  } catch {
    return null;
  }
}

async function main() {
  const escenarios = {};
  let fallos = 0;

  for (const esc of ESCENARIOS) {
    // Una instancia limpia por escenario: los paneles comparten estado
    // (applyCase toca Simulador y Comparador a la vez) y arrastrarlo
    // produciría una instantánea que depende del orden.
    const ml = await abrirMercaLab({ silenciar: true });
    try {
      esc.aplicar(ml);
      escenarios[esc.nombre] = capturar(ml, esc);
      if (ml.errores.length) {
        console.error(`  ! ${esc.nombre}: ${ml.errores.length} error(es) de página`);
        ml.errores.slice(0, 2).forEach((e) =>
          console.error(`      ${e.message.split('\n')[0]}`));
        fallos++;
      }
      if (ml.peticionesDeRed.length) {
        console.error(`  ! ${esc.nombre}: ${ml.peticionesDeRed.length} petición(es) de red`);
        fallos++;
      }
      console.log(`  · ${esc.nombre}: ${Object.keys(escenarios[esc.nombre].salidas).length} salidas`);
    } catch (e) {
      console.error(`  ✗ ${esc.nombre}: ${e.message}`);
      fallos++;
    } finally {
      ml.cerrar();
    }
  }

  const instantanea = {
    comentario: 'Generado por npm run instantanea. No editar a mano. No regenerar para hacer pasar una prueba.',
    index_html_sha1: shaDeIndex(),
    escenarios,
  };

  fs.mkdirSync(path.dirname(DESTINO), { recursive: true });
  fs.writeFileSync(DESTINO, JSON.stringify(instantanea, null, 2) + '\n', 'utf8');

  console.log(`\n${Object.keys(escenarios).length} escenarios → ${path.relative(RAIZ, DESTINO)}`);
  if (fallos) {
    console.error(`${fallos} escenario(s) con problemas. Revisa antes de usar esta instantánea.`);
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
