#!/usr/bin/env python3
"""Consolidador docente de MercaLab · Trayectoria (§10). Fase 1: solo `ingresar`.

    python3 tools/consolidador/consolidador.py ingresar DESCARGA [--sesiones sesiones.csv] [--trabajo trabajo]

DESCARGA es una carpeta o un .zip bajado de un buzón de Efinis. El comando
recorre todos los archivos, toma solo los que se llaman como una bitácora
(MercaLab_Intro_C{nn}_IE27-XXXX-XXXX.md, con cualquier prefijo o sufijo que
agregue la plataforma), los copia a trabajo/bitacoras/C{nn}/ con el nombre
normalizado y escribe una fila por archivo en trabajo/evidencias.csv (§10.4).

Nunca escribe ni muestra nombres de carpeta ni nombres de archivo originales:
la plataforma suele poner ahí el nombre del estudiante. Las bitácoras de
demostración (código IE27-DEMO-0000 o modo «demostracion») y las del ciclo de
práctica (MercaLab_Intro_Practica_…, ciclo 0) se descartan y solo se cuentan.

Solo biblioteca estándar; sin llamadas de red.
"""
import argparse
import csv
import pathlib
import re
import sys
import zipfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bitacora as bit  # noqa: E402
import ciclos_referencia as ref  # noqa: E402

RE_NOMBRE = re.compile(r'MercaLab_Intro_C(\d\d)_(IE27-?[0-9A-Z]{4}-?[0-9A-Z]{4}).*\.(md|pdf)$', re.I)
RE_PRACTICA = re.compile(r'MercaLab_Intro_Practica_IE27-?[0-9A-Z]{4}-?[0-9A-Z]{4}.*\.(md|pdf)$', re.I)


def archivos_de(descarga):
    """Genera (nombre_base, leer_bytes) de cada archivo de la carpeta o del .zip."""
    p = pathlib.Path(descarga)
    if p.is_file() and p.suffix.lower() == '.zip':
        with zipfile.ZipFile(p) as z:
            for info in z.infolist():
                if not info.is_dir():
                    yield pathlib.PurePosixPath(info.filename).name, (lambda i=info: z.read(i))
    else:
        for f in sorted(p.rglob('*')):
            if f.is_file():
                yield f.name, f.read_bytes


def leer_evidencias(ruta):
    if not ruta.exists():
        return {}
    with open(ruta, encoding='utf-8', newline='') as f:
        return {r['archivo']: r for r in csv.DictReader(f)}


def escribir_evidencias(ruta, filas):
    ruta.parent.mkdir(parents=True, exist_ok=True)
    with open(ruta, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=bit.COLUMNAS)
        w.writeheader()
        for k in sorted(filas):
            w.writerow({c: filas[k].get(c, '') for c in bit.COLUMNAS})


def ingresar(descarga, trabajo, sesiones=None, salida=print):
    """Devuelve las filas nuevas de evidencias.csv y un resumen sin nombres."""
    trabajo = pathlib.Path(trabajo)
    lista_sesiones = bit.leer_sesiones(sesiones) if sesiones else None
    evidencias = leer_evidencias(trabajo / 'evidencias.csv')
    nuevas, resumen = [], {'bitacoras': 0, 'pdf': 0, 'demostracion': 0, 'practica': 0, 'ilegibles': 0, 'ignorados': 0}

    for nombre, leer in archivos_de(descarga):
        if RE_PRACTICA.search(nombre):
            resumen['practica'] += 1
            continue
        m = RE_NOMBRE.search(nombre)
        if not m:
            resumen['ignorados'] += 1
            continue
        ciclo, codigo_nombre, ext = int(m.group(1)), ref.norm_codigo(m.group(2)), m.group(3).lower()
        destino_dir = trabajo / 'bitacoras' / f'C{ciclo:02d}'
        destino_dir.mkdir(parents=True, exist_ok=True)
        if ext == 'pdf':
            (destino_dir / f'MercaLab_Intro_C{ciclo:02d}_{codigo_nombre}.pdf').write_bytes(leer())
            resumen['pdf'] += 1
            continue
        texto = leer().decode('utf-8', errors='replace')
        archivo = f'MercaLab_Intro_C{ciclo:02d}_{codigo_nombre}.md'
        try:
            datos, _ = bit.leer(texto)
            if bit.es_demostracion(datos):
                resumen['demostracion'] += 1
                continue
            if bit.es_practica(datos):
                resumen['practica'] += 1
                continue
            fila = bit.verificar(texto, archivo, lista_sesiones)
            otros = []
            if fila['codigo'] != codigo_nombre or fila['ciclo'] != ciclo:
                otros.append('el nombre del archivo no calza con su contenido')
        except bit.NoEsBitacora:
            fila = dict.fromkeys(bit.COLUMNAS, '')
            fila.update(codigo=codigo_nombre, ciclo=ciclo, archivo=archivo)
            otros = ['no es una bitácora legible']
            resumen['ilegibles'] += 1
        destino = destino_dir / archivo
        if archivo in evidencias and destino.exists() and destino.read_text(encoding='utf-8') != bit.normalizar(texto):
            otros.append('reemplaza una entrega anterior del mismo código y ciclo')
        destino.write_text(bit.normalizar(texto), encoding='utf-8')
        if otros:
            fila['observacion'] = '; '.join(filter(None, [fila['observacion']] + otros))
        evidencias[archivo] = fila
        nuevas.append(fila)
        resumen['bitacoras'] += 1

    escribir_evidencias(trabajo / 'evidencias.csv', evidencias)
    correctas = sum(bit.todas_correctas(f) for f in nuevas)
    salida(f"Bitácoras ingresadas: {resumen['bitacoras']} ({correctas} con todas las verificaciones correctas). "
           f"PDF copiados: {resumen['pdf']}. Demostración descartadas: {resumen['demostracion']}. "
           f"Práctica descartadas: {resumen['practica']}. "
           f"Ilegibles: {resumen['ilegibles']}. Otros archivos ignorados: {resumen['ignorados']}.")
    for f in nuevas:
        if not bit.todas_correctas(f):
            salida(f"  {f['archivo']}: {f['observacion'] or 'revisar las columnas de verificación'}")
    return nuevas, resumen


def main(argv=None):
    ap = argparse.ArgumentParser(prog='consolidador', description='Consolidador docente de MercaLab · Trayectoria.')
    sub = ap.add_subparsers(dest='comando', required=True)
    a = sub.add_parser('ingresar', help='lee una descarga de Efinis y verifica cada bitácora')
    a.add_argument('descarga', help='carpeta o .zip descargado del buzón')
    a.add_argument('--sesiones', help='sesiones.csv: ciclo,seccion,codigo_sesion,inicio,fin')
    a.add_argument('--trabajo', default='trabajo', help='carpeta de trabajo (por defecto, ./trabajo)')
    x = ap.parse_args(argv)
    if x.comando == 'ingresar':
        ingresar(x.descarga, x.trabajo, x.sesiones)
    return 0


if __name__ == '__main__':
    sys.exit(main())
