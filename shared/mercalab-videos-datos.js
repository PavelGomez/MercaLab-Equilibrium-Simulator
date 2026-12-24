/*!
 * MercaLab · shared/mercalab-videos-datos.js
 * La lista única de los videos de ayuda: de aquí salen los botones «Ver cómo
 * se hace» y la página intro/videos.html. Va como script, no como .json, para
 * que funcione también abriendo los archivos desde el disco (file://).
 *
 * Entre las marcas DATOS y FIN hay JSON estricto: se puede leer y reescribir
 * con cualquier herramienta. Un video aparece solo cuando tiene «publicado»
 * (fecha AAAA-MM-DD), «segundos» y «bytes». Los enlaces son base + archivo +
 * .mp4 / .vtt / .jpg / .txt: no llevan versión ni fecha (se reemplaza el
 * archivo, no el enlace) y nunca llevan código, sesión ni respuestas.
 * «pantallas» dice dónde va el botón; «version_mostrada», qué versión de
 * MercaLab se ve en el video.
 *
 * CC BY-NC-SA 4.0 · Pável Gómez Valera · Universidad Finis Terrae
 */
(function (root) {
  'use strict';
  var DATOS = /*DATOS*/{
  "base": "https://pavelgomez.github.io/MercaLab-Videos/",
  "videos": [
    {
      "id": "00",
      "archivo": "00-primera-semana",
      "titulo": "MercaLab de principio a fin: tu primera semana",
      "grupo": "Antes de tu primera clase",
      "pantallas": [
        "portada"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 311,
      "bytes": 12467863,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "01",
      "archivo": "01-codigo-y-datos",
      "titulo": "Tu código y tus datos",
      "grupo": "Antes de tu primera clase",
      "pantallas": [
        "registro"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 172,
      "bytes": 6062314,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "02",
      "archivo": "02-tus-ciclos",
      "titulo": "Tus ciclos: por dónde partir",
      "grupo": "Antes de tu primera clase",
      "pantallas": [
        "ciclos"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 155,
      "bytes": 6000505,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "03",
      "archivo": "03-situacion-y-prediccion",
      "titulo": "Leer la situación y sellar tu predicción",
      "grupo": "En cada ciclo",
      "pantallas": [
        "paso:situacion",
        "paso:prediccion"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 167,
      "bytes": 5346328,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "04",
      "archivo": "04-calcular-y-contrastar",
      "titulo": "Calcular y contrastar",
      "grupo": "En cada ciclo",
      "pantallas": [
        "paso:formalizacion",
        "paso:contraste"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 142,
      "bytes": 5307541,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "05",
      "archivo": "05-explicar",
      "titulo": "Explicar con tus palabras",
      "grupo": "En cada ciclo",
      "pantallas": [
        "paso:narracion_primera"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 208,
      "bytes": 7652582,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "06",
      "archivo": "06-cerrar-y-entregar",
      "titulo": "Cerrar, exportar y entregar",
      "grupo": "En cada ciclo",
      "pantallas": [
        "paso:transferencia",
        "paso:salida",
        "exportar"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 148,
      "bytes": 5034088,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "07",
      "archivo": "07-despues-de-clase",
      "titulo": "Después de la clase",
      "grupo": "En cada ciclo",
      "pantallas": [
        "despues"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 154,
      "bytes": 5298738,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "08",
      "archivo": "08-si-algo-sale-mal",
      "titulo": "Si algo sale mal",
      "grupo": "Si algo sale mal",
      "pantallas": [
        "ciclos:equipo"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 144,
      "bytes": 4628569,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "10",
      "archivo": "10-laboratorio",
      "titulo": "El laboratorio: cómo leer cualquier pestaña",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:inicio"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 138,
      "bytes": 5243232,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "11",
      "archivo": "11-eleccion-asignacion-flujo",
      "titulo": "Elección, Asignación y Flujo circular",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:eleccion",
        "lab:asignacion",
        "lab:flujo"
      ],
      "antes_de": "2027-03-02",
      "publicado": "2026-12-23",
      "segundos": 167,
      "bytes": 6600127,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "12",
      "archivo": "12-simulador-y-comparador",
      "titulo": "Simulador y Comparador",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:simulador",
        "lab:comparador"
      ],
      "antes_de": "2027-03-16",
      "publicado": "2026-12-24",
      "segundos": 176,
      "bytes": 6762853,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "13",
      "archivo": "13-excedentes-y-elasticidad",
      "titulo": "Excedentes y elasticidad por tramos",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:excedentes"
      ],
      "antes_de": "2027-03-30",
      "publicado": "2026-12-24",
      "segundos": 180,
      "bytes": 6330226,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "14",
      "archivo": "14-ventaja-y-comercio",
      "titulo": "Ventaja comparativa y Comercio Internacional",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:ventaja",
        "lab:comercio"
      ],
      "antes_de": "2027-04-20",
      "publicado": "2026-12-24",
      "segundos": 190,
      "bytes": 7045993,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "15",
      "archivo": "15-intervenciones",
      "titulo": "Intervenciones",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:intervenciones"
      ],
      "antes_de": "2027-05-11",
      "publicado": "2026-12-24",
      "segundos": 160,
      "bytes": 5660120,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "16",
      "archivo": "16-fallas-de-mercado",
      "titulo": "Fallas de mercado",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:externalidades"
      ],
      "antes_de": "2027-05-18",
      "publicado": "2026-12-24",
      "segundos": 163,
      "bytes": 5781136,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "17",
      "archivo": "17-empresa",
      "titulo": "Empresa",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:empresa"
      ],
      "antes_de": "2027-06-08",
      "publicado": "2026-12-24",
      "segundos": 130,
      "bytes": 4632819,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    },
    {
      "id": "18",
      "archivo": "18-casos-cadenas-marco",
      "titulo": "Casos, Cadenas y Marco teórico",
      "grupo": "El laboratorio",
      "pantallas": [
        "lab:casos",
        "lab:cadenas",
        "lab:marco-teorico"
      ],
      "antes_de": null,
      "publicado": "2026-12-24",
      "segundos": 135,
      "bytes": 5143931,
      "version_mostrada": "1.4.0",
      "transcripcion": null
    }
  ]
}/*FIN*/;
  if (typeof module === 'object' && module.exports) module.exports = DATOS;
  else root.MercaLabVideosDatos = DATOS;
}(typeof self !== 'undefined' ? self : this));
