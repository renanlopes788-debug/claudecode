import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
DBG=0; BUMP=0
FD='/usr/share/fonts/opentype/inter/Inter-%s.otf'
WEIGHTS=['Regular','Medium','SemiBold','Bold']
def font(w,s): return ImageFont.truetype(FD%w, max(6.0,round(s*4)/4))
def inkmask(a,o):
    mn=a.min(2); mx=a.max(2)
    if o.get('inv'): return mn>200
    if o.get('dark'): return mx<120
    if o.get('inkgray'): return ((mx-mn)<40)&(mn<170)
    return (mn<170)|((mx-mn)>80)
def rmask(text,w,s):
    f=font(w,s); l,t,r,b=f.getbbox(text)
    im=Image.new('L',(r-l,b-t),0); ImageDraw.Draw(im).text((-l,-t),text,font=f,fill=255)
    return np.asarray(im)>127,(l,t,r,b)
def ringbg(a,tb,r=3):
    H,W,_=a.shape
    X0,Y0,X1,Y1=max(0,tb[0]-r),max(0,tb[1]-r),min(W,tb[2]+r),min(H,tb[3]+r)
    ring=np.concatenate([a[Y0,X0:X1],a[Y1-1,X0:X1],a[Y0:Y1,X0],a[Y0:Y1,X1-1]]).astype(int)
    vals,cnt=np.unique(ring,axis=0,return_counts=True); return tuple(int(v) for v in vals[cnt.argmax()])
def autocol(a,tb,bg):
    px=a[tb[1]:tb[3],tb[0]:tb[2]].reshape(-1,3).astype(int)
    d=np.abs(px-np.array(bg)).sum(1); sel=px[d>=np.percentile(d,85)]
    return tuple(int(v) for v in np.median(sel,0))
def process(src,dst,entries,lang,ext=0,custom=None,cards=None):
    img=Image.open(src).convert('RGB')
    if ext:
        n=Image.new('RGB',(img.width,img.height+ext),img.getpixel((3,img.height-1))); n.paste(img,(0,0)); img=n
    a=np.asarray(img).copy(); H,W,_=a.shape
    jobs=[]
    for e in entries:
        box,pt,tr=e[0],e[1],e[2 if lang=='en' else 3]
        o=dict(e[4]) if len(e)>4 else {}
        x0,y0,x1,y1=box
        wexp='w' in o
        if 'like' in o:
            L=jobs[o['like']]; o.setdefault('size',L['s']); o.setdefault('w',L['w'])
            if o.get('likecol'): o.setdefault('col',L['col'])
        if tr is None:
            jobs.append(dict(skip=True,o=o,s=0,w='Regular',col=(0,0,0))); continue
        if o.get('size'):
            if o.get('top')=='auto':
                m=inkmask(a[y0:y1,x0:x1].astype(int),o); ys,xs=np.where(m); o['top']=y0+ys.min()
            tb=list(box); s=o['size']; w=o.get('w','Regular')
            bg=tuple(o['bg']) if 'bg' in o else ringbg(a,tb,1)
            col=tuple(o['col']) if 'col' in o else autocol(a,tb,bg)
        else:
            m=inkmask(a[y0:y1,x0:x1].astype(int),o)
            ys,xs=np.where(m)
            if len(xs)==0: print('NO INK',src,box,pt); continue
            tb=[x0+xs.min(),y0+ys.min(),x0+xs.max()+1,y0+ys.max()+1]
            bg=tuple(o['bg']) if 'bg' in o else ringbg(a,tb)
            col=tuple(o['col']) if 'col' in o else autocol(a,tb,bg)
            sub=a[tb[1]:tb[3],tb[0]:tb[2]].astype(int)
            dcol=np.abs(np.array(col)-np.array(bg)).sum()
            sm=np.abs(sub-np.array(bg)).sum(2)>0.5*dcol
            if o.get('inkgray'): sm&=(sub.max(2)-sub.min(2))<40
            th=tb[3]-tb[1]; tw=tb[2]-tb[0]
            best=None
            for w in WEIGHTS:
                _,bb=rmask(pt,w,40); s=40*th/(bb[3]-bb[1])
                rm,bb=rmask(pt,w,s)
                score=abs(rm.sum()-sm.sum())/max(sm.sum(),1)+0.5*abs((bb[2]-bb[0])-tw)/tw
                if best is None or score<best[0]: best=(score,w,s)
            _,w,s=best; w=WEIGHTS[min(3,WEIGHTS.index(w)+BUMP)]
            if 'w' in o: w=o['w']
            if DBG: print('  ',pt,w,round(s,1),col,bg)
        jobs.append(dict(likeidx=None if wexp else o.get('like'),tb=tb,bg=bg,col=col,w=w,s=s,pt=pt,tr=tr,o=o,box=box,auto=not o.get('size') and 'w' not in o))
    groups={}
    for j in jobs:
        if j.get('auto'): groups.setdefault(tuple(int(c)//48 for c in j['col']),[]).append(j)
    import math
    for g in groups.values():
        wi=min(3,math.ceil(np.mean([WEIGHTS.index(j['w']) for j in g])-0.25))
        for j in g: j['w']=WEIGHTS[wi]
    for j in jobs:
        if j.get('auto') and min(j['col'])>70 and max(j['col'])-min(j['col'])<40 and max(j['col'])<200: j['w']='Regular'
    gg={}
    for j in jobs:
        if not j.get('skip') and j['o'].get('grp'): gg.setdefault(j['o']['grp'],[]).append(j)
    for g in gg.values():
        ms=float(np.median([j['s'] for j in g]))
        for j in g: j['s']=ms
    for j in jobs:
        if j.get('likeidx') is not None: j['w']=jobs[j['likeidx']]['w']
    for j in jobs:
        if j.get('skip'): continue
        tb=j['tb']; o=j['o']; p=o.get('pad',2)
        if o.get('noerase'): continue
        X0,Y0,X1,Y1=max(0,tb[0]-p),max(0,tb[1]-p),min(W,tb[2]+p),min(H,tb[3]+p)
        sub=a[Y0:Y1,X0:X1].astype(int)
        if o.get('glyph'):
            T=np.array(j['col'],float); sub=a[Y0-6:Y1+6,X0-6:X1+6].astype(float)
            t=np.clip(1-np.linalg.norm(sub-T,axis=2)/110,0,1)
            best=None
            gws=o.get('gw','Regular'); gws=[gws] if isinstance(gws,str) else gws
            for gs,gw in [(x,y) for x in np.arange(o['glyph'][0],o['glyph'][1],0.25) for y in gws]:
                f=font(gw,gs); l,tt,r,b=f.getbbox(j['pt'])
                im=Image.new('L',(r-l+2,b-tt+2),0); ImageDraw.Draw(im).text((1-l,1-tt),j['pt'],font=f,fill=255)
                m=np.asarray(im)/255.
                if m.shape[0]>t.shape[0] or m.shape[1]>t.shape[1]: continue
                res=cv2.matchTemplate(t.astype(np.float32),m.astype(np.float32),cv2.TM_CCORR_NORMED)
                _,mv,_,ml=cv2.minMaxLoc(res)
                if best is None or mv>best[0]: best=(mv,ml,m,(gs,gw))
            mv,ml,m,gs=best
            if DBG: print('   glyph',j['pt'],round(mv,3),ml,gs)
            mk=(m>0.08).astype('uint8')*255; mk=cv2.dilate(mk,np.ones((3,3),np.uint8),1)
            full=np.zeros((H,W),np.uint8); gy,gx=Y0-6+ml[1],X0-6+ml[0]
            full[gy:gy+mk.shape[0],gx:gx+mk.shape[1]]=mk
            a=cv2.inpaint(np.ascontiguousarray(a),full,3,cv2.INPAINT_TELEA)
        elif o.get('inpaint'):
            if o.get('mix'):
                T=np.array(j['col'],float); best=np.full(sub.shape[:2],1e9)
                for B in o['mix']:
                    B=np.array(B,float); v=T-B; al=((sub-B)@v)/(v@v); alc=np.clip(al,0,1)
                    dd=np.linalg.norm(sub-(B+alc[...,None]*v),axis=2); dd[al<0.12]=1e9; best=np.minimum(best,dd)
                mk=(best<o.get('tol',14)).astype('uint8')*255
            else:
                dist=np.abs(sub-np.array(j['col'])).sum(2)
                mk=(dist<o.get('tol',120)).astype('uint8')*255
            mk=cv2.dilate(mk,np.ones((3,3),np.uint8),o.get('dil',1))
            full=np.zeros((H,W),np.uint8); full[Y0:Y1,X0:X1]=mk
            a=cv2.inpaint(np.ascontiguousarray(a),full,3,cv2.INPAINT_TELEA)
        elif o.get('teal'):
            reg=a[Y0:Y1,X0:X1]; sub=reg.astype(int)
            mk=(sub[:,:,2]-sub[:,:,0])<40
            gm=((sub.max(2)-sub.min(2))<40)&(sub.min(2)<235)
            if o.get('center')=='auto':
                yy,xx=np.where(gm); o['center']=(X0+xx.mean(),Y0+yy.mean())
            reg[mk]=j['bg']
        elif o.get('gray'):
            mn=sub.min(2); mx=sub.max(2)
            mk=((mx-mn)<40)&(mn<235)&(mn>o.get('graymin',50))
            core=cv2.dilate((mn<55).astype('uint8'),np.ones((5,5),np.uint8),1)>0
            mk=cv2.dilate(mk.astype('uint8'),np.ones((2,2),np.uint8),1)>0
            mk&=~core
            if o.get('center')=='auto':
                yy,xx=np.where(mk); o['center']=(X0+xx.mean(),Y0+yy.mean())
            reg=a[Y0:Y1,X0:X1]; reg[mk]=j['bg']
        else:
            a[Y0:Y1,X0:X1]=j['bg']
    if custom: a=custom(a,lang)
    img=Image.fromarray(a); d=ImageDraw.Draw(img)
    for j in jobs:
        if j.get('skip') or not j['tr']: continue
        tb=j['tb']; o=j['o']; f=font(j['w'],j['s'])
        if 'base' in o: base=o['base']
        elif 'top' in o: base=o['top']-f.getbbox('H',anchor='ls')[1]
        elif o.get('size'): base=tb[3]
        else:
            l,t,r,b=f.getbbox(j['pt'],anchor='ls'); base=tb[1]-t
        tw=f.getlength(j['tr']); mw=o.get('maxw')
        if mw and tw>mw: j['s']*=mw/tw; f=font(j['w'],j['s']); tw=f.getlength(j['tr'])
        al=o.get('al','l')
        x={'l':tb[0],'c':(tb[0]+tb[2])/2-tw/2,'r':tb[2]-tw}[al]
        if o.get('rot') is None: x+=o.get('dx',0); base+=o.get('dy',0)
        if 'at' in o: x,base=o['at']
        if o.get('rot') is not None:
            Lw=int(tw)+20; Lh=int(j['s']*2)
            L=Image.new('RGBA',(Lw,Lh),j['col']+(0,))
            ImageDraw.Draw(L).text((10,int(j['s']*1.35)),j['tr'],font=f,fill=j['col']+(255,),anchor='ls')
            R=L.rotate(o['rot'],resample=Image.BICUBIC,expand=True)
            cx,cy=o.get('center',((j['box'][0]+j['box'][2])/2,(j['box'][1]+j['box'][3])/2))
            cx+=o.get('dx',0); cy+=o.get('dy',0)
            img.paste(R,(int(cx-R.width/2),int(cy-R.height/2)),R)
        else:
            if o.get('halo'): d.text((x,base),j['tr'],font=f,fill=j['col'],anchor='ls',stroke_width=o['halo'],stroke_fill=(255,255,255))
            d.text((x,base),j['tr'],font=f,fill=j['col'],anchor='ls')
    if cards: cards(img,lang)
    img.save(dst)
