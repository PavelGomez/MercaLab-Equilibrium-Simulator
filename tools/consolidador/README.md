# Consolidador docente de MercaLab · Trayectoria

Herramienta de línea de comandos para el profesor. Lee las bitácoras que los
estudiantes suben a Efinis, las verifica y deja un registro de evidencias.
Corre en el computador del profesor: Python 3.11 o superior, solo la
biblioteca estándar, sin llamadas de red.

Esta versión (fase 1) tiene **un solo comando, `ingresar`**. Los demás
comandos de §10.2 (`completitud`, `sortear`, `calidad`, `fichas`, `cohorte`,
`informe-aol`, `planilla` y `cerrar-semestre`) llegan en las fases 2a y 2b.

## `ingresar`

```bash
python3 tools/consolidador/consolidador.py ingresar ~/Descargas/buzon_C04_martes.zip --sesiones sesiones.csv
```

- **Entrada:** una carpeta o un .zip descargado de un buzón. Se recorren
  todos los archivos y se toman solo los que se llaman como una bitácora,
  `MercaLab_Intro_C{nn}_IE27-XXXX-XXXX.md`, con cualquier prefijo o sufijo
  que agregue la plataforma. Los PDF con ese nombre se copian sin verificar.
- **Privacidad:** los nombres de carpeta y los nombres originales de los
  archivos nunca se escriben ni se muestran, porque la plataforma suele poner
  ahí el nombre del estudiante. Cada bitácora se guarda como
  `trabajo/bitacoras/C{nn}/MercaLab_Intro_C{nn}_{código}.md`.
- **Demostración:** las bitácoras con el código `IE27-DEMO-0000` o en modo
  demostración se descartan.
- **`--sesiones`** (opcional): `sesiones.csv` con las columnas
  `ciclo,seccion,codigo_sesion,inicio,fin` (horas ISO 8601 con zona). Sin
  este archivo, las columnas de sesión quedan en `sin_datos`.
- **`--trabajo`** (opcional): la carpeta de trabajo; por defecto, `./trabajo`.
  Está en `.gitignore`: nunca va al repositorio.

Escribe `trabajo/evidencias.csv`, una fila por bitácora (§10.4). Si se
ingresa dos veces el mismo código y ciclo, queda la última entrega, con una
observación.

| Columna | Qué verifica |
|:--|:--|
| `huella_archivo_ok` | El archivo no cambió después de exportarse. |
| `prediccion_sellada`, `huella_prediccion_ok` | La predicción se selló y su texto no cambió. |
| `narracion_huella_ok` | La primera narración no cambió después de sellarse. |
| `sesion_en_sesiones_csv`, `sellado_dentro_de_ventana` | La sesión existe para ese ciclo y sección, y los dos sellos caen dentro de su ventana. Con falta justificada (`SIN-SESION`): `no_aplica`. |
| `parametros_recalculados_ok` | La semilla, los parámetros y los derivados coinciden con `ciclos_referencia.py`, y el estado de cada ítem coincide con las respuestas esperadas recalculadas (tolerancia de §7.1). |
| `items_correctos_primer_intento`, `items_correctos_final` | Ítems de la formalización y de la transferencia correctos, según el recálculo. |
| `alerta_revision`, `uso_ia_declarado`, `registro_ia_completo` | La revisión posterior a la sesión y su registro de uso de IA, recalculados. |
| `observacion` | Qué falló, en palabras. Vacía si todo está bien. |

Las columnas de verificación valen `si`, `no`, `no_aplica` o `sin_datos`.
La alerta de revisión no es un error de verificación: la decide el profesor
con las reglas de §10.3.

## Pruebas

```bash
python3 -m pip install pytest
python3 -m pytest tools/consolidador/tests -q
```

Las bitácoras de `tests/fixtures/` las genera la app. Si cambia la
exportación, se regeneran con `REGENERAR_FIXTURES=1 npm test`.
