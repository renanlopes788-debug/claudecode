#!/usr/bin/env python3
"""Monta o Manual do Tubista OrbeTech: pages/*.html + curso.json -> manual.html (e PDF via render.js)."""
import json, re, glob, os, html, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LANG = sys.argv[1] if len(sys.argv) > 1 else 'pt'
SUF = '' if LANG == 'pt' else '.' + LANG
C = json.load(open(os.path.join(HERE, f'curso{SUF}.json'), encoding='utf-8'))
T = {
 'pt': dict(school='Escola de Tubagens', vids='vídeo-aulas', inshop='Na oficina', noshop_t='Sem oficina neste módulo', noshop_d='Estudo com vídeo, manual e exercícios. O que aprender aqui usa-se na bancada nos módulos seguintes.', level='Nível', LEVEL='NÍVEL', stage='Etapa', shop='Oficina', noshop='Sem oficina', learn='Neste módulo vai aprender a', how='Como estudar →', how_d='veja cada vídeo-aula e leia as páginas com o mesmo código no rodapé. No fim, resolva «Verifique o que aprendeu».', platform='Vídeo-aulas na plataforma OrbeTech', lessons='aulas', hshop='h oficina', part='Parte', act='Atividade: ', total='Total', tot_fmt='≈ {h} h {m} min de vídeo + {o} h de oficina', th=['Nível','Mód.','Título','Etapa','Aulas','Min','Ofic. h','Na oficina'], video='▶ Vídeo: ', plat_foot='▶ Plataforma OrbeTech · Curso de Tubista', manual='Manual do Tubista', to='a', html_lang='pt-PT', title='Manual do Tubista — OrbeTech', out='manual.html'),
 'en': dict(school='School of Piping', vids='video lessons', inshop='In the workshop', noshop_t='No workshop session in this module', noshop_d='Study with video, manual and exercises. What you learn here is applied at the bench in the following modules.', level='Level', LEVEL='LEVEL', stage='Stage', shop='Workshop', noshop='No workshop', learn='In this module you will learn to', how='How to study →', how_d='watch each video lesson and read the pages bearing the same code in the footer. At the end, complete “Check what you have learnt”.', platform='Video lessons on the OrbeTech platform', lessons='lessons', hshop='h workshop', part='Part', act='Activity: ', total='Total', tot_fmt='≈ {h} h {m} min of video + {o} h of workshop', th=['Level','Mod.','Title','Stage','Lessons','Min','Shop h','In the workshop'], video='▶ Video: ', plat_foot='▶ OrbeTech Platform · Pipefitter Course', manual='Pipefitter’s Manual', to='to', html_lang='en-GB', title='Pipefitter’s Manual — OrbeTech', out='manual.en.html'),
 'fr': dict(school='École de tuyauterie', vids='vidéos de cours', inshop='À l’atelier', noshop_t='Pas d’atelier dans ce module', noshop_d='Étude par vidéo, manuel et exercices. Ce que vous apprenez ici sera appliqué à l’établi dans les modules suivants.', level='Niveau', LEVEL='NIVEAU', stage='Étape', shop='Atelier', noshop='Sans atelier', learn='Dans ce module, vous apprendrez à', how='Comment étudier →', how_d='regardez chaque vidéo de cours et lisez les pages portant le même code en pied de page. À la fin, faites « Vérifiez vos acquis ».', platform='Vidéos de cours sur la plateforme OrbeTech', lessons='cours', hshop='h d’atelier', part='Partie', act='Activité : ', total='Total', tot_fmt='≈ {h} h {m} min de vidéo + {o} h d’atelier', th=['Niveau','Mod.','Titre','Étape','Cours','Min','Atel. h','À l’atelier'], video='▶ Vidéo : ', plat_foot='▶ Plateforme OrbeTech · Formation de Tuyauteur', manual='Manuel du Tuyauteur', to='à', html_lang='fr-FR', title='Manuel du Tuyauteur — OrbeTech', out='manual.fr.html'),
}[LANG]
MODS = {m['id']: m for m in C['modulos']}
NIV = {n['n']: n for n in C['niveis']}

LOGO_T = '''<div class="logo"><svg viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FB6F5"/><stop offset=".45" stop-color="#3A7FD5"/><stop offset="1" stop-color="#173F86"/></linearGradient></defs><circle cx="32" cy="32" r="27" fill="none" stroke="url(#lg)" stroke-width="5"/><circle cx="32" cy="32" r="9" fill="#E8792B"/></svg><div>OrbeTech<span class="t2">{SCHOOL}</span></div></div>'''
LOGO = LOGO_T.replace('{SCHOOL}', T['school'])

def code(mid, a):
    return f'TUB-{mid}-A{int(a):02d}'

def opener(mid):
    m = MODS[mid]; n = NIV[m['nivel']]
    tot = sum(x[1] for x in m['aulas'])
    lis = ''.join(f'<li><span class="c">{code(mid,i+1)}</span><span>{html.escape(t)}</span><span class="m">{d} min</span></li>' for i, (t, d) in enumerate(m['aulas']))
    lis += f'<li class="tot"><span></span><span>{len(m["aulas"])} {T["vids"]}</span><span class="m" style="color:var(--navy)">{tot} min</span></li>'
    obj = ''.join(f'<li>{html.escape(o)}</li>' for o in m['objetivos'])
    if m['oficina']:
        ofi = '<div class="ofi"><b>' + T['inshop'] + ' · ' + f"{m['oficina_h']} h</b><br>" + '<br>'.join(html.escape(o) for o in m['oficina']) + '</div>'
    else:
        ofi = f'<div class="ofi" style="background:var(--sky)"><b style="color:var(--blue)">{T["noshop_t"]}</b><br>{T["noshop_d"]}</div>'
    return f'''<section class="page opener" data-open="{mid}">
  <div class="hero" style="background-image:url(../img/{m['img']})"><div class="ht">
    <div class="code"><small>{T['LEVEL']} {n['n']} · {html.escape(n['nome'].upper())}</small>{mid}</div>
    <h1>{html.escape(m['titulo'])}</h1>
    <div class="chips"><span class="chip f">{T["stage"]}: {html.escape(m['etapa'])}</span><span class="chip">{len(m['aulas'])} {T['vids']} · {tot} min</span><span class="chip">{T['shop'] + ': ' + str(m['oficina_h']) + ' h' if m['oficina_h'] else T['noshop']}</span></div>
  </div></div>
  <div class="ob">
    <div><h2>{T["learn"]}</h2><ul class="d">{obj}</ul>{ofi}
      <div class="box dica" style="margin-top:4mm"><span class="lab">{T["how"]}</span>{T["how_d"]}</div></div>
    <div><h2>{T["platform"]}</h2><ul class="aulas">{lis}</ul></div>
  </div>
  {{{{FOOT}}}}
</section>'''

def nivel(n):
    v = NIV[int(n)]
    mods = ''.join(f'<li><b>{mid}</b>{html.escape(MODS[mid]["titulo"])}<span class="e">{len(MODS[mid]["aulas"])} {T["lessons"]} · {MODS[mid]["oficina_h"]} {T["hshop"]}</span></li>' for mid in v['modulos'])
    return f'''<section class="page full" data-niv="{n}">
  <div class="bg" style="background-image:url(../img/{v['img']})"></div>
  <div class="in"><div class="kicker" style="color:#9CC3F2;font-size:9pt">{T['part']} {['I','II','III'][int(n)-1]}</div>
  <div class="lvlnum">{n}</div><h1>{T['level']} {n} — {html.escape(v['nome'])}</h1><p class="pub">{html.escape(v['publico'])}</p>
  <ul class="mods">{mods}</ul></div>
</section>'''

def mapa():
    rows = ''
    S = [0, 0, 0]; TT = T; h = T['th']
    for m in C['modulos']:
        tot = sum(x[1] for x in m['aulas'])
        S[0] += len(m['aulas']); S[1] += tot; S[2] += m['oficina_h']
        pr = '; '.join(o.replace(T['act'], '') for o in m['oficina']) or '—'
        rows += f'<tr><td>{m["nivel"]}</td><td><b>{m["id"]}</b></td><td>{html.escape(m["titulo"])}</td><td>{html.escape(m["etapa"])}</td><td class="n">{len(m["aulas"])}</td><td class="n">{tot}</td><td class="n">{m["oficina_h"] or "—"}</td><td style="font-size:7.4pt">{html.escape(pr)}</td></tr>'
    rows += f'<tr class="hl"><td></td><td></td><td>{TT["total"]}</td><td></td><td class="n">{S[0]}</td><td class="n">{S[1]}</td><td class="n">{S[2]}</td><td>{TT["tot_fmt"].format(h=S[1]//60, m=S[1]%60, o=S[2])}</td></tr>'
    return f'<table class="t"><tr><th>{h[0]}</th><th>{h[1]}</th><th>{h[2]}</th><th>{h[3]}</th><th class="n">{h[4]}</th><th class="n">{h[5]}</th><th class="n">{h[6]}</th><th>{h[7]}</th></tr>{rows}</table>'

src = ''
for f in sorted(glob.glob(os.path.join(HERE, 'pages' + ('' if LANG == 'pt' else '-' + LANG), '*.html'))):
    src += open(f, encoding='utf-8').read() + '\n'
if LANG != 'pt':
    # figuras com rótulos traduzidos: ../img/X.png -> ../img-<lang>/X.png quando existir
    src = re.sub(r'\.\./img/([\w-]+\.png)', lambda m: f'../img-{LANG}/{m.group(1)}' if os.path.exists(os.path.join(HERE, '..', f'img-{LANG}', m.group(1))) else m.group(0), src)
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
            kick = f'{T["level"]} {m["nivel"]} · {mid} · {m["titulo"]}'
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
            vid = '<span class="vid">' + T['video'] + ' · '.join(codes) + '</span>'
        elif 'open' in attrs:
            vid = '<span class="vid">' + T['plat_foot'] + '</span>'
        foot = f'<div class="foot"><span><b>OrbeTech</b> · {T['manual']}</span>{vid}<span class="pn">{i:02d}</span></div>'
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
            rows += f'<tr><td colspan="3" style="background:#fff;padding-top:3.2mm;border:none"><span class="pill {["", "", "o", "n"][int(k)]}">{T["level"]} {k}</span> <b style="color:var(--navy);font-size:10pt">{html.escape(v["nome"])}</b></td><td class="n" style="background:#fff;border:none"></td></tr>'
        elif kind == 'mod':
            m = MODS[k]
            rows += f'<tr><td style="width:14mm"><b style="color:var(--blue)">{k}</b></td><td>{html.escape(m["titulo"])}</td><td class="small">{len(m["aulas"])} {T["lessons"]} · TUB-{k}-A01 {T["to"]} A{len(m["aulas"]):02d}</td><td class="n"><b>{pg:02d}</b></td></tr>'
        else:
            rows += f'<tr><td><b style="color:var(--orange)">{k.split(" ")[0]}</b></td><td colspan="2">{html.escape(k.split(" ",1)[1])}</td><td class="n"><b>{pg:02d}</b></td></tr>'
    return f'<table class="t toc" style="font-size:9.4pt">{rows}</table>'

body = '\n'.join(out)
body = body.replace('{{TOC}}', toc()).replace('{{MAPA}}', mapa()).replace('{{LOGO}}', LOGO).replace('{{EDICAO}}', C['edicao'])
doc = f'''<!doctype html><html lang="{T['html_lang']}"><head><meta charset="utf-8"><title>{T['title']}</title><link rel="stylesheet" href="style.css"></head><body>{body}</body></html>'''
open(os.path.join(HERE, T['out']), 'w', encoding='utf-8').write(doc)
print(LANG, 'páginas:', len(out))
