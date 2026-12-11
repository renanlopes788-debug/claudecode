"""Normalização do texto para leitura em voz alta (EN/FR): unidades, símbolos, siglas e frações."""
import re
from num2words import num2words

SPELL = {
 'en': ['EN', 'OD', 'ID', 'SO', 'SW', 'BW', 'RF', 'FF', 'UT', 'PT', 'MT', 'VT', 'RT', 'QC', 'ITP', 'BOP', 'FOT', 'FOB', 'TOP?',
        'ERW', 'SAW', 'API', 'NPT', 'BSP', 'PPE', 'NDT', 'WPS', 'WPB', 'PED', 'EU', 'DN', 'PN', 'NPS', 'WN', 'FW', 'BOM', 'EL', 'ISO?', 'DEG', 'TUB'],
 'fr': ['EN', 'DE', 'DI', 'SO', 'SW', 'BW', 'RF', 'FF', 'UT', 'PT', 'MT', 'VT', 'RT', 'CQ', 'PIE', 'BOP', 'FOT', 'FOB',
        'ERW', 'SAW', 'API', 'NPT', 'BSP', 'EPI', 'CND', 'DMOS', 'WPB', 'DESP', 'UE', 'DN', 'PN', 'NPS', 'WN', 'FW', 'BOM', 'EL', 'DEG', 'TUB'],
}
W = {
 'en': dict(inch='inch', inches='inches', mm='millimetres', cm='centimetres', m='metres', km='kilometres', kg='kilograms', t='tonnes',
            min='minutes', h='hours', s='seconds', degC='degrees Celsius', deg='degrees', times='times', div='divided by', eq='equals',
            plus='plus', minus='minus', approx='approximately', pm='plus or minus', le='less than or equal to', ge='greater than or equal to',
            sqrt='the square root of', sq='squared', then='then', and_='and', or_='or', of='of', theta='theta',
            sin='sine', cos='cosine', tan='tangent', asin='inverse sine', acos='inverse cosine', atan='inverse tangent',
            sch='schedule', lr='long-radius', sr='short-radius', grade='grade', cls='class', no='number', eg='for example', ie='that is',
            module='module', lesson='lesson', copy='copyright', cl='centreline', pct='percent', bar='bar', mpa='megapascals'),
 'fr': dict(inch='pouce', inches='pouces', mm='millimètres', cm='centimètres', m='mètres', km='kilomètres', kg='kilos', t='tonnes',
            min='minutes', h='heures', s='secondes', degC='degrés Celsius', deg='degrés', times='fois', div='divisé par', eq='égale',
            plus='plus', minus='moins', approx='environ', pm='plus ou moins', le='inférieur ou égal à', ge='supérieur ou égal à',
            sqrt='racine carrée de', sq='au carré', then='puis', and_='et', or_='ou', of='de', theta='thêta',
            sin='sinus', cos='cosinus', tan='tangente', asin='arc sinus', acos='arc cosinus', atan='arc tangente',
            sch='schedule', lr='grand rayon', sr='petit rayon', grade='grade', cls='classe', no='numéro', eg='par exemple', ie="c'est-à-dire",
            module='module', lesson='cours', copy='copyright', cl='axe', pct='pour cent', bar='bars', mpa='mégapascals'),
}
VULG = {'½': (1, 2), '¼': (1, 4), '¾': (3, 4), '⅛': (1, 8), '⅜': (3, 8), '⅝': (5, 8), '⅞': (7, 8), '⅓': (1, 3), '⅔': (2, 3)}

def frac_words(n, d, lang):
    if lang == 'en':
        if d == 2: return 'one half' if n == 1 else f'{num2words(n)} halves'
        if d == 4: return f'{num2words(n)} quarter' + ('s' if n > 1 else '')
        den = num2words(d, to='ordinal')
        return f'{num2words(n)} {den}' + ('s' if n > 1 else '')
    else:
        if d == 2: return 'un demi'
        if d == 3: return f'{num2words(n, lang="fr")} tiers'
        if d == 4: return f'{num2words(n, lang="fr")} quart' + ('s' if n > 1 else '')
        den = num2words(d, lang='fr', to='ordinal')
        return f'{num2words(n, lang="fr")} {den}' + ('s' if n > 1 else '')

def norm(t, lang):
    w = W[lang]
    t = t.replace(' ', ' ').replace(' ', ' ').replace('’', "'")
    t = re.sub(r'[★✓●▲■]', '', t)
    t = t.replace('℄', w['cl']).replace('©', w['copy']).replace('&', ' ' + w['and_'] + ' ')
    # códigos de vídeo-aula
    t = re.sub(r'\bTUB-M(\d+)-A0?(\d+)', lambda m: f"{w['module']} {m.group(1)}, {w['lesson']} {m.group(2)}", t)
    t = re.sub(r'\b(?:to|à) A0?(\d+)\b', lambda m: m.group(0).split()[0] + f" {w['lesson']} {m.group(1)}", t)
    # milhares com espaço: 1 480 000 -> 1480000
    for _ in range(3): t = re.sub(r'(\d) (\d{3})(?!\d)', r'\1\2', t)
    # polegadas e frações
    def inch(m):
        whole, vul, fr = m.group(1), m.group(2), m.group(3)
        parts = []
        if whole: parts.append(whole)
        if vul: parts.append(frac_words(*VULG[vul], lang))
        if fr:
            a, b = fr.split('/'); parts.append(frac_words(int(a), int(b), lang))
        val = f" {w['and_']} ".join(parts)
        plural = bool(whole) and (whole != '1' or len(parts) > 1)
        return ' ' + val + ' ' + (w['inches'] if plural else w['inch']) + ' '
    t = re.sub(r'(\d+)?\s?([½¼¾⅛⅜⅝⅞⅓⅔])?\s?(\d+/(?:2|4|8|16|32|64))?"', lambda m: inch(m) if (m.group(1) or m.group(2) or m.group(3)) else m.group(0), t)
    t = re.sub(r'(\d+)\s?([½¼¾⅛⅜⅝⅞⅓⅔])', lambda m: f"{m.group(1)} {w['and_']} {frac_words(*VULG[m.group(2)], lang)}", t)
    t = re.sub(r'([½¼¾⅛⅜⅝⅞⅓⅔])', lambda m: frac_words(*VULG[m.group(1)], lang), t)
    t = re.sub(r'\b(\d+) (\d{1,2})/(2|4|8|16|32|64)\b', lambda m: f"{m.group(1)} {w['and_']} {frac_words(int(m.group(2)), int(m.group(3)), lang)}", t)
    t = re.sub(r'\b(\d{1,2})/(2|3|4|8|16|32|64)\b', lambda m: frac_words(int(m.group(1)), int(m.group(2)), lang), t)
    t = re.sub(r'\b(\d+)/(\d{4})\b', lambda m: f"{m.group(1)} {w['of']} {m.group(2)}", t)
    t = t.replace('"', '').replace('“', '').replace('”', '').replace('«', '').replace('»', '')
    # trigonometria
    for f in ('sin', 'cos', 'tan'):
        t = re.sub(rf'\b{f}⁻¹\s?', w['a' + f] + ' ', t)
        t = re.sub(rf'\b{f}\b', w[f], t)
    t = t.replace('θ', w['theta']).replace('⁻¹', '')
    t = re.sub(r'√\s?', w['sqrt'] + ' ', t)
    t = re.sub(r'(\w|\))²', r'\1 ' + w['sq'], t)
    # unidades depois de números
    U = [('°C', w['degC']), ('°', w['deg']), ('mm', w['mm']), ('cm', w['cm']), ('km', w['km']), ('kg', w['kg']), ('MPa', w['mpa']),
         ('min', w['min']), ('m', w['m']), ('h', w['h']), ('s', w['s']), ('t', w['t'])]
    for u, word in U:
        t = re.sub(rf'(\d)\s?{re.escape(u)}(?![\w°])', rf'\1 {word}', t)
    t = re.sub(r'°', ' ' + w['deg'], t)
    # operadores
    t = re.sub(r'\s?×\s?', f" {w['times']} ", t)
    t = re.sub(r'\s?÷\s?', f" {w['div']} ", t)
    t = re.sub(r'\s?≈\s?', f" {w['approx']} ", t)
    t = re.sub(r'\s?±\s?', f" {w['pm']} ", t)
    t = re.sub(r'\s?≤\s?', f" {w['le']} ", t)
    t = re.sub(r'\s?≥\s?', f" {w['ge']} ", t)
    t = re.sub(r'\s?→\s?', f", {w['then']} ", t)
    t = re.sub(r'(?<=[\w)])\s?=\s?(?=[\w(√-])', f" {w['eq']} ", t)
    t = re.sub(r'\s=\s', f" {w['eq']} ", t)
    t = re.sub(r'(?<=[\d)])\s?\+\s?(?=[\d(])', f" {w['plus']} ", t)
    t = re.sub(r'(?<=[\d)])\s?[−-]\s(?=[\d(])', f" {w['minus']} ", t)
    t = re.sub(r'(?<=[\d)])\s?−\s?(?=[\d(])', f" {w['minus']} ", t)
    t = re.sub(r'(\d)\s?[–-]\s?(\d)', rf"\1 {'to' if lang == 'en' else 'à'} \2", t)
    t = re.sub(r'(\d)\s?%', rf"\1 {w['pct']}", t)
    t = t.replace('−', ' ' + w['minus'] + ' ').replace('+', ' ' + w['plus'] + ' ')
    # abreviaturas
    t = re.sub(r'\bSCH\b', w['sch'], t)
    t = re.sub(r'\bSMLS\b', 'seamless' if lang == 'en' else 'sans soudure', t)
    t = re.sub(r'\bLR\b', w['lr'], t); t = re.sub(r'\bSR\b', w['sr'], t)
    t = re.sub(r'\bGr\.\s?', w['grade'] + ' ', t); t = re.sub(r'\bCl\.\s?', w['cls'] + ' ', t)
    t = re.sub(r'\bNo\.\s?(?=\d)', w['no'] + ' ', t); t = re.sub(r'\bn°\s?', w['no'] + ' ', t)
    t = re.sub(r'\b[Ee]\.g\.\s?', w['eg'] + ' ', t); t = re.sub(r'\bi\.e\.\s?', w['ie'] + ' ', t)
    t = re.sub(r'\bp\. ex\.\s?', w['eg'] + ' ', t)
    t = re.sub(r'\bMod\.:', 'Module:', t); t = re.sub(r'\bMin:', 'Minutes:', t)
    t = re.sub(r'\bShop h:', 'Workshop hours:', t); t = re.sub(r'\bAtel\. h:', "Heures d'atelier:", t)
    t = re.sub(r'\bM(\d|1[0-2])\b', lambda m: f"{w['module']} {m.group(1)}", t)
    t = re.sub(r'\b(DN|PN|NPS|EL)(\d)', r'\1 \2', t)
    t = re.sub(r'\b(\d+)(L|D)\b', r'\1 \2', t)
    t = re.sub(r'\b([A-Z])-(\d)', r'\1 \2', t)
    # siglas soletradas
    for s in SPELL[lang]:
        if s.endswith('?'): continue
        t = re.sub(rf'\b{s}\b', ' '.join(s), t)
    t = re.sub(r'\b(SHIFT|TOP|CHAUD|STOP)\b', lambda m: m.group(1).lower(), t)
    t = re.sub(r'\(\s?=\s?', '(' + w['eq'] + ' ', t)
    t = re.sub(r'\s?=\s?(?=[,)]|$)', ' ' + w['eq'], t)
    t = re.sub(r'\bmm\b', w['mm'], t)
    t = re.sub(rf"\b({w['sin']}|{w['cos']}|{w['tan']})\(", r'\1 (', t)
    t = re.sub(r'\s/\s', f" {w['or_']} ", t)
    if lang == 'en':
        t = re.sub(r'(\d) inches (?=[a-z])', r'\1-inch ', t)
        SING = {'metres': 'metre', 'millimetres': 'millimetre', 'kilograms': 'kilogram', 'minutes': 'minute', 'hours': 'hour',
                'degrees': 'degree', 'seconds': 'second', 'tonnes': 'tonne', 'centimetres': 'centimetre'}
        t = re.sub(r'(?<![\d.,])\b1 (' + '|'.join(SING) + r')\b', lambda m: '1 ' + SING[m.group(1)], t)
    else:
        SING = {'mètres': 'mètre', 'millimètres': 'millimètre', 'kilos': 'kilo', 'minutes': 'minute', 'heures': 'heure',
                'degrés': 'degré', 'secondes': 'seconde', 'tonnes': 'tonne', 'centimètres': 'centimètre', 'bars': 'bar'}
        t = re.sub(r'(?<![\d.,])\b([01](?:,\d+)?) (' + '|'.join(SING) + r')\b', lambda m: m.group(1) + ' ' + SING[m.group(2)], t)
    # pontuação
    t = t.replace(' · ', ', ').replace('·', ', ').replace('…', '...')
    t = re.sub(r'\s—\s|—', ', ', t).replace(' – ', ', ')
    t = re.sub(r'(?<=\w)/(?=[A-Za-zÀ-ÿ])', f" {w['or_']} ", t)
    t = re.sub(r'\s+', ' ', t)
    t = re.sub(r'\s+([,.;:!?])', r'\1', t)
    t = re.sub(r',\s*,', ',', t)
    t = re.sub(r'([.:;]),', r'\1', t)
    t = re.sub(r'\(\s*\)', '', t)
    t = re.sub(r'\s+\)', ')', t); t = re.sub(r'\(\s+', '(', t)
    t = re.sub(r'\b(modules?) (?:du |de )?module\b', r'\1', t, flags=re.I)
    t = re.sub(r'\bFig\. ', 'Figure ' if lang == 'en' else 'Figure ', t)
    t = re.sub(r'\b3 D\b', '3D', t)
    t = re.sub(r"\b([lLdDjJnNsScCmMtT]|qu|Qu|jusqu|lorsqu|puisqu)' (?=\w)", r"\1'", t)
    return t.strip()
