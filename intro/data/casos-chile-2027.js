/* Generado por `npm run casos` desde casos-chile-2027.json. No lo edites: edita el JSON. */
(function (r) { r.MercaLabCasosChile = {
  "schema": "mercalab-intro-casos/1.0",
  "actualizado_en": "2026-12-21",
  "nota": "Datos de los Ciclos 1 a 6 tomados del Anexo A del encargo v1.1 (17-12-2026), que trae cada cifra con su fuente y fecha; verificado_en es la fecha de ese encargo. fecha_dato: a qué fecha o período corresponde la cifra. url: se completa con la página oficial cuando el profesor la entregue; nunca se inventa. Datos de los Ciclos 7 a 13 leídos el 21-12-2026 en el documento oficial que cita cada registro. Los registros por verificar pueden traer descripción, fuente y url: la Trayectoria los muestra como «dato por actualizar», con el enlace y sin cifra. Solo se muestran en la Trayectoria los registros con estado «verificado» y un valor.",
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
        "descripcion": "Parte de las cerezas chilenas exportadas que tuvo como destino China en la temporada 2025/26 (septiembre de 2025 a marzo de 2026). En la temporada anterior fue el 91 %.",
        "valor": 87,
        "unidad": "% del valor y del volumen exportado de cerezas",
        "fuente": "ODEPA, Boletín de fruta, abril de 2026",
        "url": "https://www.odepa.gob.cl/publicaciones/boletines/boletin-de-fruta-abril-2026",
        "fecha_dato": "2026-03",
        "publicado_en": "2026-05-05",
        "verificado_en": "2026-12-21"
      },
      "actualizar": "Reemplazar por el boletín de ODEPA que cierre la temporada 2026/27, si ya está publicado. Valor y volumen son dos medidas distintas: en esta temporada coinciden.",
      "laboratorio": "ventaja",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 8,
      "titulo": "Comercio internacional y aranceles",
      "organizacion": "Importadora de bicicletas de Valparaíso (caso ficticio)",
      "dato": {
        "descripcion": "Arancel general que paga una mercancía al ingresar a Chile, vigente desde 2003. Los acuerdos comerciales lo reducen para muchos productos: en 2025, el 75,2 % de las importaciones ingresó con alguno de ellos. La tasa general no dice qué paga un producto en particular.",
        "valor": 6,
        "unidad": "% de arancel general",
        "fuente": "SUBREI, Informe Comercial, enero a diciembre de 2025, p. 45",
        "url": "https://www.subrei.gob.cl/docs/default-source/estudios-y-documentos/fichas/informe-comercial_enero_diciembre_2025.pdf#page=45",
        "fecha_dato": "2025",
        "publicado_en": null,
        "verificado_en": "2026-12-21"
      },
      "actualizar": "Revisar el informe comercial más reciente de la SUBREI. No usar la tasa general como prueba de origen preferente.",
      "laboratorio": "comercio",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 9,
      "titulo": "Impuestos a la exportación, cuotas, sobretasas",
      "organizacion": "Siderúrgica, fabricante de bolas y minera (caso ficticio)",
      "dato": {
        "descripcion": "Derecho antidumping provisional de abril de 2024 a las bolas de acero convencionales para molienda, de menos de 4 pulgadas, originarias de China. Las barras con que se fabrican tuvieron otro, de 24,9 %. Son productos distintos y sus tasas no se suman. Eran medidas provisionales, de seis meses como máximo desde el 27 de marzo de 2024: no muestran lo que rige hoy. En septiembre de 2024 se comunicó el término de la investigación sobre las barras, sin recomendar medidas.",
        "valor": 33.5,
        "unidad": "% sobre las bolas de acero para molienda",
        "fuente": "Ministerio de Hacienda, decreto exento 161, Diario Oficial del 20-04-2024",
        "url": "https://www.diariooficial.interior.gob.cl/publicaciones/2024/04/20/43831-B/01/2483438.pdf",
        "fecha_dato": "2024-04-20",
        "publicado_en": null,
        "verificado_en": "2026-12-21"
      },
      "actualizar": "Dato histórico: no necesita actualización. Barras: decreto exento 162 (https://www.diariooficial.interior.gob.cl/publicaciones/2024/04/20/43831-B/01/2483439.pdf). Término de la investigación sobre las barras: Diario Oficial del 03-09-2024 (https://www.diariooficial.interior.gob.cl/publicaciones/2024/09/03/43941/01/2539676.pdf). No atribuirles vigencia actual.",
      "laboratorio": "comercio",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 10,
      "titulo": "Precios regulados, mercado negro, impuestos y subsidios",
      "organizacion": "Una pyme y su embotelladora (caso ficticio)",
      "dato": {
        "descripcion": "Ingreso mínimo mensual para trabajadores mayores de 18 y de hasta 65 años, vigente desde el 1 de mayo de 2026. Es mensual y no equivale al pago por jornada del ejercicio. La otra regla del caso es el impuesto adicional a las bebidas analcohólicas: 18 % si tienen más de 15 gramos de azúcares por cada 240 mililitros y 10 % en los demás casos, según el SII. Ese porcentaje no es el impuesto por caja del ejercicio.",
        "valor": 553553,
        "unidad": "pesos al mes",
        "fuente": "Dirección del Trabajo, ingreso mínimo mensual (Ley 21.830)",
        "url": "https://www.dt.gob.cl/portal/1628/w3-article-60141.html",
        "fecha_dato": "2026-05-01",
        "publicado_en": "2026-06-22",
        "verificado_en": "2026-12-21"
      },
      "actualizar": "Reemplazar por el ingreso mínimo reajustado desde el 1 de enero de 2027 (decreto a más tardar el 15 de enero de 2027), igual que en el Ciclo 1. Impuesto a las bebidas: SII, página actualizada el 16-06-2025 (https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1250.htm).",
      "laboratorio": "intervenciones",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 11,
      "titulo": "Externalidades y bienes públicos",
      "organizacion": "Una generadora y tres locales comerciales (caso ficticio)",
      "dato": {
        "descripcion": "Impuesto anual a las emisiones de dióxido de carbono de fuentes fijas. Alcanza a los establecimientos que emiten 25.000 toneladas o más de CO₂ al año, o 100 toneladas o más de material particulado. Es la tasa que fija la ley: no mide el daño por unidad del ejercicio, que es inventado. La página no trae fecha; se consultó en diciembre de 2026.",
        "valor": 5,
        "unidad": "dólares por tonelada de CO₂",
        "fuente": "Ministerio del Medio Ambiente, preguntas frecuentes de economía ambiental",
        "url": "https://mma.gob.cl/contacto/preguntas-frecuentes/economia-ambiental/",
        "fecha_dato": "2026-12",
        "publicado_en": null,
        "verificado_en": "2026-12-21"
      },
      "actualizar": "Comprobar antes de la clase que la página mantiene la tasa y los umbrales. No usar la tasa como si fuera el daño marginal del ejercicio.",
      "laboratorio": "externalidades",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 12,
      "titulo": "Producción y costos",
      "organizacion": "Viña El Parrón (caso ficticio)",
      "dato": {
        "descripcion": "Producción total de vino declarada en 2026, un 13,2 % más que el año anterior. No incluye el vino para pisco. Es un total del país: no dice cuánto agrega una jornada de cosecha.",
        "valor": 949476173,
        "unidad": "litros",
        "fuente": "Servicio Agrícola y Ganadero (SAG), Informe Final, Producción de Vinos 2026, p. 3",
        "url": "https://www.sag.gob.cl/sites/default/files/Informe%20Cosecha%202026.pdf#page=3",
        "fecha_dato": "2026",
        "publicado_en": "2026-08-12",
        "verificado_en": "2026-12-21"
      },
      "actualizar": "El informe de 2027 se publicará después del ciclo: este es el último disponible. No usar el dato como producto marginal ni como rendimiento por jornada.",
      "laboratorio": "empresa",
      "calibracion": null,
      "estado": "verificado"
    },
    {
      "ciclo": 13,
      "titulo": "Costo económico, cierre y salida",
      "organizacion": "Una panadería familiar (caso ficticio)",
      "dato": {
        "descripcion": "Hogares que informaron gasto en algún tipo de pan, entre octubre de 2021 y septiembre de 2022. Son hogares urbanos de las capitales regionales y sus zonas conurbadas. Mide cuántos hogares compran, no cuánto gana una panadería.",
        "valor": 93.3,
        "unidad": "% de los hogares",
        "fuente": "INE, IX Encuesta de Presupuestos Familiares, principales resultados, p. 24",
        "url": "https://www.ine.gob.cl/docs/default-source/encuesta-de-presupuestos-familiares/publicaciones-y-anuarios/ix-epf-%28octubre-2021---septiembre-2022%29/presentacion-de-resultados-ix-epf.pdf#page=24",
        "fecha_dato": "2022",
        "publicado_en": null,
        "verificado_en": "2026-12-21"
      },
      "actualizar": "Revisar si el INE publicó una encuesta más reciente. No leerla como participación en el gasto ni como resultado de un negocio.",
      "laboratorio": "empresa",
      "calibracion": null,
      "estado": "verificado"
    }
  ]
}; }(typeof self !== 'undefined' ? self : this));
