---
schema: "mercalab-intro-bitacora/1.0"
app: "MercaLab · Introducción a la Economía · Trayectoria"
app_version: "1.0.0"
modelo_version: "mercalab-model/1.0"
curso: "Introducción a la Economía 2027-1"
codigo: "IE27-7KQM-4RTD"
ciclo: 4
ruta_id: "c04-equilibrio-helada"
ruta_estado: "publicada"
seccion: "martes"
sesion:
  codigo: "K7P2"
  modo: "en_sala"
parametros:
  texto_semilla: "IE27-7KQM-4RTD|C04|K7P2"
  semilla_sha256: "d667a6e2dc6739a011693f88b830746a724693b48ae588d65c663ed4fa6a2965"
  valores: {"Ps": 24, "Qs": 300, "b": 4, "d": 10, "m": 3, "s": 4}
  derivados: {"a": 396, "c": 60, "c1": 18}
pasos:
  situacion:
    leida_en: "2027-03-30T08:31:05-03:00"
  prediccion:
    estado: "sellada"
    direcciones: {"precio": "sube", "cantidad": "baja"}
    confianza: "media"
    texto: |-
      Sube el precio.
      Baja la cantidad.
    sellada_en: "2027-03-30T08:38:44-03:00"
    huella_sha256: "172d71fd43288c3a384c528c8715316b8d39c5d65ecf6261127479973796466a"
  formalizacion:
    items:
      - {"id": "P0", "rasgo": "A2", "intentos": [24], "estado": "correcto"}
      - {"id": "Q0", "rasgo": "A2", "intentos": [300], "estado": "correcto"}
      - {"id": "c1", "rasgo": "A1", "intentos": [18], "estado": "correcto"}
      - {"id": "P1", "rasgo": "A2", "intentos": [27], "estado": "correcto"}
      - {"id": "Q1", "rasgo": "A2", "intentos": [288], "estado": "correcto"}
      - {"id": "pedido0", "rasgo": "C1", "intentos": [12], "estado": "correcto"}
      - {"id": "pedido1", "rasgo": "C1", "intentos": [11.52], "estado": "correcto"}
    cerrada_en: "2027-03-30T08:45:00-03:00"
  contraste:
    laboratorio: "comparador"
    url_usada: ""
    valores_leidos: {"P1": 27}
    diagnostico: "Coincide."
    explicacion: ""
  narracion_primera:
    texto: |-
      El precio sube en m porque (a − c)/(b + d) baja: "clave": sí.

        Segunda línea con sangría.
    palabras: 18
    sellada_en: "2027-03-30T09:05:00-03:00"
    huella_sha256: "d99783924649ce003d44c861e4fe359f1d95072f006262b0343f277c0bba560c"
  transferencia:
    items:
      - {"id": "transf_P", "intentos": [26], "estado": "correcto"}
      - {"id": "transf_Q", "intentos": [292], "estado": "correcto"}
    explicacion: |-
      La oferta baja menos.
  salida:
    recomendacion: |-
      Pedir 11,52 toneladas.
    sacrificio: |-
      Vender menos.
    condicion_de_cambio: |-
      Si la helada es menor.
    dato_chileno: {"valor": "", "fuente": "", "fecha": ""}
revision:
  narracion_revisada: |-
    Reescribí todo: la helada contrae la oferta, sube el precio a 27 y la cantidad cae a 288 toneladas.
  revisada_en: "2027-03-31T20:00:00-03:00"
  proporcion_cambio: 0.97
  alerta: "cambio_alto_sin_registro"
uso_ia:
  declarado: ""
  herramienta: ""
  pedido: ""
  respuesta: ""
  aceptado: ""
  rechazado: ""
retroalimentacion_mostrada:
  - "c. Calcula el nuevo precio de equilibrio: calculaste 27 y leíste 27 en el laboratorio. Coinciden."
  - "Tu narración menciona estos parámetros: a, b, c, d, m."
  - "No encontré una unidad de medida (por ejemplo, «toneladas» o «kilos»)."
  - "No encontré un número de tu ejercicio."
  - "Tu salida dice qué recomiendas: sí."
  - "Tu salida dice qué se sacrifica: sí."
  - "Tu salida dice qué te haría cambiar de recomendación: sí."
  - "No encontré el valor, la fuente y la fecha del dato chileno que usaste."
  - "No encontré en tu narración los parámetros de este ciclo (a, b, c, d, m, s)."
  - "Encontré una unidad de medida: «toneladas»."
  - "Encontré números de tu ejercicio: 27 y 288."
  - "No encontré tu registro de uso de IA completo: marca «No usé IA» o responde las cinco preguntas."
  - "Tu narración revisada cambió mucho respecto de la primera y no registraste uso de IA. Puede que te toque explicarla en la ayudantía."
tiempos:
  inicio: "2027-03-30T08:30:00-03:00"
  exportado_en: "2027-03-30T09:30:00-03:00"
huella_archivo: "a48395550852ffb00f5c99250f7c8e955b5f80d6fef663d0fba14719b40633c5"
---
# MercaLab · Ciclo 4 · Equilibrio y cambios en el equilibrio

Código: IE27-7KQM-4RTD · sesión: K7P2 (en sala) · sección: martes

## 1 · Situación (leída a las 08:31)

## 2 · Predicción (sellada a las 08:38)

- Precio: sube
- Cantidad: baja
- Confianza: media

> Sube el precio.
> Baja la cantidad.

Huella: `172d71fd43288c3a384c528c8715316b8d39c5d65ecf6261127479973796466a`

## 3 · Formalización

- a. Resuelve el sistema Qd = a − bP, Qo = c + dP. ¿Cuál es el precio de equilibrio, P*? [A2]: 24 (correcto)
- a. ¿Y la cantidad de equilibrio, Q*? [A2]: 300 (correcto)
- b. La helada reduce el intercepto de la oferta en (b + d)·m. Escribe la nueva oferta: ¿cuál es su intercepto, c1? [A1]: 18 (correcto)
- c. Calcula el nuevo precio de equilibrio [A2]: 27 (correcto)
- c. Calcula la nueva cantidad de equilibrio [A2]: 288 (correcto)
- d. ¿Cuántas toneladas debería pedir la distribuidora antes de la helada? [C1]: 12 (correcto)
- d. ¿Y después de la helada? [C1]: 11,52 (correcto)

## 4 · Contraste

- Laboratorio: Comparador
- Leído P1: 27
- Diagnóstico: Coincide.

> (vacío)

## 5 · Primera narración (sellada a las 09:05)

> El precio sube en m porque (a − c)/(b + d) baja: "clave": sí.
> 
>   Segunda línea con sangría.

18 palabras. Huella: `d99783924649ce003d44c861e4fe359f1d95072f006262b0343f277c0bba560c`

## 6 · Transferencia

- Nuevo precio: 26 (correcto)
- Nueva cantidad: 292 (correcto)

> La oferta baja menos.

## 7 · Salida

**Recomendación.**

> Pedir 11,52 toneladas.

**Qué se sacrifica.**

> Vender menos.

**Qué me haría cambiar.**

> Si la helada es menor.

Dato chileno: (vacío)

## Revisión después de la sesión

> Reescribí todo: la helada contrae la oferta, sube el precio a 27 y la cantidad cae a 288 toneladas.

Cambio respecto de la primera: 97 %. Alerta: cambio alto sin registro de IA.

## Uso de IA en la revisión

Declarado: sin registro

## Retroalimentación mostrada

- c. Calcula el nuevo precio de equilibrio: calculaste 27 y leíste 27 en el laboratorio. Coinciden.
- Tu narración menciona estos parámetros: a, b, c, d, m.
- No encontré una unidad de medida (por ejemplo, «toneladas» o «kilos»).
- No encontré un número de tu ejercicio.
- Tu salida dice qué recomiendas: sí.
- Tu salida dice qué se sacrifica: sí.
- Tu salida dice qué te haría cambiar de recomendación: sí.
- No encontré el valor, la fuente y la fecha del dato chileno que usaste.
- No encontré en tu narración los parámetros de este ciclo (a, b, c, d, m, s).
- Encontré una unidad de medida: «toneladas».
- Encontré números de tu ejercicio: 27 y 288.
- No encontré tu registro de uso de IA completo: marca «No usé IA» o responde las cinco preguntas.
- Tu narración revisada cambió mucho respecto de la primera y no registraste uso de IA. Puede que te toque explicarla en la ayudantía.
