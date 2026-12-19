#!/usr/bin/env node
// Valida intro/data/casos-chile-2027.json y escribe la copia .js que lee la
// página. Uso: npm run casos
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('../../intro/casos.js');
const raiz = path.join(__dirname, '..', '..', 'intro', 'data');
const archivo = path.join(raiz, 'casos-chile-2027.json');
let j;
try { j = JSON.parse(fs.readFileSync(archivo, 'utf8')); } catch (err) {
  console.error('No pude leer ' + archivo + ' como JSON: ' + err.message); process.exit(1);
}
const errores = C.validar(j);
if (errores.length) { console.error('Corrige casos-chile-2027.json:\n- ' + errores.join('\n- ')); process.exit(1); }
fs.writeFileSync(path.join(raiz, 'casos-chile-2027.js'), C.comoScript(j));
const v = j.ciclos.filter((c) => c.estado === 'verificado').map((c) => c.ciclo);
console.log('Listo: casos-chile-2027.js. Ciclos con dato verificado: ' + (v.join(', ') || 'ninguno') + '.');
