#!/usr/bin/env python3
"""Genera intro/test/fixtures/vectores_referencia_C01-C06.json con ciclos_referencia.py.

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
DESTINO = RAIZ / 'intro' / 'test' / 'fixtures' / 'vectores_referencia_C01-C06.json'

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


def documento():
    casos = []
    for codigo, sesion in CASOS:
        for ciclo in sorted(ref.CICLOS):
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
                        'respuestas esperadas, Ciclos 1 a 6. Generados con ciclos_referencia.py. '
                        'MercaLab · Trayectoria (JavaScript) y el consolidador (Python) deben '
                        'reproducirlos exactamente, incluida la normalización.'),
        'generador': ("semilla = SHA-256(f'{codigo}|C{ciclo:02d}|{sesion}') con codigo = "
                      "norm_codigo(...) y sesion = norm_sesion(...); u(i) = int(semilla[8i:8i+8], 16); "
                      "elegir(lista, i) = lista[u(i) mod len(lista)]"),
        'fracciones': 'Los valores no enteros van como fracción exacta {num, den} con su aproximación decimal.',
        'casos': casos,
    }


def texto():
    # Sin salto de línea final, como el archivo que acompaña el encargo.
    return json.dumps(documento(), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    nuevo = texto()
    if '--comprobar' in sys.argv:
        actual = DESTINO.read_text(encoding='utf-8')
        if actual == nuevo:
            print('Idéntico:', DESTINO.relative_to(RAIZ))
            sys.exit(0)
        print('DIFERENTE:', DESTINO.relative_to(RAIZ))
        sys.exit(1)
    DESTINO.write_text(nuevo, encoding='utf-8')
    print('Escrito:', DESTINO.relative_to(RAIZ))
