# MercaLab Equilibrium Simulator

Simulador gratuito de oferta y demanda para cursos de Introducción a la Economía. Permite analizar equilibrio de mercado, elasticidades y efectos de shocks en variables exógenas como ingreso, precio de insumos, tecnología, expectativas, sustitutos y complementos.

Sitio web: https://pavelgomez.github.io/MercaLab-Equilibrium-Simulator/

**Curso:** Introducción a la Economía
**Profesor:** Pável Gómez Valera
**Institución:** Universidad Finis Terrae
**Año:** 2026

## Qué hace

- Modela demanda y oferta con 11 parámetros editables
- Calcula equilibrio (P*, Q*) en tiempo real
- Compara escenarios antes/después de un shock (ΔP, ΔQ)
- Estima elasticidades puntuales (Epd, Eid, Ecd, Epo)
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

«MercaLab Equilibrium Simulator» es nombre de proyecto del autor. Todos los derechos reservados sobre el nombre.
