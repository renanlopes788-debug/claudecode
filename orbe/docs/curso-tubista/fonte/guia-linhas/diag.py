"""Esquemas SVG do Guia de Linhas de Tubagem (trilingues: pt/en/fr).
Cada função recebe a língua e devolve um <svg>. Rótulos: T(pt, en, fr)."""

NAVY = '#0B1F44'; BLUE = '#3A7FD5'; ORANGE = '#E8792B'; RED = '#C8412B'
GREEN = '#2E8B57'; GREY = '#5B6472'; PIPE = '#33435E'; LIGHT = '#EAF2FC'; LINE = '#DCE1E8'
L = 'pt'


def T(pt, en, fr):
    return {'pt': pt, 'en': en, 'fr': fr}[L]


def svg(w, h, body, extra=''):
    return (f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg" class="dg" {extra}'
            f' font-family="Inter,sans-serif"><defs>'
            f'<marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="{ORANGE}"/></marker>'
            f'<marker id="ahn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="{NAVY}"/></marker>'
            f'<marker id="ahb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="{BLUE}"/></marker>'
            f'</defs>{body}</svg>')


def tx(x, y, s, size=11, w=500, c=NAVY, a='middle', italic=False):
    st = ' font-style="italic"' if italic else ''
    lines = s.split('\n')
    if len(lines) == 1:
        return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{c}" text-anchor="{a}"{st}>{s}</text>'
    out = f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{c}" text-anchor="{a}"{st}>'
    for i, l in enumerate(lines):
        out += f'<tspan x="{x}" dy="{0 if i == 0 else size * 1.18}">{l}</tspan>'
    return out + '</text>'


def pipe(pts, w=6, c=PIPE, dash=''):
    d = ' '.join(f'{x},{y}' for x, y in pts)
    da = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<polyline points="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"{da}/>'


def flow(x1, y1, x2, y2, c='ah', col=ORANGE, w=2.2):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{w}" marker-end="url(#{c})"/>'


def num(x, y, n, c=ORANGE, r=9):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' + tx(x, y + 3.8, str(n), 10.5, 800, '#fff')


def rect(x, y, w, h, fill='#fff', stroke=NAVY, sw=1.6, r=4, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'


# ---------- símbolos P&ID ----------
def bow(x, y, s=10, vert=False, fill='#fff', c=NAVY):
    """corpo de válvula (dois triângulos). Centro x,y."""
    if not vert:
        p = f'M{x-s},{y-s*.7} L{x+s},{y+s*.7} L{x+s},{y-s*.7} L{x-s},{y+s*.7} Z'
    else:
        p = f'M{x-s*.7},{y-s} L{x+s*.7},{y+s} L{x-s*.7},{y+s} L{x+s*.7},{y-s} Z'
    return f'<path d="{p}" fill="{fill}" stroke="{c}" stroke-width="1.6" stroke-linejoin="round"/>'


def v_gate(x, y, s=10, vert=False):
    return bow(x, y, s, vert)


def v_globe(x, y, s=10, vert=False):
    return bow(x, y, s, vert) + f'<circle cx="{x}" cy="{y}" r="{s*.32}" fill="{NAVY}"/>'


def v_ball(x, y, s=10, vert=False):
    return bow(x, y, s, vert) + f'<circle cx="{x}" cy="{y}" r="{s*.42}" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>'


def v_butterfly(x, y, s=10, vert=False):
    return bow(x, y, s, vert) + f'<line x1="{x}" y1="{y-s*.7}" x2="{x}" y2="{y+s*.7}" stroke="{NAVY}" stroke-width="1.6"/><circle cx="{x}" cy="{y}" r="2.2" fill="{NAVY}"/>'


def v_check(x, y, s=10, d=1):
    """retenção: um triângulo cheio; d=1 escoamento para a direita"""
    p1 = f'M{x-s},{y-s*.7} L{x},{y} L{x-s},{y+s*.7} Z'
    p2 = f'M{x+s},{y-s*.7} L{x},{y} L{x+s},{y+s*.7} Z'
    a, b = (p1, p2) if d == 1 else (p2, p1)
    return (f'<path d="{a}" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>'
            f'<path d="{b}" fill="{NAVY}" stroke="{NAVY}" stroke-width="1.6"/>'
            f'<line x1="{x-s*1.1}" y1="{y-s*1.25}" x2="{x+s*1.1}" y2="{y-s*1.25}" stroke="{NAVY}" stroke-width="1.2" marker-end="url(#ahn)"/>' if d == 1 else
            f'<path d="{a}" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/><path d="{b}" fill="{NAVY}" stroke="{NAVY}" stroke-width="1.6"/>')


def v_control(x, y, s=10):
    return (bow(x, y, s) + f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y-s*1.8}" stroke="{NAVY}" stroke-width="1.6"/>'
            f'<path d="M{x-s*.95},{y-s*1.8} A{s*.95},{s*.95} 0 0 1 {x+s*.95},{y-s*1.8} Z" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>')


def v_psv(x, y, s=10):
    """válvula de segurança em ângulo: entrada por baixo, saída para a direita"""
    return (f'<path d="M{x-s*.7},{y+s} L{x+s*.7},{y+s} L{x},{y} Z" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>'
            f'<path d="M{x+s},{y-s*.7} L{x+s},{y+s*.7} L{x},{y} Z" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>'
            f'<polyline points="{x},{y} {x},{y-s*.4} {x-s*.5},{y-s*.6} {x+s*.5},{y-s*.9} {x-s*.5},{y-s*1.2} {x+s*.5},{y-s*1.5} {x},{y-s*1.7}" fill="none" stroke="{NAVY}" stroke-width="1.5"/>')


def reducer(x, y, s=10, ecc=False, d=1):
    """redução: grande à esquerda (d=1)"""
    if not ecc:
        p = f'M{x-s},{y-s*.8} L{x+s},{y-s*.45} L{x+s},{y+s*.45} L{x-s},{y+s*.8} Z' if d == 1 else f'M{x-s},{y-s*.45} L{x+s},{y-s*.8} L{x+s},{y+s*.8} L{x-s},{y+s*.45} Z'
    else:
        p = f'M{x-s},{y-s*.8} L{x+s},{y-s*.8} L{x+s},{y+s*.1} L{x-s},{y+s*.8} Z' if d == 1 else f'M{x-s},{y-s*.8} L{x+s},{y-s*.8} L{x+s},{y+s*.8} L{x-s},{y+s*.1} Z'
    return f'<path d="{p}" fill="#fff" stroke="{NAVY}" stroke-width="1.6" stroke-linejoin="round"/>'


def strainer(x, y, s=10):
    return (f'<line x1="{x-s}" y1="{y}" x2="{x+s}" y2="{y}" stroke="{NAVY}" stroke-width="1.6"/>'
            f'<path d="M{x-s*.6},{y-s*.6} L{x+s*.6},{y-s*.6} L{x+s*.9},{y+s*.2} L{x+s*.2},{y+s*1.2} L{x-s*.2},{y+s*.8} Z" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>'
            f'<line x1="{x-s*.1}" y1="{y-s*.4}" x2="{x+s*.4}" y2="{y+s*.8}" stroke="{NAVY}" stroke-width="1" stroke-dasharray="2,1.5"/>')


def pump(x, y, r=16, d=1):
    """bomba centrífuga: aspiração à esquerda, descarga em cima (tangencial)"""
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="{NAVY}" stroke-width="1.8"/>'
            f'<path d="M{x-r*.7},{y+r*1.25} L{x+r*.7},{y+r*1.25} L{x+r*.45},{y+r*.85} L{x-r*.45},{y+r*.85} Z" fill="{NAVY}"/>'
            f'<path d="M{x},{y-r} L{x+r},{y-r} L{x+r},{y-r*.45}" fill="none" stroke="{NAVY}" stroke-width="1.8"/>'
            f'<path d="M{x-r*.45},{y} L{x+r*.35},{y-r*.4} L{x+r*.35},{y+r*.4} Z" fill="{NAVY}" opacity=".85"/>')


def bubble(x, y, top, bot, panel=False, r=15, c=NAVY):
    ln = f'<line x1="{x-r}" y1="{y}" x2="{x+r}" y2="{y}" stroke="{c}" stroke-width="1.3"/>' if panel else ''
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="{c}" stroke-width="1.5"/>' + ln +
            tx(x, y - 2.5, top, 8.6, 800, c) + tx(x, y + 9.5, bot, 8, 600, c))


def tank(x, y, w=60, h=80, lab='', lvl=.6):
    lv = y + h * (1 - lvl)
    return (f'<path d="M{x},{y+10} Q{x+w/2},{y-8} {x+w},{y+10} L{x+w},{y+h} L{x},{y+h} Z" fill="#fff" stroke="{NAVY}" stroke-width="1.8"/>'
            f'<path d="M{x+1.5},{lv} L{x+w-1.5},{lv} L{x+w-1.5},{y+h-1.5} L{x+1.5},{y+h-1.5} Z" fill="{LIGHT}"/>'
            f'<path d="M{x+4},{lv} q5,-3 10,0 t10,0 t10,0 t10,0 t10,0" fill="none" stroke="{BLUE}" stroke-width="1"/>' +
            (tx(x + w / 2, y + h * .38, lab, 9.5, 700) if lab else ''))


def hx(x, y, w=70, h=34, lab=''):
    zz = ' '.join(f'{x+8+i*(w-16)/8},{y+h/2+(-8 if i%2 else 8)}' for i in range(9))
    return (rect(x, y, w, h, '#fff', NAVY, 1.8, 15) +
            f'<polyline points="{zz}" fill="none" stroke="{RED}" stroke-width="1.5"/>' + (tx(x + w / 2, y + h + 13, lab, 9, 700) if lab else ''))


def flange_pair(x, y, s=9, vert=False):
    if not vert:
        return f'<line x1="{x-2}" y1="{y-s}" x2="{x-2}" y2="{y+s}" stroke="{NAVY}" stroke-width="2"/><line x1="{x+2}" y1="{y-s}" x2="{x+2}" y2="{y+s}" stroke="{NAVY}" stroke-width="2"/>'
    return f'<line x1="{x-s}" y1="{y-2}" x2="{x+s}" y2="{y-2}" stroke="{NAVY}" stroke-width="2"/><line x1="{x-s}" y1="{y+2}" x2="{x+s}" y2="{y+2}" stroke="{NAVY}" stroke-width="2"/>'


def sig(pts, kind='e'):
    """linha de sinal: e = elétrico (tracejado), p = pneumático (barras)"""
    d = ' '.join(f'{x},{y}' for x, y in pts)
    dash = '5,3' if kind == 'e' else '1,0'
    out = f'<polyline points="{d}" fill="none" stroke="{BLUE}" stroke-width="1.3" stroke-dasharray="{dash}"/>'
    if kind == 'p':
        (x1, y1), (x2, y2) = pts[0], pts[1]
        n = 4
        for i in range(1, n):
            mx, my = x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n
            if x1 == x2:
                out += f'<line x1="{mx-4}" y1="{my+3}" x2="{mx+4}" y2="{my-3}" stroke="{BLUE}" stroke-width="1.2"/>'
            else:
                out += f'<line x1="{mx-3}" y1="{my+4}" x2="{mx+3}" y2="{my-4}" stroke="{BLUE}" stroke-width="1.2"/>'
    return out


# =====================================================================
def energia():
    b = ''
    # perfil: tanque elevado -> tubo desce -> bomba -> sobe -> tanque destino
    b += tank(20, 40, 70, 70, T('Origem', 'Source', 'Origine'))
    b += pipe([(90, 100), (230, 100), (230, 170), (300, 170)])
    b += pump(320, 170, 17)
    b += pipe([(337, 153), (360, 153), (360, 60), (560, 60), (560, 90)])
    b += tank(530, 90, 70, 70, T('Destino', 'Destination', 'Destination'), .35)
    b += flow(130, 92, 175, 92) + flow(400, 52, 450, 52)
    b += tx(320, 210, T('Bomba: dá energia', 'Pump: adds energy', 'Pompe : apporte de l’énergie'), 10, 700, GREEN)
    b += tx(160, 125, T('o atrito gasta energia', 'friction uses up energy', 'le frottement consomme de l’énergie'), 9.5, 500, RED, italic=True)
    b += tx(470, 85, T('o atrito volta a gastar', 'friction uses it up again', 'le frottement consomme encore'), 9.5, 500, RED, italic=True)
    # gráfico de energia
    gy, gh = 250, 120
    b += f'<line x1="40" y1="{gy+gh}" x2="610" y2="{gy+gh}" stroke="{GREY}" stroke-width="1"/>'
    b += f'<line x1="40" y1="{gy}" x2="40" y2="{gy+gh}" stroke="{GREY}" stroke-width="1"/>'
    b += tx(46, gy - 6, T('Energia do fluido', 'Fluid energy', 'Énergie du fluide'), 10, 700, NAVY, 'start')
    b += tx(605, gy + gh + 14, T('ao longo da linha →', 'along the line →', 'le long de la ligne →'), 9, 500, GREY, 'end')
    p = [(55, gy + 40), (300, gy + 78), (318, gy + 78), (340, gy + 8), (560, gy + 50), (600, gy + 50)]
    b += pipe(p, 3, BLUE)
    b += f'<path d="M318,{gy+78} L340,{gy+8}" stroke="{GREEN}" stroke-width="4"/>'
    b += tx(312, gy + 34, T('+ bomba', '+ pump', '+ pompe'), 9.5, 700, GREEN, 'end')
    b += tx(175, gy + 50, T('− perda de carga', '− pressure loss', '− perte de charge'), 9.5, 700, RED)
    b += tx(455, gy + 22, T('− perda de carga', '− pressure loss', '− perte de charge'), 9.5, 700, RED)
    b += tx(600, gy + 40, T('chega com folga', 'arrives with margin', 'arrive avec une marge'), 9, 600, NAVY, 'end')
    b += f'<line x1="40" y1="{gy+62}" x2="610" y2="{gy+62}" stroke="{ORANGE}" stroke-width="1" stroke-dasharray="4,3"/>'
    b += tx(46, gy + 74, T('energia mínima necessária no destino', 'minimum energy needed at the destination', 'énergie minimale requise à destination'), 8.5, 500, ORANGE, 'start')
    return svg(630, 390, b)


def anatomia():
    b = ''
    Y = 150
    b += tank(15, 70, 70, 110, T('TANQUE A', 'TANK A', 'BAC A'))
    b += pipe([(85, Y + 20), (232, Y + 20)])
    # sucção
    b += v_gate(115, Y + 20); b += num(115, Y - 5, 1)
    b += strainer(160, Y + 20); b += num(160, Y - 5, 2)
    b += reducer(205, Y + 20, 10, True); b += num(205, Y - 5, 3)
    b += pump(250, Y + 20, 18); b += num(250, Y + 62, 4)
    # descarga sobe
    b += pipe([(268, Y + 2), (300, Y + 2), (300, 50), (690, 50), (690, 110)])
    b += f'<rect x="230" y="{Y+5}" width="110" height="1" fill="none"/>'
    b += f'<g transform="rotate(-90 300 120)">{reducer(300, 120, 9)}</g>'
    b += v_check(300, 92, 9, 1) if False else ''
    b += f'<g transform="rotate(-90 300 95)">{v_check(300, 95, 9, 1)}</g>'
    b += num(282, 95, 5)
    b += f'<g transform="rotate(-90 300 68)">{v_gate(300, 68, 9)}</g>' + num(282, 68, 6)
    b += pipe([(330, 50), (330, 30)], 2, NAVY) + bubble(330, 18, 'PI', '101') + num(352, 14, 7)
    b += hx(380, 33, 80, 34) + tx(420, 85, T('Permutador', 'Heat exchanger', 'Échangeur'), 9, 700)
    b += num(420, 20, 8)
    b += pipe([(470, 50), (470, 30)], 2, NAVY) + bubble(470, 18, 'TI', '102')
    # estação de controlo
    b += v_gate(510, 50, 9) + v_control(560, 50, 10) + v_gate(610, 50, 9)
    b += pipe([(500, 50), (500, 90), (620, 90), (620, 50)], 4)
    b += v_globe(560, 90, 9)
    b += num(560, 15, 9)
    b += tx(560, 110, T('by-pass', 'bypass', 'by-pass'), 8.5, 600, GREY)
    b += pipe([(650, 50), (650, 30)], 2, NAVY) + bubble(650, 18, 'FT', '103')
    b += num(672, 14, 10)
    b += sig([(650, 33), (650, 40)], 'e')
    b += sig([(636, 18), (585, 18), (575, 18), (575, 28)], 'e')
    b += tank(650, 110, 80, 100, T('TANQUE B', 'TANK B', 'BAC B'), .4)
    # PSV no tanque B
    b += pipe([(715, 108), (715, 92)], 3) + v_psv(715, 82, 8) + num(740, 70, 11)
    # dreno e respiro
    b += pipe([(140, Y + 20), (140, Y + 42)], 3) + v_gate(140, Y + 50, 6, True) + num(122, Y + 52, 12)
    b += pipe([(420, 50), (420, 50)], 1)
    b += pipe([(395, 50), (395, 40)], 2) + v_gate(395, 34, 5, True)
    b += tx(394, 24, T('respiro', 'vent', 'évent'), 8, 600, GREY)
    b += flow(330, Y + 12, 345, Y + 12) if False else ''
    b += flow(95, Y + 8, 105, Y + 8) + flow(330, 42, 360, 42) + flow(660, 42, 680, 42)
    # suporte
    b += f'<rect x="349" y="55" width="12" height="5" fill="{GREY}"/><path d="M355,60 V250 M335,250 h40" stroke="{GREY}" stroke-width="3"/>'
    b += num(372, 160, 13)
    b += tx(355, 266, T('suporte', 'support', 'support'), 8.5, 600, GREY)
    return svg(745, 290, b)


def bomba_arranjo():
    b = ''
    Y = 170
    b += tank(10, 70, 70, 120, T('Tanque', 'Tank', 'Bac'), .7)
    b += pipe([(80, Y), (330, Y)], 7)
    b += v_gate(120, Y, 12) + strainer(185, Y, 12) + reducer(255, Y, 13, True)
    b += pump(345, Y, 22)
    b += pipe([(367, Y - 22), (400, Y - 22), (400, 30)], 6)
    b += f'<g transform="rotate(-90 400 120)">{reducer(400, 120, 11)}</g>'
    b += f'<g transform="rotate(-90 400 88)">{v_check(400, 88, 11, 1)}</g>'
    b += f'<g transform="rotate(-90 400 55)">{v_gate(400, 55, 11)}</g>'
    b += pipe([(390, 104), (372, 104)], 2, NAVY) + bubble(357, 104, 'PI', '') + tx(338, 108, '8', 10, 800, NAVY, 'end')
    b += pipe([(300, Y), (300, Y - 30)], 2, NAVY) + bubble(300, Y - 46, 'PI', '')
    b += flow(95, Y - 12, 108, Y - 12) + flow(392, 40, 392, 25)
    # etiquetas
    lab = [
        (120, Y + 40, T('1 Válvula de\nbloqueio', '1 Isolation\nvalve', '1 Vanne\nd’isolement')),
        (185, Y + 40, T('2 Filtro', '2 Strainer', '2 Filtre')),
        (255, Y + 40, T('3 Redução\nexcêntrica\n(plano em cima)', '3 Eccentric\nreducer\n(flat on top)', '3 Réduction\nexcentrique\n(plat en haut)')),
        (345, Y + 52, T('4 Bomba', '4 Pump', '4 Pompe')),
    ]
    for x, y, s in lab:
        b += tx(x, y, s, 9.5, 600)
    b += tx(420, 124, T('5 Redução concêntrica', '5 Concentric reducer', '5 Réduction concentrique'), 9.5, 600, NAVY, 'start') if False else ''
    b += tx(475, 92, T('6 Retenção', '6 Check valve', '6 Clapet'), 9.5, 600, NAVY, 'start')
    b += tx(475, 59, T('7 Bloqueio', '7 Isolation', '7 Isolement'), 9.5, 600, NAVY, 'start')
    b += tx(475, 124, T('5 Redução\n   concêntrica', '5 Concentric\n   reducer', '5 Réduction\n   concentrique'), 9.5, 600, NAVY, 'start')
    b += tx(475, 152, T('8 Manómetro', '8 Pressure gauge', '8 Manomètre'), 9.5, 600, NAVY, 'start')
    b += f'<line x1="420" y1="88" x2="470" y2="88" stroke="{LINE}"/><line x1="420" y1="55" x2="470" y2="55" stroke="{LINE}"/><line x1="420" y1="120" x2="470" y2="120" stroke="{LINE}"/>'
    b += rect(60, 250, 440, 46, LIGHT, LIGHT, 0, 6)
    b += tx(280, 268, T('SUCÇÃO: curta, reta, sem bolsas de ar', 'SUCTION: short, straight, no air pockets', 'ASPIRATION : courte, droite, sans poches d’air'), 10.5, 800, BLUE)
    b += tx(280, 285, T('DESCARGA: primeiro a retenção, depois o bloqueio', 'DISCHARGE: check valve first, then the isolation valve', 'REFOULEMENT : d’abord le clapet, puis la vanne d’isolement'), 10.5, 800, NAVY)
    b += tx(205, 140, T('SUCÇÃO', 'SUCTION', 'ASPIRATION'), 9, 800, BLUE)
    b += tx(440, 22, T('DESCARGA', 'DISCHARGE', 'REFOULEMENT'), 9, 800, NAVY)
    return svg(580, 305, b)


def curva_bomba():
    b = ''
    X0, Y0, W, H = 60, 30, 440, 230
    b += f'<line x1="{X0}" y1="{Y0+H}" x2="{X0+W}" y2="{Y0+H}" stroke="{NAVY}" stroke-width="1.4" marker-end="url(#ahn)"/>'
    b += f'<line x1="{X0}" y1="{Y0+H}" x2="{X0}" y2="{Y0-5}" stroke="{NAVY}" stroke-width="1.4" marker-end="url(#ahn)"/>'
    b += tx(X0 + W, Y0 + H + 18, T('Caudal Q (m³/h)', 'Flow rate Q (m³/h)', 'Débit Q (m³/h)'), 10, 700, NAVY, 'end')
    b += tx(X0 - 8, Y0 - 12, T('Pressão (altura) H', 'Pressure (head) H', 'Pression (hauteur) H'), 10, 700, NAVY, 'start')
    b += f'<path d="M{X0},{Y0+30} C{X0+180},{Y0+28} {X0+330},{Y0+90} {X0+420},{Y0+210}" fill="none" stroke="{BLUE}" stroke-width="3"/>'
    b += tx(X0 + 120, Y0 + 22, T('Curva da bomba', 'Pump curve', 'Courbe de la pompe'), 10, 700, BLUE)
    b += f'<path d="M{X0},{Y0+170} C{X0+150},{Y0+160} {X0+300},{Y0+110} {X0+420},{Y0+20}" fill="none" stroke="{ORANGE}" stroke-width="3"/>'
    b += tx(X0 + 400, Y0 + 12, T('Curva da instalação', 'System curve', 'Courbe du réseau'), 10, 700, ORANGE, 'end')
    b += f'<path d="M{X0},{Y0+170} C{X0+150},{Y0+150} {X0+260},{Y0+70} {X0+330},{Y0-5}" fill="none" stroke="{ORANGE}" stroke-width="1.6" stroke-dasharray="5,4"/>'
    b += tx(X0 + 250, Y0 + 40, T('válvula mais fechada', 'valve more closed', 'vanne plus fermée'), 8.5, 600, ORANGE, 'end')
    px, py = X0 + 300, Y0 + 92
    b += f'<circle cx="{px}" cy="{py}" r="7" fill="{NAVY}"/>'
    b += tx(px + 12, py + 22, T('Ponto de funcionamento', 'Operating point', 'Point de fonctionnement'), 10, 800, NAVY, 'start')
    b += f'<line x1="{px}" y1="{py}" x2="{px}" y2="{Y0+H}" stroke="{NAVY}" stroke-dasharray="3,3"/>'
    b += f'<line x1="{X0}" y1="{py}" x2="{px}" y2="{py}" stroke="{NAVY}" stroke-dasharray="3,3"/>'
    b += f'<rect x="{X0+2}" y="{Y0+170}" width="{W-60}" height="58" fill="{LIGHT}" opacity=".7"/>'
    b += tx(X0 + 10, Y0 + 190, T('Altura estática: subir o líquido e vencer a pressão do destino', 'Static head: lifting the liquid and overcoming the destination pressure', 'Hauteur statique : élever le liquide et vaincre la pression d’arrivée'), 9, 600, NAVY, 'start')
    b += tx(X0 + 10, Y0 + 205, T('(existe mesmo com caudal zero)', '(present even at zero flow)', '(présente même à débit nul)'), 8.5, 500, GREY, 'start')
    return svg(520, 285, b)


def acessorios():
    b = ''
    cw = 150
    items = [
        (T('Curva 90°', '90° elbow', 'Coude 90°'), T('muda de direção', 'changes direction', 'change de direction')),
        (T('Curva 45°', '45° elbow', 'Coude 45°'), T('desvio suave', 'gentle offset', 'déviation douce')),
        (T('Tê', 'Tee', 'Té'), T('deriva ou junta', 'branches or joins', 'dérive ou réunit')),
        (T('Redução concêntrica', 'Concentric reducer', 'Réduction concentrique'), T('muda o diâmetro', 'changes the diameter', 'change le diamètre')),
        (T('Redução excêntrica', 'Eccentric reducer', 'Réduction excentrique'), T('sem bolsas de ar', 'no air pockets', 'sans poches d’air')),
        (T('Tampão (cap)', 'Cap', 'Fond bombé (cap)'), T('fecha a ponta', 'closes the end', 'ferme l’extrémité')),
        (T('Weldolet', 'Weldolet', 'Weldolet'), T('derivação pequena', 'small branch', 'petite dérivation')),
        (T('Flange cega', 'Blind flange', 'Bride pleine'), T('fecha com segurança', 'closes safely', 'obture en sécurité')),
    ]
    g = '#C9D3E0'; s = NAVY
    def box(i):
        x = (i % 4) * cw; y = (i // 4) * 150
        return x, y
    shapes = []
    # 1 curva 90
    x, y = box(0)
    shapes.append(f'<path d="M{x+30},{y+30} h20 a50,50 0 0 1 50,50 v20 h-24 v-20 a26,26 0 0 0 -26,-26 h-20 z" fill="{g}" stroke="{s}" stroke-width="1.6"/>')
    x, y = box(1)
    shapes.append(f'<path d="M{x+25},{y+85} l45,-45 l17,17 l-45,45 z" fill="{g}" stroke="{s}" stroke-width="1.6"/><path d="M{x+70},{y+40} l30,0 l0,24 l-13,0 z" fill="{g}" stroke="{s}" stroke-width="1.6"/>')
    x, y = box(2)
    shapes.append(f'<path d="M{x+20},{y+60} h110 v24 h-43 v30 h-24 v-30 h-43 z" fill="{g}" stroke="{s}" stroke-width="1.6"/>')
    x, y = box(3)
    shapes.append(f'<path d="M{x+25},{y+45} L{x+125},{y+62} L{x+125},{y+88} L{x+25},{y+105} Z" fill="{g}" stroke="{s}" stroke-width="1.6"/><line x1="{x+15}" y1="{y+75}" x2="{x+135}" y2="{y+75}" stroke="{ORANGE}" stroke-dasharray="4,3"/>')
    x, y = box(4)
    shapes.append(f'<path d="M{x+25},{y+45} L{x+125},{y+45} L{x+125},{y+80} L{x+25},{y+105} Z" fill="{g}" stroke="{s}" stroke-width="1.6"/><line x1="{x+15}" y1="{y+44}" x2="{x+135}" y2="{y+44}" stroke="{ORANGE}" stroke-dasharray="4,3"/>')
    x, y = box(5)
    shapes.append(f'<path d="M{x+30},{y+50} h55 a30,25 0 0 1 0,50 h-55 z" fill="{g}" stroke="{s}" stroke-width="1.6"/>')
    x, y = box(6)
    shapes.append(f'<rect x="{x+15}" y="{y+80}" width="120" height="26" fill="{g}" stroke="{s}" stroke-width="1.6"/><path d="M{x+55},{y+80} L{x+62},{y+50} L{x+88},{y+50} L{x+95},{y+80} Z" fill="{g}" stroke="{s}" stroke-width="1.6"/>')
    x, y = box(7)
    shapes.append(f'<rect x="{x+65}" y="{y+35}" width="16" height="80" rx="2" fill="{g}" stroke="{s}" stroke-width="1.6"/>' +
                  ''.join(f'<circle cx="{x+73}" cy="{y+45+k*20}" r="3.2" fill="#fff" stroke="{s}"/>' for k in range(4)))
    for i, (n, d) in enumerate(items):
        x, y = box(i)
        b += rect(x + 4, y + 4, cw - 8, 142, '#fff', LINE, 1, 6)
        b += shapes[i]
        b += tx(x + cw / 2, y + 128, n, 10, 800)
        b += tx(x + cw / 2, y + 141, d, 8.8, 500, GREY)
    return svg(600, 300, b)


def flange():
    b = ''
    # corte de ligação flangeada
    cx = 170
    g = '#C9D3E0'
    b += f'<rect x="20" y="70" width="120" height="60" fill="{g}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<rect x="{cx+30}" y="70" width="120" height="60" fill="{g}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<rect x="20" y="84" width="310" height="32" fill="{LIGHT}"/>'
    b += f'<path d="M120,70 L150,40 L{cx-4},40 L{cx-4},160 L150,160 L120,130 Z" fill="{g}" stroke="{NAVY}" stroke-width="1.6"/>'
    b += f'<path d="M{cx+50},70 L{cx+20},40 L{cx+4},40 L{cx+4},160 L{cx+20},160 L{cx+50},130 Z" fill="{g}" stroke="{NAVY}" stroke-width="1.6"/>'
    b += f'<rect x="{cx-4}" y="52" width="8" height="96" fill="{ORANGE}"/>'
    b += f'<rect x="20" y="84" width="310" height="32" fill="{LIGHT}" opacity=".9"/>'
    for yy in (48, 152):
        b += f'<rect x="{cx-34}" y="{yy-4}" width="68" height="8" fill="#8C97A8" stroke="{NAVY}"/>'
        b += f'<rect x="{cx-42}" y="{yy-8}" width="10" height="16" fill="{NAVY}"/><rect x="{cx+32}" y="{yy-8}" width="10" height="16" fill="{NAVY}"/>'
    b += flow(60, 100, 300, 100)
    b += tx(70, 26, T('Flange de pescoço\n(weld neck)', 'Weld neck\nflange', 'Bride à collerette\n(weld neck)'), 9.5, 700, NAVY)
    b += tx(cx, 190, T('Junta: é ela que veda', 'Gasket: this is what seals', 'Joint : c’est lui qui étanche'), 10, 800, ORANGE)
    b += tx(cx + 115, 28, T('Pernos + porcas:\napertam a junta', 'Studs + nuts:\ncompress the gasket', 'Goujons + écrous :\nserrent le joint'), 9.5, 700, NAVY)
    b += tx(28, 150, T('soldadura\ntopo a topo', 'butt\nweld', 'soudure\nbout à bout'), 8.5, 600, GREY, 'start')
    b += f'<line x1="120" y1="70" x2="120" y2="130" stroke="{RED}" stroke-width="2.4"/>'
    # aperto em cruz
    ox, oy, R = 470, 105, 62
    b += f'<circle cx="{ox}" cy="{oy}" r="{R+18}" fill="{g}" stroke="{NAVY}" stroke-width="1.6"/><circle cx="{ox}" cy="{oy}" r="{R-24}" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>'
    import math
    order = [1, 5, 3, 7, 2, 6, 4, 8]
    for k in range(8):
        a = -math.pi / 2 + k * math.pi / 4
        x, y = ox + R * math.cos(a), oy + R * math.sin(a)
        b += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="10" fill="#fff" stroke="{NAVY}" stroke-width="1.4"/>' + tx(x, y + 4, str(order[k]), 10.5, 800, ORANGE)
    b += tx(ox, oy + 4, T('aperto\nem cruz', 'cross\npattern', 'serrage\nen croix'), 9.5, 800, NAVY)
    b += tx(ox, 205, T('3 passes: 30 % → 60 % → 100 % do binário', '3 passes: 30% → 60% → 100% of torque', '3 passes : 30 % → 60 % → 100 % du couple'), 9.5, 700, NAVY)
    return svg(580, 215, b)


def valvulas():
    """cortes simplificados de 6 válvulas"""
    b = ''
    cw, ch = 200, 190
    g = '#C9D3E0'; f = LIGHT

    def cell(i, title, sub):
        x, y = (i % 3) * cw, (i // 3) * ch
        return x, y, rect(x + 4, y + 4, cw - 8, ch - 8, '#fff', LINE, 1, 6) + tx(x + cw / 2, y + ch - 30, title, 10.5, 800) + tx(x + cw / 2, y + ch - 16, sub, 8.8, 500, GREY)
    # gaveta
    x, y, c = cell(0, T('Gaveta', 'Gate', 'Robinet-vanne'), T('cunha sobe e desce · tudo ou nada', 'wedge moves up and down · on/off', 'opercule monte et descend · tout ou rien'))
    b += c + f'<rect x="{x+20}" y="{y+90}" width="160" height="34" fill="{f}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<path d="M{x+70},{y+60} h60 v70 h-60 z" fill="{g}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<path d="M{x+88},{y+62} L{x+112},{y+62} L{x+108},{y+102} L{x+92},{y+102} Z" fill="{NAVY}"/>'
    b += f'<line x1="{x+100}" y1="{y+62}" x2="{x+100}" y2="{y+30}" stroke="{NAVY}" stroke-width="3"/><ellipse cx="{x+100}" cy="{y+28}" rx="26" ry="6" fill="none" stroke="{RED}" stroke-width="3"/>'
    b += flow(x + 26, y + 107, x + 60, y + 107) + flow(x + 140, y + 107, x + 174, y + 107)
    # globo
    x, y, c = cell(1, T('Globo', 'Globe', 'Soupape (globe)'), T('obturador sobre sede · regula', 'plug on seat · regulates', 'clapet sur siège · régule'))
    b += c + f'<rect x="{x+20}" y="{y+80}" width="160" height="48" fill="{f}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<path d="M{x+78},{y+80} V{y+104} H{x+90} M{x+110},{y+104} H{x+122} V{y+128}" fill="none" stroke="{NAVY}" stroke-width="3.2"/>'
    b += f'<rect x="{x+88}" y="{y+94}" width="24" height="9" rx="2" fill="{NAVY}"/>'
    b += f'<line x1="{x+100}" y1="{y+94}" x2="{x+100}" y2="{y+40}" stroke="{NAVY}" stroke-width="3"/><path d="M{x+76},{y+58} h48 v22 h-48 z" fill="{g}" stroke="{NAVY}" stroke-width="1.4"/><ellipse cx="{x+100}" cy="{y+38}" rx="22" ry="5.5" fill="none" stroke="{RED}" stroke-width="3"/>'
    b += f'<path d="M{x+28},{y+118} H{x+100} V{y+90} H{x+170}" fill="none" stroke="{ORANGE}" stroke-width="1.8" marker-end="url(#ah)"/>'
    # esfera
    x, y, c = cell(2, T('Esfera', 'Ball', 'Robinet à tournant sphérique'), T('¼ de volta · abre/fecha rápido', '¼ turn · quick on/off', '¼ de tour · ouverture/fermeture rapide'))
    b += c + f'<rect x="{x+20}" y="{y+90}" width="160" height="34" fill="{f}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<circle cx="{x+100}" cy="{y+107}" r="30" fill="{g}" stroke="{NAVY}" stroke-width="1.6"/><rect x="{x+70}" y="{y+96}" width="60" height="22" fill="{f}"/>'
    b += f'<line x1="{x+100}" y1="{y+77}" x2="{x+100}" y2="{y+55}" stroke="{NAVY}" stroke-width="3"/><rect x="{x+98}" y="{y+50}" width="62" height="9" rx="3" fill="{RED}"/>'
    b += flow(x + 26, y + 107, x + 174, y + 107)
    b += tx(x + 52, y + 44, T('alavanca paralela\n= aberta', 'lever parallel\n= open', 'levier parallèle\n= ouvert'), 8, 600, RED)
    # borboleta
    x, y, c = cell(3, T('Borboleta', 'Butterfly', 'Papillon'), T('disco roda no eixo · grandes diâmetros', 'disc turns on a shaft · large sizes', 'disque pivotant · grands diamètres'))
    b += c + f'<rect x="{x+20}" y="{y+70}" width="160" height="56" fill="{f}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<rect x="{x+86}" y="{y+62}" width="28" height="72" fill="none" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<ellipse cx="{x+100}" cy="{y+98}" rx="7" ry="26" fill="{NAVY}" transform="rotate(35 {x+100} {y+98})"/>'
    b += f'<line x1="{x+100}" y1="{y+62}" x2="{x+100}" y2="{y+40}" stroke="{NAVY}" stroke-width="3"/><rect x="{x+98}" y="{y+36}" width="50" height="8" rx="3" fill="{RED}"/>'
    b += flow(x + 26, y + 88, x + 70, y + 88) + flow(x + 130, y + 108, x + 174, y + 108)
    # retenção portinhola
    x, y, c = cell(4, T('Retenção (portinhola)', 'Swing check', 'Clapet à battant'), T('só deixa passar num sentido', 'one direction only', 'un seul sens de passage'))
    b += c + f'<rect x="{x+20}" y="{y+90}" width="160" height="34" fill="{f}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<path d="M{x+70},{y+90} v-20 h60 v20" fill="{g}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<line x1="{x+92}" y1="{y+90}" x2="{x+92}" y2="{y+124}" stroke="{NAVY}" stroke-width="2"/>'
    b += f'<line x1="{x+95}" y1="{y+76}" x2="{x+128}" y2="{y+112}" stroke="{NAVY}" stroke-width="5" stroke-linecap="round"/><circle cx="{x+95}" cy="{y+76}" r="3.5" fill="{RED}"/>'
    b += flow(x + 26, y + 112, x + 80, y + 112) + flow(x + 136, y + 116, x + 174, y + 116)
    b += f'<line x1="{x+174}" y1="{y+142}" x2="{x+120}" y2="{y+142}" stroke="{RED}" stroke-width="2" marker-end="url(#ah)"/><line x1="{x+113}" y1="{y+136}" x2="{x+125}" y2="{y+148}" stroke="{RED}" stroke-width="2.4"/><line x1="{x+125}" y1="{y+136}" x2="{x+113}" y2="{y+148}" stroke="{RED}" stroke-width="2.4"/>'
    # segurança
    x, y, c = cell(5, T('Segurança (PSV)', 'Safety valve (PSV)', 'Soupape de sûreté (PSV)'), T('mola abre se a pressão passar o limite', 'spring opens above the set pressure', 'le ressort cède au-delà du tarage'))
    b += c + f'<rect x="{x+80}" y="{y+108}" width="40" height="40" fill="{f}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<rect x="{x+120}" y="{y+82}" width="56" height="28" fill="{f}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<path d="M{x+76},{y+108} V{y+72} h48 v36" fill="{g}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<rect x="{x+86}" y="{y+100}" width="28" height="8" fill="{NAVY}"/>'
    b += f'<polyline points="{x+100},{y+100} {x+100},{y+96} {x+90},{y+92} {x+110},{y+87} {x+90},{y+82} {x+110},{y+77} {x+90},{y+72} {x+100},{y+68} {x+100},{y+40}" fill="none" stroke="{RED}" stroke-width="2"/>'
    b += flow(x + 100, y + 146, x + 100, y + 116) + flow(x + 128, y + 96, x + 170, y + 96)
    b += tx(x + 40, y + 140, T('pressão', 'pressure', 'pression'), 8.5, 700, ORANGE)
    return svg(600, 380, b)


def escolha_valvula():
    b = ''
    def node(x, y, w, h, s, fill, col='#fff', sz=10, bold=800):
        return rect(x, y, w, h, fill, fill, 0, 8) + tx(x + w / 2, y + h / 2 + 4 - (sz * .6 if '\n' in s else 0), s, sz, bold, col)
    b += node(220, 6, 220, 36, T('Para que serve a válvula?', 'What is the valve for?', 'À quoi sert la vanne ?'), NAVY, '#fff', 12)
    opts = [
        (10, T('Abrir ou fechar\n(isolar)', 'Open or close\n(isolate)', 'Ouvrir ou fermer\n(isoler)'), BLUE,
         T('Gaveta · Esfera\nBorboleta · Macho', 'Gate · Ball\nButterfly · Plug', 'Robinet-vanne · Sphérique\nPapillon · Boisseau')),
        (175, T('Regular o\ncaudal à mão', 'Throttle the\nflow by hand', 'Régler le débit\nà la main'), BLUE,
         T('Globo · Agulha\n(borboleta em água)', 'Globe · Needle\n(butterfly in water)', 'Soupape · Pointeau\n(papillon en eau)')),
        (340, T('Impedir o\nretorno', 'Prevent\nbackflow', 'Empêcher\nle retour'), BLUE,
         T('Retenção: portinhola,\ndisco, pistão, de pé', 'Check: swing, disc,\npiston, foot valve', 'Clapet : battant, disque,\npiston, crépine')),
        (505, T('Proteger ou\ncontrolar sozinha', 'Protect or\ncontrol by itself', 'Protéger ou\nréguler seule'), BLUE,
         T('Segurança (PSV)\nControlo · Redutora', 'Safety (PSV)\nControl · Reducing', 'Sûreté (PSV)\nRégulation · Détendeur')),
    ]
    for x, q, c, a in opts:
        b += f'<path d="M330,42 C330,60 {x+75},55 {x+75},74" fill="none" stroke="{GREY}" stroke-width="1.4" marker-end="url(#ahn)"/>'
        b += node(x, 76, 150, 46, q, LIGHT, NAVY, 10)
        b += f'<line x1="{x+75}" y1="122" x2="{x+75}" y2="138" stroke="{GREY}" stroke-width="1.4" marker-end="url(#ahn)"/>'
        b += node(x, 140, 150, 48, a, ORANGE, '#fff', 9.6, 700)
    b += node(60, 206, 540, 52, T('Depois afinar: fluido, pressão, temperatura, diâmetro, material,\nligação (flange, solda, rosca), acionamento e se precisa de passagem total.',
                                    'Then refine: fluid, pressure, temperature, size, material,\nend connection (flange, weld, thread), actuation and whether full bore is needed.',
                                    'Puis affiner : fluide, pression, température, diamètre, matériau,\nraccordement (bride, soudure, filetage), manœuvre et passage intégral ou non.'), '#F4F6F9', NAVY, 9.6, 600)
    return svg(665, 265, b)


def estacao_controlo():
    b = ''
    Y = 110
    b += pipe([(20, Y), (560, Y)], 6)
    b += pipe([(110, Y), (110, 40), (470, 40), (470, Y)], 4)
    b += v_gate(150, Y, 12) + v_control(290, Y, 14) + v_gate(430, Y, 12)
    b += v_globe(290, 40, 11)
    b += flange_pair(185, Y) + flange_pair(250, Y) + flange_pair(330, Y) + flange_pair(395, Y)
    b += pipe([(215, Y), (215, Y + 30)], 3) + v_gate(215, Y + 40, 6, True)
    b += flow(30, Y - 12, 70, Y - 12) + flow(500, Y - 12, 545, Y - 12)
    lab = [
        (150, Y + 46, T('Bloqueio\na montante', 'Upstream\nblock valve', 'Isolement\namont')),
        (290, Y + 46, T('Válvula de\ncontrolo', 'Control\nvalve', 'Vanne de\nrégulation')),
        (430, Y + 46, T('Bloqueio\na jusante', 'Downstream\nblock valve', 'Isolement\naval')),
    ]
    for x, y, s in lab:
        b += tx(x, y, s, 9.6, 700)
    b += tx(290, 22, T('By-pass com válvula globo (operação manual na manutenção)', 'Bypass with globe valve (manual operation during maintenance)', 'By-pass avec soupape (marche manuelle pendant l’entretien)'), 9.6, 700, BLUE)
    b += tx(215, Y + 66, T('dreno', 'drain', 'purge'), 8.8, 600, GREY) if False else tx(236, Y + 44, T('dreno', 'drain', 'purge'), 8.8, 600, GREY, 'start')
    b += tx(290, Y + 88, T('Flanges para retirar a válvula de controlo sem cortar tubo', 'Flanges to remove the control valve without cutting pipe', 'Brides pour déposer la vanne de régulation sans couper de tube'), 9, 500, GREY, italic=True)
    return svg(580, 205, b)


def malha():
    b = ''
    Y = 150
    b += pipe([(20, Y), (580, Y)], 6)
    b += flow(30, Y - 12, 70, Y - 12)
    b += f'<rect x="110" y="{Y-12}" width="10" height="24" fill="{NAVY}"/>'
    b += pipe([(115, Y - 12), (115, 98)], 2, NAVY)
    b += bubble(115, 82, 'FT', '101')
    b += v_control(420, Y, 15)
    b += bubble(270, 50, 'FIC', '101', panel=True, r=18)
    b += sig([(130, 82), (180, 82), (180, 50), (252, 50)], 'e')
    b += sig([(288, 50), (420, 50), (420, Y - 42)], 'e')
    b += flow(195, 72, 196, 72, 'ahb', BLUE, 0)
    steps = [
        (115, 22, '1', T('MEDIR', 'MEASURE', 'MESURER'), T('o transmissor lê o caudal', 'the transmitter reads the flow', 'le transmetteur lit le débit')),
        (270, 100, '2', T('DECIDIR', 'DECIDE', 'DÉCIDER'), T('o controlador compara com o\nvalor desejado (set-point)', 'the controller compares with\nthe desired value (set point)', 'le régulateur compare à la\nvaleur de consigne')),
        (420, 22, '3', T('ATUAR', 'ACT', 'AGIR'), T('a válvula abre ou fecha', 'the valve opens or closes', 'la vanne s’ouvre ou se ferme')),
    ]
    for x, y, n, t1, t2 in steps:
        b += num(x - 50 if n != '2' else x - 75, y + 2, n) + tx(x - 38 if n != '2' else x - 63, y + 6, t1, 10.5, 800, ORANGE, 'start')
        b += tx(x - 38 if n != '2' else x - 63, y + 20, t2, 8.8, 500, NAVY, 'start')
    b += tx(300, Y + 34, T('— — sinal elétrico (4–20 mA)        ━━ processo', '— — electrical signal (4–20 mA)        ━━ process', '— — signal électrique (4–20 mA)        ━━ procédé'), 9, 600, GREY)
    b += tx(560, 75, T('e volta a medir…', 'and measures again…', 'et mesure à nouveau…'), 9, 600, BLUE, 'end', True)
    return svg(600, 200, b)


def suportes():
    b = ''
    cw = 150
    g = '#8C97A8'
    def cell(i, t1, t2):
        x, y = (i % 4) * cw, (i // 4) * 150
        return x, y, rect(x + 4, y + 4, cw - 8, 142, '#fff', LINE, 1, 6) + tx(x + cw / 2, y + 124, t1, 10, 800) + tx(x + cw / 2, y + 138, t2, 8.6, 500, GREY)
    items = [
        (T('Apoio deslizante', 'Sliding support', 'Appui glissant'), T('leva peso · deixa mexer', 'carries weight · lets it move', 'porte · laisse bouger')),
        (T('Guia', 'Guide', 'Guide'), T('impede o movimento lateral', 'stops sideways movement', 'empêche le mouvement latéral')),
        (T('Batente', 'Axial stop', 'Butée'), T('limita o movimento axial', 'limits axial movement', 'limite le déplacement axial')),
        (T('Ancoragem', 'Anchor', 'Point fixe'), T('fixa em todas as direções', 'fixed in all directions', 'bloqué dans toutes les directions')),
        (T('Pendural / tirante', 'Hanger / rod', 'Suspente / tige'), T('segura por cima', 'holds from above', 'tient par le haut')),
        (T('Mola variável', 'Variable spring', 'Ressort variable'), T('acompanha subidas e descidas', 'follows vertical movement', 'suit les mouvements verticaux')),
        (T('Abraçadeira em U', 'U-bolt', 'Étrier en U'), T('fixa tubos pequenos', 'holds small pipes', 'fixe les petits tubes')),
        (T('Munhão (trunnion)', 'Trunnion', 'Tourillon (trunnion)'), T('apoia em curvas', 'supports at elbows', 'appui sur coudes')),
    ]
    def pipe_c(x, y, r=17):
        return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#C9D3E0" stroke="{NAVY}" stroke-width="1.6"/>'
    def beam(x, y, w=110):
        return f'<rect x="{x}" y="{y}" width="{w}" height="10" fill="{g}"/>'
    for i, (t1, t2) in enumerate(items):
        x, y, c = cell(i, t1, t2)
        b += c
        mx = x + cw / 2
        if i == 0:
            b += beam(x + 20, y + 92) + f'<rect x="{mx-16}" y="{y+76}" width="32" height="16" fill="{NAVY}"/>' + pipe_c(mx, y + 58)
            b += flow(mx - 40, y + 70, mx - 58, y + 70, 'ah') + flow(mx + 40, y + 70, mx + 58, y + 70, 'ah')
        if i == 1:
            b += beam(x + 20, y + 92) + pipe_c(mx, y + 66) + f'<rect x="{mx-30}" y="{y+52}" width="8" height="40" fill="{NAVY}"/><rect x="{mx+22}" y="{y+52}" width="8" height="40" fill="{NAVY}"/>'
        if i == 2:
            b += beam(x + 20, y + 92) + f'<rect x="{x+25}" y="{y+52}" width="100" height="28" fill="#C9D3E0" stroke="{NAVY}" stroke-width="1.6"/>'
            b += f'<rect x="{mx-4}" y="{y+44}" width="8" height="44" fill="{NAVY}"/><rect x="{mx-24}" y="{y+80}" width="12" height="12" fill="{RED}"/><rect x="{mx+12}" y="{y+80}" width="12" height="12" fill="{RED}"/>'
        if i == 3:
            b += beam(x + 20, y + 92) + pipe_c(mx, y + 62) + f'<path d="M{mx-18},{y+62} L{mx-30},{y+92} L{mx+30},{y+92} L{mx+18},{y+62}" fill="none" stroke="{NAVY}" stroke-width="5"/>'
            b += f'<path d="M{mx-10},{y+40} l20,0 M{mx},{y+30} l0,20" stroke="{RED}" stroke-width="3"/>' if False else ''
            b += tx(mx, y + 66, '✕', 16, 800, RED)
        if i == 4:
            b += beam(x + 20, y + 16) + f'<line x1="{mx}" y1="{y+26}" x2="{mx}" y2="{y+44}" stroke="{NAVY}" stroke-width="3"/>' + f'<path d="M{mx-22},{y+70} a22,22 0 0 0 44,0 v-26 h-44 z" fill="none" stroke="{NAVY}" stroke-width="3"/>' + pipe_c(mx, y + 70, 16)
        if i == 5:
            b += beam(x + 20, y + 14) + f'<rect x="{mx-14}" y="{y+24}" width="28" height="44" rx="4" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>'
            b += f'<polyline points="{mx},{y+28} {mx-9},{y+33} {mx+9},{y+39} {mx-9},{y+45} {mx+9},{y+51} {mx-9},{y+57} {mx},{y+63}" fill="none" stroke="{RED}" stroke-width="2"/>'
            b += f'<line x1="{mx}" y1="{y+68}" x2="{mx}" y2="{y+80}" stroke="{NAVY}" stroke-width="3"/>' + pipe_c(mx, y + 94, 13)
        if i == 6:
            b += beam(x + 20, y + 92) + pipe_c(mx, y + 70, 14) + f'<path d="M{mx-17},{y+92} V{y+70} a17,17 0 0 1 34,0 V{y+92}" fill="none" stroke="{NAVY}" stroke-width="3.5"/>'
        if i == 7:
            b += beam(x + 20, y + 98) + f'<path d="M{x+30},{y+30} h40 a30,30 0 0 1 30,30 v12" fill="none" stroke="#C9D3E0" stroke-width="22"/><path d="M{x+30},{y+30} h40 a30,30 0 0 1 30,30 v12" fill="none" stroke="{NAVY}" stroke-width="1"/>'
            b += f'<rect x="{x+92}" y="{y+72}" width="16" height="26" fill="{NAVY}"/>'
    return svg(600, 300, b)


def dilatacao():
    b = ''
    # mau: tubo entre duas ancoragens
    b += tx(10, 20, T('✗  Linha reta presa entre duas ancoragens', '✗  Straight line held between two anchors', '✗  Ligne droite bloquée entre deux points fixes'), 11, 800, RED, 'start')
    b += pipe([(40, 60), (560, 60)], 8)
    b += f'<path d="M40,60 m-10,-16 v32 M560,60 m10,-16 v32" stroke="{NAVY}" stroke-width="6"/>'
    b += f'<path d="M260,60 q40,-24 80,0" fill="none" stroke="{RED}" stroke-width="2.4" stroke-dasharray="4,3"/>'
    b += tx(300, 92, T('Aquece → quer crescer → não pode → empurra os bocais, entorta, parte soldas', 'Heats up → wants to grow → cannot → pushes the nozzles, buckles, cracks welds', 'Chauffe → veut s’allonger → ne peut pas → pousse les piquages, flambe, fissure les soudures'), 9.6, 600, RED)
    b += tx(10, 130, T('✓  A mesma linha com uma lira (U) de dilatação', '✓  The same line with an expansion loop (U)', '✓  La même ligne avec une lyre (U) de dilatation'), 11, 800, GREEN, 'start')
    b += pipe([(40, 230), (240, 230), (240, 160), (360, 160), (360, 230), (560, 230)], 8)
    b += pipe([(40, 230), (250, 230), (250, 168), (350, 168), (350, 230), (560, 230)], 2, ORANGE, '4,3')
    b += f'<path d="M40,230 m-10,-16 v32 M560,230 m10,-16 v32" stroke="{NAVY}" stroke-width="6"/>'
    for xg in (120, 470):
        b += f'<rect x="{xg-14}" y="{230+6}" width="28" height="8" fill="#8C97A8"/>'
    b += flow(170, 250, 220, 250) + flow(430, 250, 380, 250)
    b += tx(300, 272, T('a lira "abre-se" e absorve o crescimento dos dois lados', 'the loop flexes and takes up the growth from both sides', 'la lyre se déforme et absorbe l’allongement des deux côtés'), 9.6, 600, GREEN)
    b += tx(28, 30 + 22, T('ancoragem', 'anchor', 'point fixe'), 8, 600, GREY, 'start') if False else ''
    return svg(600, 285, b)


def drenos():
    b = ''
    pts = [(20, 150), (120, 150), (120, 70), (300, 70), (300, 190), (420, 190), (420, 110), (580, 110)]
    b += pipe(pts, 7)
    b += flow(40, 140, 80, 140) + flow(520, 100, 560, 100)
    # respiro ponto alto
    b += pipe([(210, 70), (210, 45)], 3) + v_gate(210, 36, 6, True)
    b += tx(210, 20, T('RESPIRO no ponto alto', 'VENT at the high point', 'ÉVENT au point haut'), 10, 800, BLUE)
    b += tx(210, 96, T('aqui junta-se ar/gás', 'air/gas gathers here', 'l’air/le gaz s’accumule ici'), 8.8, 500, GREY, italic=True)
    # dreno ponto baixo
    b += pipe([(360, 190), (360, 215)], 3) + v_gate(360, 224, 6, True)
    b += tx(360, 250, T('DRENO no ponto baixo', 'DRAIN at the low point', 'PURGE au point bas'), 10, 800, ORANGE)
    b += tx(292, 218, T('aqui junta-se líquido / sujidade', 'liquid / dirt gathers here', 'le liquide / les dépôts s’accumulent ici'), 8.8, 500, GREY, 'end', italic=True)
    b += f'<ellipse cx="360" cy="192" rx="40" ry="5" fill="{BLUE}" opacity=".35"/>'
    b += f'<ellipse cx="210" cy="69" rx="60" ry="4" fill="#fff" opacity=".7"/>'
    b += tx(500, 160, T('Cada "U" para baixo\né um bolso; cada "U"\npara cima é uma bolsa\nde ar. Evite-os ou\ndrene-os/ventile-os.', 'Every downward "U"\nis a pocket; every\nupward "U" is an air\ntrap. Avoid them or\ndrain/vent them.', 'Chaque « U » vers le bas\nest un point bas ; chaque\n« U » vers le haut piège\nl’air. Évitez-les ou\npurgez-les.'), 9, 600, NAVY, 'start') if False else ''
    return svg(600, 260, b)


def pid_simbolos():
    b = ''
    cw, rh = 200, 44
    rows = [
        (lambda x, y: pipe([(x, y), (x + 60, y)], 3.5, NAVY), T('Linha de processo principal', 'Main process line', 'Ligne de procédé principale')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY), T('Linha secundária / utilidades', 'Secondary / utility line', 'Ligne secondaire / utilités')),
        (lambda x, y: sig([(x, y), (x + 60, y)], 'e'), T('Sinal elétrico', 'Electrical signal', 'Signal électrique')),
        (lambda x, y: sig([(x, y), (x + 60, y)], 'p'), T('Sinal pneumático', 'Pneumatic signal', 'Signal pneumatique')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + v_gate(x + 30, y, 10), T('Válvula de gaveta', 'Gate valve', 'Robinet-vanne')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + v_globe(x + 30, y, 10), T('Válvula globo', 'Globe valve', 'Soupape (globe)')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + v_ball(x + 30, y, 10), T('Válvula de esfera', 'Ball valve', 'Robinet à tournant sphérique')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + v_butterfly(x + 30, y, 10), T('Válvula de borboleta', 'Butterfly valve', 'Vanne papillon')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + v_check(x + 30, y, 10, 1), T('Retenção (seta = sentido)', 'Check valve (arrow = direction)', 'Clapet (flèche = sens)')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + v_control(x + 30, y + 6, 10), T('Válvula de controlo', 'Control valve', 'Vanne de régulation')),
        (lambda x, y: v_psv(x + 30, y + 4, 10) + pipe([(x + 30, y + 14), (x + 30, y + 20)], 1.5, NAVY), T('Válvula de segurança', 'Safety valve', 'Soupape de sûreté')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + reducer(x + 30, y, 10), T('Redução', 'Reducer', 'Réduction')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + flange_pair(x + 30, y, 9), T('Par de flanges', 'Flange pair', 'Paire de brides')),
        (lambda x, y: pipe([(x, y), (x + 28, y)], 1.5, NAVY) + f'<line x1="{x+30}" y1="{y-10}" x2="{x+30}" y2="{y+10}" stroke="{NAVY}" stroke-width="4"/>', T('Flange cega', 'Blind flange', 'Bride pleine')),
        (lambda x, y: pipe([(x, y), (x + 60, y)], 1.5, NAVY) + strainer(x + 30, y - 3, 9), T('Filtro em Y', 'Y-strainer', 'Filtre en Y')),
        (lambda x, y: pump(x + 30, y, 13), T('Bomba centrífuga', 'Centrifugal pump', 'Pompe centrifuge')),
        (lambda x, y: bubble(x + 30, y, 'PI', '101', r=16), T('Instrumento local', 'Field instrument', 'Instrument local')),
        (lambda x, y: bubble(x + 30, y, 'FIC', '101', True, r=16), T('Instrumento na sala de controlo', 'Control-room instrument', 'Instrument en salle de contrôle')),
    ]
    for i, (f, lab) in enumerate(rows):
        col, row = i // 9, i % 9
        x, y = 10 + col * 310, 26 + row * rh
        b += f(x, y) + tx(x + 80, y + 4, lab, 10, 600, NAVY, 'start')
        b += f'<line x1="{x}" y1="{y+22}" x2="{x+290}" y2="{y+22}" stroke="{LINE}"/>'
    return svg(620, 26 + 9 * rh, b)


def pid_exemplo():
    b = ''
    b += f'<rect x="1" y="1" width="738" height="358" fill="#FDFDFE" stroke="{LINE}"/>'
    b += tank(20, 80, 80, 130, 'T-101', .65)
    b += tx(60, 228, T('Tanque de água', 'Water tank', 'Bac d’eau'), 8.5, 600, GREY)
    b += pipe([(100, 190), (180, 190)], 3.5, NAVY)
    b += pipe([(180, 150), (180, 250)], 3.5, NAVY)
    for yy, tag in ((150, 'A'), (250, 'B')):
        b += pipe([(180, yy), (230, yy)], 3.5, NAVY)
        b += v_gate(205, yy, 9)
        b += pump(260, yy, 15)
        b += tx(260, yy + 34, f'P-101{tag}', 9, 800)
        b += pipe([(275, yy - 15), (300, yy - 15), (300, yy - 35), (330, yy - 35)], 3.5, NAVY)
        b += v_check(300 if False else 318, yy - 35, 8, 1) if False else ''
        b += v_check(315, yy - 35, 8, 1)
        b += v_gate(345, yy - 35, 8)
        b += pipe([(353, yy - 35), (380, yy - 35)], 3.5, NAVY)
    b += pipe([(380, 115), (380, 215)], 3.5, NAVY)
    b += pipe([(380, 160), (420, 160)], 3.5, NAVY)
    b += pipe([(400, 160), (400, 140)], 1.5, NAVY) + bubble(400, 124, 'PI', '102', r=14)
    b += hx(420, 143, 80, 34) + tx(460, 194, 'E-101', 9, 800)
    b += pipe([(500, 160), (520, 160)], 3.5, NAVY)
    b += pipe([(510, 160), (510, 140)], 1.5, NAVY) + bubble(510, 124, 'TI', '103', r=14)
    b += v_gate(535, 160, 8) + v_control(580, 160, 10) + v_gate(625, 160, 8)
    b += pipe([(520, 160), (720, 160)], 3.5, NAVY)
    b += pipe([(525, 160), (525, 200), (635, 200), (635, 160)], 1.5, NAVY) + v_globe(580, 200, 8)
    b += tx(580, 214, 'FV-104', 8.5, 800)
    b += pipe([(665, 160), (665, 140)], 1.5, NAVY) + bubble(665, 124, 'FT', '104', r=14)
    b += bubble(620, 60, 'FIC', '104', True, r=17)
    b += sig([(651, 124), (640, 124), (640, 60), (637, 60)], 'e')
    b += sig([(603, 60), (580, 60), (580, 140)], 'e')
    b += flow(690, 152, 718, 152)
    b += tx(722, 150, T('para o\nprocesso', 'to the\nprocess', 'vers le\nprocédé'), 8.5, 700, NAVY, 'end') if False else tx(730, 180, T('para o processo →', 'to process →', 'vers le procédé →'), 8.5, 700, NAVY, 'end')
    # PSV no permutador
    b += pipe([(460, 143), (460, 112)], 1.5, NAVY) + v_psv(460, 102, 8) + tx(486, 96, 'PSV-105', 8.5, 800, NAVY, 'start')
    # dreno
    b += pipe([(150, 190), (150, 215)], 1.5, NAVY) + v_gate(150, 224, 6, True)
    b += tx(150, 246, T('dreno', 'drain', 'purge'), 8, 600, GREY)
    # linha
    b += tx(142, 182, '3"-W-1001-A1', 8.5, 700, BLUE)
    b += tx(470, 260, '2"-W-1002-A1', 8.5, 700, BLUE) if False else tx(690, 175, '2"-W-1002-A1', 8.5, 700, BLUE, 'end') if False else ''
    b += tx(440, 236, '2"-W-1002-A1', 8.5, 700, BLUE)
    b += f'<line x1="440" y1="226" x2="440" y2="163" stroke="{BLUE}" stroke-width=".8" stroke-dasharray="2,2"/>'
    # numeração de leitura
    for x, y, n in ((60, 70, 1), (128, 205, 2), (230, 110, 3), (330, 95, 4), (400, 95, 5), (460, 210, 6), (580, 100, 7), (690, 100, 8), (580, 235, 9), (150, 270, 10)):
        b += num(x, y, n, ORANGE, 8.5)
    # legenda carimbo
    b += rect(560, 268, 172, 84, '#fff', NAVY, 1.2, 2)
    b += tx(646, 286, 'OrbeTech', 10, 800, NAVY)
    b += tx(646, 302, T('P&ID — Água de arrefecimento', 'P&ID — Cooling water', 'P&ID — Eau de refroidissement'), 8.6, 600, NAVY)
    b += tx(646, 318, T('Desenho PID-100 · Rev. B', 'Drawing PID-100 · Rev. B', 'Plan PID-100 · Rév. B'), 8.4, 500, GREY)
    b += tx(646, 334, T('Exemplo didático', 'Training example', 'Exemple pédagogique'), 8.4, 500, GREY)
    return svg(740, 360, b)


def vapor():
    b = ''
    b += rect(10, 60, 80, 110, '#fff', NAVY, 1.8, 8) + tx(50, 110, T('Caldeira', 'Boiler', 'Chaudière'), 10, 800) + f'<path d="M30,150 q10,-20 20,0 t20,0" fill="none" stroke="{RED}" stroke-width="2"/>'
    b += pipe([(90, 70), (120, 70), (120, 50), (700, 80)], 7)
    b += tx(420, 106, T('Coletor de vapor: inclinação ≥ 1:100\nno sentido do escoamento', 'Steam main: slope ≥ 1:100\nin the direction of flow', 'Collecteur vapeur : pente ≥ 1:100\ndans le sens de l’écoulement'), 10, 700, NAVY)
    b += flow(150, 42, 200, 44)
    # pernas de drenagem
    for xd in (280, 560):
        yd = 50 + (xd - 120) * 30 / 580
        b += pipe([(xd, yd), (xd, yd + 70)], 7)
        b += pipe([(xd, yd + 50), (xd + 40, yd + 50), (xd + 40, yd + 100)], 3)
        b += strainer(xd + 40, yd + 62, 6) if False else ''
        b += f'<g transform="rotate(90 {xd+40} {yd+70})">{strainer(xd+40, yd+70, 7)}</g>'
        b += rect(xd + 30, yd + 82, 20, 14, '#fff', ORANGE, 2, 3) + tx(xd + 40, yd + 92, 'T', 9, 800, ORANGE)
        b += pipe([(xd + 40, yd + 96), (xd + 40, 230)], 3, BLUE)
        b += tx(xd + 4, yd + 84, T('perna de\ndrenagem', 'drip\nleg', 'pot de\npurge'), 8.5, 700, NAVY, 'end')
    b += pipe([(320, 230), (700, 230)], 3, BLUE)
    b += flow(330, 238, 380, 238, 'ahb', BLUE)
    b += tx(500, 252, T('Retorno de condensado (para a caldeira)', 'Condensate return (to the boiler)', 'Retour des condensats (vers la chaudière)'), 9.6, 700, BLUE)
    # derivação por cima
    b += pipe([(430, 64), (430, 36), (470, 36), (470, 24)], 4)
    b += tx(480, 22, T('derivação sempre por CIMA', 'branch always from the TOP', 'piquage toujours par le DESSUS'), 9.4, 800, GREEN, 'start')
    b += tx(330, 186, T('T = purgador (deixa sair condensado, retém o vapor)', 'T = steam trap (lets condensate out, keeps steam in)', 'T = purgeur (évacue le condensat, retient la vapeur)'), 9, 600, ORANGE, 'start') if False else ''
    b += rect(20, 190, 270, 54, LIGHT, LIGHT, 0, 6)
    b += tx(30, 208, T('T = purgador · antes dele, filtro', 'T = steam trap · strainer before it', 'T = purgeur · filtre en amont'), 9.4, 700, ORANGE, 'start')
    b += tx(30, 223, T('Pernas de drenagem a cada 30–50 m,', 'Drip legs every 30–50 m,', 'Pots de purge tous les 30–50 m,'), 9, 600, NAVY, 'start')
    b += tx(30, 237, T('antes de subidas e no fim da linha', 'before risers and at the end of the line', 'avant les montées et en bout de ligne'), 9, 600, NAVY, 'start')
    return svg(720, 262, b)


def ar():
    b = ''
    items = [(20, T('Compressor', 'Compressor', 'Compresseur')), (130, T('Arrefecedor\n+ separador', 'Aftercooler\n+ separator', 'Refroidisseur\n+ séparateur')),
             (240, T('Reservatório', 'Receiver', 'Réservoir')), (350, T('Secador', 'Dryer', 'Sécheur')), (460, T('Filtros', 'Filters', 'Filtres'))]
    for x, s in items:
        if s.startswith(T('Reservatório', 'Receiver', 'Réservoir')):
            b += f'<rect x="{x+2}" y="40" width="86" height="80" rx="34" fill="#fff" stroke="{NAVY}" stroke-width="1.8"/>'
        else:
            b += rect(x, 55, 90, 50, '#fff', NAVY, 1.8, 6)
        b += tx(x + 45, 80 if '\n' not in s else 74, s, 9.4, 700)
    for x in (110, 220, 330, 440):
        b += pipe([(x, 80), (x + 20, 80)], 4)
    b += pipe([(550, 80), (580, 80), (580, 160)], 5)
    # anel
    b += pipe([(60, 160), (680, 160), (680, 290), (60, 290), (60, 160)], 6)
    b += tx(370, 278, T('Rede em anel: a pressão chega por dois lados', 'Ring main: pressure arrives from both sides', 'Réseau en boucle : la pression arrive des deux côtés'), 9.6, 700, NAVY)
    b += tx(370, 312, T('inclinação ~1:100 para os pontos de purga', 'slope ~1:100 towards the drain points', 'pente ~1:100 vers les points de purge'), 9, 600, GREY)
    b += flow(600, 168, 650, 168) + flow(650, 282, 600, 282)
    # derivação pescoço de cisne
    for xb in (200, 420):
        b += pipe([(xb, 160), (xb, 136), (xb + 26, 136), (xb + 26, 230)], 3.5)
        b += rect(xb + 14, 230, 24, 26, '#fff', NAVY, 1.4, 3) + tx(xb + 26, 247, 'FRL', 7.5, 800)
    b += tx(255, 210, T('derivação por cima\n("pescoço de cisne")', 'branch from the top\n("swan neck")', 'piquage par le dessus\n(« col de cygne »)'), 8.8, 700, GREEN, 'start')
    b += tx(500, 238, T('FRL = filtro,\nregulador, lubrificador', 'FRL = filter,\nregulator, lubricator', 'FRL = filtre,\nrégulateur, lubrificateur'), 8.6, 600, NAVY, 'start')
    # purga
    b += pipe([(100, 290), (100, 316)], 3) + rect(92, 316, 16, 12, '#fff', ORANGE, 1.8, 2)
    b += tx(118, 326, T('purga automática no ponto baixo', 'automatic drain at the low point', 'purge automatique au point bas'), 8.6, 700, ORANGE, 'start')
    return svg(720, 340, b)


def quimico():
    b = ''
    b += tank(20, 60, 90, 120, T('Ácido', 'Acid', 'Acide'), .6)
    b += f'<rect x="12" y="178" width="106" height="22" fill="none" stroke="{GREY}" stroke-width="2"/>' + tx(65, 214, T('bacia de retenção', 'containment bund', 'cuvette de rétention'), 8.6, 600, GREY)
    b += pipe([(110, 160), (640, 160)], 6)
    # duplo bloqueio e purga
    b += v_ball(160, 160, 10) + v_ball(230, 160, 10)
    b += pipe([(195, 160), (195, 190)], 2.5) + v_ball(195, 198, 6, True)
    b += tx(195, 228, T('duplo bloqueio\ne purga', 'double block\nand bleed', 'double isolement\net purge'), 8.8, 700, NAVY)
    # protetor de flange
    b += flange_pair(300, 160, 11)
    b += f'<rect x="288" y="144" width="24" height="32" rx="4" fill="{ORANGE}" opacity=".35" stroke="{ORANGE}"/>'
    b += tx(300, 128, T('protetor de flange', 'flange guard', 'protège-bride'), 8.8, 700, ORANGE)
    # bomba
    b += pump(390, 160, 15) if False else ''
    b += tx(430, 186, T('soldado, sem roscas\nnem pernas mortas', 'welded, no threads\nor dead legs', 'soudé, sans filetage\nni bras mort'), 8.8, 700, NAVY)
    b += flow(470, 152, 520, 152)
    b += f'<path d="M110,150 L640,140" stroke="none"/>'
    b += tx(560, 186, T('inclinação para\ndrenar tudo', 'slope to drain\ncompletely', 'pente pour\nvidange totale'), 8.8, 700, NAVY)
    # chuveiro
    b += f'<line x1="680" y1="60" x2="680" y2="230" stroke="{GREEN}" stroke-width="4"/><path d="M660,64 h40 l-6,12 h-28 z" fill="{GREEN}"/>'
    for k in range(5):
        b += f'<line x1="{668+k*6}" y1="82" x2="{666+k*6}" y2="100" stroke="{GREEN}" stroke-width="1.2" stroke-dasharray="3,2"/>'
    b += tx(680, 250, T('chuveiro e\nlava-olhos', 'safety shower\nand eyewash', 'douche et\nlave-œil'), 8.8, 700, GREEN)
    b += tx(370, 40, T('Cor e etiqueta do fluido + seta do sentido em toda a linha', 'Fluid colour and label + flow arrow along the whole line', 'Couleur et étiquette du fluide + flèche de sens sur toute la ligne'), 9.6, 700, NAVY)
    b += f'<rect x="340" y="152" width="80" height="16" fill="#8E5BB5" opacity=".9"/>' + tx(380, 164, T('ÁCIDO →', 'ACID →', 'ACIDE →'), 8.6, 800, '#fff')
    return svg(720, 272, b)


def ciclo():
    b = ''
    steps = [
        (T('Processo', 'Process', 'Procédé'), T('o que entra,\no que sai', 'what goes in,\nwhat comes out', 'ce qui entre,\nce qui sort')),
        ('P&ID', T('linhas, válvulas\ne instrumentos', 'lines, valves\nand instruments', 'lignes, vannes\net instruments')),
        (T('Classes', 'Piping classes', 'Classes'), T('materiais e\nratings', 'materials and\nratings', 'matériaux et\nratings')),
        (T('Implantação 3D', '3D layout', 'Implantation 3D'), T('traçado, suportes,\nflexibilidade', 'routing, supports,\nflexibility', 'tracé, supports,\nflexibilité')),
        (T('Isométricos', 'Isometrics', 'Isométriques'), T('uma linha\npor folha', 'one line\nper sheet', 'une ligne\npar feuille')),
        (T('Fabrico', 'Fabrication', 'Préfabrication'), T('spools na\noficina', 'spools in\nthe shop', 'spools en\natelier')),
        (T('Montagem', 'Erection', 'Montage'), T('em obra,\nsobre suportes', 'on site,\non supports', 'sur chantier,\nsur supports')),
        (T('Ensaio', 'Testing', 'Épreuve'), T('pressão,\nlimpeza', 'pressure,\nflushing', 'pression,\nrinçage')),
        (T('Arranque', 'Start-up', 'Mise en service'), T('comissionamento', 'commissioning', 'mise en route')),
        (T('Operação', 'Operation', 'Exploitation'), T('manutenção\ne inspeção', 'maintenance\nand inspection', 'maintenance\net inspection')),
    ]
    w, gap = 112, 14
    for i, (a, s) in enumerate(steps):
        row = i // 5; col = i % 5 if row == 0 else 4 - i % 5
        x = 10 + col * (w + gap); y = 10 + row * 110
        tub = i in (4, 5, 6, 7)
        fill = ORANGE if tub else NAVY
        b += rect(x, y, w, 80, fill, fill, 0, 8)
        b += tx(x + w / 2, y + 36, a, 10.5, 800, '#fff')
        b += tx(x + w / 2, y + 54, s, 8.8, 500, '#fff')
        b += f'<circle cx="{x+13}" cy="{y+13}" r="8" fill="#fff"/>' + tx(x + 13, y + 16.8, str(i + 1), 10, 800, fill)
        if i < 9:
            if i == 4:
                b += flow(x + w / 2, y + 82, x + w / 2, y + 108, 'ahn', NAVY, 1.8)
            elif row == 0:
                b += flow(x + w + 1, y + 40, x + w + gap - 1, y + 40, 'ahn', NAVY, 1.8)
            else:
                b += flow(x - 1, y + 40, x - gap + 1, y + 40, 'ahn', NAVY, 1.8)
    b += tx(330, 222, T('■ laranja: onde o tubista trabalha diretamente', '■ orange: where the pipefitter works directly', '■ orange : là où le tuyauteur intervient directement'), 9.4, 700, ORANGE)
    return svg(640, 230, b)


def analogia():
    b = ''
    # corpo humano vs instalação: duas colunas com setas
    pairs = [
        (T('Coração', 'Heart', 'Cœur'), T('Bomba / compressor', 'Pump / compressor', 'Pompe / compresseur')),
        (T('Artérias e veias', 'Arteries and veins', 'Artères et veines'), T('Tubos e acessórios', 'Pipes and fittings', 'Tubes et accessoires')),
        (T('Válvulas do coração', 'Heart valves', 'Valves cardiaques'), T('Válvulas de retenção', 'Check valves', 'Clapets anti-retour')),
        (T('Tensão arterial', 'Blood pressure', 'Tension artérielle'), T('Pressão (manómetro)', 'Pressure (gauge)', 'Pression (manomètre)')),
        (T('Rins', 'Kidneys', 'Reins'), T('Filtros', 'Strainers / filters', 'Filtres')),
        (T('Esqueleto', 'Skeleton', 'Squelette'), T('Suportes', 'Supports', 'Supports')),
        (T('Sistema nervoso', 'Nervous system', 'Système nerveux'), T('Instrumentos e controlo', 'Instruments and control', 'Instruments et régulation')),
        (T('Colesterol a entupir', 'Cholesterol clogging', 'Cholestérol qui bouche'), T('Incrustações e sujidade', 'Scale and dirt', 'Tartre et dépôts')),
    ]
    b += tx(130, 18, T('CORPO HUMANO', 'HUMAN BODY', 'CORPS HUMAIN'), 10.5, 800, RED)
    b += tx(470, 18, T('INSTALAÇÃO DE TUBAGEM', 'PIPING SYSTEM', 'INSTALLATION DE TUYAUTERIE'), 10.5, 800, BLUE)
    for i, (a, c) in enumerate(pairs):
        y = 30 + i * 33
        b += rect(20, y, 220, 26, '#FBEAE6', '#FBEAE6', 0, 5) + tx(130, y + 17, a, 10, 600, NAVY)
        b += rect(360, y, 220, 26, LIGHT, LIGHT, 0, 5) + tx(470, y + 17, c, 10, 600, NAVY)
        b += f'<line x1="248" y1="{y+13}" x2="352" y2="{y+13}" stroke="{ORANGE}" stroke-width="1.6" marker-end="url(#ah)"/>'
    return svg(600, 30 + 8 * 33, b)


def verbos():
    b = ''
    vs = [
        (T('CONTER', 'CONTAIN', 'CONTENIR'), T('não deixar sair', 'keep it inside', 'ne rien laisser sortir')),
        (T('CONDUZIR', 'CONVEY', 'ACHEMINER'), T('caudal certo', 'right flow', 'bon débit')),
        (T('AGUENTAR-SE', 'HOLD UP', 'TENIR'), T('suportes', 'supports', 'supports')),
        (T('MEXER-SE', 'MOVE', 'BOUGER'), T('dilatação', 'expansion', 'dilatation')),
        (T('ESVAZIAR-SE', 'EMPTY', 'SE VIDANGER'), T('drenos e respiros', 'drains and vents', 'purges et évents')),
        (T('ISOLAR-SE', 'ISOLATE', 'S’ISOLER'), T('válvulas, flanges', 'valves, flanges', 'vannes, brides')),
        (T('SER VERIFICADA', 'BE VERIFIED', 'ÊTRE VÉRIFIÉE'), T('inspeção e teste', 'inspection and test', 'contrôle et épreuve')),
    ]
    w = 86
    for i, (v, s) in enumerate(vs):
        x = 4 + i * (w + 4)
        b += f'<circle cx="{x+w/2}" cy="38" r="30" fill="{NAVY if i % 2 == 0 else BLUE}"/>' + tx(x + w / 2, 45, str(i + 1), 22, 900, '#fff')
        b += tx(x + w / 2, 88, v, 9.6, 800, NAVY)
        b += tx(x + w / 2, 102, s, 8.4, 500, GREY)
    return svg(632, 110, b)


def golpe():
    b = ''
    b += pipe([(20, 70), (420, 70)], 16, '#C9D3E0')
    b += pipe([(20, 70), (420, 70)], 1, NAVY)
    b += f'<rect x="420" y="50" width="14" height="40" fill="{RED}"/>'
    b += tx(412, 22, T('válvula fecha\nde repente', 'valve slams\nshut', 'vanne fermée\nbrutalement'), 9, 800, RED, 'end')
    for k in range(5):
        x = 60 + k * 70
        b += flow(x, 70, x + 40, 70, 'ahb', BLUE, 3)
    b += f'<path d="M330,48 q20,22 0,44 M360,44 q24,26 0,52 M390,40 q28,30 0,60" fill="none" stroke="{ORANGE}" stroke-width="2.4"/>'
    b += tx(220, 118, T('A coluna de líquido em movimento "bate" na válvula: a pressão sobe de repente\ne a onda de choque corre pela linha — ouve-se como uma martelada.', 'The moving column of liquid "hits" the valve: pressure jumps suddenly\nand the shock wave runs back along the line — it sounds like a hammer blow.', 'La colonne de liquide en mouvement « frappe » la vanne : la pression monte d’un coup\net l’onde de choc parcourt la ligne — on l’entend comme un coup de marteau.'), 9.4, 600, NAVY)
    return svg(460, 145, b)


ALL = {k: v for k, v in dict(globals()).items() if callable(v) and k in (
    'energia', 'anatomia', 'bomba_arranjo', 'curva_bomba', 'acessorios', 'flange', 'valvulas', 'escolha_valvula',
    'estacao_controlo', 'malha', 'suportes', 'dilatacao', 'drenos', 'pid_simbolos', 'pid_exemplo', 'vapor', 'ar',
    'quimico', 'ciclo', 'analogia', 'verbos', 'golpe')}


def render(name, lang):
    global L
    L = lang
    return ALL[name]()
