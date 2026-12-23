# CHANGELOG · MercaLab Equilibrium Simulator v1.4.0 (sin publicar)

**Videos de ayuda y ciclo de práctica** del encargo «Videos para estudiantes
de Introducción a la Economía 2027-1» (v1, fase 3).

Rama: `videos-de-ayuda`, con base en v1.3.0 (commit 04141e1). El número de
versión que se muestra en las páginas sigue en 1.3.0 hasta publicar.

---

## Qué cambió

### Nuevo · ciclo de práctica (ciclo 0)

- «Ciclo de práctica · Taller de costura» va primero en «Tus ciclos»,
  siempre abierto, sin fecha y sin nota. Sirve para conocer los siete pasos
  antes del Ciclo 1 y para quien faltó.
- Sigue el método del Ciclo 1 (frontera, costo de oportunidad, decisión con
  un pedido) con otro caso: el taller ficticio «Puntada Firme». La
  transferencia y la consigna son propias. Usa el ejemplo «costura» del
  laboratorio de Elección.
- No pide código de sesión: la sesión queda fijada como `PRACTICA`, modo
  `practica`, y los parámetros se siembran con `código|C00|PRACTICA`.
- La bitácora se llama `MercaLab_Intro_Practica_<código>.md` y lo dice: no
  cuenta para el avance ni se sube a Efinis. «Cómo vas» la rechaza
  explicando por qué.

### Nuevo · «Falté sin justificación (solo práctica)»

- Una segunda casilla, aparte de «No tengo código de sesión (falta
  justificada)»; no se pueden marcar las dos. La bitácora queda con sesión
  `SIN-SESION` y modo `falta_sin_justificar`, escrito «falta sin
  justificación, solo práctica».

### Nuevo · videos de ayuda

- `shared/mercalab-videos-datos.js`: la lista única de los 18 videos (id,
  título, grupo, pantallas, fecha de publicación, duración, peso, versión
  mostrada, transcripción). Es un script para que funcione también desde
  `file://`; entre las marcas `DATOS` y `FIN` hay JSON estricto.
- `shared/mercalab-videos.js`: el botón «▶ Ver cómo se hace» en cada pantalla
  con video publicado y el reproductor en un `<dialog>` de la misma página.
  `preload="none"`, nada se reproduce solo, duración y peso antes de abrir,
  subtítulos `.vtt` activables, transcripción, Esc y «Cerrar», el foco vuelve
  al botón y el borrador no se toca. Si el video no carga, quedan el enlace
  directo y la transcripción.
- `intro/videos.html`: la página «Videos de ayuda», por grupos, con lo
  publicado y lo que está en preparación.
- La barra común agrega «Videos de ayuda» junto a «Trayectoria 2027»; desde
  otra página se abre en otra pestaña.
- Los videos se sirven desde `https://pavelgomez.github.io/MercaLab-Videos/`
  con enlaces fijos (`00-primera-semana.mp4`, `.vtt`, `.jpg`, `.txt`): sin
  versión, fecha ni parámetros. Sin analítica, cookies ni terceros. Hoy no hay
  ninguno publicado, así que no aparece ningún botón.

### Consolidador

- Descarta y cuenta aparte las bitácoras de práctica (por nombre o por
  contenido), igual que las de demostración.
- `falta_sin_justificar`: las verificaciones de sesión quedan `no_aplica` y la
  observación lo dice.

## Pruebas

- Nuevas: `intro/test/test_practica.js` (11) y `test/test_videos.js` (19):
  presencia, teclado, ancho de teléfono, sin video, enlaces sin datos del
  estudiante.
- Consolidador: dos pruebas nuevas en `tools/consolidador/tests`.
- Ajustadas: dos pruebas que contaban los botones de «Tus ciclos» ahora
  cuentan los 13 del curso aparte del de práctica.
