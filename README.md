# MercaLab Equilibrium Simulator

Simulador gratuito de oferta y demanda para cursos de Introducción a la Economía. Permite analizar equilibrio de mercado, elasticidades y efectos de shocks en variables exógenas como ingreso, precio de insumos, tecnología, expectativas, sustitutos y complementos.

Sitio web: https://pavelgomez.github.io/MercaLab-Equilibrium-Simulator/

**Curso:** Introducción a la Economía
**Profesor:** Pável Gómez Valera
**Institución:** Universidad Finis Terrae
**Año:** 2026

## Trayectoria 2027

[Introducción a la Economía · Trayectoria 2027](https://pavelgomez.github.io/MercaLab-Equilibrium-Simulator/intro/)
(`intro/index.html`): el ciclo de siete pasos de cada semana del curso
2027-1, con código de estudiante, bitácora exportable (.md y .pdf) y un modo
de demostración que no guarda nada. Los 13 ciclos tienen contenido.
Además trae un ciclo de práctica sin nota («Taller de costura»), siempre
abierto, y la página [Videos de ayuda](https://pavelgomez.github.io/MercaLab-Equilibrium-Simulator/intro/videos.html)
(`intro/videos.html`): videos cortos, con subtítulos y transcripción, que
se abren en la misma pantalla con «Ver cómo se hace». Los videos viven en otro
repositorio; MercaLab funciona igual sin ellos.

## Qué hace

- Modela demanda y oferta con 11 parámetros editables
- Calcula equilibrio (P*, Q*) en tiempo real
- Compara escenarios antes/después de un shock (ΔP, ΔQ)
- Estima elasticidades puntuales (Epd, Eid, Ecd, Epo)
- Incluye laboratorios de elección, asignación, flujo circular, ventaja comparativa, comercio, intervenciones, externalidades y bienes públicos, y empresa y costos
- Incluye casos guiados y modo evaluación
- Permite compartir un escenario por enlace («Copiar enlace a este escenario»)
- Funciona offline, sin instalación, en cualquier navegador

## Cómo usarlo sin internet

Descarga **la carpeta completa** del repositorio (botón «Code → Download ZIP»),
descomprímela y abre `index.html` con doble clic. No basta con bajar solo
`index.html`: el modelo económico vive en `shared/`, junto al HTML, y sin esa
carpeta la página avisa y no muestra ninguna cifra. Preferimos no mostrar nada
antes que mostrar un número calculado por otra vía.

## Para desarrollar

```
npm install
npm test
```

`jsdom` es la única dependencia, y solo de desarrollo: el sitio publicado no
carga ninguna biblioteca ni hace ninguna llamada de red.

## Sitio

https://pavelgomez.github.io/MercaLab-Equilibrium-Simulator/

## Ecosistema pedagógico

| Herramienta | Curso | Contenido |
|---|---|---|
| **MacroLab Shock Simulator** | Macroeconomía II | IS-LM, OA-DA, IS-LM-BP, shocks macro Chile |
| **MercaLab Equilibrium Simulator** | Intro. a la Economía | Oferta, demanda, equilibrio, elasticidades |

## Licencia

CC BY-NC-SA 4.0. Ver [LICENSE.md](LICENSE.md).

## Marca registrada

**MercaLab Equilibrium Simulator®** es una marca denominativa registrada en el
Instituto Nacional de Propiedad Industrial (INAPI) de Chile.

| | |
|---|---|
| Registro | N.º 1509494 (solicitud N.º 1667665) |
| Clase | 41 · Clases personalizadas [educación y formación] |
| Publicación | Diario Oficial, 4 de mayo de 2026 · CVE 2803097 |
| Concesión | Resolución C-2026-222847 |
| Vigencia | Hasta el 2 de septiembre de 2036 |

El título, la resolución de concesión y la publicación del Diario Oficial están en
[`marca/documentos/`](marca/documentos/), con sus huellas SHA-256, y se presentan en
la página [Marca registrada](https://pavelgomez.github.io/MercaLab-Equilibrium-Simulator/marca/).

La licencia CC BY-NC-SA 4.0 cubre el contenido y el código, no la marca (sección 2(b)(2)
de la licencia). Usar la denominación para identificar otro producto o servicio requiere
autorización del titular.
