# CHANGELOG · MercaLab Equilibrium Simulator v1.2.0

**Fase 1 · Trayectoria y Unidades 1 y 2** del encargo «MercaLab para
Introducción a la Economía 2027-1» (versión 1.1, 17 de diciembre de 2026).

Rama: `fase-1-trayectoria`. Versión anterior: v1.1.0 (fase 0, 17 de diciembre
de 2026).

La fase 1 agrega el módulo Trayectoria (`intro/`), con su portal, tres
laboratorios nuevos (L1, L2 y L3), dos extensiones de lo existente («resuelve
primero» y elasticidad por tramos) y el primer comando del consolidador. Las
rutas 1 a 6 quedan publicadas; las 7 a 13, en borrador.

---

## Qué cambió

### Nuevo · Trayectoria (`intro/`)

| Archivo | Qué contiene |
|:--|:--|
| `intro/index.html` | Portal y app. Portada «Introducción a la Economía · Trayectoria 2027»: el ciclo de siete pasos, la tabla de los 13 ciclos con fecha, tema, laboratorio y estado, el ciclo de esta semana, los datos y para quién es. Registro con el consentimiento del Anexo C.1, «Ya tengo un código», «Probar un ciclo» (código `IE27-DEMO-0000`, sesión `DEMO`), los ciclos y los siete pasos. Bajo cada situación, una nota dice que las letras del texto (o los números del caso) son los parámetros personales y que sus valores aparecen en el paso 3. |
| `intro/rutas-ciclos.js` | `INTRO_ROUTES`: las 13 rutas en un objeto. Rutas 1 a 6 con los textos del Volumen II (versión 1); 7 a 13 en borrador, con sus fechas. |
| `intro/generador.js`, `intro/fraccion.js` | Semilla SHA-256, `u(i)`, `elegir()` y fracciones exactas. Reproducen los vectores del Anexo B. |
| `intro/trayectoria.js` | Código de estudiante y de sesión, los siete pasos, sellos y huellas, retroalimentación por criterio (numérica y de presencia, sin «No explicaste»), revisión después de la sesión y registro de uso de IA. |
| `intro/bitacora.js` | Bitácora `.md` con encabezado `mercalab-intro-bitacora/1.0`, importación, continuidad («cómo vas») y aviso de dato personal. |
| `intro/exportar-pdf.js` | Bitácora `.pdf` desde el mismo `.md`, con jsPDF 4.2.1 y Noto Sans en `vendor/` (se cargan solo al exportar). También da el PDF de una bitácora del modo demostración; «Cargar mi bitácora anterior» sigue rechazándolas, y dice que es una bitácora de demostración. Bajo «Exportar bitácora», mientras está inactivo, una línea dice que se activa al sellar la predicción (o al seguir sin sellar). |
| `intro/andamiaje.js`, `intro/casos.js` | Andamiaje para explicar el mecanismo y los mini casos históricos con fuente por afirmación. |
| `intro/data/casos-chile-2027.json` | Datos chilenos de los Ciclos 1 a 6 con fuente y fecha; 7 a 13 con `estado: "por_verificar"`. |
| `intro/MANIFEST.json` | Versión, identidad, esquemas, rutas y pruebas del módulo, como `macro1/MANIFEST.json`. Una prueba lo compara con `INTRO_ROUTES` y con las pruebas que existen. |

El portal se enlaza desde Inicio de MercaLab y desde el `README.md`, tiene
metadatos Open Graph y entrada en `sitemap.xml`.

### Nuevo · laboratorios L1, L2 y L3

- **L1 Elección** (`#eleccion`): frontera de posibilidades de producción con 1
  a 3 recursos, costo de oportunidad por tramo, clasificación de un punto y
  efecto de un pedido.
- **L2 Asignación** (`#asignacion`): precio, fila, sorteo y autoridad para K
  unidades con un precio fijo, con P\*, exceso de demanda, horas de fila y
  prima de reventa.
- **L3 Flujo circular** (`#flujo`): las ocho cuentas, las dos identidades con
  «¿cuadra?» y el reparto de un sueldo. En el diagrama, «Sistema financiero» y
  «Resto del mundo» van en dos líneas dentro de su recuadro, y las puntas de
  flecha miden como máximo 22 px. Sin sueldo escrito no se muestran la barra,
  la tabla ni la lectura vacías.
- Las cuentas están en `shared/mercalab-model.js` (`fpp`, `asignacion` y
  `flujoCircular`).
- La navegación agrupa las pestañas en Fundamentos (L1 a L3) y Mercados.

### Nuevo · extensiones de lo existente

- **«Resuelve primero»** (§7.1) en Simulador, Comparador, Excedentes, Precios
  regulados, Impuestos, Comercio, L1, L2 y L3. Oculta resultados, áreas y
  marcadores; «Comprobar» marca ✓ o ✗ sin delatar el valor, con la tolerancia
  de §7.1; desde el segundo intento fallido ofrece «Mostrar resultados»;
  `&resuelve=1` lo abre activo (`shared/mercalab-resuelve.js`).
- **Elasticidad por tramos** (§7.2) en Simulador y Excedentes: la demanda en
  dos trazos con el punto unitario, el ingreso total con su máximo, ε en P0 y
  en P0 + ΔP, elasticidad arco, ΔIT y la frase de lectura. Los parámetros `dP`
  y `panel=tramos` se leen del enlace.

### Corregido o ajustado (§7.6)

- **Coma decimal y punto de miles** en toda la interfaz, con un solo módulo de
  formato (`shared/mercalab-formato.js`). Los campos, las URL y el SVG siguen
  con punto.
- **Tarjeta PPM/PIE** de Impuestos y Subsidios: monto positivo con el rótulo
  «se resta del bienestar», igual que la línea de verificación. Resuelve lo
  pendiente de v1.1.0.
- **Sección `uso` eliminada.** Los enlaces antiguos siguen abriendo Marco
  teórico. Resuelve lo pendiente de v1.1.0.
- **Sin desborde horizontal en el teléfono.** A 360 px, siete pantallas se
  desplazaban hacia el lado (el Simulador medía 485 px; Asignación, 769).
  Bajo 1100 px los hijos de las cuadrículas ya pueden achicarse, y las
  tablas se desplazan dentro de su caja. En escritorio la página queda igual.

### Nuevo · accesibilidad

- Todos los campos de MercaLab tienen etiqueta: 43 `<label>` asociados con
  `for`, nombres accesibles en las tablas de parámetros del Simulador y el
  Comparador, y etiquetas en Comercio.
- Los seis gráficos heredados tienen `role="img"`.
- Los resultados que cambian y los avisos están en regiones vivas
  (`aria-live` o `role="status"`).
- `test/test_accesibilidad.js` lo comprueba, junto con el contraste de la
  paleta de las dos páginas (4,5:1).

### Nuevo · consolidador

- `tools/consolidador/consolidador.py ingresar`: lee las bitácoras, rehace las
  huellas y las respuestas esperadas, revisa sesión y sellado, descarta la
  demostración y escribe `evidencias.csv`.
- `pytest` corre en la CI.

---

## Qué cambió respecto del encargo, y por qué

- **Semilla síncrona.** `semilla()` usa un SHA-256 propio, porque
  `crypto.subtle` no existe en `file://`. `semillaAsync()` usa `crypto.subtle`
  donde existe, y las dos dan lo mismo.
- **Horas de la bitácora.** Por indicación del profesor (19-12-2026), se
  quitaron `abierto_en` y `cerrado_en` de cada paso. El esquema sigue siendo
  1.0.
- **Valores de «resuelve primero».** El §7.1 da ejemplos; la lista de cada
  pestaña es una elección de esta fase, por revisar.
- **Tramos que cruzan el punto unitario.** La frase de lectura avisa que ahí
  manda la cuenta del ingreso: es el caso de la transferencia de la Ruta 6.
- **Ejemplos de L1, L2 y L3 sin cifras en el encargo.** «Dos hornos» y
  «Cupos de un curso» dejan vacíos los campos que el encargo no fija. «Cerrada
  sin gobierno» y «Con gobierno» se armaron desde la calibración «Abierta». «Un
  sueldo en Santiago» deja el reparto para el estudiante.
- **w de L2.** Sale del dato chileno del Ciclo 2 ($3.000 por hora), con su
  fuente; si el archivo no carga, usa el w = 3 del §6.2.

---

## Qué quedó pendiente

- **Verificación manual del profesor** en Safari: etapas 2, 3, 4 y 8 a 16. Incluye
  el teclado y el lector de pantalla en una ruta completa (§13).
- **`CITATION.cff`**: sigue en 1.1.0; se actualiza con la fecha real al
  publicar.
- **Rutas 7 a 13**: el contenido lo entrega el profesor (Anexo A2).
- **`url` de los datos chilenos**: vacía hasta que el profesor entregue la
  página oficial de cada cifra.

---

## Cómo se probó

```
npm test
python -m pytest tools/consolidador/tests -q
```

Al cerrar la fase (19-12-2026, tras la revisión en Safari): `514 tests, 514 pass, 0 fail` y
`15 passed`.

El desborde se midió en Chrome, en el panel del navegador de Claude, a 360,
375, 768 y 1024 px, en 43 estados de MercaLab y en los ciclos 1 a 6 de la
Trayectoria. `test/test_desborde.js` revisa en jsdom lo declarado: jsdom no
calcula el diseño.
