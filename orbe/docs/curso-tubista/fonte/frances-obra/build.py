#!/usr/bin/env python3
"""Manual OrbeTech «Francês de obra para tubistas» (PT-PT + FR).
pages/*.html -> manual.html ; PDF: NODE_PATH=$(npm root -g) node render.cjs manual.html <saída>.pdf
Marcadores: {{V:chave}} tabela de vocabulário (vocab_fr.py) · {{D:nome}} esquema em francês (diag do guia ou diag3.py)
{{GLOSS:n/N}} parte n de N do glossário automático · {{TOC}} · {{LOGO}}"""
import os, re, glob, html, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'guia-linhas'))
import diag, diag3 as diag2, vocab_fr as vocab

LOGO = ('<div class="logo"><svg viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FB6F5"/>'
        '<stop offset=".45" stop-color="#3A7FD5"/><stop offset="1" stop-color="#173F86"/></linearGradient></defs><circle cx="32" cy="32" r="27" fill="none" '
        'stroke="url(#lg)" stroke-width="5"/><circle cx="32" cy="32" r="9" fill="#E8792B"/></svg><div>OrbeTech<span class="t2">Escola de Tubagens</span></div></div>')
FOOT = 'Francês de obra para tubistas · Aço carbono e inox'


def D(name):
    if hasattr(diag2, name):
        return getattr(diag2, name)()
    return diag.render(name, 'fr')


src = ''
for f in sorted(glob.glob(os.path.join(HERE, 'pages', '*.html'))):
    src += open(f, encoding='utf-8').read() + '\n'
src = re.sub(r'\{\{V:([\w,]+)\}\}', lambda m: vocab.table(m.group(1)), src)
src = re.sub(r'\{\{GLOSS:(\d)/(\d)\}\}', lambda m: vocab.glossary(int(m.group(1)), int(m.group(2))), src)
src = re.sub(r'\{\{D:(\w+)\}\}', lambda m: D(m.group(1)), src)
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
        return f'<b>Fig. {nfig}</b>'
    p = re.sub(r'<b>Fig\. #</b>', fnum, p)
    if 'full' not in cls and 'part' not in cls and not attrs.get('plain'):
        ins = f'<div class="kicker">{html.escape(html.unescape(attrs.get("k", "")))}</div>' + (f'<div class="ghost">{attrs["g"]}</div>' if attrs.get('g') else '')
        p = p.replace(head, head + ins, 1)
        foot = f'<div class="foot"><span><b>OrbeTech</b> · {FOOT}</span><span class="pn">{i:02d}</span></div>'
        p = p[:-len('</section>')] + foot + '</section>'
    out.append(p)


def toc_html():
    rows = ''
    for kind, v, pg in toc:
        n, t = v.split('|', 1)
        t = html.escape(html.unescape(t))
        if kind == 'parte':
            rows += f'<tr><td colspan="2" style="background:#fff;padding-top:2.6mm;border:none"><span class="pill o">Parte {n}</span> <b style="color:var(--navy);font-size:10pt">{t}</b></td><td class="n" style="background:#fff;border:none"><b>{pg:02d}</b></td></tr>'
        else:
            rows += f'<tr><td style="width:12mm"><b style="color:var(--blue)">{n}</b></td><td>{t}</td><td class="n"><b>{pg:02d}</b></td></tr>'
    return f'<table class="t toc" style="font-size:9pt">{rows}</table>'


body = '\n'.join(out).replace('{{TOC}}', toc_html()).replace('{{LOGO}}', LOGO)
doc = ('<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Francês de obra para tubistas — OrbeTech</title>'
       '<link rel="stylesheet" href="../build/style.css"><link rel="stylesheet" href="../guia-linhas/guia.css"><link rel="stylesheet" href="../ingles-obra/io.css"></head>'
       f'<body>{body}</body></html>')
open(os.path.join(HERE, 'manual.html'), 'w', encoding='utf-8').write(doc)
print('páginas:', len(out), 'figuras:', nfig, 'termos no glossário:', len(vocab.all_terms()))
