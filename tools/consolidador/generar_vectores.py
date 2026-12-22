#!/usr/bin/env python3
"""Genera los vectores de referencia de intro/test/fixtures/ con ciclos_referencia.py.

vectores_referencia_C01-C06.json es el histórico (24 casos) y no cambia al
agregar ciclos. vectores_referencia_C07-C13.json trae los ciclos nuevos.

El Anexo B del encargo pide que, si se regenera, el archivo quede idéntico al
que lo acompaña. Única diferencia, pedida por el profesor el 18-12-2026: los
cuatro casos del Ciclo 4 traen además P0 y Q0 (el equilibrio inicial, igual a
Pstar y Qstar), que la Ruta 4 pregunta. El resto es idéntico. Uso:

    python3 tools/consolidador/generar_vectores.py            # escribe el archivo
    python3 tools/consolidador/generar_vectores.py --comprobar  # solo compara

Sin dependencias: solo la biblioteca estándar.
"""
import json
import pathlib
import sys
from fractions import Fraction

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import ciclos_referencia as ref  # noqa: E402

RAIZ = pathlib.Path(__file__).resolve().parents[2]
FIXTURES = RAIZ / 'intro' / 'test' / 'fixtures'

# Casos del Anexo B: (código como se ingresó, sesión como se ingresó).
CASOS = [
    ('IE27-7KQM-4RTD', 'K7P2'),
    ('IE27-7KQM-4RTD', 'sin sesion'),
    ('IE27-B3XW-9HNC', 'M4T8'),
    ('ie27 b3xw 9hnc', 'm4t8'),
]


def a_json(v):
    """Entero si es entero; si no, fracción exacta con su aproximación a 6 decimales."""
    if isinstance(v, Fraction):
        if v.denominator == 1:
            return int(v.numerator)
        return {'num': v.numerator, 'den': v.denominator, 'aprox': round(float(v), 6)}
    return v


def documento(ciclos, titulo):
    casos = []
    for codigo, sesion in CASOS:
        for ciclo in ciclos:
            texto = f"{ref.norm_codigo(codigo)}|C{ciclo:02d}|{ref.norm_sesion(sesion)}"
            h = ref.semilla(codigo, ciclo, sesion)
            casos.append({
                'codigo_ingresado': codigo,
                'sesion_ingresada': sesion,
                'texto_semilla': texto,
                'ciclo': ciclo,
                'semilla_sha256': h,
                'resultado': {k: a_json(v) for k, v in ref.CICLOS[ciclo](h).items()},
            })
    return {
        'schema': 'mercalab-intro-vectores/1.0',
        'descripcion': ('Vectores de referencia del generador de parámetros personales y de las '
                        f'respuestas esperadas, {titulo}. Generados con ciclos_referencia.py. '
                        'MercaLab · Trayectoria (JavaScript) y el consolidador (Python) deben '
                        'reproducirlos exactamente, incluida la normalización.'),
        'generador': ("semilla = SHA-256(f'{codigo}|C{ciclo:02d}|{sesion}') con codigo = "
                      "norm_codigo(...) y sesion = norm_sesion(...); u(i) = int(semilla[8i:8i+8], 16); "
                      "elegir(lista, i) = lista[u(i) mod len(lista)]"),
        'fracciones': 'Los valores no enteros van como fracción exacta {num, den} con su aproximación decimal.',
        'casos': casos,
    }


def texto(ciclos, titulo):
    # Sin salto de línea final, como el archivo que acompaña el encargo.
    return json.dumps(documento(ciclos, titulo), ensure_ascii=False, indent=1)


NUEVOS = [c for c in sorted(ref.CICLOS) if c > 6]
ARCHIVOS = [('vectores_referencia_C01-C06.json', range(1, 7), 'Ciclos 1 a 6'),
            ('vectores_referencia_C07-C13.json', NUEVOS, f'Ciclos 7 a {max(NUEVOS)}' if NUEVOS[-1] > 7 else 'Ciclo 7')]


if __name__ == '__main__':
    distintos = 0
    for nombre, ciclos, titulo in ARCHIVOS:
        destino = FIXTURES / nombre
        nuevo = texto(ciclos, titulo)
        if '--comprobar' in sys.argv:
            igual = destino.exists() and destino.read_text(encoding='utf-8') == nuevo
            print('Idéntico:' if igual else 'DIFERENTE:', destino.relative_to(RAIZ))
            distintos += not igual
        else:
            destino.write_text(nuevo, encoding='utf-8')
            print('Escrito:', destino.relative_to(RAIZ))
    sys.exit(1 if distintos else 0)
