# CHANGELOG · MercaLab Equilibrium Simulator v1.3.0

**Fases 3 a 7 · Unidades 3 a 5** del encargo «MercaLab para Introducción a la
Economía 2027-1» (encargo complementario C07–C13, versión 1.0).

Ramas: `fase-3-ventaja-comparativa`, `fase-4-comercio`,
`fase-5-intervenciones`, `fase-6-externalidades` y `fase-7-empresa`, cada una
con base en la anterior. Versión anterior: v1.2.0.

Los 13 ciclos de la Trayectoria tienen contenido. No queda ninguno en borrador.

---

## Qué cambió

### Nuevo · laboratorios

- **L4 Ventaja comparativa** (`#/ventaja`): dos productores, dos bienes, costo
  de oportunidad, frontera conjunta, precio de intercambio y flete.
- **L5 Comercio ampliado** (`#/comercio?panel=instrumentos`): arancel
  específico o porcentual, cuota según quién recibe la licencia, impuesto a la
  exportación y sobretasa. El panel de arancel que ya existía no cambia.
- **Intervenciones ampliadas**: con un techo, quién se queda con las unidades
  (precio, fila, sorteo) y qué cambia la reventa; con un piso, cuánto se
  prepara; y un impuesto cobrado a quien vende o a quien compra.
- **L6 Externalidades y bienes públicos** (`#/externalidades`): daño o
  beneficio a terceros, impuesto o subsidio corrector, negociación, y la suma
  vertical de lo que paga cada persona por un servicio común.
- **L7 Empresa y costos** (`#/empresa`): producto total, medio y marginal,
  costos por unidad, contratación en jornadas enteras o divisibles, tope de
  ventas, y dos decisiones separadas: abrir mañana y renovar al vencimiento.

### Nuevo · Ciclos 7 a 13

Situación, predicción, formalización, contraste, narración, transferencia y
salida, con parámetros personales, andamiaje, mini caso histórico y una
alternativa sin laboratorio. Los textos salen del Volumen II v2.0 y de las
notas III-B v1.1.

- La lista de parámetros se elige con una sola selección y no se muestra la
  variante que tocó.
- La comprobación manual permite completar el contraste sin abrir el
  laboratorio.
- Al exportar el Ciclo 13, un aviso recuerda el diagnóstico de salida en
  papel. Sus ítems no están en el sitio.


### Cambia · mini casos históricos, en los 13 ciclos

- Abren con una escena: sector, lugar, momento, cambio, voces y una decisión,
  con un esquema de antes y después. Luego comparan opinar, describir y
  razonar. Los personajes son imaginados, y la página lo dice.
- Los seis movimientos van numerados y cada uno abre con una pregunta.

### Consolidador

- Rehace las respuestas de los Ciclos 7 a 13, también las que son una decisión
  y no un número. Los 24 vectores de los Ciclos 1 a 6 no cambiaron; los nuevos
  van en su propio archivo.

### Corregido · lectura de los laboratorios

- **Paneles y campos**: en escritorio, una tabla larga sacaba el panel de
  resultados de la pantalla y los campos cortaban los números (1000 se leía
  «10»). Ahora cada panel cabe y cada número se lee completo.
- **Rótulos de Precios regulados e Impuestos y subsidios**: antes se encimaban
  cuando los precios quedaban cerca (con t = 2: 16, 17,5 y 15,5). Ahora se
  separan y un trazo fino los une a su punto. Los valores no cambian.
- **«¿A quién le cobra la ley?»**: las curvas atravesaban los rótulos Pc y Pp.
  Ahora van en el lugar libre más cercano, unidos a su punto.
- **Campos que no correspondían**: en Precios regulados, Externalidades y
  Comercio se veían campos que la opción elegida debía ocultar (por ejemplo,
  la sanción a la reventa sin haber reventa). Ahora solo aparecen los que se
  usan.
- **Sanción a la reventa**: el monto inicial era siempre 4. Ahora es la ganancia
  de revender una unidad (Pn − Pmáx) en el mercado en pantalla, hasta que se
  escribe otro o lo trae un enlace.
- **Menús**: la opción elegida se lee completa. Dos opciones de Comercio se
  acortan: «arancel, por unidad» e «impuesto a exportar».
- **Montos de miles en los gráficos**: el rótulo «Pd(Qo)» se cortaba y tapaba el
  título del eje. Las cantidades del gráfico de arancel y los montos de ingreso
  total en teléfono tampoco se enciman.
- **Comercio y aranceles**: los rótulos de precios, cantidades, importaciones y
  áreas se encimaban o tapaban puntos con un arancel chico. Ahora se separan,
  y las cantidades van en una fila y en orden (Qo₀, Qo₁, Q*, Qd₁, Qd₀).
- **Efectos sobre terceros**: las curvas cruzaban «Mercado» y «Eficiente», y
  los campos quedaban angostos con espacio vacío al lado. Ahora van de a dos.
  Sin efecto sobre terceros, la lectura ya no repite la pérdida.
- **Cuotas, sobretasas y exportación**: los dos paneles empiezan a la misma
  altura y las fórmulas de la introducción no se parten en dos líneas.
- **Ventanas de más de 1440 px**: el menú, la barra superior y el cierre
  empiezan donde empieza el contenido.
- **Oferta en esos gráficos y en el simulador**: antes, al llegar al borde
  derecho, seguía en vertical hasta arriba. Ahora termina en el borde. La
  prueba de caracterización acepta solo esa diferencia; la instantánea no se
  regeneró.

---

## Qué quedó pendiente

- **Revisión manual del profesor** en Safari. No se ha hecho.
- **Datos chilenos de los Ciclos 7 a 13**: aparecen como «dato por
  actualizar», con la página donde buscarlos y sin cifra.
- **Mini casos 7 a 13**: marcados «por verificar» contra su página.
- **Pago de referencia por jornada**: sin fuente. L7 lo pide y no lo supone.
- **`CITATION.cff` y `sitemap.xml`**: se actualizan con la fecha real al
  publicar.

---

## Cómo se probó

```
npm test
python -m pytest tools/consolidador/tests -q
python3 tools/consolidador/generar_vectores.py --comprobar
```
