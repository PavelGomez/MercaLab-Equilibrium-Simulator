# CHANGELOG · MercaLab Equilibrium Simulator v1.1.0

**Fase 0 · Base** del encargo «MercaLab para Introducción a la Economía 2027-1»
(versión 1, 17 de diciembre de 2026).

Rama: `fase-0-base`. Versión anterior: v1.0.0 (24 de abril de 2026).

La fase 0 no agrega ninguna función visible nueva salvo los enlaces por URL. Deja
la base sobre la que se apoyan las fases 1 a 8: una sola definición de cada
fórmula, una red de pruebas que fija el comportamiento actual, y los parámetros
por URL que la Trayectoria necesita.

---

## Qué cambió

### Nuevo · modelo económico compartido

| Archivo | Qué contiene |
|:--|:--|
| `shared/mercalab-model.js` | UMD sin DOM, en la notación del curso Qd = a − b·P, Qo = c + d·P. `equilibrio`, `excedentes`, `excedenteConsumidor`, `excedenteProductor`, `elasticidadPunto`, `elasticidadArco`, `tramos`, `ingresoTotal`, `aDirecta`, `aInversa`. Ninguna función lanza: devuelven `{ok:false, motivo}` en español. |
| `shared/mercalab-areas.js` | `shoelace`, limpieza de vértices, conversión a `points` de SVG y `concuerda()` para comparar un área con su polígono. |
| `shared/mercalab-routes.js` | Lectura y escritura del hash `#/pestaña?clave=valor`. Sin DOM. |

`index.html` los carga con `<script src>` antes de su propio código.
`computeMarket`, `computeElasticities` y `computeSurplus` conservan su nombre, su
firma y las claves que devuelven: el resto de la interfaz no se tocó.

### Corregido · excedente del productor con c > 0

**Dónde estaba.** En dos sitios, no en uno. El encargo (§2) señala
`computeSurplus`; también estaba en línea dentro de `updateImpuesto`, para
`EP_pre` y `EP_post`.

**Qué pasaba.** El EP se calculaba siempre como el triángulo ½·(P − Ps_min)·Q con
Ps_min = max(0, −C/D). Cuando C > 0 la oferta ya entrega cantidad positiva a
precio cero: entre q = 0 y q = C el costo marginal es cero y el excedente es un
trapecio. El cálculo anterior lo subestimaba en ½·P·C.

**Antes → ahora**, con Qd = 260 − 4P, Qo = 10 + 6P (el caso obligatorio del §5.3):

| Panel | Cifra | Antes | Ahora |
|:--|:--|--:|--:|
| Excedentes | EP | 2.000 | **2.125** |
| Excedentes | BT | 5.200 | **5.325** |
| Impuestos (t = 5) | ΔEP | −298 | **−308** |

El EC nunca estuvo mal: sigue en 3.200 y ΔEC en −462.

**Confirmación independiente.** La línea «Verificación» del panel de impuestos
suma ΔEC + ΔEP + recaudación + PPM y debe dar cero. Con el triángulo daba 10 y la
interfaz lo rotulaba «≈ 0». Con el trapecio cierra exacto. El error no se
cancelaba al restar: valía ½·c·(Pp − P\*).

**El gráfico también.** El sombreado del EP se dibujaba como triángulo. Con C > 0
eso habría valido 2.000 mientras la cifra decía 2.125, así que ahora el polígono
viene del modelo, con el quiebre en (c, 0) incluido: el área dibujada y el número
salen de los mismos vértices (regla 5, criterio de aceptación 4).

**Ningún ejemplo precargado se movió.** Los seis paneles que calculan excedentes
tienen todos C < 0 en sus presets, donde el trapecio se reduce al triángulo de
siempre. Verificado con los 34 escenarios de la instantánea.

### Corregido · la identidad contable del subsidio no cerraba

Defecto independiente del anterior y anterior a esta fase.
`updateImpuesto` calculaba `ΔEC + ΔEP + govFlow + (isTax ? PPM : −PPM)`: en la
rama del subsidio restaba la pérdida de eficiencia, de modo que la identidad
nunca cerraba (se desviaba en 2·PPM) y la interfaz igual mostraba «≈ 0».

No era redondeo. En los escenarios precargados daba −30 y −70 en vez de 0.
Afectaba a **todos** los subsidios, con c positivo o negativo; los impuestos
siempre cerraron bien.

El signo correcto es +PPM en los dos casos: la variación del bienestar total es
ΔEC + ΔEP + govFlow y equivale a −(pérdida de eficiencia). El rótulo de la línea
también se corrigió: decía «+ −PIE» y ahora dice «+ PIE».

### Nuevo · parámetros por URL (§4)

Formato `#/excedentes?a=1080&b=40&c=-720&d=80`, en el hash para que no viaje al
servidor. Botón «Copiar enlace a este escenario» en las seis pestañas con
parámetros: Simulador, Comparador, Excedentes, Precios regulados, Impuestos y
Comercio.

- Nombres en la notación del curso y punto decimal. Un `2,5` se rechaza para que
  no se lea como 2.
- Las claves desconocidas se ignoran en silencio.
- Los valores fuera de rango cargan los valores por defecto y avisan.
- Nunca se leen ni se escriben código de estudiante, código de sesión, RUT,
  nombre, correo ni texto libre (§12). Si vienen, se descartan, se avisa y el
  resto del enlace sigue sirviendo.
- `resuelve=1` se acepta y se ignora mientras el modo «resuelve primero» (§7.1)
  no esté publicado: lo que no puede pasar es que invalide un enlace que la
  Trayectoria va a generar.
- **Decisión del profesor:** si un enlace trae a la vez la notación del curso y
  los parámetros nativos del Simulador, no se mezclan. Se cargan los valores por
  defecto y se avisa.

Simulador y Comparador emiten los parámetros nativos, para que un caso como
«Alza del ingreso» se pueda compartir sin perder la descomposición en exógenas, y
siguen leyendo la notación del curso que usan las URL del Anexo A. Comercio
convierte con `aInversa`/`aDirecta`: la pestaña sigue mostrando su forma inversa.

### Corregido · los textos que describen el EP contradecían la cifra

Tras corregir el cálculo, la fórmula impresa bajo los resultados seguía diciendo
`EP = ½·(P* − max(0,−C/D))·Q*`, que con C = 10 da 2.000 y contradecía el 2.125 que
la propia página mostraba dos líneas más arriba.

Ahora la nota de fórmulas del Simulador (`#simFormula`) y de Excedentes
(`#excFormula`) se arma según el caso y **con los números del caso**:

| Caso | Lo que imprime |
|:--|:--|
| C ≤ 0 | `EP = ½·(P* − Ps_min)·Q* = ½·(50 − 15)·70 = 1225 (triángulo; Ps_min = −C/D = 15)` |
| C > 0 | `EP = ½·P*·(C + Q*) = ½·25·(10 + 160) = 2125 (trapecio: a precio cero ya se ofrecen 10 unidades)` |

Cambios de texto, todos en la pestaña Excedentes:

- Leyenda del gráfico: «EC (triángulo azul)» → «EC (área azul)»; ídem el verde.
- Nota al pie: «El triángulo azul es el excedente del consumidor» → «El área
  azul…», y se explican las dos formas del área verde, con el quiebre en (C, 0).
- Bloque «Concepto»: el párrafo del EP da las dos ramas y ya no usa
  `max(0, −C/D)`.

Se revisó todo `index.html` buscando otras menciones. Las que quedan describen
áreas que **sí** son triángulos y no cambian: las áreas A, B, E, F y J1 de
Precios regulados, el triángulo de Harberger, los dos triángulos de la pérdida de
eficiencia de Comercio y la ganancia del comercio. `Math.max(0,-C/D)` sigue en el
código como rótulo del dominio del eje, que es su uso correcto.

### Corregido · el hash del escenario se quedaba pegado en la barra

Al cambiar de pestaña o de subpestaña a mano, la dirección seguía mostrando el
escenario anterior: `#/simulador?a0=…` mientras en pantalla se veía Impuestos y
Subsidios. Ahora se borra con `history.replaceState`, que no deja entrada en el
historial y no emite `hashchange`, de modo que no puede realimentarse.

Sobre `file://` algunos navegadores rechazan `replaceState` con un
`SecurityError` (jsdom lo hace). En ese caso entra un respaldo que vacía el hash:
el escenario deja de verse igualmente, al precio de una entrada en el historial.
El hash que acaba de poner «Copiar enlace» **no** se borra, porque es justo el
que el estudiante quiere copiar.

### Corregido · la etiqueta del botón «Copiar enlace» se quedaba pegada

Dos clics dentro de los 2,2 segundos dejaban el botón con el texto «✓ Enlace
copiado» de forma permanente: la etiqueta original se leía en cada clic, así que
la segunda pulsación capturaba el texto ya sustituido. Ahora se guarda una sola
vez en `data-etiqueta` y se cancela la restauración pendiente.

### Revisado · nada de lo nuevo puede colgar la página

A raíz de un cuelgue del equipo al abrir la página, se revisó todo lo añadido
buscando un ciclo o trabajo pesado al cargar. **No se encontró ningún mecanismo
capaz de provocarlo**, y lo que había se endureció:

- `index.html` no usa `setInterval`, `requestAnimationFrame` ni ningún bucle
  `while`. Los únicos `setTimeout` son de un disparo.
- El guardián que evitaba releer nuestro propio cambio de hash dependía de un
  `setTimeout(0)`. Como `hashchange` es asíncrono, el temporizador podía
  dispararse antes que el evento. **No colgaba nada** —aplicar es idempotente y
  nunca reescribe el hash, así que no hay ciclo posible—, pero sí producía
  trabajo redundante según el orden del navegador. Ahora el guardián recuerda
  exactamente el hash que escribió, sin temporizadores.
- `aplicarDesdeHash` lleva un contador, y las pruebas comprueban que cargar con
  hash lo aplica **una sola vez**, que cinco copias seguidas no disparan más de
  una relectura y que una ráfaga de doce cambios de hash se estabiliza.

El cuelgue no se pudo reproducir y puede no tener relación con MercaLab; queda
dicho que la revisión no encontró causa en el código nuevo, no que el código
nuevo quede descartado con certeza.

### Nuevo · pruebas e integración continua

`package.json` con `jsdom` como única dependencia de desarrollo y `npm test`.
GitHub Actions corre `npm test` en Node 20 y 22 en cada PR, más una comprobación
de que no entre ningún `src` remoto en el HTML.

**159 pruebas, todas en verde.**

| Archivo | Qué fija |
|:--|:--|
| `test/test_modelo.js` (35) | §5.4: equilibrio, excedentes (trapecio, triángulo y rectángulo), elasticidades, tramos, ingreso total, conversión directa↔inversa. Las rutas 5 y 6 del Anexo A. Que ninguna función lanza, ni con `null`, `42`, `'hola'`, `{}` o `[]`. |
| `test/test_caracterizacion.js` (58) | Los 34 ejemplos precargados de las nueve pestañas contra la instantánea. Las nueve pestañas y sus ids, los alias, `goToAnchor`, las subpestañas, el modo Práctica/Evaluación, los tres botones de sincronía, cero peticiones de red, y el camino degradado sin `shared/`. |
| `test/test_rutas_url.js` (26) | Lectura, escritura e ida y vuelta de los enlaces. Las URL de las rutas 4, 5 y 6 del Anexo A. Que el enlace copiado se puede releer y reproduce el mismo escenario. |
| `test/test_areas.js` (12) | El área dibujada en el SVG contra la cifra mostrada, por shoelace. |
| `test/test_textos_ep.js` (11) | Que la fórmula impresa dé el mismo número que la cifra, en cinco calibraciones; que nombre la forma correcta del área; que no quede ningún `max(0,−C/D)` en texto visible. |
| `test/test_hash_y_carga.js` (17) | Que el hash se borre al cambiar de pestaña y se conserve al copiar; que el botón recupere su etiqueta; que nada se realimente ni deje temporizadores vivos. |

`test/snapshot/presets.json` se generó desde `index.html` intacto antes de tocar
nada (`npm run instantanea`). **No se regenera para hacer pasar una prueba:** las
diferencias deliberadas están enumeradas con su razón en
`test_caracterizacion.js`.

---

## Qué cambió respecto del encargo, y por qué

La sección 2 describe el repositorio con cinco imprecisiones. Ninguna obligó a
cambiar el plan, pero sí cambia dónde está el riesgo:

1. **Intervenciones usa la forma directa**, no la inversa. Solo Comercio usa
   `P = A − B·Q`. `aInversa`/`aDirecta` solo hacen falta en Comercio.
2. **Hay tres botones «Sincronizar con Simulador»** (Excedentes, Precios
   regulados, Impuestos), no uno, y ninguno en Comercio. Como los tres destinos
   ya están en forma directa, copian A, B, C, D sin convertir: no había ningún
   bug de conversión que arreglar.
3. **`uso` no es un alias:** es una `<section id="uso">` real cuyo contenido es
   inalcanzable, porque `activateTab` la redirige a `marco-teorico`. `supuestos`
   y `politica` sí son alias puros. **No se tocó.**
4. **Los casos de política son cuatro:** `tabaco`, `salario-minimo`,
   `subsidio-diesel`, `control-precios-pan`. «Gas natural» no es un caso de
   política: es el mercado M1 del caso `tuberia-ucrania` de **Cadenas**.
5. **El error del EP estaba duplicado**, y en el segundo sitio no se cancelaba al
   restar.

También se añadió `excedenteConsumidor` y `excedenteProductor` al modelo, que el
§5.2 no pide. Hacen falta: con una cuña fiscal hay dos precios y cada excedente
se evalúa en el suyo, así que la condición conjunta Q ≤ Qd(P) **y** Q ≤ Qo(P) del
§5.3 solo vale cuando hay un precio único. Con un subsidio, la cantidad transada
supera lo que se ofrece al precio del comprador, cosa que no afecta al excedente
del consumidor.

---

## Cambios de comportamiento visibles

Tres, todos deliberados:

1. **Equilibrio con pendientes de signo equivocado.** El modelo exige b > 0 y
   d > 0; `computeMarket` solo exigía denom ≠ 0. Con α₁ = +2 (demanda creciente)
   antes se mostraba P\* = −9.200 y Q\* = −8.400 con el aviso «fuera del primer
   cuadrante»; ahora se muestra «—» y «No hay equilibrio único. Revise
   pendientes». El código ya era inconsistente ahí: `visibleCurvePoints` no
   dibujaba la curva y `computeSurplus` devolvía `null` con B ≤ 0.
2. **`fmt` ya no imprime «-0».** El cero negativo de coma flotante hacía que un
   mismo resultado se mostrara de dos formas según el camino de cálculo. La
   pestaña Comercio ya aplicaba este criterio en su `fmt` local.
3. **El sitio se descarga como carpeta, no como archivo suelto.** `index.html`
   ahora depende de `shared/`. Si falta, un aviso visible lo explica y la página
   no muestra ninguna cifra. No hay cálculo de respaldo a propósito: duplicar las
   fórmulas rompería la regla 4, y una cifra equivocada es peor que ninguna
   cifra. Aprobado por el profesor el 17-12-2026.

---

## Qué quedó pendiente

- **Recalibración de las elasticidades** de `tabaco`, `salario-minimo`,
  `subsidio-diesel` y `control-precios-pan` (y del caso de Cadenas que el encargo
  llama «gas natural»). El «brief consolidado» no está en el repositorio. No se
  tocó ninguno. Va en un PR aparte cuando el profesor lo entregue.
- **Comercio con C < 0.** En la forma inversa, `PS = p => tri(Qs(p), p − C)`
  contaría área bajo precio cero si alguien escribe un C negativo. Fuera de
  alcance por decisión del 17-12-2026: documentado, no corregido. Los cuatro
  ejemplos precargados usan C > 0.
- **Signo de las tarjetas «PPM» y «PIE»** en Impuestos y Subsidios. La tarjeta
  muestra −30 (`welfareKpi(…, -PPM, 'loss', …)`, `index.html:3966`) mientras la
  línea de verificación, ya corregida, suma +30. Las dos lecturas son
  defendibles por separado —la tarjeta la presenta como pérdida, la identidad la
  necesita como término positivo— pero puestas una al lado de la otra se
  contradicen a la vista. Anotado el 17-12-2026 por decisión del profesor: **no
  se cambia en esta fase**, se decide después si se unifica el signo o se añade
  una aclaración en la tarjeta.
- **Sección `uso` inalcanzable:** unas 70 líneas de contenido vivo que ninguna
  pestaña abre. Decidir si se borra o se vuelve a enlazar.
- **`pytest` en la CI:** entra en la fase 2a, con `tools/consolidador/`.
- **Modo «resuelve primero» (§7.1) y elasticidad por tramos (§7.2):** fase 1. La
  bandera `resuelve=1` ya se lee y se ignora.

---

## Cómo se probó

```
npm install --cache "$TMPDIR/npm-cache-mercalab"   # ver nota abajo
npm test
```

`159 tests, 159 pass, 0 fail.`

**Nota de entorno.** En el equipo del profesor, `npm install` falla con `EPERM`
sobre `~/.npm/_cacache`. El mensaje de npm culpa a archivos de root de versiones
antiguas, pero la causa real es que el entorno solo permite escribir en
`~/.npm/_logs`; por eso el log sí se escribe y la caché no. `sudo chown` no lo
arregla: hay que redirigir la caché con `--cache`.

### Lista de verificación manual (pendiente de ejecutar por el profesor)

- [ ] Las nueve pestañas y las dos subpestañas, en Chrome y en Firefox.
- [ ] Teléfono de 360 px: barra de pestañas y los seis botones «Copiar enlace».
- [ ] Teclado completo y foco visible en pestañas y botones nuevos.
- [ ] `index.html` abierto desde `file://` con la carpeta completa descargada.
- [ ] Las URL de las rutas 4, 5 y 6 del Anexo A abren el laboratorio cargado.
- [ ] Lector de pantalla sobre los dos avisos nuevos (`role="alert"` y
      `aria-live="polite"`).
