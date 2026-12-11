# Traduz os rótulos das figuras (fonte/img -> fonte/img-en, fonte/img-fr). Requer Pillow, numpy, opencv-python-headless e as fontes Inter.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import figtr; from specs import S
I=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')+'/'
only=sys.argv[1:]
for k,v in S.items():
    if only and k not in only: continue
    for l in ['en','fr']:
        os.makedirs(I+'img-'+l,exist_ok=True)
        figtr.process(I+'img/'+k+'.png',I+f'img-{l}/{k}.png',v['e'],l,ext=v.get('ext',0),custom=v.get('custom'),cards=v.get('cards'))
print('done')
