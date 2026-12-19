"""Esquemas do manual de francês de obra (rótulos em francês, desenhos OrbeTech)."""
import math
from diag import svg, tx, pipe, flow, num, rect, NAVY, BLUE, ORANGE, RED, GREEN, GREY, PIPE, LIGHT, LINE

STEEL = '#C9D3E0'
STEEL2 = '#AEBBCC'


def dim(x1, y1, x2, y2, lab, off=0, size=10, c=NAVY, side='above'):
    """cota com setas nas duas pontas"""
    s = (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="1.1" marker-start="url(#ahn)" marker-end="url(#ahn)"/>')
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    dy = -5 if side == 'above' else 13
    return s + tx(mx, my + dy + off, lab, size, 700, c)


def butt_weld():
    b = tx(165, 18, 'PRÉPARATION DU JOINT (chanfrein en V)', 12, 800, NAVY)
    # paredes: tubo em corte, parede de 14 de espessura (escala x4)
    t, y0, gap, land = 56, 120, 12, 8
    xL = 165 - gap / 2
    xR = 165 + gap / 2
    run = (t - land) * math.tan(math.radians(37.5))
    left = f'M20,{y0} L{xL},{y0} L{xL},{y0 - land} L{xL - run},{y0 - t} L20,{y0 - t} Z'
    right = f'M310,{y0} L{xR},{y0} L{xR},{y0 - land} L{xR + run},{y0 - t} L310,{y0 - t} Z'
    b += f'<path d="{left}" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.5"/><path d="{right}" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.5"/>'
    b += tx(90, y0 - t / 2 + 4, 'paroi du tube', 10, 600, NAVY) + tx(270, y0 - t / 2 + 4, 'paroi du tube', 10, 600, NAVY)
    # ângulo
    b += f'<line x1="{xR}" y1="{y0 - land}" x2="{xR}" y2="{y0 - t - 22}" stroke="{GREY}" stroke-dasharray="3 3"/>'
    b += tx(xR + 34, y0 - t - 14, 'angle de chanfrein 37,5°', 10, 700, ORANGE, 'start')
    b += f'<path d="M{xR},{y0 - t - 6} Q{xR + 14},{y0 - t - 6} {xR + 22},{y0 - t + 2}" fill="none" stroke="{ORANGE}" stroke-width="1.4"/>'
    b += tx(165, y0 - t - 30, 'angle d\'ouverture 75°', 10, 700, ORANGE)
    # cotas
    b += dim(xL, y0 + 16, xR, y0 + 16, '', 0)
    b += tx(150, y0 + 36, 'écartement 2–3 mm', 10, 700, NAVY)
    b += f'<line x1="{xR}" y1="{y0 - land}" x2="{xR + 30}" y2="{y0 + 8}" stroke="{GREY}" stroke-width=".8"/>'
    b += tx(xR + 32, y0 + 17, 'talon 1–1,5 mm', 10, 700, NAVY, 'start')
    b += dim(28, y0, 28, y0 - t, '', 0)
    b += tx(20, y0 + 17, 'épaisseur (e)', 10, 700, NAVY, 'start')
    b += tx(20, y0 + 58, 'intérieur du tube (côté racine)  ·  gaz de protection envers sur l\'inox', 9.5, 500, GREY, 'start', True)
    # passes à direita
    ox = 390
    b += tx(ox + 150, 18, 'PASSES DE SOUDAGE (coupe)', 12, 800, NAVY)
    yb = 120
    L = f'M{ox},{yb} L{ox + 140},{yb} L{ox + 140},{yb - 8} L{ox + 108},{yb - 56} L{ox},{yb - 56} Z'
    R = f'M{ox + 300},{yb} L{ox + 160},{yb} L{ox + 160},{yb - 8} L{ox + 192},{yb - 56} L{ox + 300},{yb - 56} Z'
    b += f'<path d="{L}" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.5"/><path d="{R}" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.5"/>'
    cx = ox + 150
    # raiz
    b += f'<path d="M{cx - 12},{yb + 5} Q{cx},{yb + 10} {cx + 12},{yb + 5} L{cx + 12},{yb - 10} L{cx - 12},{yb - 10} Z" fill="#7FA7DB" stroke="{NAVY}" stroke-width="1"/>'
    b += f'<path d="M{cx - 22},{yb - 10} L{cx + 22},{yb - 10} L{cx + 28},{yb - 22} L{cx - 28},{yb - 22} Z" fill="#F2B37E" stroke="{NAVY}" stroke-width="1"/>'
    b += f'<path d="M{cx - 28},{yb - 22} L{cx + 28},{yb - 22} L{cx + 38},{yb - 38} L{cx - 38},{yb - 38} Z" fill="#E6E9EE" stroke="{NAVY}" stroke-width="1"/>'
    b += f'<path d="M{cx - 38},{yb - 38} L{cx + 38},{yb - 38} L{cx + 44},{yb - 50} L{cx - 44},{yb - 50} Z" fill="#E6E9EE" stroke="{NAVY}" stroke-width="1"/>'
    b += f'<path d="M{cx - 44},{yb - 50} L{cx + 44},{yb - 50} L{cx + 48},{yb - 56} Q{cx},{yb - 70} {cx - 48},{yb - 56} Z" fill="#9FD3B4" stroke="{NAVY}" stroke-width="1"/>'
    labs = [(yb + 2, '1  passe de racine', '#7FA7DB'), (yb - 16, '2  deuxième passe', '#F2B37E'), (yb - 36, '3–4  remplissage', '#C5CBD4'), (yb - 62, '5  passe de finition', '#5DB287')]
    for y, s, c in labs:
        b += f'<line x1="{cx + 20}" y1="{y}" x2="{ox + 318}" y2="{y}" stroke="{GREY}" stroke-width=".8"/>'
        b += f'<rect x="{ox + 320}" y="{y - 6}" width="10" height="10" rx="2" fill="{c}"/>' + tx(ox + 335, y + 3, s, 10, 700, NAVY, 'start')
    b += tx(cx, yb + 28, 'surépaisseur 1–3 mm  ·  pénétration à la racine 0,5–2 mm', 9.5, 500, GREY, 'middle', True)
    b += tx(cx, yb + 44, 'Valeurs typiques de formation. Le DMOS fait toujours foi.', 9.5, 700, RED)
    return svg(850, 190, b)


def pipe_dims():
    b = ''
    cx, cy, R, r = 95, 100, 70, 56
    b += f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.6"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff" stroke="{NAVY}" stroke-width="1.6"/>'
    b += dim(cx - R, cy + R + 14, cx + R, cy + R + 14, 'DE (diamètre extérieur)', 0, 10, NAVY, 'below')
    b += dim(cx - r, cy, cx + r, cy, 'DI', 0)
    b += f'<line x1="{cx}" y1="{cy - R}" x2="{cx}" y2="{cy - r}" stroke="{ORANGE}" stroke-width="2.4"/>'
    b += tx(cx + 8, cy - R + 10, 'épaisseur (e)', 10, 800, ORANGE, 'start')
    b += tx(cx, 16, 'Tube en coupe', 11.5, 800, NAVY)
    # tabela comparativa
    x = 205
    rows = [('', 'TUBE INDUSTRIEL (pipe)', 'TUBE ALIMENTAIRE / INSTRUMENT'),
            ('Désigné par', 'DN / NPS (pouces)', 'DE réel en mm ou en pouces'),
            ('Exemple', '2" NPS = DN 50', 'tube 53 x 1,5 (DIN) · DE 2"'),
            ('DE réel', '60,3 mm', '53,0 mm  /  50,8 mm'),
            ('Épaisseur', 'schedule : 10S, 40, 80', 'en mm : 1,2 · 1,5 · 2,0'),
            ('Liaisons', 'bout à bout, brides, filetage', 'orbital, clamps, raccords'),
            ('Usage', 'eau, vapeur, huile, gaz, air', 'lait, bière, pharma, NEP')]
    for i, row in enumerate(rows):
        y = 26 + i * 24
        fill = NAVY if i == 0 else ('#F4F6F9' if i % 2 else '#fff')
        b += f'<rect x="{x}" y="{y}" width="500" height="24" fill="{fill}" stroke="{LINE}"/>'
        for j, (cell, wd) in enumerate(zip(row, (120, 180, 200))):
            xx = x + (0, 120, 300)[j] + 8
            col = '#fff' if i == 0 else (NAVY if j == 0 else '#2C3442')
            b += tx(xx, y + 16, cell, 10, 800 if (i == 0 or j == 0) else 500, col, 'start')
    b += tx(455, 212, 'Attention : un tube industriel « 2 pouces » ne fait PAS 2 pouces : il fait 60,3 mm. Un tube alimentaire 2" fait bien 50,8 mm.', 10, 700, RED)
    return svg(720, 222, b)


def purge():
    b = ''
    y = 90
    b += f'<rect x="40" y="{y - 30}" width="600" height="60" rx="4" fill="{LIGHT}" stroke="{NAVY}" stroke-width="1.6"/>'
    b += f'<line x1="340" y1="{y - 34}" x2="340" y2="{y + 34}" stroke="{ORANGE}" stroke-width="5"/>'
    b += tx(340, y - 42, 'joint à souder (jeu fermé au ruban)', 10, 800, ORANGE)
    for x in (180, 500):
        b += f'<rect x="{x - 6}" y="{y - 28}" width="12" height="56" rx="3" fill="{BLUE}"/>'
    b += tx(180, y + 50, 'bouchon de purge', 10, 700, BLUE) + tx(500, y + 50, 'bouchon de purge', 10, 700, BLUE)
    for i in range(6):
        b += f'<circle cx="{220 + i * 48}" cy="{y + (i % 2) * 10 - 5}" r="4" fill="#9CC3F2"/>'
    b += tx(255, y + 4, 'l\'argon remplit le volume', 9.5, 600, NAVY)
    b += flow(60, y - 70, 175, y - 12, 'ahb', BLUE)
    b += rect(14, y - 104, 120, 30, '#fff', BLUE)
    b += tx(74, y - 84, 'ENTRÉE ARGON', 10, 800, BLUE)
    b += flow(505, y - 12, 600, y - 64, 'ah', ORANGE)
    b += rect(560, y - 104, 140, 30, '#fff', ORANGE)
    b += tx(630, y - 84, 'SORTIE / ÉVENT', 10, 800, ORANGE)
    b += rect(390, y - 108, 120, 32, '#fff', GREEN)
    b += tx(450, y - 87, 'oxymètre (O₂)', 10, 800, GREEN)
    b += f'<line x1="430" y1="{y - 76}" x2="430" y2="{y - 32}" stroke="{GREEN}" stroke-width="1.6" stroke-dasharray="4 3"/>'
    b += tx(340, y + 80, '« On inerte jusqu\'à moins de 50 ppm d\'O₂ (ou la valeur du DMOS), puis on soude. On garde le débit jusqu\'à la fin de la deuxième passe. »', 10, 600, NAVY, 'middle', True)
    return svg(720, 180, b)


def positions():
    b = ''
    data = [('PA (1G)', 'tube tournant, à plat', 'h', True), ('PC (2G)', 'tube vertical, soudure horizontale', 'v', False),
            ('PH (5G)', 'tube horizontal fixe, montante', 'h', False), ('H-L045 (6G)', 'tube fixe incliné à 45°', 'd', False)]
    for i, (code, lab, o, roll) in enumerate(data):
        cx = 90 + i * 180
        cy = 70
        if o == 'h':
            b += f'<rect x="{cx - 60}" y="{cy - 16}" width="120" height="32" rx="4" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.4"/>'
            b += f'<line x1="{cx}" y1="{cy - 18}" x2="{cx}" y2="{cy + 18}" stroke="{ORANGE}" stroke-width="4"/>'
        elif o == 'v':
            b += f'<rect x="{cx - 16}" y="{cy - 50}" width="32" height="100" rx="4" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.4"/>'
            b += f'<line x1="{cx - 18}" y1="{cy}" x2="{cx + 18}" y2="{cy}" stroke="{ORANGE}" stroke-width="4"/>'
        else:
            b += f'<g transform="rotate(-45 {cx} {cy})"><rect x="{cx - 60}" y="{cy - 16}" width="120" height="32" rx="4" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.4"/><line x1="{cx}" y1="{cy - 18}" x2="{cx}" y2="{cy + 18}" stroke="{ORANGE}" stroke-width="4"/></g>'
        if roll:
            b += f'<path d="M{cx - 30},{cy + 30} A34,12 0 0,0 {cx + 30},{cy + 30}" fill="none" stroke="{BLUE}" stroke-width="1.6" marker-end="url(#ahb)"/>'
        b += tx(cx, 140, code, 16, 900, NAVY) + tx(cx, 158, lab, 9.5, 600, GREY)
    b += tx(360, 182, 'Un soudeur qualifié H-L045 (6G) est en général qualifié toutes positions sur tube (vérifier le domaine de validité).', 10, 700, NAVY)
    return svg(720, 192, b)


def clock():
    b = ''
    cx, cy, R = 110, 100, 62
    b += f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.6"/><circle cx="{cx}" cy="{cy}" r="{R - 10}" fill="#fff" stroke="{NAVY}" stroke-width="1.2"/>'
    for h, s in ((12, 'midi / 12 h (en haut)'), (3, '3 h'), (6, '6 h (en bas)'), (9, '9 h')):
        a = math.radians(90 - h * 30)
        x, y = cx + R * math.cos(a), cy - R * math.sin(a)
        b += f'<circle cx="{x}" cy="{y}" r="6" fill="{ORANGE}"/>'
        lx, ly = cx + (R + 16) * math.cos(a), cy - (R + 16) * math.sin(a) + 4
        anc = 'middle' if h in (12, 6) else ('start' if h == 3 else 'end')
        if h == 6:
            ly += 6
        b += tx(lx, ly, s, 10, 700, NAVY, anc)
    b += tx(cx, cy + 4, 'vu dans le', 9, 600, GREY) + tx(cx, cy + 15, 'sens du fluide', 9, 600, GREY)
    x = 280
    lines = [('« Pointe à 12, 3, 6 et 9 heures. »', 'Pontear às 12, 3, 6 e 9 horas.'),
             ('« La soudure longitudinale est à 10 h. »', 'A costura está nas 10 horas.'),
             ('« Il y a un défaut à 4 heures. »', 'Há um defeito nas 4 horas.'),
             ('« Commence à 6 h et remonte des deux côtés. »', 'Começa nas 6 e sobe pelos dois lados.'),
             ('« Mets la vidange en bas, à 6 heures. »', 'Põe o dreno em baixo, nas 6.')]
    for i, (e, p) in enumerate(lines):
        y = 40 + i * 30
        b += tx(x, y, e, 11, 800, NAVY, 'start') + tx(x, y + 13, p, 9.5, 500, GREY, 'start', True)
    return svg(720, 190, b)


def ruler():
    b = ''
    x0, y0, inch = 40, 40, 300
    b += f'<rect x="{x0 - 10}" y="{y0}" width="{2 * inch + 20}" height="60" rx="4" fill="#FBE7A1" stroke="{NAVY}" stroke-width="1.4"/>'
    for i in range(0, 33):
        x = x0 + i * inch / 16
        h = 34 if i % 16 == 0 else 24 if i % 8 == 0 else 17 if i % 4 == 0 else 12 if i % 2 == 0 else 8
        b += f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{y0 + h}" stroke="{NAVY}" stroke-width="{1.6 if h > 20 else 1}"/>'
    b += tx(x0, y0 + 50, '0', 12, 900) + tx(x0 + inch, y0 + 50, '1"', 12, 900) + tx(x0 + 2 * inch, y0 + 50, '2"', 12, 900)
    labs = [(1, '1/16'), (2, '1/8'), (4, '1/4'), (6, '3/8'), (8, '1/2'), (12, '3/4')]
    for n, s in labs:
        x = x0 + n * inch / 16
        b += f'<line x1="{x}" y1="{y0 + 62}" x2="{x}" y2="{y0 + 78}" stroke="{ORANGE}" stroke-width="1.2"/>' + tx(x, y0 + 90, s, 10, 800, ORANGE)
    b += tx(360, 152, '1 pouce = 25,4 mm  ·  1 pied (1\') = 12 pouces = 304,8 mm', 11, 800, NAVY)
    return svg(720, 162, b)


def iso():
    """isométrico simples com as anotações em inglês"""
    b = ''
    c30, s30 = math.cos(math.radians(30)), math.sin(math.radians(30))

    def P(x, y, z):
        return (330 + (x - y) * c30, 220 - (x + y) * s30 - z)
    A = P(0, 0, 0); B = P(220, 0, 0); C = P(220, 0, 120); D = P(220, 160, 120); E = P(220, 160, 40)
    b += pipe([A, B, C, D, E], 5)
    # sentido do escoamento
    m = P(110, 0, 0)
    b += flow(m[0] - 20, m[1] + 11, m[0] + 20, m[1] - 12, 'ah', ORANGE, 2.6)
    b += tx(m[0] + 30, m[1] + 40, 'sens d\'écoulement', 9.5, 700, ORANGE)
    # norte
    n0 = (640, 60)
    b += f'<line x1="{n0[0]}" y1="{n0[1] + 34}" x2="{n0[0] + 26}" y2="{n0[1] + 19}" stroke="{NAVY}" stroke-width="2" marker-end="url(#ahn)"/>' + tx(n0[0] + 34, n0[1] + 16, 'N', 13, 900)
    b += tx(n0[0] + 6, n0[1] + 52, 'nord usine', 9.5, 700, NAVY)
    # soldaduras
    for p, lab in ((P(60, 0, 0), 'shop weld'), (P(220, 0, 60), 'FW-03 field weld')):
        b += f'<circle cx="{p[0]}" cy="{p[1]}" r="5" fill="#fff" stroke="{NAVY}" stroke-width="2"/>'
    p = P(60, 0, 0)
    b += tx(p[0] - 10, p[1] - 12, '● soudure atelier', 9.5, 700, NAVY, 'end')
    p = P(220, 0, 60)
    b += f'<rect x="{p[0] + 8}" y="{p[1] - 10}" width="54" height="18" fill="#fff" stroke="{RED}" stroke-width="1.6"/>' + tx(p[0] + 35, p[1] + 3, 'SC-03', 10, 800, RED)
    b += tx(p[0] + 68, p[1] + 3, 'soudure chantier', 9.5, 700, RED, 'start')
    # flange no fim
    e = E
    b += f'<line x1="{e[0] - 10}" y1="{e[1]}" x2="{e[0] + 10}" y2="{e[1]}" stroke="{NAVY}" stroke-width="3"/>'
    b += tx(e[0] + 16, e[1] + 4, 'bride sur tubulure de pompe', 9.5, 700, NAVY, 'start')
    # cota de elevação
    q = P(220, 160, 120)
    b += tx(q[0] + 10, q[1] - 10, 'COTE +4200 GI', 10, 800, BLUE, 'start')
    # suporte
    s = P(150, 0, 0)
    b += f'<line x1="{s[0]}" y1="{s[1] + 4}" x2="{s[0]}" y2="{s[1] + 22}" stroke="{GREEN}" stroke-width="3"/><line x1="{s[0] - 9}" y1="{s[1] + 22}" x2="{s[0] + 9}" y2="{s[1] + 22}" stroke="{GREEN}" stroke-width="3"/>'
    b += tx(s[0] + 12, s[1] + 30, 'S-114 (support)', 9.5, 700, GREEN, 'start')
    # item BOM
    bb = P(220, 0, 120)
    b += f'<circle cx="{bb[0] + 24}" cy="{bb[1] - 6}" r="10" fill="#fff" stroke="{NAVY}" stroke-width="1.4"/>' + tx(bb[0] + 24, bb[1] - 2, '4', 10, 800)
    b += tx(bb[0] + 38, bb[1] - 2, 'repère 4 (coude 90° GR)', 9.5, 600, NAVY, 'start')
    # cota de comprimento
    a1, a2 = P(0, 0, 0), P(220, 0, 0)
    b += f'<line x1="{a1[0] - 14}" y1="{a1[1] - 8}" x2="{a2[0] - 14}" y2="{a2[1] - 8}" stroke="{NAVY}" stroke-width="1" marker-start="url(#ahn)" marker-end="url(#ahn)"/>'
    b += tx((a1[0] + a2[0]) / 2 - 30, (a1[1] + a2[1]) / 2 - 16, '3450', 10, 800)
    # caixa de título
    b += rect(20, 22, 200, 58, '#fff', NAVY, 1.2, 2)
    b += tx(28, 40, 'LIGNE 2"-EP-3021-B1', 10, 800, NAVY, 'start') + tx(28, 56, 'Inox 316L  ·  Sch 10S  ·  IND. C', 9.5, 600, GREY, 'start')
    b += tx(28, 72, 'SPOOL 3021-02', 9.5, 700, ORANGE, 'start')
    return svg(720, 280, b)


def clamp():
    b = ''
    y = 80
    b += f'<rect x="40" y="{y - 30}" width="250" height="60" fill="{LIGHT}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<rect x="430" y="{y - 30}" width="250" height="60" fill="{LIGHT}" stroke="{NAVY}" stroke-width="1.4"/>'
    for x, d in ((290, 1), (430, -1)):
        x2 = x + d * 60
        b += f'<path d="M{x},{y - 30} L{x2},{y - 30} L{x2},{y - 48} L{x + d * 30},{y - 48} Z" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.4"/>'
        b += f'<path d="M{x},{y + 30} L{x2},{y + 30} L{x2},{y + 48} L{x + d * 30},{y + 48} Z" fill="{STEEL}" stroke="{NAVY}" stroke-width="1.4"/>'
    b += f'<rect x="350" y="{y - 48}" width="20" height="96" fill="#2A2F37"/>'
    b += f'<path d="M318,{y - 50} L402,{y - 50} L410,{y - 62} L310,{y - 62} Z" fill="{ORANGE}" opacity=".9"/>'
    b += f'<path d="M318,{y + 50} L402,{y + 50} L410,{y + 62} L310,{y + 62} Z" fill="{ORANGE}" opacity=".9"/>'
    b += tx(360, y - 70, 'collier clamp (serré à la main)', 10, 800, ORANGE)
    b += tx(360, y + 82, 'joint de clamp (EPDM / PTFE)', 10, 800, NAVY)
    b += f'<line x1="360" y1="{y + 50}" x2="360" y2="{y + 72}" stroke="{NAVY}" stroke-width="1"/>'
    b += tx(255, y + 70, 'férule (soudée au tube)', 10, 700, NAVY, 'end')
    b += tx(160, y + 4, 'tube  53 x 1,5', 10, 700, NAVY) + tx(560, y + 4, 'tube  53 x 1,5', 10, 700, NAVY)
    b += tx(160, y - 40, 'soudure orbitale bout à bout →', 9.5, 600, GREY)
    return svg(720, 170, b)
