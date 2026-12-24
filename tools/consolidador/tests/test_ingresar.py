"""Pruebas del consolidador, fase 1 (§10.7, criterio 8 de §14).

Las bitácoras de fixtures/ las genera la app (intro/test/test_bitacora.js
comprueba que estén al día con la exportación).
"""
import pathlib
import re
import subprocess
import sys
import zipfile

import pytest

import bitacora as bit
import consolidador

AQUI = pathlib.Path(__file__).resolve().parent
FIX = AQUI / 'fixtures'
SESIONES = FIX / 'sesiones.csv'


def leer(nombre):
    return (FIX / nombre).read_text(encoding='utf-8')


def con_huella(texto):
    """Rehace la huella del archivo tras una edición, para probar otra verificación."""
    sin = re.sub(r'^huella_archivo: .*\n', '', texto, count=1, flags=re.M)
    return sin.replace('\n---\n', f'\nhuella_archivo: "{bit.sha256(sin)}"\n---\n', 1)


def verificar(texto, sesiones=True):
    return bit.verificar(texto, 'MercaLab_Intro_C04_IE27-7KQM-4RTD.md', bit.leer_sesiones(SESIONES) if sesiones else None)


def test_criterio_8_todas_las_verificaciones_correctas():
    f = verificar(leer('C04_criterio8.md'))
    assert bit.todas_correctas(f), f
    assert (f['codigo'], f['ciclo'], f['seccion']) == ('IE27-7KQM-4RTD', 4, 'martes')
    assert f['items_correctos_primer_intento'] == f['items_correctos_final'] == 9
    d, _ = bit.leer(leer('C04_criterio8.md'))
    it = {x['id']: x['intentos'][-1] for x in d['pasos']['formalizacion']['items']}
    assert (it['P1'], it['Q1'], it['pedido0'], it['pedido1']) == (27, 288, 12, 11.52)


def test_saltos_de_linea_de_windows_no_rompen_la_huella():
    assert verificar(leer('C04_criterio8.md').replace('\n', '\r\n'))['huella_archivo_ok'] == 'si'


def test_huella_alterada():
    f = verificar(leer('C04_criterio8.md').replace('Sube el precio', 'Sube el precio!'))
    assert f['huella_archivo_ok'] == 'no'
    assert not bit.todas_correctas(f)


def test_prediccion_editada_aunque_se_rehaga_la_huella_del_archivo():
    f = verificar(con_huella(leer('C04_criterio8.md').replace('    Sube el precio.', '    Sube mucho el precio.')))
    assert f['huella_archivo_ok'] == 'si'
    assert f['huella_prediccion_ok'] == 'no'
    assert 'la huella de la predicción no coincide' in f['observacion']


def test_intento_editado_no_calza_con_el_recalculo():
    t = leer('C04_criterio8.md').replace('"id": "P1", "rasgo": "A2", "intentos": [27]', '"id": "P1", "rasgo": "A2", "intentos": [30]')
    f = verificar(con_huella(t))
    assert f['parametros_recalculados_ok'] == 'no'
    assert f['items_correctos_primer_intento'] == 8


def test_codigo_mal_escrito():
    f = verificar(con_huella(leer('C04_criterio8.md').replace('codigo: "IE27-7KQM-4RTD"', 'codigo: "IE27-7KQM-4RTO"')))
    assert 'código inválido' in f['observacion']
    assert f['parametros_recalculados_ok'] == 'no'


def test_sesion_inexistente_y_sin_sesiones_csv():
    t = leer('C04_criterio8.md')
    f = bit.verificar(t, 'x.md', [])
    assert (f['sesion_en_sesiones_csv'], f['sellado_dentro_de_ventana']) == ('no', 'no')
    f = verificar(t, sesiones=False)
    assert f['sesion_en_sesiones_csv'] == f['sellado_dentro_de_ventana'] == 'sin_datos'


def test_sellado_fuera_de_la_ventana(tmp_path):
    s = tmp_path / 'sesiones.csv'
    s.write_text('ciclo,seccion,codigo_sesion,inicio,fin\n4,martes,K7P2,2027-03-30T08:30:00-03:00,2027-03-30T08:50:00-03:00\n',
                 encoding='utf-8')
    f = bit.verificar(leer('C04_criterio8.md'), 'x.md', bit.leer_sesiones(s))
    assert (f['sesion_en_sesiones_csv'], f['sellado_dentro_de_ventana']) == ('si', 'no')


def test_sin_prediccion_sellada():
    t = leer('C04_criterio8.md')
    t = re.sub(r'  prediccion:\n(    .*\n|      .*\n)+', '  prediccion:\n    estado: "abierta"\n', t, count=1)
    f = verificar(con_huella(t))
    assert f['prediccion_sellada'] == 'no'
    assert f['huella_prediccion_ok'] == 'no_aplica'
    assert f['narracion_huella_ok'] == 'si'
    assert not bit.todas_correctas(f)


def test_revision_sin_registro_de_ia():
    f = verificar(leer('C04_revision_sin_ia.md'))
    assert f['alerta_revision'] == 'cambio_alto_sin_registro'
    assert f['registro_ia_completo'] == 'no'
    assert f['uso_ia_declarado'] == ''
    assert bit.todas_correctas(f)   # la alerta no es un error de verificación: la corrige el profesor (§10.3)


def test_proporcion_de_cambio_como_la_app():
    assert bit.proporcion_cambio('', '') == 0
    assert bit.proporcion_cambio('la oferta se contrae', 'la oferta se contrae') == 0
    assert bit.proporcion_cambio('Á b c', 'a b d') == 0.67   # igual que la app


@pytest.mark.parametrize('comprimir', [False, True])
def test_descarga_con_nombres_en_las_carpetas(tmp_path, comprimir):
    nombres = ['Ana Pérez Soto', 'Benjamín Rojas']
    descarga = tmp_path / 'descarga'
    for n, archivo in zip(nombres, ['C04_criterio8.md', 'C04_revision_sin_ia.md']):
        d = descarga / f'{n}_481516_assignsubmission_file_'
        d.mkdir(parents=True)
        (d / f'{n} - MercaLab_Intro_C04_IE27-7KQM-4RTD (1).md').write_text(leer(archivo), encoding='utf-8')
    (descarga / 'Ana Pérez Soto_481516_assignsubmission_file_' / 'notas personales.txt').write_text('Ana Pérez', encoding='utf-8')
    demo = leer('C04_criterio8.md').replace('modo: "en_sala"', 'modo: "demostracion"')
    (descarga / 'demo').mkdir()
    (descarga / 'demo' / 'MercaLab_Intro_C04_IE27-DEMO-0000.md').write_text(demo, encoding='utf-8')
    entrada = descarga
    if comprimir:
        entrada = tmp_path / 'buzon.zip'
        with zipfile.ZipFile(entrada, 'w') as z:
            for f in descarga.rglob('*'):
                if f.is_file():
                    z.write(f, f.relative_to(descarga))
    trabajo = tmp_path / 'trabajo'
    mensajes = []
    nuevas, resumen = consolidador.ingresar(entrada, trabajo, SESIONES, salida=mensajes.append)
    assert resumen == {'bitacoras': 2, 'pdf': 0, 'demostracion': 1, 'practica': 0, 'ilegibles': 0, 'ignorados': 1}
    # dos entregas del mismo código y ciclo: queda la segunda, con una observación
    assert [f['archivo'] for f in nuevas] == ['MercaLab_Intro_C04_IE27-7KQM-4RTD.md'] * 2
    salida = '\n'.join(mensajes)
    for f in [*trabajo.rglob('*')]:
        if f.is_file():
            salida += f.name + f.read_text(encoding='utf-8')
    for n in nombres:
        for parte in n.split():
            assert parte not in salida, parte


def test_linea_de_comandos(tmp_path):
    d = tmp_path / 'descarga'
    d.mkdir()
    (d / 'MercaLab_Intro_C04_IE27-7KQM-4RTD.md').write_text(leer('C04_criterio8.md'), encoding='utf-8')
    r = subprocess.run([sys.executable, str(AQUI.parent / 'consolidador.py'), 'ingresar', str(d),
                        '--sesiones', str(SESIONES), '--trabajo', str(tmp_path / 'trabajo')],
                       capture_output=True, text=True, check=True)
    assert 'Bitácoras ingresadas: 1 (1 con todas las verificaciones correctas)' in r.stdout
    filas = (tmp_path / 'trabajo' / 'evidencias.csv').read_text(encoding='utf-8').splitlines()
    assert filas[0] == ','.join(bit.COLUMNAS)
    assert filas[1].startswith('IE27-7KQM-4RTD,4,martes,MercaLab_Intro_C04_IE27-7KQM-4RTD.md,si,si,si,si,si,si,si,9,9,')


def test_ciclo_13_recalcula_numeros_y_decision(tmp_path):
    s = tmp_path / 'sesiones.csv'
    s.write_text('ciclo,seccion,codigo_sesion,inicio,fin\n13,martes,K7P2,2027-06-22T10:00:00-04:00,2027-06-22T11:20:00-04:00\n', encoding='utf-8')
    sesiones, t = bit.leer_sesiones(s), leer('C13_completa.md')
    f = bit.verificar(t, 'MercaLab_Intro_C13_IE27-7KQM-4RTD.md', sesiones)
    assert bit.todas_correctas(f), f
    assert f['items_correctos_primer_intento'] == f['items_correctos_final'] == 6
    # La decisión de texto también se rehace: cambiarla baja la cuenta.
    assert t.count('["suspender"]') == 1
    otra = bit.verificar(con_huella(t.replace('["suspender"]', '["abrir"]')), 'MercaLab_Intro_C13_IE27-7KQM-4RTD.md', sesiones)
    assert otra['items_correctos_final'] == 5


def test_vectores_del_anexo_b():
    subprocess.run([sys.executable, str(AQUI.parent / 'generar_vectores.py'), '--comprobar'], check=True,
                   capture_output=True)


def test_practica_se_descarta_por_nombre_y_por_contenido(tmp_path):
    """El ciclo de práctica no se sube a Efinis; si llega, se cuenta y se descarta."""
    descarga = tmp_path / 'descarga'
    descarga.mkdir()
    (descarga / 'MercaLab_Intro_Practica_IE27-7KQM-4RTD.md').write_text(leer('C04_criterio8.md'), encoding='utf-8')
    practica = leer('C04_criterio8.md').replace('modo: "en_sala"', 'modo: "practica"')
    (descarga / 'MercaLab_Intro_C04_IE27-B3XW-9HNC.md').write_text(practica, encoding='utf-8')
    nuevas, resumen = consolidador.ingresar(descarga, tmp_path / 'trabajo', SESIONES, salida=lambda m: None)
    assert nuevas == []
    assert resumen['practica'] == 2 and resumen['bitacoras'] == 0


def test_falta_sin_justificar_queda_anotada():
    """Decisión 7A: la bitácora dice que fue práctica; la sesión no aplica."""
    t = leer('C04_criterio8.md').replace('modo: "en_sala"', 'modo: "falta_sin_justificar"')
    f = verificar(con_huella(t))
    assert (f['sesion_en_sesiones_csv'], f['sellado_dentro_de_ventana']) == ('no_aplica', 'no_aplica')
    assert 'falta sin justificación' in f['observacion']
