# Datos chilenos de la Trayectoria

`casos-chile-2027.json` trae un registro por ciclo (§8.10 del encargo). La
Trayectoria muestra el dato en el paso 1 · Situación solo si el registro tiene
`estado: "verificado"`, un valor numérico, fuente y fecha (`fecha_dato` o
`publicado_en`).

Para cambiar un dato:

1. Edita `casos-chile-2027.json`. `fecha_dato` es la fecha o el período de la
   cifra (`aaaa-mm-dd`, `aaaa-mm` o `aaaa`); `verificado_en`, el día en que la
   revisaste; `url`, la página oficial (vacía si no la tienes: nunca se
   inventa). Un dato sin revisar va con `estado: "por_verificar"` y
   `valor: null`.
2. Corre `npm run casos`. Revisa el archivo y escribe
   `casos-chile-2027.js`, la copia que lee la página (Safari no deja leer un
   .json desde el disco). Si algo falta, dice qué y no escribe nada.
3. `npm test` falla si la copia no coincide con el JSON.

Si cambia el costo del tiempo del Ciclo 2, ajusta también `W_HORA` en
`intro/rutas-ciclos.js` (la prueba compara los dos) y en
`tools/consolidador/ciclos_referencia.py`.
