/* Generado por `npm run casos` desde casos-chile-2027.json. No lo edites: edita el JSON. */
(function (r) { r.MercaLabCasosChile = {
  "schema": "mercalab-intro-casos/1.0",
  "actualizado_en": "2026-12-19",
  "nota": "Datos de los Ciclos 1 a 6 tomados del Anexo A del encargo v1.1 (17-12-2026), que trae cada cifra con su fuente y fecha; verificado_en es la fecha de ese encargo. fecha_dato: a qué fecha o período corresponde la cifra. url: se completa con la página oficial cuando el profesor la entregue; nunca se inventa. Los registros por verificar pueden traer descripción, fuente y url: la Trayectoria los muestra como «dato por actualizar», con el enlace y sin cifra. Solo se muestran en la Trayectoria los registros con estado «verificado» y un valor.",
  "ciclos": [
    {
      "ciclo": 1,
      "titulo": "Escasez, elección y costo de oportunidad",
      "organizacion": "«Horno de Barrio», pyme de Maipú (caso ficticio)",
      "dato": {
        "descripcion": "Ingreso mínimo mensual, vigente desde el 1 de mayo de 2026, con la jornada de 42 horas vigente desde el 26 de abril de 2026 (Ley 21.561). Una hora del dueño vale cerca de $3.044.",
        "valor": 553553,
        "unidad": "pesos al mes",
        "fuente": "Ley 21.830",
        "url": "",
        "fecha_dato": "2026-05-01",
        "publicado_en": null,
        "verificado_en": "2026-12-17"
      },
      "actualizar": "Reemplazar por el ingreso mínimo reajustado desde el 1 de enero de 2027 (decreto a más tardar el 15 de enero de 2027).",
      "laboratorio": "eleccion",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 2,
      "titulo": "Procesos asignativos, sistemas y agentes",
      "organizacion": "«Sonido Sur», productora de Santiago (caso ficticio)",
      "dato": {
        "descripcion": "Costo de una hora de tiempo, calculado con el ingreso mínimo mensual (Ley 21.830, vigente desde el 1 de mayo de 2026) y la jornada de 42 horas (Ley 21.561). Es el w del ciclo: 3 mil pesos por hora.",
        "valor": 3000,
        "unidad": "pesos por hora (aproximado)",
        "fuente": "Cálculo con la Ley 21.830 y la Ley 21.561",
        "url": "",
        "fecha_dato": "2026-05-01",
        "publicado_en": null,
        "verificado_en": "2026-12-17"
      },
      "actualizar": "Recalcular con el ingreso mínimo vigente en marzo de 2027 y, si cambia, ajustar w en rutas-ciclos.js y W_HORA en ciclos_referencia.py.",
      "laboratorio": "asignacion",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 3,
      "titulo": "Demanda, oferta y el precio como señal",
      "organizacion": "«Digitec Sur», importadora de notebooks de la Región Metropolitana (caso ficticio)",
      "dato": {
        "descripcion": "Dólar observado del 9 de diciembre de 2026 (el promedio de noviembre de 2026 fue $999,24, misma fuente).",
        "valor": 1028.39,
        "unidad": "pesos por dólar",
        "fuente": "Banco Central de Chile, dólar observado, publicado por el SII",
        "url": "",
        "fecha_dato": "2026-12-09",
        "publicado_en": null,
        "verificado_en": "2026-12-17"
      },
      "actualizar": "Reemplazar por el dólar observado de la semana anterior a la clase.",
      "laboratorio": "comparador",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 4,
      "titulo": "Equilibrio y cambios en el equilibrio",
      "organizacion": "«Frutas del Valle», distribuidora de fruta (caso ficticio)",
      "dato": {
        "descripcion": "Uva Thompson seedless de primera en el mercado mayorista Lo Valledor, el 6 de julio de 2026: $20.000 la bandeja de 8 kg (cerca de $2.500 por kilo).",
        "valor": 20000,
        "unidad": "pesos por bandeja de 8 kg",
        "fuente": "ODEPA, boletín diario de precios mayoristas",
        "url": "",
        "fecha_dato": "2026-07-06",
        "publicado_en": null,
        "verificado_en": "2026-12-17"
      },
      "actualizar": "Reemplazar por el boletín de ODEPA de la semana anterior a la clase.",
      "laboratorio": "comparador",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 5,
      "titulo": "Excedentes",
      "organizacion": "Cadena de supermercados de la Región de Valparaíso (caso ficticio)",
      "dato": {
        "descripcion": "Índice de actividad del comercio al por menor de bienes no durables (INE): variación anual de octubre de 2026.",
        "valor": 1.4,
        "unidad": "% anual",
        "fuente": "INE, en la Base de Datos Estadísticos del Banco Central de Chile",
        "url": "",
        "fecha_dato": "2026-10",
        "publicado_en": "2026-11-30",
        "verificado_en": "2026-12-17"
      },
      "actualizar": "Reemplazar por el último mes publicado.",
      "laboratorio": "excedentes",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 6,
      "titulo": "Elasticidades",
      "organizacion": "Aerolínea de bajo costo (caso ficticio)",
      "dato": {
        "descripcion": "Pasajeros de la ruta Santiago–Calama en 2024, ruta doméstica con más tráfico (12,7 % del total)",
        "valor": 2076726,
        "unidad": "pasajeros",
        "fuente": "Junta de Aeronáutica Civil, informe de cierre de año, citado por Pulso",
        "url": "",
        "fecha_dato": "2024",
        "publicado_en": "2025-01-20",
        "verificado_en": "2026-12-17"
      },
      "actualizar": "Reemplazar por la cifra anual más reciente de la JAC (2025 o 2026).",
      "laboratorio": "simulador",
      "calibracion": {
        "a": 3300,
        "b": 30
      },
      "estado": "verificado"
    },
    {
      "ciclo": 7,
      "titulo": "Ventaja absoluta y comparativa",
      "organizacion": "«Dos Valles», exportadora de fruta (caso ficticio)",
      "dato": {
        "descripcion": "Boletín de fruta de ODEPA de abril de 2025: parte de las cerezas exportadas entre septiembre de 2024 y marzo de 2025 que tuvo como destino China.",
        "valor": null,
        "unidad": "",
        "fuente": "ODEPA, Boletín de fruta, abril de 2025",
        "url": "https://www.odepa.gob.cl/publicaciones/boletines/boletin-de-fruta-abril-2025",
        "fecha_dato": null,
        "publicado_en": null,
        "verificado_en": null
      },
      "actualizar": "Revisar el boletín y registrar por separado la participación en valor y en volumen, con su período. Son dos medidas distintas.",
      "laboratorio": "ventaja",
      "calibracion": null,
      "estado": "por_verificar"
    },
    {
      "ciclo": 8,
      "titulo": "Comercio internacional y aranceles",
      "organizacion": "Importadora de bicicletas de Valparaíso (caso ficticio)",
      "dato": {
        "descripcion": "Arancel general de Chile según el Informe Comercial 2025 de la SUBREI. La tasa general no acredita la preferencia de una partida en particular.",
        "valor": null,
        "unidad": "",
        "fuente": "SUBREI, Informe Comercial, enero a diciembre de 2025, p. 45",
        "url": "https://www.subrei.gob.cl/docs/default-source/estudios-y-documentos/fichas/informe-comercial_enero_diciembre_2025.pdf#page=45",
        "fecha_dato": null,
        "publicado_en": null,
        "verificado_en": null
      },
      "actualizar": "Revisar la tasa general y su fecha en la p. 45. No usarla como prueba de origen preferente.",
      "laboratorio": "comercio",
      "calibracion": null,
      "estado": "por_verificar"
    },
    {
      "ciclo": 9,
      "titulo": "Impuestos a la exportación, cuotas, sobretasas",
      "organizacion": "Siderúrgica, fabricante de bolas y minera (caso ficticio)",
      "dato": {
        "descripcion": "Dos medidas provisionales de 2024 sobre productos de origen chino: una para bolas convencionales de molienda y otra para las barras con que se fabrican. Son productos distintos y sus tasas no se suman. Segunda fuente: Diario Oficial del 20-04-2024, barras.",
        "valor": null,
        "unidad": "",
        "fuente": "Ley Chile (BCN), norma 1202817, versión del 20-04-2024, bolas de molienda",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=1202817&idParte=10497585&idVersion=2024-04-20",
        "fecha_dato": null,
        "publicado_en": null,
        "verificado_en": null
      },
      "actualizar": "Verificar cada tasa por el título del producto: en las claves de la guía, «barra» enlaza a las bolas y «bola» enlaza a las barras (https://www.diariooficial.interior.gob.cl/publicaciones/2024/04/20/43831-B/01/2483439.pdf#page=2). No atribuirles vigencia actual.",
      "laboratorio": "comercio",
      "calibracion": null,
      "estado": "por_verificar"
    },
    {
      "ciclo": 10,
      "titulo": "Precios regulados, mercado negro, impuestos y subsidios",
      "organizacion": "Una pyme y su embotelladora (caso ficticio)",
      "dato": {
        "descripcion": "Dos reglas distintas: el ingreso mínimo mensual que informa la Dirección del Trabajo y el impuesto adicional a las bebidas que explica el SII. El ingreso mínimo es mensual y no equivale al pago por jornada del ejercicio. Segunda fuente: SII, bebidas con alto contenido de azúcar.",
        "valor": null,
        "unidad": "",
        "fuente": "Dirección del Trabajo, ingreso mínimo mensual",
        "url": "https://www.dt.gob.cl/portal/1626/w3-article-60141.html",
        "fecha_dato": null,
        "publicado_en": null,
        "verificado_en": null
      },
      "actualizar": "Registrar monto y fecha de vigencia del ingreso mínimo. Revisar en el SII a qué bebidas alcanza la tasa adicional (https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1250.htm). No convertir ese porcentaje en la cuña del ejercicio.",
      "laboratorio": "intervenciones",
      "calibracion": null,
      "estado": "por_verificar"
    },
    {
      "ciclo": 11,
      "titulo": "Externalidades y bienes públicos",
      "organizacion": "Una generadora y tres locales comerciales (caso ficticio)",
      "dato": {
        "descripcion": "Impuesto anual a las emisiones de fuentes fijas: material particulado, óxidos de nitrógeno, dióxido de azufre y dióxido de carbono, según las condiciones que describe el Ministerio del Medio Ambiente. Es una descripción institucional: no mide el daño por unidad del ejercicio, que es inventado.",
        "valor": null,
        "unidad": "",
        "fuente": "Ministerio del Medio Ambiente, preguntas frecuentes de economía ambiental",
        "url": "https://mma.gob.cl/contacto/preguntas-frecuentes/economia-ambiental/",
        "fecha_dato": null,
        "publicado_en": null,
        "verificado_en": null
      },
      "actualizar": "Registrar qué fuentes quedan afectas, los umbrales y el año de la tasa. No usar la tasa como si fuera el daño marginal del ejercicio.",
      "laboratorio": "externalidades",
      "calibracion": null,
      "estado": "por_verificar"
    },
    {
      "ciclo": 12,
      "titulo": "Producción y costos",
      "organizacion": "Viña El Parrón (caso ficticio)",
      "dato": {
        "descripcion": "Producción de vino declarada en la cosecha 2024, según el informe del SAG. Es un total del país en litros: no dice cuánto agrega una jornada de cosecha.",
        "valor": null,
        "unidad": "",
        "fuente": "Servicio Agrícola y Ganadero (SAG), Informe Final Cosecha 2024",
        "url": "https://www.sag.gob.cl/sites/default/files/Informe%20Final%20Cosecha%202024.pdf#page=3",
        "fecha_dato": null,
        "publicado_en": null,
        "verificado_en": null
      },
      "actualizar": "Registrar los litros declarados, el año y la variación anual con su base. No usar el dato como producto marginal ni como rendimiento por jornada.",
      "laboratorio": "empresa",
      "calibracion": null,
      "estado": "por_verificar"
    },
    {
      "ciclo": 13,
      "titulo": "Costo económico, cierre y salida",
      "organizacion": "Una panadería familiar (caso ficticio)",
      "dato": {
        "descripcion": "Hogares que informaron gasto en pan en la IX Encuesta de Presupuestos Familiares, octubre de 2021 a septiembre de 2022. Mide cuántos hogares compran, no cuánto gana una panadería.",
        "valor": null,
        "unidad": "",
        "fuente": "INE, IX Encuesta de Presupuestos Familiares",
        "url": "https://www.ine.gob.cl/docs/default-source/encuesta-de-presupuestos-familiares/publicaciones-y-anuarios/ix-epf-%28octubre-2021---septiembre-2022%29/presentacion-de-resultados-ix-epf.pdf#page=24",
        "fecha_dato": null,
        "publicado_en": null,
        "verificado_en": null
      },
      "actualizar": "Registrar la proporción de hogares, el período y la población estudiada. No leerla como participación en el gasto ni como resultado de un negocio.",
      "laboratorio": "empresa",
      "calibracion": null,
      "estado": "por_verificar"
    }
  ]
}; }(typeof self !== 'undefined' ? self : this));
