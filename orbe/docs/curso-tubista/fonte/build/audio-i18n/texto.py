"""Converte manual.<lang>.html em texto para leitura em voz alta, dividido por capítulos.
Uso: python3 texto.py en|fr  -> escreve capitulos.<lang>.json"""
import re, sys, json, os
from bs4 import BeautifulSoup, NavigableString, Tag

LANG = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', f'manual.{LANG}.html')
L = {
 'en': dict(intro='Introduction', module='Module', annex='Annex', fig='Figure', lesson='Lesson', minutes='minutes',
            lessons_h='Video lessons on the OrbeTech platform', level='Level', ex='Exercise', basic='basic', inter='intermediate',
            adv='advanced', credits_note='The full list of photographs and their sources is printed in the manual.',
            end='End of chapter.', book="Pipefitter's Manual", annexes='Annexes', example='Example', cont='continued'),
 'fr': dict(intro='Introduction', module='Module', annex='Annexe', fig='Figure', lesson='Cours', minutes='minutes',
            lessons_h='Vidéos de cours sur la plateforme OrbeTech', level='Niveau', ex='Exercice', basic='niveau de base', inter='niveau intermédiaire',
            adv='niveau avancé', credits_note='La liste complète des photographies et de leurs sources figure dans le manuel imprimé.',
            end='Fin du chapitre.', book='Manuel du Tuyauteur', annexes='Annexes', example='Exemple', cont='suite'),
}[LANG]

def clean(t):
    t = t.replace(' ', ' ').replace(' ', ' ').replace(' ', ' ')
    t = re.sub(r'\s+', ' ', t).strip()
    t = re.sub(r'\s+([,.;:!?)])', lambda m: m.group(1) if LANG == 'en' or m.group(1) in ',.)' else ' ' + m.group(1), t)
    t = re.sub(r'\(\s+', '(', t)
    return t

def text(el):
    if el is None: return ''
    return clean(el.get_text(' '))

def sent(t):
    t = clean(t)
    if t and t[-1] not in '.!?:;…':
        t += '.'
    return t

class Ch:
    def __init__(self, key, title):
        self.key, self.title, self.blocks = key, title, []
    def add(self, kind, t):
        t = clean(t)
        if t and re.search(r'\w', t): self.blocks.append([kind, t])

def table(ch, tb):
    rows = tb.find_all('tr')
    if not rows: return
    hdr = [text(c) for c in rows[0].find_all(['th'])]
    body = rows[1:] if hdr else rows
    for r in body:
        cells = [text(c) for c in r.find_all(['td', 'th'])]
        if not any(cells): continue
        cells = ['' if c in ('—', '-', '–') else c for c in cells]
        if hdr and len(hdr) == len(cells) and len(cells) > 2:
            out = [f'{h}: {c}' if h else c for h, c in zip(hdr, cells) if c]
            ch.add('p', sent(', '.join(x for x in out if x)))
        else:
            cs = [c for c in cells if c]
            if len(cs) == 2: ch.add('p', sent(f'{cs[0]}: {cs[1]}'))
            else: ch.add('p', sent(', '.join(cs)))

def walk(ch, el):
    for c in el.children:
        if isinstance(c, NavigableString):
            t = clean(str(c))
            if t: ch.add('p', t)
            continue
        if not isinstance(c, Tag): continue
        cls = c.get('class', [])
        if c.name in ('style', 'script', 'svg', 'img') or set(cls) & {'foot', 'kicker', 'ghost', 'line-in', 'logo', 'bg'}:
            continue
        if c.name == 'div' and c.find(class_='line-in'):
            continue
        if 'lvlnum' in cls:
            continue
        if 'mods' in cls:
            for li in c.find_all('li'):
                b = li.find('b'); e = li.find(class_='e')
                bt = text(b); et = text(e) if e else ''
                if b: b.extract()
                if e: e.extract()
                et = re.sub(r'\s*·\s*0 h.*$', '', et)
                ch.add('li', f"{L['module']} {bt[1:]}: {text(li)}, {sent(et)}")
            continue
        if 'aulas' in cls:
            i = 0
            for li in c.find_all('li'):
                sp = li.find_all('span')
                if 'tot' in (li.get('class') or []) or len(sp) < 3: continue
                i += 1
                mins = re.sub(r'\D', '', text(sp[2]))
                ch.add('li', f"{L['lesson']} {i}. {sent(text(sp[1]))[:-1]}, {mins} {L['minutes']}.")
            continue
        if c.name == 'p' and '★' in c.get_text():
            continue
        if 'code' in cls:
            sm = c.find('small')
            if sm: sm.extract()
            h1 = c.find_next('h1'); title = text(h1); h1.extract()
            ch.add('h1', f"{L['module']} {text(c)[1:]}: {sent(title)}")
            continue
        if c.name == 'h1': ch.add('h1', sent(text(c)))
        elif c.name in ('h2', 'h3'): ch.add('h2', sent(text(c)))
        elif c.name == 'p': ch.add('p', sent(text(c)))
        elif c.name == 'table': table(ch, c)
        elif c.name in ('ul', 'ol'):
            for i, li in enumerate(c.find_all('li', recursive=False), 1):
                pre = f'{i}. ' if c.name == 'ol' else ''
                ch.add('li', sent(pre + text(li)))
        elif c.name == 'figure':
            cap = c.find('figcaption')
            if cap:
                t = text(cap)
                t = re.sub(r'^Fig\.\s*(\d+)\s*—\s*', lambda m: f"{L['fig']} {m.group(1)}. ", t)
                ch.add('fig', sent(t))
        elif 'box' in cls:
            lab = c.find(class_='lab'); lt = text(lab).replace('→', '').strip() if lab else ''
            if lab: lab.extract()
            ch.add('box', sent((lt + ': ' if lt else '') + text(c)))
        elif 'steps7' in cls:
            for d in c.find_all('div', recursive=False):
                n = d.find('i'); nt = text(n) if n else ''
                if n: n.extract()
                ch.add('li', sent((nt + '. ' if nt else '') + text(d)))
        elif 'q' in cls and c.find(class_='h'):
            h = c.find(class_='h'); st = h.find(class_='st'); stars = len(text(st)) if st else 0
            num = text(h.find('span')).split('·')[-1].strip()
            lev = {1: L['basic'], 2: L['inter'], 3: L['adv']}.get(stars, '')
            h.extract()
            ch.add('li', f"{L['ex']} {num}, {lev}. " + sent(text(c)))
        elif 'ex' in cls:
            pill = c.find(class_='pill'); pt = text(pill) if pill else L['example']
            if pill: pill.extract()
            lines = [clean(x) for x in re.split(r'<br\s*/?>', str(c))]
            lines = [sent(BeautifulSoup(x, 'html.parser').get_text(' ')) for x in lines]
            ch.add('box', pt + ': ' + ' '.join(x for x in lines if re.search(r'\w', x)))
        elif 'next' in cls:
            for d in c.find_all('div', recursive=False):
                b = d.find('b'); bt = text(b) if b else ''
                if b: b.extract()
                ch.add('li', sent(bt + ': ' + text(d)))
        elif 'chips' in cls:
            ch.add('p', sent('. '.join(text(x) for x in c.find_all(class_='chip'))))
        elif 'aulas' in cls:
            ch.add('h2', sent(L['lessons_h']))
            for i, li in enumerate(c.find_all('li', class_=lambda x: x != 'tot'), 1):
                sp = li.find_all('span')
                if len(sp) >= 3 and 'tot' not in (li.get('class') or []):
                    mins = re.sub(r'\D', '', text(sp[2]))
                    ch.add('li', f"{L['lesson']} {i}. {sent(text(sp[1]))[:-1]}, {mins} {L['minutes']}.")
        elif 'code' in cls:
            sm = c.find('small'); st = text(sm) if sm else ''
            if sm: sm.extract()
            ch.add('p', sent(f"{L['module']} {text(c)[1:]}") )
            if st: ch.add('p', sent(st.title() if LANG == 'en' else st.capitalize()))
        elif 'formula' in cls:
            ch.add('box', sent(text(c)))
        elif 'ofi' in cls:
            b = c.find('b'); bt = text(b) if b else ''
            if b: b.extract()
            ch.add('box', sent(bt) + ' ' + sent(text(c)))
        elif c.name == 'div' and set(cls) & {'card'}:
            walk(ch, c)
        else:
            walk(ch, c)

soup = BeautifulSoup(open(SRC, encoding='utf-8').read(), 'html.parser')
secs = soup.find_all('section', class_='page')
chapters = []; cur = None; pending = []
def newch(key, title):
    global cur
    cur = Ch(key, title); chapters.append(cur)
for s in secs:
    cls = s.get('class', [])
    if 'cover' in cls and cur is None:
        newch('00', L['intro']); walk(cur, s); continue
    if 'cover' in cls:  # contracapa
        walk(cur, s); continue
    k = s.get('data-k', '')
    if k in ('Contents', 'Table des matières', 'Sommaire'):
        continue
    if s.get('data-niv'):
        pend = Ch('', ''); walk(pend, s); pending = pend.blocks; continue
    if s.get('data-open'):
        mid = s['data-open']; title = text(s.find('h1'))
        newch(mid, f"{L['module']} {mid[1:]} — {title}")
        cur.blocks += pending; pending = []
        walk(cur, s); continue
    anx = s.get('data-anx')
    if anx:
        letter = anx.split()[0]
        if letter in ('A', 'B', 'C', 'D'):
            newch('X' + letter, text(s.find('h1')))
        if letter == 'E':
            h1 = s.find('h1'); cur.add('h1', sent(text(h1)))
            p = s.find('p'); cur.add('p', sent(text(p))); cur.add('p', L['credits_note']); continue
    if s.get('data-g') and not anx:
        h1 = s.find('h1')
        if h1: h1.extract()  # "(continued)"
    walk(cur, s)

json.dump([dict(key=c.key, title=c.title, blocks=c.blocks) for c in chapters],
          open(os.path.join(HERE, f'capitulos.{LANG}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
for c in chapters:
    print(c.key, c.title, len(c.blocks), sum(len(b[1].split()) for b in c.blocks))
