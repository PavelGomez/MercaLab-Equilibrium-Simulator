"""Lectura y verificación de una bitácora .md de MercaLab · Trayectoria (§9, §10.2 «ingresar», §10.4).

Replica, sin bibliotecas externas, lo que hace la app en intro/bitacora.js e
intro/trayectoria.js:

- el encabezado YAML en el subconjunto fijo que escribe la app (mapas en
  bloque con dos espacios, textos en «|-», valores en sintaxis JSON);
- la huella del archivo: SHA-256 del archivo (saltos \\n, sin BOM) sin la
  línea «huella_archivo: …»;
- las huellas de la predicción y de la primera narración:
  SHA-256 de «mercalab-intro|{código}|C{nn}|{sesión}|{paso}|{sellada_en}|{contenido}»;
- los parámetros personales y las respuestas esperadas, recalculados con
  ciclos_referencia.py (Anexo B) y la tolerancia de §7.1;
- la proporción de cambio de la revisión y el registro de uso de IA.

verificar() devuelve una fila de evidencias.csv (§10.4). Ninguna columna
lleva nombres: solo el código.
"""
import csv
import datetime as dt
import hashlib
import json
import re
import unicodedata
from fractions import Fraction

import ciclos_referencia as ref

ESQUEMA = 'mercalab-intro-bitacora/1.'
CODIGO_DEMO = 'IE27-DEMO-0000'
ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
RE_CODIGO = re.compile(rf'^IE27-[{ALFABETO}]{{4}}-[{ALFABETO}]{{4}}$')
USO_IA_CAMPOS = ('herramienta', 'pedido', 'respuesta', 'aceptado', 'rechazado')
UMBRAL_CAMBIO = 0.6

# Respuestas fijas de la Ruta 3 (no dependen de los parámetros):
# intro/rutas-ciclos.js, esperado_fijo.
FIJAS = {3: {'noticia_dolar': 'oferta', 'noticia_ingreso': 'demanda', 'noticia_tablets': 'demanda'}}

# Variables de la predicción, en el orden en que cada ruta las declara
# (intro/rutas-ciclos.js, prediccion.variables): forman el contenido sellado.
VARIABLES_PREDICCION = {
    1: ('empanadas', 'por10'),
    2: ('quien', 'reventa'),
    3: ('noticia1', 'noticia2', 'noticia3', 'precio', 'cantidad'),
    4: ('precio', 'cantidad'),
    5: ('precio', 'gana'),
    6: ('tarifa',),
    7: ('intercambio',),
    8: ('compras', 'produccion', 'importaciones'),
    9: ('precio', 'fisco', 'bienestar_nacional'),
    10: ('contrataciones', 'precio_bolsillo'),
    11: ('produccion', 'bienestar', 'vigilancia_voluntaria'),
    12: ('producto_total', 'seguir_contratando'),
    13: ('abrir', 'renovar'),
}

COLUMNAS = ('codigo', 'ciclo', 'seccion', 'archivo', 'huella_archivo_ok', 'prediccion_sellada',
            'huella_prediccion_ok', 'narracion_huella_ok', 'sesion_en_sesiones_csv',
            'sellado_dentro_de_ventana', 'parametros_recalculados_ok', 'items_correctos_primer_intento',
            'items_correctos_final', 'alerta_revision', 'uso_ia_declarado', 'registro_ia_completo',
            'observacion')

# Columnas de verificación: «si» es correcto; «no_aplica», que no corresponde.
VERIFICACIONES = ('huella_archivo_ok', 'prediccion_sellada', 'huella_prediccion_ok', 'narracion_huella_ok',
                  'sesion_en_sesiones_csv', 'sellado_dentro_de_ventana', 'parametros_recalculados_ok')


class NoEsBitacora(ValueError):
    """El archivo no es una bitácora de este esquema."""


# ── Texto y huellas ────────────────────────────────────────────────────

def normalizar(texto):
    return texto.lstrip('\ufeff').replace('\r\n', '\n').replace('\r', '\n')


def sha256(texto):
    return hashlib.sha256(texto.encode('utf-8')).hexdigest()


def texto_canonico(texto):
    """NFC, saltos \\n, sin espacios al final de cada línea ni líneas vacías al principio y al final."""
    s = unicodedata.normalize('NFC', '' if texto is None else str(texto))
    lineas = [re.sub(r'[ \t\u00a0]+$', '', l) for l in s.replace('\r\n', '\n').replace('\r', '\n').split('\n')]
    while lineas and lineas[0] == '':
        lineas.pop(0)
    while lineas and lineas[-1] == '':
        lineas.pop()
    return '\n'.join(lineas)


def huella_sello(codigo, ciclo, sesion, paso, sellada_en, contenido):
    return sha256(f'mercalab-intro|{codigo}|C{int(ciclo):02d}|{sesion}|{paso}|{sellada_en}|{contenido}')


def contenido_prediccion(ciclo, direcciones, confianza, texto):
    direcciones = direcciones or {}
    partes = [f'{v}={"" if direcciones.get(v) is None else direcciones.get(v)}' for v in VARIABLES_PREDICCION[ciclo]]
    return ';'.join(partes) + '|' + str(confianza) + '|' + texto_canonico(texto)


def huella_archivo(texto):
    return sha256(re.sub(r'^huella_archivo: .*\n', '', texto, count=1, flags=re.M))


# ── Encabezado YAML (el subconjunto que escribe la app) ─────────────────

def _escalar(s):
    s = s.strip()
    if s == '':
        return None
    if s[0] in '"[{' or re.fullmatch(r'-?\d+(\.\d+)?', s) or s in ('null', 'true', 'false'):
        return json.loads(s)
    return s


def leer_yaml(texto):
    lineas = texto.split('\n')
    pos = [0]

    def sangria(l):
        return len(l) - len(l.lstrip(' '))

    def mapa(n):
        m = {}
        while pos[0] < len(lineas):
            l = lineas[pos[0]]
            if not l.strip():
                pos[0] += 1
                continue
            s = sangria(l)
            if s < n:
                break
            if s > n:
                raise ValueError(f'Sangría inesperada en la línea {pos[0] + 1}')
            r = re.fullmatch(r' *([A-Za-z0-9_]+):(?: (.*))?', l)
            if not r:
                raise ValueError(f'Línea no reconocida: {pos[0] + 1}')
            k, v = r.group(1), r.group(2) or ''
            pos[0] += 1
            if v in ('|-', '|'):
                partes, base = [], None
                while pos[0] < len(lineas) and (not lineas[pos[0]].strip() or sangria(lineas[pos[0]]) > n):
                    if lineas[pos[0]].strip() and base is None:
                        base = sangria(lineas[pos[0]])
                    partes.append(lineas[pos[0]])
                    pos[0] += 1
                while partes and not partes[-1].strip():
                    partes.pop()
                m[k] = '\n'.join(p[base or 0:] for p in partes) + ('\n' if v == '|' else '')
            elif v == '':
                j = pos[0]
                while j < len(lineas) and not lineas[j].strip():
                    j += 1
                if j < len(lineas) and re.match(r' *- ', lineas[j]) and sangria(lineas[j]) > n:
                    xs, sn = [], sangria(lineas[j])
                    pos[0] = j
                    while (pos[0] < len(lineas) and lineas[pos[0]].strip() and sangria(lineas[pos[0]]) == sn
                           and re.match(r' *- ', lineas[pos[0]])):
                        xs.append(_escalar(re.sub(r'^ *- ', '', lineas[pos[0]])))
                        pos[0] += 1
                    m[k] = xs
                elif j < len(lineas) and sangria(lineas[j]) > n:
                    pos[0] = j
                    m[k] = mapa(sangria(lineas[j]))
                else:
                    m[k] = None
            else:
                m[k] = _escalar(v)
        return m

    return mapa(0)


def leer(texto):
    """Devuelve (datos, texto normalizado). Lanza NoEsBitacora si no lo es."""
    texto = normalizar(texto)
    m = re.match(r'---\n(.*?\n)---\n', texto, flags=re.S)
    if not m:
        raise NoEsBitacora('Sin encabezado YAML.')
    try:
        d = leer_yaml(m.group(1))
    except ValueError as e:
        raise NoEsBitacora(f'Encabezado ilegible: {e}') from e
    if not isinstance(d.get('schema'), str) or not d['schema'].startswith(ESQUEMA):
        raise NoEsBitacora('Esquema desconocido.')
    return d, texto


# ── Revisión y uso de IA ────────────────────────────────────────────────

def _palabras(texto):
    s = unicodedata.normalize('NFD', '' if texto is None else str(texto))
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    return [p for p in re.sub(r'[\W_]+', ' ', s).strip().split(' ') if p]


def proporcion_cambio(a, b):
    def bigramas(t):
        p = _palabras(t)
        return {p[i] + ' ' + p[i + 1] for i in range(len(p) - 1)}
    A, B = bigramas(a), bigramas(b)
    union = len(A | B)
    if not union:
        return 0
    x = (1 - len(A & B) / union) * 100
    return int(x + 0.5) / 100   # como Math.round de JavaScript


def registro_ia_completo(uso):
    if not uso:
        return False
    if uso.get('declarado') == 'no_use':
        return True
    if uso.get('declarado') != 'si':
        return False
    return all(texto_canonico(uso.get(c)) for c in USO_IA_CAMPOS)


# ── Respuestas esperadas (§7.1) ─────────────────────────────────────────

def cerca(x, esperado):
    return abs(x - esperado) <= max(0.005 * abs(esperado), 0.01)


def coincide(respuesta, esperado):
    if isinstance(esperado, str):
        return respuesta == esperado
    if isinstance(respuesta, bool) or not isinstance(respuesta, (int, float)):
        return False
    return cerca(float(respuesta), float(esperado))


def igual_numero(a, b):
    try:
        return abs(float(Fraction(str(a))) - float(b)) < 1e-9
    except (ValueError, TypeError):
        return False


# ── Sesiones (sesiones.csv: ciclo,seccion,codigo_sesion,inicio,fin) ────

def leer_sesiones(ruta):
    with open(ruta, encoding='utf-8', newline='') as f:
        return [dict(r, ciclo=int(r['ciclo']), codigo_sesion=ref.norm_sesion(r['codigo_sesion']),
                     inicio=dt.datetime.fromisoformat(r['inicio']), fin=dt.datetime.fromisoformat(r['fin']))
                for r in csv.DictReader(f)]


def _hora(x):
    try:
        return dt.datetime.fromisoformat(str(x))
    except ValueError:
        return None


# ── Verificación de una bitácora (una fila de evidencias.csv) ───────────

def si_no(x):
    return 'si' if x else 'no'


def es_demostracion(d):
    return d.get('codigo') == CODIGO_DEMO or (d.get('sesion') or {}).get('modo') == 'demostracion'


def es_practica(d):
    """El ciclo de práctica (ciclo 0, modo «practica»): no se sube a Efinis y no cuenta."""
    return d.get('ciclo') == 0 or (d.get('sesion') or {}).get('modo') == 'practica'


def verificar(texto, archivo, sesiones=None):
    """Verifica una bitácora y devuelve la fila de evidencias.csv.

    archivo: el nombre normalizado con que se guarda (nunca el original).
    sesiones: la lista de leer_sesiones(), o None si no hay sesiones.csv.
    """
    d, texto = leer(texto)
    obs = []
    codigo = ref.norm_codigo(d.get('codigo', ''))
    ciclo = d.get('ciclo')
    fila = dict.fromkeys(COLUMNAS, '')
    fila.update(codigo=codigo, ciclo=ciclo, seccion=d.get('seccion') or '', archivo=archivo)

    fila['huella_archivo_ok'] = si_no(d.get('huella_archivo') == huella_archivo(texto))
    if fila['huella_archivo_ok'] == 'no':
        obs.append('el archivo cambió después de exportarse')
    if not RE_CODIGO.match(codigo) or codigo != d.get('codigo'):
        obs.append('código inválido')
    if ciclo not in ref.CICLOS:
        obs.append('ciclo sin referencia')
        fila['observacion'] = '; '.join(obs)
        return fila

    sesion = d.get('sesion') or {}
    codigo_sesion = ref.norm_sesion(sesion.get('codigo') or '')
    pasos = d.get('pasos') or {}
    pr = pasos.get('prediccion') or {}
    nar = pasos.get('narracion_primera') or {}

    # Sellos y huellas
    sellada = pr.get('estado') == 'sellada'
    fila['prediccion_sellada'] = si_no(sellada)
    if sellada:
        h = huella_sello(codigo, ciclo, codigo_sesion, 'prediccion', pr.get('sellada_en'),
                         contenido_prediccion(ciclo, pr.get('direcciones'), pr.get('confianza'), pr.get('texto')))
        fila['huella_prediccion_ok'] = si_no(h == pr.get('huella_sha256'))
    else:
        fila['huella_prediccion_ok'] = 'no_aplica'
        obs.append('predicción sin sellar')
    if nar.get('sellada_en'):
        h = huella_sello(codigo, ciclo, codigo_sesion, 'narracion_primera', nar['sellada_en'], texto_canonico(nar.get('texto')))
        fila['narracion_huella_ok'] = si_no(h == nar.get('huella_sha256'))
    else:
        fila['narracion_huella_ok'] = 'no_aplica'
        obs.append('narración sin sellar')
    for c, x in (('huella_prediccion_ok', 'predicción'), ('narracion_huella_ok', 'narración')):
        if fila[c] == 'no':
            obs.append(f'la huella de la {x} no coincide')

    # Sesión y ventana de sellado
    if sesion.get('modo') == 'falta_sin_justificar':
        obs.append('falta sin justificación: el estudiante la marcó como solo práctica')
    if sesion.get('modo') in ('falta_justificada', 'falta_sin_justificar') or codigo_sesion == 'SIN-SESION':
        fila['sesion_en_sesiones_csv'] = fila['sellado_dentro_de_ventana'] = 'no_aplica'
    elif sesiones is None:
        fila['sesion_en_sesiones_csv'] = fila['sellado_dentro_de_ventana'] = 'sin_datos'
    else:
        v = [s for s in sesiones if s['ciclo'] == ciclo and s['codigo_sesion'] == codigo_sesion
             and s['seccion'] == fila['seccion']]
        fila['sesion_en_sesiones_csv'] = si_no(v)
        if not v:
            fila['sellado_dentro_de_ventana'] = 'no'
            obs.append('sesión que no está en sesiones.csv')
        else:
            sellos = [_hora(x) for x in (pr.get('sellada_en'), nar.get('sellada_en')) if x]
            dentro = bool(sellos) and all(t is not None and any(s['inicio'] <= t <= s['fin'] for s in v) for t in sellos)
            fila['sellado_dentro_de_ventana'] = si_no(dentro)
            if not dentro:
                obs.append('sellado fuera de la ventana de la sesión')

    # Parámetros y respuestas esperadas, recalculados
    texto_semilla = f'{codigo}|C{ciclo:02d}|{codigo_sesion}'
    esperado = ref.params(codigo, ciclo, codigo_sesion)
    esperado.update(FIJAS.get(ciclo, {}))
    par = d.get('parametros') or {}
    valores = par.get('valores') or {}
    problemas = []
    if par.get('texto_semilla') != texto_semilla or par.get('semilla_sha256') != ref.semilla(codigo, ciclo, codigo_sesion):
        problemas.append('semilla')
    h = ref.semilla(codigo, ciclo, codigo_sesion)
    elegidos = {k: ref.elegir(h, ref.SETS[ciclo][k], i) for i, k in enumerate(ref.SETS[ciclo])}
    if set(valores) != set(elegidos) or not all(igual_numero(valores[k], elegidos[k]) for k in valores):
        problemas.append('valores')
    if not all(k in esperado and igual_numero(x, esperado[k]) for k, x in (par.get('derivados') or {}).items()):
        problemas.append('derivados')

    primer = final = 0
    for paso in ('formalizacion', 'transferencia'):
        for it in (pasos.get(paso) or {}).get('items') or []:
            if it.get('id') not in esperado:
                problemas.append(f'ítem {it.get("id")} sin referencia')
                continue
            e = esperado[it['id']]
            intentos = it.get('intentos') or []
            ok = [coincide(x, e) for x in intentos]
            primer += bool(ok and ok[0])
            final += bool(ok and ok[-1])
            estado = 'correcto' if ok and ok[-1] else ('incorrecto' if len(intentos) >= 3 else 'pendiente')
            if it.get('estado') != estado:
                problemas.append(f'estado de {it["id"]}')
    fila['parametros_recalculados_ok'] = si_no(not problemas)
    if problemas:
        obs.append('no coinciden con el recálculo: ' + ', '.join(problemas))
    fila['items_correctos_primer_intento'] = primer
    fila['items_correctos_final'] = final

    # Revisión y uso de IA
    rev = d.get('revision')
    uso = d.get('uso_ia')
    fila['uso_ia_declarado'] = (uso or {}).get('declarado') or ''
    if rev:
        prop = proporcion_cambio(nar.get('texto'), rev.get('narracion_revisada'))
        completo = registro_ia_completo(uso)
        alerta = 'cambio_alto_sin_registro' if prop > UMBRAL_CAMBIO and (not completo or fila['uso_ia_declarado'] == 'no_use') else 'ninguna'
        fila['alerta_revision'] = alerta
        fila['registro_ia_completo'] = si_no(completo)
        if rev.get('alerta') != alerta or not igual_numero(rev.get('proporcion_cambio'), prop):
            obs.append('la alerta de revisión no coincide con el recálculo')
    else:
        fila['alerta_revision'] = 'sin_revision'
        fila['registro_ia_completo'] = 'no_aplica'

    fila['observacion'] = '; '.join(obs)
    return fila


def todas_correctas(fila):
    """Todas las verificaciones dan «si» (o «no_aplica») y no hay observaciones."""
    return all(fila[c] in ('si', 'no_aplica') for c in VERIFICACIONES) and not fila['observacion']
