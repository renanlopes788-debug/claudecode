import json,sys
from norma import norm
l=sys.argv[1]
C=json.load(open(f'capitulos.{l}.json'))
with open(f'/tmp/claude-0/-home-user-claudecode/2735cf50-d974-5806-8a73-8abbe5b07dcb/scratchpad/norm.{l}.txt','w') as f:
    for c in C:
        f.write(f'\n######## {c["key"]} {c["title"]}\n')
        for k,t in c['blocks']: f.write(f'{k}| {norm(t,l)}\n')
