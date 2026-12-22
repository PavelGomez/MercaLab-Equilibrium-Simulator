#!/usr/bin/env python3
"""Implementación de referencia: parámetros personales y respuestas esperadas, Ciclos 1 a 13.

Los Ciclos 7 a 13 tienen un solo parámetro personal (índice 0), con su lista en el orden
A, B, C del selector del Volumen II v2.0.

Generador común (idéntico en MercaLab · Trayectoria y en el consolidador):
    semilla = SHA-256( f"{codigo}|C{ciclo:02d}|{sesion}" )   (UTF-8; código y sesión normalizados con norm_codigo y norm_sesion)
    u(i)    = entero de 32 bits formado por los hex [8i, 8i+8) de la semilla, i = 0..7
    elegir(lista, i) = lista[ u(i) mod len(lista) ]
Si el estudiante no tiene código de sesión (falta justificada), sesion = "SIN-SESION".
"""
import hashlib
from fractions import Fraction as F
from math import isqrt

import re

def norm_codigo(s):
    """Quita todo lo que no sea letra o dígito, pasa a mayúsculas y reinserta los guiones: IE27-XXXX-XXXX."""
    x = re.sub(r'[^0-9A-Za-z]', '', str(s)).upper()
    if re.fullmatch(r'IE27[0-9A-Z]{8}', x):
        return f"{x[:4]}-{x[4:8]}-{x[8:]}"
    return x   # inválido: el consolidador lo marca

def norm_sesion(s):
    """Quita espacios y pasa a mayúsculas; cualquier variante de «sin sesión» queda como SIN-SESION."""
    x = re.sub(r'\s', '', str(s)).upper()
    if x.replace('-', '').replace('Ó', 'O') == 'SINSESION':
        return 'SIN-SESION'
    return x

def norm(s):   # compatibilidad con la versión anterior de este archivo
    return norm_codigo(s)

def semilla(codigo, ciclo, sesion):
    txt = f"{norm_codigo(codigo)}|C{int(ciclo):02d}|{norm_sesion(sesion)}"
    return hashlib.sha256(txt.encode('utf-8')).hexdigest()

def u(h, i):
    return int(h[8 * i:8 * i + 8], 16)

def elegir(h, lista, i):
    return lista[u(h, i) % len(lista)]

# ------------------------------------------------------------------ Ciclo 1 · Elección (FPP lineal)
C1 = dict(H=[36, 40, 42, 48], e=[20, 24, 30, 40], r=[2, F(5, 2), 3, 4], X=[60, 120, 180, 240],
          me=[600, 700, 800, 900], mp=[150, 200, 250, 300])
def ciclo1(h):
    H, e, r, X, me, mp = (elegir(h, C1[k], i) for i, k in enumerate(['H', 'e', 'r', 'X', 'me', 'mp']))
    p = e * r
    umbral = F(me) / r
    return dict(H=H, e=e, p=p, r=r, X=X, me=me, mp=mp,
                Emax=e * H, Pmax=p * H, CO_emp=r, CO_pan=1 / F(r), dE=-F(X) / r,
                umbral_mp=umbral, decision=('aceptar' if mp > umbral else 'rechazar' if mp < umbral else 'indiferente'),
                transf_CO_pan=2 / F(r), transf_umbral_mp=2 * F(me) / r,
                transf_decision=('aceptar' if mp > 2 * F(me) / r else 'rechazar' if mp < 2 * F(me) / r else 'indiferente'))

# ------------------------------------------------------------------ Ciclo 2 · Asignación (entradas)
C2 = dict(K=[8000, 10000, 12000, 15000], b=[100, 200, 250, 500], Ps=[40, 45, 50, 60], p0=[20, 25, 30])
W_HORA = F(3)   # miles de $ por hora (ingreso mínimo ÷ horas de la jornada; actualizar con el IMM de 2027)
def ciclo2(h):
    K, b, Ps, p0 = (elegir(h, C2[k], i) for i, k in enumerate(['K', 'b', 'Ps', 'p0']))
    a = K + b * Ps
    Pmax = F(a, b)
    return dict(K=K, b=b, Pstar=Ps, p0=p0, a=a, Pmax=Pmax, exceso=b * (Ps - p0), horas_fila=F(Ps - p0) / W_HORA,
                prima_reventa=Ps - p0, V_precio=K * (Pmax + Ps) / 2, V_sorteo=K * (Pmax + p0) / 2,
                perdida_sorteo=F(K * (Ps - p0), 2), transf_horas=F(Ps - p0 - 5) / W_HORA,
                transf_exceso=b * (Ps - p0 - 5))

# ------------------------------------------------------------------ Ciclo 3 · Demanda y oferta (dólar)
C3 = dict(Ps=[380, 400, 420, 450], Qs=[1200, 1500, 1800, 2400], b=[2, 3, 4, 5], d=[1, 2, 3, 4], m=[10, 15, 20, 25], n=[10, 20])
def ciclo3(h):
    Ps, Qs, b, d, m, n = (elegir(h, C3[k], i) for i, k in enumerate(['Ps', 'Qs', 'b', 'd', 'm', 'n']))
    a, c = Qs + b * Ps, Qs - d * Ps
    dc = -(b + d) * m
    return dict(Pstar=Ps, Qstar=Qs, a=a, b=b, c=c, d=d, m=m, dc=dc, c1=c + dc, P1=Ps + m, Q1=Qs - b * m,
                n=n, da=(b + d) * n, transf_P=Ps + n, transf_Q=Qs + d * n)

# ------------------------------------------------------------------ Ciclo 4 · Equilibrio y cambios (helada)
C4 = dict(Ps=[20, 22, 24, 25], Qs=[300, 360, 400, 480], b=[4, 5, 6, 8], d=[6, 8, 10, 12], m=[2, 3, 4], s=[2, 3, 4, 5])
def ciclo4(h):
    Ps, Qs, b, d, m, s = (elegir(h, C4[k], i) for i, k in enumerate(['Ps', 'Qs', 'b', 'd', 'm', 's']))
    a, c = Qs + b * Ps, Qs - d * Ps
    dc = -(b + d) * m
    Q1 = Qs - b * m
    # P0 y Q0: el equilibrio inicial que se pregunta en la letra a del Volumen II.
    return dict(Pstar=Ps, Qstar=Qs, P0=Ps, Q0=Qs, a=a, b=b, c=c, d=d, m=m, s=s, dc=dc, c1=c + dc, P1=Ps + m, Q1=Q1,
                pedido0=F(s * Qs, 100), pedido1=F(s * Q1, 100),
                transf_P=Ps + (m - 1), transf_Q=Qs - b * (m - 1))

# ------------------------------------------------------------------ Ciclo 5 · Excedentes (costos logísticos)
C5 = dict(Ps=[14, 15, 16, 18], Qs=[240, 480], gs=[6, 8, 10], gd=[12, 16, 20, 24], m=[1, 2])
def excedentes(a, b, c, d):
    P = F(a - c, b + d); Q = a - b * P
    Pmax, Pmin = F(a, b), F(-c, d)
    return P, Q, F(1, 2) * (Pmax - P) * Q, F(1, 2) * (P - Pmin) * Q, Pmax, Pmin
def ciclo5(h):
    Ps, Qs, gs, gd, m = (elegir(h, C5[k], i) for i, k in enumerate(['Ps', 'Qs', 'gs', 'gd', 'm']))
    Pmin, Pmax = Ps - gs, Ps + gd
    d, b = F(Qs, gs), F(Qs, gd)
    a, c = b * Pmax, -d * Pmin
    P0, Q0, EC0, EP0, _, _ = excedentes(a, b, c, d)
    dc = (b + d) * m
    P1, Q1, EC1, EP1, _, Pmin1 = excedentes(a, b, c + dc, d)
    return dict(Pstar=P0, Qstar=Q0, a=a, b=b, c=c, d=d, Pmax=Pmax, Pmin=Pmin, m=m, dc=dc, c1=c + dc, Pmin1=Pmin1,
                P1=P1, Q1=Q1, EC0=EC0, EP0=EP0, EC1=EC1, EP1=EP1, dEC=EC1 - EC0, dEP=EP1 - EP0,
                baja_costo=dc / d, traspaso=F(d, b + d),
                transf_traspaso=(d / 2) / (b + d / 2), transf_baja_precio=(dc / d) * ((d / 2) / (b + d / 2)))

# ------------------------------------------------------------------ Ciclo 6 · Elasticidad por tramos (tarifa)
C6 = dict(Pm=[45, 50, 55, 60], b=[20, 30, 40, 50], delta=[-20, -10, 10, 20])
def ciclo6(h):
    Pm, b, dl = (elegir(h, C6[k], i) for i, k in enumerate(['Pm', 'b', 'delta']))
    a = 2 * b * Pm
    P0 = Pm + dl; Q0 = a - b * P0
    eps0 = F(-b * P0, Q0)
    dP = -10 if dl > 0 else 10
    P1 = P0 + dP; Q1 = a - b * P1
    IT0, IT1 = P0 * Q0, P1 * Q1
    arco = F(Q1 - Q0, (Q1 + Q0)) / F(P1 - P0, (P1 + P0))
    # transferencia: entra un competidor; la sensibilidad al precio se duplica (b' = 2b) y,
    # a la tarifa actual, la aerolínea sigue vendiendo Q0 pasajes (a' = Q0 + 2b·P0)
    b2 = 2 * b; Q0t = Q0
    eps_t = 2 * eps0
    a_t = Q0 + b2 * P0
    Pm_t = F(a_t, 2 * b2)
    IT1_t = P1 * (a_t - b2 * P1)
    return dict(Pm=Pm, a=a, b=b, delta=dl, P0=P0, Q0=Q0, eps0=eps0, tramo=('elástico' if abs(eps0) > 1 else 'inelástico'),
                dP=dP, P1=P1, Q1=Q1, IT0=IT0, IT1=IT1, dIT=IT1 - IT0, arco=arco, Pmax_IT=Pm, b_t=b2, a_t=a_t, Pm_t=Pm_t, IT1_t=IT1_t, Q0_t=Q0t, eps_t=eps_t, tramo_t=('elástico' if abs(eps_t) > 1 else 'inelástico' if abs(eps_t) < 1 else 'unitario'))

# ------------------------------------------------------------------ Ciclo 7
C7 = dict(x=[600, 800, 1000])
def ciclo7(h):
    x = elegir(h, C7['x'], 0)
    H, (nx, ny), (sx, sy) = 400, (10, 8), (4, 6)
    co_n, co_s, flete = F(ny, nx), F(sy, sx), F(1, 4)
    # consumo con el trato uno a uno menos lo que cada predio haría solo con la misma cereza
    uva_n, uva_s = x, sy * H - x
    solo_n = ny * H - co_n * (nx * H - x)
    solo_s = sy * H - co_s * x
    return dict(x=x, co_norte=co_n, co_sur=co_s, quiebre_x=nx * H, quiebre_y=sy * H,
                extra_norte=uva_n - solo_n, extra_sur=uva_s - solo_s,
                saldo_norte_flete=uva_n - flete * x - solo_n, limite_inferior=co_n + flete, limite_superior=co_s)

# ------------------------------------------------------------------ Ciclo 8
C8 = dict(arancel_pct=[4, 6, 10])
def ciclo8(h):
    tasa = elegir(h, C8['arancel_pct'], 0)
    pw, qd, qo = 100, (lambda p: 400 - 2 * p), (lambda p: -80 + 2 * p)
    p = pw * (1 + F(tasa, 100))
    m = qd(p) - qo(p)
    # triángulos: precio máximo de la demanda (200) y precio mínimo de la oferta (40)
    ec, ep = (200 - p) * qd(p) / 2, (p - 40) * qo(p) / 2
    g = (p - pw) * m
    return dict(arancel_pct=tasa, t=p - pw, p_autarquia=F(480, 4), m_libre=qd(pw) - qo(pw), precio=p, qd=qd(p), qo=qo(p),
                importaciones=m, ec=ec, ep=ep, fisco=g, bs=ec + ep + g, ahorro_neto=10 * (p - pw) - 45)

# ------------------------------------------------------------------ Ciclo 9
C9 = dict(t=[6, 10, 14])
def ciclo9(h):
    t = elegir(h, C9['t'], 0)
    dem, ofe = (lambda p: 100 - p), (lambda p: p - 20)
    def bs(p):                                   # EC + EP a un precio interno p
        return F(dem(p) ** 2, 2) + F(ofe(p) ** 2, 2)
    pw, p = 40, 40 + t
    k = dem(p) - ofe(p)
    renta = t * k
    pwx, px = 80, 80 - 10
    x = ofe(px) - dem(px)
    return dict(t=t, precio=p, qd=dem(p), qo=ofe(p), cuota=k, renta=renta,
                perdida_renta_nacional=bs(pw) - bs(p) - renta, perdida_renta_extranjera=bs(pw) - bs(p),
                p_exportacion=px, exportaciones=x, fisco_exportacion=10 * x, perdida_exportacion=bs(pwx) - bs(px) - 10 * x)

# ------------------------------------------------------------------ Ciclo 10
C10 = dict(magnitud=[2, 4, 6])
def ciclo10(h):
    m = elegir(h, C10['magnitud'], 0)
    def con(t):                                  # Qd = 58 − P, Qo = −6 + 3P: el comprador carga 3/4 de la cuña
        q = 42 - F(3 * t, 4)
        return 16 + F(3 * t, 4), 16 - F(t, 4), q, t * q, q ** 2 / 2 + q ** 2 / 6 + t * q
    (pc, pv, q, g, bs), (pcs, pvs, qs, gs, bss) = con(m), con(-m)
    qo = -6 + 3 * 14
    pn = F(58 - qo)
    return dict(magnitud=m, contratos=100 - 2 * 24, sin_contrato=(20 + 2 * 24) - (100 - 2 * 24),
                pc_imp=pc, pv_imp=pv, q_imp=q, g_imp=g, bs_imp=bs, pc_sub=pcs, pv_sub=pvs, q_sub=qs, g_sub=gs, bs_sub=bss,
                precio_reventa=pn, renta_reventa=(pn - 14) * qo, bs_reventa=F(qo ** 2, 2) + F(qo ** 2, 6) + (pn - 14) * qo)

# ------------------------------------------------------------------ Ciclo 11
C11 = dict(e=[8, 12, 16])
def ciclo11(h):
    e = elegir(h, C11['e'], 0)
    cede = F(e, 4)                               # cada lado cede la mitad de la cuña; la cantidad baja e/2
    qs = 40 - 2 * cede
    horas = max(q for q in range(0, 10) if sum(max(v - q, 0) for v in (9, 7, 5)) >= 9)
    return dict(e=e, qm=F(40), qs=qs, pc=60 + 2 * cede, pv=60 - 2 * cede, fisco=e * qs, dano_final=e * qs, mejora=4 * cede ** 2,
                horas=horas, aporte1=9 - horas, aporte2=7 - horas, aporte3=5 - horas,
                qs_beneficio=40 + F(12, 2), gasto_subsidio=12 * (40 + F(12, 2)), perdida_con_impuesto=F(12) ** 2)

# ------------------------------------------------------------------ Ciclo 12
C12 = dict(jornal_pesos=[38400, 30600, 21600])
def _q(jornadas):
    return F(jornadas ** 2 * (60 - jornadas), 20)            # 3L² − 0,05L³ factorizado


def ciclo12(h):
    w = elegir(h, C12['jornal_pesos'], 0)
    # La tasa 6L − 0,15L² iguala w/1000 en L = 20 ± 20·raíz(1 − w/60.000); sirve la mayor.
    r = 1 - F(w, 60000)
    raiz = F(isqrt(r.numerator * r.denominator), r.denominator)
    if raiz ** 2 != r:
        raise ValueError('la calibración debe dar una jornada entera')
    jornadas = 20 + 20 * raiz
    q, cv = _q(jornadas), F(w, 1000) * jornadas
    return dict(jornal_pesos=w, L_pmg_max=20, L_pme_max=30, L_q_max=40, L_opt=jornadas, q_opt=q, cv=cv, aporte=q - cv, resultado=q - cv - 400,
                L_cupo=30, resultado_cupo=1350 - 30 * F(w, 1000) - 400)

# ------------------------------------------------------------------ Ciclo 13
C13 = dict(fijo_miles=[50, 150, 300])
def ciclo13(h):
    f = elegir(h, C13['fijo_miles'], 0)
    contribucion = _q(32) - 32 * F(38400, 1000)
    minimo = min(F(38400 * j) / _q(j) for j in range(1, 41))        # sin fórmula: jornada por jornada
    return dict(fijo_miles=f, resultado_parar=-f, resultado_abrir=contribucion - f, resultado_renovar=contribucion - f - 120,
                arriendo_umbral=contribucion - 120, min_cvme_pesos=minimo,
                decision_800='abrir' if 800 > minimo else 'suspender' if 800 < minimo else 'da lo mismo')

CICLOS = {1: ciclo1, 2: ciclo2, 3: ciclo3, 4: ciclo4, 5: ciclo5, 6: ciclo6, 7: ciclo7, 8: ciclo8, 9: ciclo9, 10: ciclo10, 11: ciclo11, 12: ciclo12, 13: ciclo13}
SETS = {1: C1, 2: C2, 3: C3, 4: C4, 5: C5, 6: C6, 7: C7, 8: C8, 9: C9, 10: C10, 11: C11, 12: C12, 13: C13}

def params(codigo, ciclo, sesion):
    return CICLOS[ciclo](semilla(codigo, ciclo, sesion))

if __name__ == '__main__':
    import itertools
    # verificación exhaustiva de todas las combinaciones posibles de cada ciclo
    for k, fn in CICLOS.items():
        keys = list(SETS[k].keys())
        combos = list(itertools.product(*[SETS[k][x] for x in keys]))
        bad = []
        for combo in combos:
            class Fake: pass
            # construir una semilla falsa que fuerce cada combinación
            idx = [SETS[k][x].index(v) for x, v in zip(keys, combo)]
            hexs = ''.join(f"{i:08x}" for i in idx) + '0' * (64 - 8 * len(idx))
            r = fn(hexs)
            if k in (3, 4):
                if not (r['Q1'] > 0 and r['P1'] > 0 and r['a'] > 0): bad.append((combo, 'neg'))
            if k == 5:
                if not (r['Pmin1'] > 0): bad.append((combo, f"Pmin1={r['Pmin1']}"))
            if k == 6:
                if not (r['Q0'] > 0 and r['Q1'] > 0 and (r['Q0_t'] is None or r['Q0_t'] > 0)): bad.append((combo, 'Q<=0'))
            if k == 2:
                if not r['p0'] < r['Pstar']: bad.append((combo, 'p0'))
        print(f"Ciclo {k}: {len(combos)} combinaciones; problemas: {len(bad)}", bad[:3])
    print()
    for k in CICLOS:
        r = params('IE27-7KQM-4RTD', k, 'K7P2')
        print(k, {kk: (str(v) if isinstance(v, F) else v) for kk, v in r.items()})
