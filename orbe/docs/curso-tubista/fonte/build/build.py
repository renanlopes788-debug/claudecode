#!/usr/bin/env python3
"""Monta o Manual do Tubista OrbeTech: pages/*.html + curso.json -> manual.html (e PDF via render.js)."""
import json, re, glob, os, html

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'curso.json'), encoding='utf-8'))
MODS = {m['id']: m for m in C['modulos']}
NIV = {n['n']: n for n in C['niveis']}

LOGO = '''<div class="logo"><svg viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FB6F5"/><stop offset=".45" stop-color="#3A7FD5"/><stop offset="1" stop-color="#173F86"/></linearGradient></defs><circle cx="32" cy="32" r="27" fill="none" stroke="url(#lg)" stroke-width="5"/><circle cx="32" cy="32" r="9" fill="#E8792B"/></svg><div>OrbeTech<span class="t2">Escola de Tubagens</span></div></div>'''

def code(mid, a):
    return f'TUB-{mid}-A{int(a):02d}'

def opener(mid):
    m = MODS[mid]; n = NIV[m['nivel']]
    tot = sum(x[1] for x in m['aulas'])
    lis = ''.join(f'<li><span class="c">{code(mid,i+1)}</span><span>{html.escape(t)}</span><span class="m">{d} min</span></li>' for i, (t, d) in enumerate(m['aulas']))
    lis += f'<li class="tot"><span></span><span>{len(m["aulas"])} vídeo-aulas</span><span class="m" style="color:var(--navy)">{tot} min</span></li>'
    obj = ''.join(f'<li>{html.escape(o)}</li>' for o in m['objetivos'])
    if m['oficina']:
        ofi = '<div class="ofi"><b>Na oficina · ' + f"{m['oficina_h']} h</b><br>" + '<br>'.join(html.escape(o) for o in m['oficina']) + '</div>'
    else:
        ofi = '<div class="ofi" style="background:var(--sky)"><b style="color:var(--blue)">Sem oficina neste módulo</b><br>Estudo com vídeo, manual e exercícios. O que aprender aqui usa-se na bancada nos módulos seguintes.</div>'
    return f'''<section class="page opener" data-open="{mid}">
  <div class="hero" style="background-image:url(../img/{m['img']})"><div class="ht">
    <div class="code"><small>NÍVEL {n['n']} · {html.escape(n['nome'].upper())}</small>{mid}</div>
    <h1>{html.escape(m['titulo'])}</h1>
    <div class="chips"><span class="chip f">Etapa: {html.escape(m['etapa'])}</span><span class="chip">{len(m['aulas'])} vídeo-aulas · {tot} min</span><span class="chip">{'Oficina: ' + str(m['oficina_h']) + ' h' if m['oficina_h'] else 'Sem oficina'}</span></div>
  </div></div>
  <div class="ob">
    <div><h2>Neste módulo vai aprender a</h2><ul class="d">{obj}</ul>{ofi}
      <div class="box dica" style="margin-top:4mm"><span class="lab">Como estudar →</span>veja cada vídeo-aula e leia as páginas com o mesmo código no rodapé. No fim, resolva «Verifique o que aprendeu».</div></div>
    <div><h2>Vídeo-aulas na plataforma OrbeTech</h2><ul class="aulas">{lis}</ul></div>
  </div>
  {{{{FOOT}}}}
</section>'''

def nivel(n):
    v = NIV[int(n)]
    mods = ''.join(f'<li><b>{mid}</b>{html.escape(MODS[mid]["titulo"])}<span class="e">{len(MODS[mid]["aulas"])} aulas · {MODS[mid]["oficina_h"]} h oficina</span></li>' for mid in v['modulos'])
    return f'''<section class="page full" data-niv="{n}">
  <div class="bg" style="background-image:url(../img/{v['img']})"></div>
  <div class="in"><div class="kicker" style="color:#9CC3F2;font-size:9pt">Parte {['I','II','III'][int(n)-1]}</div>
  <div class="lvlnum">{n}</div><h1>Nível {n} — {html.escape(v['nome'])}</h1><p class="pub">{html.escape(v['publico'])}</p>
  <ul class="mods">{mods}</ul></div>
</section>'''

def mapa():
    rows = ''
    T = [0, 0, 0]
    for m in C['modulos']:
        tot = sum(x[1] for x in m['aulas'])
        T[0] += len(m['aulas']); T[1] += tot; T[2] += m['oficina_h']
        pr = '; '.join(o.replace('Atividade: ', '') for o in m['oficina']) or '—'
        rows += f'<tr><td>{m["nivel"]}</td><td><b>{m["id"]}</b></td><td>{html.escape(m["titulo"])}</td><td>{html.escape(m["etapa"])}</td><td class="n">{len(m["aulas"])}</td><td class="n">{tot}</td><td class="n">{m["oficina_h"] or "—"}</td><td style="font-size:7.4pt">{html.escape(pr)}</td></tr>'
    rows += f'<tr class="hl"><td></td><td></td><td>Total</td><td></td><td class="n">{T[0]}</td><td class="n">{T[1]}</td><td class="n">{T[2]}</td><td>≈ {T[1]//60} h {T[1]%60} min de vídeo + {T[2]} h de oficina</td></tr>'
    return f'<table class="t"><tr><th>Nível</th><th>Mód.</th><th>Título</th><th>Etapa</th><th class="n">Aulas</th><th class="n">Min</th><th class="n">Ofic. h</th><th>Na oficina</th></tr>{rows}</table>'

src = ''
for f in sorted(glob.glob(os.path.join(HERE, 'pages', '*.html'))):
    src += open(f, encoding='utf-8').read() + '\n'
src = re.sub(r'<!--OPENER (M\d+)-->', lambda m: opener(m.group(1)), src)
src = re.sub(r'<!--NIVEL (\d)-->', lambda m: nivel(m.group(1)), src)

pages = re.findall(r'<section class="page[^"]*"[^>]*>.*?</section>', src, flags=re.S)
toc_entries = []
out = []
fig = {}
for i, p in enumerate(pages, 1):
    head = re.match(r'<section[^>]*>', p).group(0)
    attrs = dict(re.findall(r'data-(\w+)="([^"]*)"', head))
    cls = re.search(r'class="([^"]*)"', head).group(1)
    mid = attrs.get('m') or attrs.get('open')
    if 'open' in attrs:
        toc_entries.append(('mod', attrs['open'], i))
    if 'niv' in attrs:
        toc_entries.append(('niv', attrs['niv'], i))
    if 'anx' in attrs:
        toc_entries.append(('anx', attrs['anx'], i))
    # figure numbering per module
    key = mid or 'X'
    def fnum(_):
        fig[key] = fig.get(key, 0) + 1
        pre = key[1:] if key.startswith('M') else 'A'
        return f'<b>Fig. {pre}.{fig[key]}</b>'
    p = re.sub(r'<b>Fig\. #</b>', fnum, p)
    # header/kicker
    if 'full' not in cls and 'opener' not in cls and not attrs.get('plain'):
        if mid:
            m = MODS[mid]
            kick = f'Nível {m["nivel"]} · {mid} · {m["titulo"]}'
            ghost = mid
        else:
            kick = attrs.get('k', ''); ghost = attrs.get('g', '')
        if attrs.get('k') and mid:
            kick += ' · ' + attrs['k']
        ins = f'<div class="kicker">{html.escape(kick)}</div>' + (f'<div class="ghost">{ghost}</div>' if ghost else '')
        p = p.replace(head, head + ins, 1)
    # footer
    if 'full' not in cls and i > 2:
        vid = ''
        if attrs.get('a') and mid:
            codes = [code(mid, a) for a in attrs['a'].split(',')]
            vid = '<span class="vid">▶ Vídeo: ' + ' · '.join(codes) + '</span>'
        elif 'open' in attrs:
            vid = '<span class="vid">▶ Plataforma OrbeTech · Curso de Tubista</span>'
        foot = f'<div class="foot"><span><b>OrbeTech</b> · Manual do Tubista</span>{vid}<span class="pn">{i:02d}</span></div>'
        if '{{FOOT}}' in p:
            p = p.replace('{{FOOT}}', foot)
        else:
            p = p[:-len('</section>')] + foot + '</section>'
    p = p.replace('{{FOOT}}', '')
    out.append(p)

def toc():
    rows = ''
    for kind, k, pg in toc_entries:
        if kind == 'niv':
            v = NIV[int(k)]
            rows += f'<tr><td colspan="3" style="background:#fff;padding-top:3.2mm;border:none"><span class="pill {["", "", "o", "n"][int(k)]}">Nível {k}</span> <b style="color:var(--navy);font-size:10pt">{html.escape(v["nome"])}</b></td><td class="n" style="background:#fff;border:none"></td></tr>'
        elif kind == 'mod':
            m = MODS[k]
            rows += f'<tr><td style="width:14mm"><b style="color:var(--blue)">{k}</b></td><td>{html.escape(m["titulo"])}</td><td class="small">{len(m["aulas"])} aulas · TUB-{k}-A01 a A{len(m["aulas"]):02d}</td><td class="n"><b>{pg:02d}</b></td></tr>'
        else:
            rows += f'<tr><td><b style="color:var(--orange)">{k.split(" ")[0]}</b></td><td colspan="2">{html.escape(k.split(" ",1)[1])}</td><td class="n"><b>{pg:02d}</b></td></tr>'
    return f'<table class="t toc" style="font-size:9.4pt">{rows}</table>'

body = '\n'.join(out)
body = body.replace('{{TOC}}', toc()).replace('{{MAPA}}', mapa()).replace('{{LOGO}}', LOGO).replace('{{EDICAO}}', C['edicao'])
doc = f'''<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Manual do Tubista — OrbeTech</title><link rel="stylesheet" href="style.css"></head><body>{body}</body></html>'''
open(os.path.join(HERE, 'manual.html'), 'w', encoding='utf-8').write(doc)
print('páginas:', len(out))
