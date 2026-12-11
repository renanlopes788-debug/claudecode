# -*- coding: utf-8 -*-
import numpy as np
GREY=(91,104,117); TEAL=(10,127,156)
S={}
S['fig03']=dict(e=[
([416,60,541,83],'curva 90°','90° elbow','coude à 90°'),
([695,209,875,239],'par de flanges','flange pair','paire de brides'),
([717,296,809,320],'válvula','valve','vanne',{'al':'c'}),
([491,308,518,332],'tê','tee','té',{'al':'c'}),
([239,329,299,352],'tubo','pipe','tube'),
([66,400,148,422],'BOMBA','PUMP','POMPE',{'al':'c','inv':True,'maxw':76}),
([240,479,514,507],'soldadura topo a topo','butt weld','soudure bout à bout'),
([1104,481,1204,507],'suporte','support','support'),])
S['fig04']=dict(e=[
([734,64,868,87],'espessura (e)','wall thickness (t)','épaisseur (e)'),
([734,90,916,110],'definida pelo schedule','set by the schedule','définie par le schedule'),
([734,174,962,197],'DE é fixo para cada DN.','The OD is fixed for each DN.','Le DE est fixe pour chaque DN.'),
([425,192,567,217],'diâmetro interior','inside diameter','diamètre intérieur',{'al':'c','inkgray':True,'gray':True,'graymin':60}),
([734,205,983,224],'Aumentar o schedule engrossa','A higher schedule thickens','Un schedule plus élevé épaissit',{'grp':'p'}),
([734,228,912,247],'a parede para dentro:','the wall inwards:','la paroi vers l’intérieur :',{'grp':'p'}),
([734,250,944,270],'o furo fica mais pequeno.','the bore becomes smaller.','l’alésage diminue.',{'grp':'p'}),
([388,425,603,447],'diâmetro exterior (DE)','outside diameter (OD)','diamètre extérieur (DE)',{'al':'c'}),])
S['fig05']=dict(ext=12,e=[
([305,28,397,48],'pescoço','neck','collerette',{'al':'c'}),
([543,47,721,71],'furo de parafuso','bolt hole','trou de boulon'),
([122,64,229,84],'soldadura','weld','soudure',{'al':'r'}),
([527,126,697,150],'ressalto (face)','raised face','face surélevée'),
([330,395,450,415],'altura (Y)','hub length (Y)','hauteur (Y)',{'like':0,'w':'Bold','al':'c','top':'auto'}),])
S['fig07']=dict(e=[
([410,36,472,52],'tensão','stress','contrainte',{'w':'Bold'}),
([900,115,944,129],'rutura','fracture','rupture'),
([637,152,886,171],'zona plástica: deforma e não volta','plastic zone: permanent deformation','zone plastique : déformation permanente',{'al':'r','maxw':330,'w':'Regular'}),
([580,326,820,348],'deformação (alongamento)','strain (elongation)','déformation (allongement)',{'al':'c'}),
([458,168,528,262],'zona elástica','elastic zone','zone élastique',{'like':1,'col':GREY,'rot':57,'teal':True,'bg':(255,255,255),'pad':0,'center':'auto'}),])
S['fig08']=dict(e=[
([255,95,1135,126],'FABRICANTE 6" SCH 40 ASTM A106 GR.B SMLS HEAT 48213','MANUFACTURER 6" SCH 40 ASTM A106 GR.B SMLS HEAT 48213','FABRICANT 6" SCH 40 ASTM A106 GR.B SMLS HEAT 48213',{'al':'c','maxw':1240,'w':'SemiBold'}),
([273,182,365,206],'tamanho','size','diamètre',{'al':'c'}),
([459,182,567,206],'espessura','wall thickness','épaisseur',{'al':'c'}),
([717,182,870,207],'material e grau','material and grade','matériau et nuance',{'al':'c'}),
([956,183,1085,202],'sem costura','seamless','sans soudure',{'al':'c'}),
([1110,182,1291,206],'n.º de vazamento','heat number','n° de coulée',{'al':'c'}),])
S['fig09']=dict(e=[
([354,91,573,121],'CIMA (elevação)','UP (elevation)','HAUT (élévation)'),
([29,183,120,207],'OESTE','WEST','OUEST',{'al':'r'}),
([550,183,644,207],'NORTE','NORTH','NORD'),
([149,368,520,389],'as horizontais desenham-se a 30°','horizontal lines are drawn at 30°','les horizontales se tracent à 30°',{'al':'c'}),])
S['fig10']=dict(e=[
([373,182,426,203],'sobe','rises','monte'),
([428,113,525,182],'para este','to the east','vers l’est',{'like':0,'col':GREY,'rot':-30,'dx':5,'dy':-10,'gray':True,'graymin':60,'pad':0,'center':'auto','bg':(255,255,255)}),
([140,262,248,340],'para norte','to the north','vers le nord',{'like':0,'col':GREY,'rot':30,'dx':-3,'dy':-6,'gray':True,'graymin':60,'pad':0,'center':'auto','bg':(255,255,255)}),])
S['fig11']=dict(e=[
([63,46,357,73],'PLANTA (vista de cima)','PLAN (view from above)','PLAN (vue de dessus)'),
([675,42,1129,73],'ISOMÉTRICO (a mesma linha em 3D)','ISOMETRIC (the same line in 3D)','ISOMÉTRIE (la même ligne en 3D)'),
([1070,197,1176,220],'para norte','to the north','vers le nord'),
([715,284,811,307],'para este','to the east','vers l’est'),
([382,417,481,437],'sobe 800','rises 800','monte 800'),])
S['fig12']=dict(e=[
([195,53,476,77],'Desvio no plano horizontal','Offset in the horizontal plane','Dévoiement dans le plan horizontal'),
([196,83,602,100],'sombreado deitado: a linha não muda de altura','horizontal hatching: the line stays at the same height','hachures horizontales : la ligne ne change pas de hauteur'),
([676,438,930,462],'Desvio no plano vertical','Offset in the vertical plane','Dévoiement dans le plan vertical'),
([677,468,1105,489],'sombreado ao alto: a linha sobe enquanto avança','vertical hatching: the line rises as it advances','hachures verticales : la ligne monte en avançant',{'maxw':700}),])
S['fig13']=dict(e=[
([904,426,971,446],'LINHA','LINE','LIGNE'),
([903,481,978,501],'SPOOL',None,None),
([904,537,1009,557],'DESENHO','DRAWING','PLAN'),])
S['fig14']=dict(e=[
([1110,150,1196,170],'bomba','pump','pompe',{'al':'c'}),
([656,156,945,178],'ponta com +150 mm para acerto','end with +150 mm for site trimming','extrémité avec +150 mm d’ajustement'),
([656,181,946,206],'FW — soldadura de campo','FW — field weld','FW — soudure de chantier'),])
S['fig15']=dict(ext=10,e=[
([517,40,618,55],'Curva 90° LR','90° LR elbow','Coude 90° LR',{'al':'r'}),
([789,76,867,91],'Curva 45°','45° elbow','Coude 45°'),
([308,124,365,139],'avanço','take-off','encombrement',{'al':'r'}),
([587,136,617,150],'face',None,None),
([469,198,568,214],'ponto de centro','centre point','point de centre',{'size':12.5,'w':'Regular','col':GREY,'glyph':(11,14.5),'top':201,'pad':0}),
([866,198,967,214],'ponto de centro','centre point','point de centre',{'size':12.5,'w':'Regular','col':GREY,'glyph':(11,14.5),'top':201,'pad':0}),
([470,264,570,272],'avanço','take-off','encombrement',{'like':2,'al':'c','top':'auto'}),
([806,264,848,272],'av','take-off','encombrement',{'like':2,'al':'c','top':'auto'}),])
S['fig16']=dict(e=[
([384,298,470,313],'tubo = 536','pipe = 536','tube = 536',{'al':'c'}),
([367,331,488,348],'+ 2 folgas de 3 mm','+ 2 gaps of 3 mm','+ 2 écartements de 3 mm',{'al':'c'}),
([226,334,273,348],'avanço','take-off','encombrement',{'al':'c'}),
([582,334,629,348],'avanço','take-off','encombrement',{'al':'c'}),])
S['fig17']=dict(e=[
([302,300,386,315],'tubo = 276','pipe = 276','tube = 276',{'al':'c'}),
([130,333,179,347],'altura Y','length Y','hauteur Y',{'al':'c'}),
([535,336,582,350],'avanço','take-off','encombrement',{'al':'c'}),])
S['fig18']=dict(e=[
([806,246,877,266],'desvio','offset','dévoiement'),
([616,394,708,418],'projeção','run','projection',{'al':'c'}),
([540,215,634,235],'percurso','travel','parcours',{'like':0,'w':'Bold','col':TEAL,'al':'r','base':229,'glyph':(15,22),'gw':'Bold'})])
S['fig19']=dict(e=[
([537,139,624,157],'vertical (V)','vertical (V)','vertical (V)'),
([214,167,284,183],'percurso','travel','parcours',{'al':'r','w':'Bold'}),
([400,232,497,250],'lateral (L)','lateral (L)','latéral (L)'),
([227,267,296,286],'projeção','run','projection',{'al':'r'}),
([333,121,422,141],'desvio real','true offset','dévoiement réel',{'size':15,'w':'SemiBold','col':(200,90,8),'top':125,'glyph':(11,17),'gw':['Medium','SemiBold','Bold'],'halo':2})])
S['fig20']=dict(ext=10,e=[
([112,77,227,93],'centro do raio','radius centre','centre du rayon',{'al':'r'}),
([477,214,589,230],'linha de corte','cut line','ligne de coupe'),
([150,395,450,407],'avanço = R × tan(θ ÷ 2)','take-off = R × tan(θ ÷ 2)','encombrement = R × tan(θ ÷ 2)',{'size':21,'w':'Bold','al':'c','top':'auto'}),])
S['fig21']=dict(e=[
([518,99,594,122],'gomo 3','segment 3','segment 3'),
([326,238,406,264],'gomo 2','segment 2','segment 2',{'noerase':True,'like':0,'likecol':True,'at':(214,258)}),
([148,279,219,302],'gomo 1','segment 1','segment 1'),
([359,396,574,420],'ângulo de corte 22,5°','cut angle 22.5°','angle de coupe 22,5°'),])
S['fig22']=dict(e=[
([787,68,962,86],'dois biséis = V de 75°','two bevels = 75° included angle','deux chanfreins = V de 75°'),
([497,85,601,108],'bisel 37,5°','37.5° bevel','chanfrein 37,5°',{'al':'r'}),
([309,103,439,119],'exterior do tubo','outside of pipe','extérieur du tube'),
([431,186,492,205],'TUBO','PIPE','TUBE',{'al':'c','w':'Bold','glyph':(15,22),'gw':['SemiBold','Bold']}),
([881,186,1001,206],'ACESSÓRIO','FITTING','ACCESSOIRE',{'al':'c','w':'Bold','glyph':(15,22),'gw':['SemiBold','Bold']}),
([160,186,249,207],'espessura','wall thickness','épaisseur',{'like':2,'likecol':True,'al':'r','dy':-2}),
([309,272,434,288],'interior do tubo','inside of pipe','intérieur du tube'),
([633,319,755,342],'folga da raiz','root gap','écartement',{'al':'c'}),
([850,319,970,341],'talão (nariz)','root face','talon',{'al':'c'}),
([642,346,749,362],'2,4 a 3,2 mm','2.4 to 3.2 mm','2,4 à 3,2 mm',{'al':'c'}),
([859,346,962,362],'1,6 mm ± 0,8','1.6 mm ± 0.8',None,{'al':'c'}),])
S['fig23']=dict(e=[
([151,211,314,237],'Folga a menos','Too little gap','Écartement insuffisant',{'al':'c'}),
([622,211,748,237],'Folga certa','Correct gap','Écartement correct',{'al':'c'}),
([1065,211,1206,237],'Folga a mais','Too much gap','Écartement excessif',{'al':'c'}),
([41,244,423,267],'a soldadura fica por cima; raiz sem fusão','the weld sits on top; the root is not fused','la soudure reste en surface ; racine non fondue',{'al':'c','maxw':420}),
([511,245,859,267],'a soldadura chega ao interior do tubo','the weld reaches the inside of the pipe','la soudure atteint l’intérieur du tube',{'al':'c','maxw':420}),
([986,245,1285,267],'o metal escorre; mais contração','the metal runs through; more shrinkage','le métal coule ; retrait accru',{'al':'c','maxw':380}),])
S['fig24']=dict(ext=8,e=[
([576,59,759,88],'cinta de traçar','pipe wrap','bande de traçage',{'al':'c'}),
([1010,70,1275,101],'geratriz superior (0°)','top centreline (0°)','génératrice supérieure (0°)',{'al':'r'}),
([730,276,905,300],'linha de corte','cut line','ligne de coupe'),
([150,312,520,331],'comprimento de corte','cut length','longueur de coupe',{'like':2,'al':'c','top':'auto'}),])
S['fig25']=dict(e=[
([1011,99,1253,119],'Nivelar a face da curva','Level the elbow face','Niveler la face du coude',{'maxw':370}),
([348,175,496,195],'Nivelar o tubo','Level the pipe','Niveler le tube'),
([589,208,777,232],'1.º ponto em cima','1st tack at the top','1er point en haut',{'al':'r'}),
([895,364,1141,389],'Dar a folga com o calço','Set the gap with the spacer','Régler l’écartement avec la cale',{'maxw':390}),
([228,422,312,439],'cavaletes','pipe stands','chevalets'),])
S['fig26']=dict(e=[
([153,36,252,58],'12 h · 1.º','12 h · 1st','12 h · 1er',{'al':'c'}),
([156,190,249,212],'9 h · 4.º','9 h · 4th','9 h · 4e',{'al':'c'}),
([347,190,440,212],'3 h · 3.º','3 h · 3rd','3 h · 3e'),
([153,348,252,371],'6 h · 2.º','6 h · 2nd','6 h · 2e',{'al':'c'}),
([467,118,621,141],'Pontos opostos','Opposing tacks','Des points opposés',{'maxw':195,'grp':'p'}),
([467,146,589,169],'equilibram a','balance the','équilibrent le',{'grp':'p'}),
([467,175,600,197],'contração.','shrinkage.','retrait.',{'grp':'p'}),
([467,240,614,263],'Quatro pontos,','Four tacks,','Quatre points,',{'grp':'p'}),
([468,269,577,292],'igualmente','equally','régulièrement',{'grp':'p'}),
([467,297,600,320],'espaçados.','spaced.','espacés.',{'grp':'p'}),])
S['fig27']=dict(e=[
([454,33,578,48],'desalinhamento','misalignment','désaffleurement'),
([454,54,580,71],'máx. 1,6 mm (típico)','max. 1.6 mm (typical)','max. 1,6 mm (type)'),])
S['fig28']=dict(e=[
([519,82,717,105],'nível sobre dois pinos','level on two pins','niveau sur deux broches'),
([293,477,588,498],'Certo: furos fora dos eixos','Correct: holes straddle the centrelines','Correct : trous à cheval sur les axes',{'maxw':420}),
([884,477,1200,498],'Errado: furo em cima do eixo','Wrong: hole on the centreline','Incorrect : trou sur l’axe'),])
S['fig29']=dict(e=[
([140,31,573,55],'esquadro com uma lâmina assente na face','square with one blade resting on the face','équerre avec une branche appuyée sur la face',{'maxw':510}),
([532,155,578,175],'face',None,None),])
S['fig30']=dict(ext=5,e=[
([389,82,516,95],'nível na face do ramal','level on the branch face','niveau sur la face du piquage'),
([77,106,159,119],'tubo nivelado','levelled pipe','tube de niveau'),
([240,200,355,213],'avanço do tê','tee take-off','encombrement du té',{'like':0,'al':'c','top':'auto'}),])
S['fig31']=dict(e=[
([555,103,632,116],'diferença','centreline','décalage',{'grp':'p'}),
([555,116,632,129],'de eixos','offset','des axes',{'grp':'p'}),
([425,153,532,169],'fundo plano (FOB)','flat on bottom (FOB)','fond plat (FOB)',{'al':'r'}),])
S['fig32']=dict(e=[
([912,240,1200,268],'PEÇA 1/3 L=676','PIECE 1/3 L=676','PIÈCE 1/3 L=676',{'dark':True}),
([912,282,1200,308],'TUB: N.S. 12/03','FITTER: N.S. 12/03','TUY : N.S. 12/03',{'dark':True}),
([892,343,1251,368],'marcação pintada no próprio spool','marking painted on the spool itself','marquage peint sur le spool lui-même'),])
S['fig33']=dict(e=[
([259,27,328,44],'0° (topo)','0° (top)','0° (haut)',{'dark':True,'al':'c','pad':1}),
([344,50,466,70],'¼ do perímetro','¼ of the circumference','¼ du périmètre',{'size':13,'w':'SemiBold','col':TEAL,'top':55.5,'dx':21,'glyph':(11.5,15),'gw':['Medium','SemiBold','Bold']}),
([278,116,299,132],'DE','OD',None,{'size':11,'w':'Regular','col':GREY,'al':'c','top':120,'glyph':(9.5,13)}),])
S['fig34']=dict(e=[
([877,229,1072,253],'b — cateto oposto','b — opposite side','b — côté opposé'),
([878,255,965,279],'(desvio)','(offset)','(dévoiement)'),
([423,392,761,417],'a — cateto adjacente (projeção)','a — adjacent side (run)','a — côté adjacent (projection)',{'al':'c'}),
([425,100,692,255],'c — hipotenusa (percurso)','c — hypotenuse (travel)','c — hypoténuse (parcours)',{'like':0,'col':TEAL,'rot':26.7,'inpaint':True,'tol':90,'pad':0,'center':(556,182)}),])
S['fig35']=dict(e=[
([814,101,938,116],'Cada lado tem a letra','Each side bears the','Chaque côté porte la',{'grp':'p'}),
([814,118,935,135],'minúscula do ângulo','lower-case letter of','lettre minuscule de',{'grp':'p'}),
([814,136,946,153],'que lhe fica em frente.','the opposite angle.','l’angle opposé.',{'grp':'p'}),
([814,171,951,188],'Os três ângulos somam','The three angles always','La somme des trois',{'grp':'p'}),
([814,189,887,206],'sempre 180°.','add up to 180°.','angles vaut 180°.',{'grp':'p'}),])
S['fig36']=dict(e=[
([554,80,663,97],'curva 90° LR','90° LR elbow','coude 90° LR'),
([554,273,663,290],'curva 90° LR','90° LR elbow','coude 90° LR'),
([866,156,1046,177],'flanges classe 150 RF','Class 150 RF flanges','brides classe 150 RF'),
([866,181,1025,202],'folga da raiz: 3 mm','root gap: 3 mm','écartement à la racine : 3 mm'),
([803,276,892,297],'flange WN','WN flange','bride WN'),
([250,456,339,477],'flange WN','WN flange','bride WN'),
([370,290,420,312],'T1','P1',None,{'inv':True,'al':'c'}),
([560,175,610,197],'T2','P2',None,{'inv':True,'al':'c'}),
([655,222,705,244],'T3','P3',None,{'inv':True,'al':'c'}),])

def fig21_custom(a,lang):
    X0,Y0,X1,Y1=326,236,408,266
    sub=a[Y0:Y1,X0:X1].astype(int)
    pipe=sub[(sub.min(2)>150)&((sub.max(2)-sub.min(2))<30)&((np.add.outer(np.arange(Y0,Y1),np.arange(X0,X1)))>630)]
    pg=np.median(pipe,0).astype(np.uint8)
    for y in range(Y0,Y1):
        for x in range(X0,X1):
            p=a[y,x].astype(int); s=x+y
            if abs(s-622.5)<=3 or p.max()-p.min()>=40: continue
            if s<622.5 and p.min()<252: a[y,x]=(255,255,255)
            elif s>622.5 and p.min()<215: a[y,x]=pg
    return a
S['fig21']['custom']=fig21_custom

from PIL import ImageDraw
from figtr import font
CARDX=[(3,328),(359,685),(715,1041),(1074,1397)]
ROWS=[(124,342,157,4),(504,684,536,3),(846,986,876,2)]
CARDS={'en':[('Shop weld','Filled dot on the line. Made in the workshop.'),
 ('Field weld','Marked with an X or “FW”. Closed on site.'),
 ('Flange','Double stroke perpendicular to the line.'),
 ('90° elbow','Rounded corner between two welds.'),
 ('45° elbow','Change of direction at half the angle.'),
 ('Tee','Three welds around the intersection.'),
 ('Reducer','Trapezium: large end → small end.'),
 ('Valve','Two triangles (“bow\u00a0tie”). The type is given in the list.'),
 ('Support','With its identification number.'),
 ('Flow direction','The arrow shows which way the fluid flows.'),
 ('Dimension','Centreline or face distance, in mm.'),
 ('Elevation','Height of the pipe centreline.')],
 'fr':[('Soudure d’atelier','Point plein sur la ligne. Réalisée en atelier.'),
 ('Soudure de chantier','Marquée d’un X ou «\u00a0FW\u00a0». Réalisée sur chantier.'),
 ('Bride','Double trait perpendiculaire à la ligne.'),
 ('Coude à 90°','Angle arrondi entre deux soudures.'),
 ('Coude à 45°','Changement de direction à demi-angle.'),
 ('Té','Trois soudures autour du croisement.'),
 ('Réduction','Trapèze\u00a0: grand côté → petit côté.'),
 ('Vanne','Deux triangles («\u00a0nœud papillon\u00a0»). Le type figure dans la liste.'),
 ('Support','Avec son numéro d’identification.'),
 ('Sens d’écoulement','La flèche indique le sens du fluide.'),
 ('Cote','Distance entre axes ou faces, en mm.'),
 ('Élévation','Hauteur de l’axe du tube.')]}
def wrap(t,f,mw):
    out=[];cur=''
    for w in t.split(' '):
        c=(cur+' '+w).strip()
        if f.getlength(c)<=mw: cur=c
        else: out.append(cur); cur=w
    out.append(cur); return out
def cards_custom(a,lang):
    for r,(ey0,ey1,tb,maxl) in enumerate(ROWS):
        for c,(cx0,cx1) in enumerate(CARDX):
            a[ey0:ey1,cx0+8:cx1-8]=255
    return a
def cards_draw(img,lang):
    d=ImageDraw.Draw(img)
    for r,(ey0,ey1,tb,maxl) in enumerate(ROWS):
        for c,(cx0,cx1) in enumerate(CARDX):
            title,desc=CARDS[lang][r*4+c]
            x=cx0+27; mw=cx1-x-18
            ft=font('Bold',29); tl=wrap(title,ft,mw)
            y=tb
            for i,l in enumerate(tl):
                d.text((x,y),l,font=ft,fill=(20,24,29),anchor='ls'); y+=42
            y=y-42+46
            avail=(ey1-8-y)//37.5+1
            for size in [26,25,24,23,22]:
                fd=font('Regular',size); dl=wrap(desc,fd,mw)
                if len(dl)<=avail: break
            else: print('CARD OVER',lang,title,len(dl),avail)
            for l in dl:
                d.text((x,y),l,font=fd,fill=(31,41,52),anchor='ls'); y+=37.5
S['simbolos']=dict(e=[],custom=cards_custom,cards=cards_draw)
