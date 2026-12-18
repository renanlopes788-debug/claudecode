#!/usr/bin/env python3
"""Guia OrbeTech «Como funciona uma linha de tubagem»: pages-<lang>/*.html -> guia.<lang>.html.
PDF: NODE_PATH=$(npm root -g) node ../build/render.js ../../<saída>.pdf ../guia-linhas/guia.<lang>.html"""
import os, re, glob, html, sys
import diag

HERE = os.path.dirname(os.path.abspath(__file__))
LANG = sys.argv[1] if len(sys.argv) > 1 else 'pt'
T = {
    'pt': dict(school='Escola de Tubagens', foot='Guia do Mentor · Como funciona uma linha de tubagem', fig='Fig.', html_lang='pt-PT', title='Como funciona uma linha de tubagem — OrbeTech', part='Parte', chap='Capítulo'),
    'en': dict(school='School of Piping', foot='Mentor’s Guide · How a piping line works', fig='Fig.', html_lang='en-GB', title='How a piping line works — OrbeTech', part='Part', chap='Chapter'),
    'fr': dict(school='École de tuyauterie', foot='Guide du mentor · Comment fonctionne une ligne de tuyauterie', fig='Fig.', html_lang='fr-FR', title='Comment fonctionne une ligne de tuyauterie — OrbeTech', part='Partie', chap='Chapitre'),
}[LANG]
LOGO = ('<div class="logo"><svg viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FB6F5"/>'
        '<stop offset=".45" stop-color="#3A7FD5"/><stop offset="1" stop-color="#173F86"/></linearGradient></defs><circle cx="32" cy="32" r="27" fill="none" '
        'stroke="url(#lg)" stroke-width="5"/><circle cx="32" cy="32" r="9" fill="#E8792B"/></svg><div>OrbeTech<span class="t2">' + T['school'] + '</span></div></div>')

src = ''
for f in sorted(glob.glob(os.path.join(HERE, f'pages-{LANG}', '*.html'))):
    src += open(f, encoding='utf-8').read() + '\n'
src = re.sub(r'\{\{D:(\w+)\}\}', lambda m: diag.render(m.group(1), LANG), src)
pages = re.findall(r'<section class="page[^"]*"[^>]*>.*?</section>', src, flags=re.S)
out, toc, nfig = [], [], 0
for i, p in enumerate(pages, 1):
    head = re.match(r'<section[^>]*>', p).group(0)
    attrs = dict(re.findall(r'data-(\w+)="([^"]*)"', head))
    cls = re.search(r'class="([^"]*)"', head).group(1)
    if 'cap' in attrs:
        toc.append(('cap', attrs['cap'], i))
    if 'parte' in attrs:
        toc.append(('parte', attrs['parte'], i))
    def fnum(_):
        global nfig
        nfig += 1
        return f'<b>{T["fig"]} {nfig}</b>'
    p = re.sub(r'<b>Fig\. #</b>', fnum, p)
    if 'full' not in cls and 'part' not in cls and not attrs.get('plain'):
        ins = f'<div class="kicker">{html.escape(html.unescape(attrs.get("k", "")))}</div>' + (f'<div class="ghost">{attrs["g"]}</div>' if attrs.get('g') else '')
        p = p.replace(head, head + ins, 1)
        foot = f'<div class="foot"><span><b>OrbeTech</b> · {T["foot"]}</span><span class="pn">{i:02d}</span></div>'
        p = p[:-len('</section>')] + foot + '</section>'
    out.append(p)


def toc_html():
    rows = ''
    for kind, v, pg in toc:
        if kind == 'parte':
            n, t = v.split('|', 1)
            rows += f'<tr><td colspan="2" style="background:#fff;padding-top:3.4mm;border:none"><span class="pill o">{T["part"]} {n}</span> <b style="color:var(--navy);font-size:10.5pt">{html.escape(html.unescape(t))}</b></td><td class="n" style="background:#fff;border:none"><b>{pg:02d}</b></td></tr>'
        else:
            n, t = v.split('|', 1)
            rows += f'<tr><td style="width:12mm"><b style="color:var(--blue)">{n}</b></td><td>{html.escape(html.unescape(t))}</td><td class="n"><b>{pg:02d}</b></td></tr>'
    return f'<table class="t toc" style="font-size:9.6pt">{rows}</table>'


body = '\n'.join(out).replace('{{TOC}}', toc_html()).replace('{{LOGO}}', LOGO)
doc = (f'<!doctype html><html lang="{T["html_lang"]}"><head><meta charset="utf-8"><title>{T["title"]}</title>'
       f'<link rel="stylesheet" href="../build/style.css"><link rel="stylesheet" href="guia.css"></head><body>{body}</body></html>')
open(os.path.join(HERE, f'guia.{LANG}.html'), 'w', encoding='utf-8').write(doc)
print(LANG, 'páginas:', len(out), 'figuras:', nfig)
