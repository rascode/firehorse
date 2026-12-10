# P5: chunky title + edge-to-edge row on one perspective line; past/current levels in colour, later levels hollow
g9=open('/home/claude/gen9.py').read()
exec(g9[:g9.index("exec(src[:src.index")])          # gen8 source with the L6 beside+below patches
exec(src[:src.index("NEWPT.clear()\ng=[]")])
exec(src[src.index('css=(icss('):src.index('def brand(')])
g11=open('/home/claude/gen11.py').read()
pre=g11[:g11.index("# ================= P1")]
pre=pre.split('\n',3)[3]                              # skip gen11's own gen8 exec lines
exec(pre)
import sys, math, re
EXTRA_H=int(open('/tmp/seg_extra_h').read()) if __import__('os').path.exists('/tmp/seg_extra_h') else 3800
DOTS=lambda h,idd: f'<defs><pattern id="{idd}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.05" fill="rgba(242,240,234,.05)"></circle></pattern></defs><rect width="{PW}" height="{h}" fill="url(#{idd})"></rect>'
AV='/_blob/0221315f71086124974a9ecf072f44e7'
ROOT='#DA3A00'
LVC=['#38BDF8','#A78BFA','#2DD4BF','#FBBF24','#FF5A1F','#A3E635']
exec(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'carousel.py')).read())
CUR=int(sys.argv[1]) if len(sys.argv)>1 else 0         # active level index (0 = Settings)
SPLIT=True                                          # facts split around the row's etched lines
M=40; GAP=22; AY=836
NORAIL=(CUR==2)
if CUR==2: AY=1000
if NORAIL: AY=784
FEX={3:52,5:128}.get(CUR,0)          # active block reaching below the bottom rail
FACTS_ROW=AY+FEX; HERO=FACTS_ROW+150
FQS=[[(Xl,Yt,0),(Xr,Yt,0),(Xr,Yt,D),(Xl,Yt,D)],
        [(Xr,Yb,0),(Xr,Yb,D),(Xr,Yt,D),(Xr,Yt,0)],
        [(Xl,Yt,0),(Xr,Yt,0),(Xr,Yt,D),(Xl,Yt,D)],
        mv([(Xl,Yb,0),(Xr,Yb,0),(Xr,Yb,D),(Xl,Yb,D)],OFF['FLOOR']),
        mv([(Xl,Yb,0),(Xr,Yb,0),(Xr,Yt,0),(Xl,Yt,0)],OFF['FRONT']),
        [(Xl,Yb,0),(Xr,Yb,0),(Xr,Yt,0),(Xl,Yt,0)]]
def P5():
    g=[DOTS(HERO,'d5')]
    W=[];O=[]
    for i in range(6): x0,x1,y0,y1=bbox(i,1.0); W.append(x1-x0); O.append(x0)
    sc=(PW-2*M-5*GAP)/sum(W)
    A=[];x=M;BB=[]
    for i in range(6):
        b=bbox(i,sc); BB.append(b); A.append(x-b[0]); x+=(b[1]-b[0])+GAP
    globals()['s']=sc
    yT=(Yt-Yb)*sc+AY; yB=AY
    # the shared perspective: plane line and base line run edge to edge
    yK=S(Xl,Yt,D,AY)[1]   # back edge of the top plane
    for yy in (yK,yT,yB): g.append(f'<line x1="0" y1="{f(yy)}" x2="{PW}" y2="{f(yy)}" style="stroke:rgba(242,240,234,.26);stroke-width:1.3;stroke-dasharray:4 6"></line>')
    for i in range(6):
        globals()['ax']=A[i]; st=''.join(stage(i,AY))
        if False and i<CUR:   # non-active levels are all etched now
            if i==0: st=st.replace('class="jt"','class="jt" style="display:none"')
            g.append(f'<g class="fly" style="--d:{(5-i)*.09:.2f}s"><g class="past"{' style="opacity:.07"' if SPLIT else ''}>{st}</g></g>')
        elif i==CUR:
            for k in ('nw','od','nwl','ete'): st=st.replace(f'class="{k}',f'class="{k} lc{i}')
            st=st.replace('class="tv"',f'class="tv lc{i}"')
            if i==0: st=st.replace('class="jt"','class="jt" style="display:none"')
            g.append(f'<g class="fly" style="--d:{(5-i)*.09:.2f}s">{st}</g>'); ACT=st
        else:
            st=_re.sub(r'class="(tv|jt)[^"]*"','class="hxt"',st)
            st=_re.sub(r'class="(?!hxt)[^"]*"','class="hx"',st).replace('<g class="hx"','<g class="np"')
            g.append(f'<g class="fly" style="--d:{(5-i)*.09:.2f}s"><g{' style="opacity:.12"' if SPLIT else ''}>{st}</g></g>')
    # you are here
    globals()['ax']=A[CUR]
    pts=[S(Xl,Yt,0,AY),S(Xr,Yt,0,AY),S(Xr,Yt,D,AY),S(Xl,Yt,D,AY)]
    pts=[S(*v,AY) for v in FQS[CUR]]; cx=sum(p[0] for p in pts)/4; cy=sum(p[1] for p in pts)/4
    top_y=yK-34; C=LVC[CUR]
    TS=124; ty0=150; tyc=ty0+TS*.45
    ET='stroke-width:1.2;stroke-dasharray:6 4'
    g.append(f'<g class="yah"><circle class="dp" cx="{f(cx)}" cy="{f(cy)}" r="4" style="fill:none;stroke:{C};stroke-width:1.5"></circle><circle class="dp dp2" cx="{f(cx)}" cy="{f(cy)}" r="4" style="fill:none;stroke:{C};stroke-width:1.5"></circle><circle cx="{f(cx)}" cy="{f(cy)}" r="4.5" style="fill:{C}"></circle><line x1="{f(cx)}" y1="{f(cy)}" x2="{f(cx)}" y2="{f(top_y+12)}" style="stroke:#77746E;{ET}"></line></g>')
    xc=A[CUR]+bbox(CUR,sc)[0]; globals()['s']=sc; globals()['ax']=A[CUR]
    lab=('<div class="yah">'+T(xc,top_y-27,f'<span style="{MONO};font-size:10px;letter-spacing:.16em;color:{C}">YOU ARE HERE</span>','')
         +T(xc,top_y-9,f'<span style="{MONO};font-size:11px;letter-spacing:.14em;color:{WH};font-weight:500">0{CUR+1} {NAMES[CUR].upper()}</span>','')+'</div>')
    # tags above each block, on the same line as YOU ARE HERE
    tags=''
    for i in range(6):
        if i==CUR: continue
        col="#E8E6E0" if i<CUR else "#6E6B66"; xx=A[i]+BB[i][0]
        if SPLIT: col="rgba(242,240,234,.14)"
        tags+=f'<div class="fly" style="--d:{(5-i)*.09:.2f}s;position:absolute;left:0;top:0;white-space:nowrap">'+T(xx,top_y-9,f'<span style="{MONO};font-size:11px;letter-spacing:.14em;color:{col}">0{i+1} {NAMES[i].upper()}</span>','')+'</div>'
    tagy=top_y
    pass
    if NORAIL: g=[g[0]]; lab=''; tags=''
    svg=f'<svg viewBox="0 0 {PW} {HERO}" style="position:absolute;left:0;top:0;width:{PW}px;height:{HERO}px" role="img" aria-label="The six levels in one row on a shared perspective line. {NAMES[CUR]} and the levels before it are in colour; the later levels are hollow outlines.">{"".join(g)}</svg>'
    DESC=['The decisions under everything. Colour, space, size, type, radius and elevation, set once and read by every segment. Change a setting and the whole site follows.',
          'Segments are the single parts. The avatar takes its size and its ring colour straight from settings.',
          'Composites join segments. The avatar, a name and a tone chip become one row.',
          'Components arrange composites. The same rows line up under a header as a table.',
          'Structures close components into a section: a heading, an action and the table, doing one job.',
          'Templates stack structures into a whole page, ready to publish.'][CUR]
    CHIP=['9 SETTING SETS','17 SEGMENTS','14 COMPOSITES','2 COMPONENTS','STRUCTURES · AFTER V1','TEMPLATES · AFTER V1'][CUR]
    C=LVC[CUR]
    # big rendering of the current level, flexed right; its front-left top corner sits on the title's etched line
    DW=440; nl=0; ln_=0
    for w_ in DESC.split():
        if ln_+len(w_)*7.3>DW: nl+=1; ln_=0
        ln_+=len(w_)*7.3+4
    nl+=1
    RT=PW-56; TOPR=104; BOTR=top_y-44
    bx0,bx1,by0,by1=bbox(CUR,1.0); hh=by1-by0
    sb=min(7.5,560/(bx1-bx0),(BOTR-TOPR)/hh); top_=TOPR
    vx=RT-bx1*sb; globals()['s']=sb; globals()['ax']=vx; ayb=top_-by0*sb
    def _anchor(stl_):
        P__=[tuple(map(float,q.split(','))) for x_ in stl_ for pts in _re.findall(r'points="([^"]+)"',x_) for q in pts.split()]
        return min(P__,key=lambda p:(round(p[0]),-p[1]))
    def _pts(stl_): return [[tuple(map(float,q.split(','))) for q in pts.split()] for x_ in stl_ for pts in _re.findall(r'points="([^"]+)"',x_)]
    stl=stage(CUR,ayb); PL=_pts(stl); ys_=[p[1] for P_ in PL for p in P_]; ry0,ry1=min(ys_),max(ys_)
    tmin=80+nl*23.5+26+TS*.45; tmax=top_y-48-TS*.45
    tyc=min(max((ry0+ry1)/2,tmin),tmax)
    if not (ry0+12<=tyc<=ry1-12):
        dlt=(tyc-(ry0+ry1)/2); ayb+=dlt; stl=stage(CUR,ayb); PL=_pts(stl)
    XS=[]
    for P_ in PL:
        for (ax_,ay_),(bx_,by_) in zip(P_,P_[1:]+P_[:1]):
            if min(ay_,by_)<=tyc<=max(ay_,by_) and ay_!=by_: XS.append(ax_+(tyc-ay_)*(bx_-ax_)/(by_-ay_))
    xa=min(XS); VY=tyc; ty0=tyc-TS*.45
    XS=[]
    for x_ in stl:
        for pts in _re.findall(r'points="([^"]+)"',x_):
            P_=[tuple(map(float,q.split(','))) for q in pts.split()]
            for (ax_,ay_),(bx_,by_) in zip(P_,P_[1:]+P_[:1]):
                if min(ay_,by_)<=tyc<=max(ay_,by_) and ay_!=by_: XS.append(ax_+(tyc-ay_)*(bx_-ax_)/(by_-ay_))
    from PIL import ImageFont
    _ft=ImageFont.truetype('/tmp/gf/package/dist/fonts/geist-sans/Geist-Variable.ttf',TS)
    try: _ft.set_variation_by_axes([800])
    except Exception: pass
    WX=60+_ft.getlength(NAMES[CUR])-0.05*TS*len(NAMES[CUR])+0.2*TS+18
    FQ=FQS[CUR]
    def bl(u,v):
        q=FQ; return tuple((1-u)*(1-v)*q[0][k]+u*(1-v)*q[1][k]+u*v*q[2][k]+(1-u)*v*q[3][k] for k in range(3))
    def PN(u,v): return S(*bl(u,v),ayb)
    p0=PN(0,0); p1=PN(1,0); K=math.hypot(p1[0]-p0[0],p1[1]-p0[1])/400.0
    if CUR in (0,2,3): K*=.86
    def at(u,v,inner,dx=0,dy=0):
        p=PN(u,v); return f'<g transform="matrix({K:.4f} 0 0 {K:.4f} {p[0]+dx*K:.2f} {p[1]+dy*K:.2f})">{inner}</g>'
    CID=[0]
    def av(x,y,sz,ring=None):
        CID[0]+=1; i_=f'av{CUR}_{CID[0]}'
        o_=f'<circle cx="{x+sz/2}" cy="{y+sz/2}" r="{sz/2+6}" style="fill:none;stroke:{ring};stroke-width:3.5"></circle>' if ring else ''
        return o_+f'<clipPath id="{i_}"><circle cx="{x+sz/2}" cy="{y+sz/2}" r="{sz/2}"></circle></clipPath><image href="{AV}" x="{x}" y="{y}" width="{sz}" height="{sz}" preserveAspectRatio="xMidYMid slice" clip-path="url(#{i_})"></image>'
    def tx(x,y,t,sz,fill='#E8E6E0',w=500,mono=False,ls=0):
        fam="'Geist Mono',monospace" if mono else "Geist,sans-serif"
        return f'<text x="{x}" y="{y}" style="font-family:{fam};font-size:{sz}px;font-weight:{w};letter-spacing:{ls}em;fill:{fill}">{t}</text>'
    def chip(x,y,w,h,col,t,sz): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" style="fill:{col};fill-opacity:.14;stroke:{col};stroke-width:1.3"></rect>'+tx(x+h*.55,y+h*.5+sz*.36,t,sz,col,600)
    def hl(x,y,w): return f'<line x1="{x}" y1="{y}" x2="{x+w}" y2="{y}" style="stroke:#34343A;stroke-width:1.2"></line>'
    GR='#8A8A8A'
    PEOPLE=[('Mason Reed','Design','#38BDF8','Lead'),('Ava Torres','Product','#A78BFA','Online'),('Leo Park','Ops','#FBBF24','Away')]
    def prow(p,avs,nm,role_x=None,cx_=0,cw=0,ch=0):
        n,r_,col,st_=p
        o_=av(0,-avs/2,avs)+tx(avs+14,nm*.36,n,nm,'#E8E6E0',600)
        if role_x: o_+=tx(role_x,nm*.33,r_,nm*.8,GR,400)
        if cw: o_+=chip(cx_,-ch/2,cw,ch,col,st_ if role_x else r_,ch*.46)
        return o_
    CT=''
    if CUR==0:
        for k,col in enumerate(['#38BDF8','#A78BFA','#2DD4BF','#FBBF24','#FF5A1F','#A3E635']):
            CT+=at([.22,.5,.78][k%3],[.66,.3][k//3],f'<circle cx="0" cy="0" r="30" style="fill:{col}"></circle>')
    if CUR==1:
        for k,(u,sz,ring) in enumerate(((.22,44,None),(.5,60,None),(.8,78,'#38BDF8'))):
            CT+=at(u,.5,av(-sz/2,-sz/2,sz,ring))
    if CUR==2:
        for k,p in enumerate(PEOPLE[:2]): CT+=at(.1,[.68,.3][k],prow(p,46,20,None,206,74,26))
    if CUR==3:
        CT+=at(.08,.7,tx(0,0,'NAME',12,GR,500,True,.12)+tx(170,0,'ROLE',12,GR,500,True,.12)+hl(0,12,330))
        for k,p in enumerate(PEOPLE[:2]): CT+=at(.08,[.46,.2][k],prow(p,36,17,170))
    if CUR==4:
        CT+=at(0,1,tx(40,74,'Your team',30,'#F2F0EA',700)+tx(40,102,'3 people',15,GR,400)+f'<rect x="262" y="48" width="98" height="38" rx="19" style="fill:{C}"></rect>'+tx(288,73,'Invite',16,'#0B0B0C',700)
                +hl(40,148,320)+''.join(f'<g transform="translate(40 {186+k*62})">{prow(p,36,16,150,240,80,26)}</g>'+(hl(40,217+k*62,320) if k==0 else '') for k,p in enumerate(PEOPLE[:2])))
    if CUR==5:
        CT+=at(0,1,'<rect x="0" y="0" width="400" height="44" style="fill:#141416"></rect><rect x="24" y="13" width="18" height="18" rx="3" style="fill:#DA3A00"></rect>'+tx(50,28,'_acme',14,'#F2F0EA',600)+tx(300,28,'Team',12,GR,500)+tx(344,28,'Docs',12,GR,500)
                +tx(36,104,'Meet the team',28,'#F2F0EA',700)+tx(36,128,'The people behind every release.',13,GR,400)
                +'<rect x="36" y="158" width="328" height="170" rx="10" style="fill:#121214;stroke:#34343A;stroke-width:1.3"></rect>'+tx(56,192,'Your team',17,'#F2F0EA',700)
                +f'<rect x="282" y="174" width="64" height="26" rx="13" style="fill:{C}"></rect>'+tx(296,192,'Invite',12,'#0B0B0C',700)
                +''.join(f'<g transform="translate(56 {244+k*50})">{prow(p,30,14,None,186,70,22)}</g>' for k,p in enumerate(PEOPLE[:2])))
    idx=len(stl)
    if CUR==2: idx=2
    if CUR==3: idx=next(i for i,x in enumerate(stl) if 'class="np"' in x)+1
    if CUR==5: idx=max(i for i,x in enumerate(stl) if 'nw front' in x)+1
    stl.insert(idx,f'<g class="face">{CT}</g>')
    if CUR==3: stl=[x if ('class="np"' in x or 'face' in x) else x.replace('<polygon ','<polygon style="fill-opacity:.35" ',1) for x in stl]
    stb=''.join(stl)
    for k in ('nw','od','nwl','ete'): stb=stb.replace(f'class="{k}',f'class="{k} lc{CUR}')
    stb=stb.replace('class="tv"',f'class="tv lc{CUR}"')
    if CUR==0: stb=stb.replace('class="jt"','class="jt" style="display:none"')
    cube=''
    big=f'<g class="bigv">{stb}</g>{cube}<circle cx="{f(xa)}" cy="{f(VY)}" r="4" style="fill:{C}"></circle>'
    INFO=[('The plane','Nothing. Settings are the root.','Every segment','Tones and greys: the colours everything reads.','Live'),
          ('The wall','Settings','Composites','A panel of avatars, sized and ringed by settings.','Live'),
          ('The joint','Segments','Components','Avatar, name and chip joined into a row.','Live'),
          ('The floor','Composites','Structures','The rows lined up under a header: a table.','Live'),
          ('The front','Components','Templates','The table inside a section with a heading and an action.','After V1'),
          ('The page','Structures','Every page','The section placed on a page, more beside and below.','After V1')][CUR]
    row=lambda k,v,hl=False: f'<div style="display:grid;grid-template-columns:96px 1fr;gap:12px;padding:9px 0;border-top:1px dashed #34343A"><span style="{MONO};font-size:10px;letter-spacing:.14em;color:#8A8A8A">{k}</span><span style="{SANS};font-size:13px;line-height:1.45;color:{C if hl else "#E8E6E0"}">{v}</span></div>'
    cell=lambda k,v,hl=False: f'<div style="border-top:1px dashed #34343A;border-bottom:1px dashed #34343A;padding:9px 0 10px"><div style="{MONO};font-size:10px;letter-spacing:.14em;color:#8A8A8A;margin-bottom:6px">{k}</div><div style="{SANS};font-size:13px;line-height:1.4;color:{C if hl else "#E8E6E0"}">{v}</div></div>'
    cnt=CHIP.split(' · ')[0].title() if '·' in CHIP else CHIP.capitalize()
    # facts strip, after the family page facts (fam-facts / fam-fact / fam-g)
    ICO={'hash':'<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>','grid':'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
         'down':'<path d="M12 3v14M6 11l6 6 6-6M5 21h14"/>','up':'<path d="M12 21V7M6 13l6-6 6 6M5 3h14"/>','branch':'<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 5-12 3-12 7"/>','ruler':'<path d="M3 17 17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>','pulse':'<path d="M3 12h4l3-8 4 16 3-8h4"/>'}
    ico=lambda n: f'<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:#8A8A8A;stroke-width:2;stroke-linecap:round;stroke-linejoin:round">{ICO[n]}</svg>'
    def gl(kind,on):
        if kind=='cells': return '<span class="fg fg--cells">'+''.join(f'<i{" data-on" if k<on else ""}></i>' for k in range(12))+'</span>'
        if kind=='bars': return '<span class="fg fg--bars">'+''.join(f'<i{" data-on" if k<on else ""}></i>' for k in range(5))+'</span>'
        if kind=='ladder': return '<span class="fg fg--lad">'+''.join(f'<i style="--c:{LVC[k]}"{" data-on" if k==on else ""}></i>' for k in range(6))+'</span>'
        if kind=='steps': return '<span class="fg">'+''.join(f'<i{" data-on" if k<on else ""}></i>' for k in range(3))+'</span>'
        if kind=='ticks': return '<span class="fg fg--ticks">'+''.join(f'<i{" data-on" if k<on else ""}></i>' for k in range(10))+'</span>'
    def fact(icn,lab,g_,b_,sm,col=None):
        col=col or C
        return f'<div class="ff" style="--lv:{col}"><span class="ff__k">{ico(icn).replace("stroke:#8A8A8A","stroke:"+col)}{lab}</span><div class="ff__v">{g_}<span><b>{b_}</b><small>{sm}</small></span></div></div>'
    NUM=['9','17','14','2','—','—'][CUR]; UNIT=['setting sets','segments','composites','components','after V1','after V1'][CUR]
    BF=(['Nothing','the root'] if CUR==0 else [NAMES[CUR-1],f'level {CUR}'])
    RB=([NAMES[CUR+1],f'level {CUR+2}'] if CUR<5 else ['Every page','the end of the line'])
    ST=['Live','v1.1'] if CUR<4 else ['Soon','after V1']
    facts=(fact('grid','Count',gl('cells',12 if CUR<4 else 3),NUM,UNIT)
           +fact('down','Built from',gl('ladder',max(CUR-1,-1)) if CUR else gl('ladder',-1),BF[0],BF[1],LVC[CUR-1] if CUR else ROOT)
           +fact('branch','Level',gl('ladder',CUR),NAMES[CUR],f'level {CUR+1} of 6')
           +fact('up','Read by',gl('ladder',min(CUR+1,5)) if CUR<5 else gl('ladder',-1),RB[0],RB[1],LVC[CUR+1] if CUR<5 else ROOT)
           +fact('ruler','Sizes',gl('bars',5),'XS–XL','five sizes',ROOT)
           +fact('pulse','Status',gl('steps',3 if CUR<4 else 1),ST[0],ST[1],'#A3E635' if CUR<4 else '#FBBF24')
           +f'<div class="ff ff--acts"><a href="#" class="ffb">COPY MARKUP</a><a href="#" class="ffb">SEND TO AN AGENT</a></div>')
    info=T(0,max(b[3] for b in BB)+AY+40,f'<div class="ffs" style="--lv:{C}">{facts}</div>','',w=PW)
    if SPLIT:
        FX0=A[CUR]+BB[CUR][1]+90; DESC_BAND=(FX0,yK,yT-yK)
        info=T(0,FACTS_ROW,f'<div class="ffs ffs--etched{" ffs--notop" if FEX==0 and not NORAIL else ""}" style="--lv:{C}">{facts}</div>','',w=PW)
    # ---------- white level cube, count and description ----------
    def sym(i,size,col=None):
        s0,a0=globals()['s'],globals()['ax']
        x0_,x1_,y0_,y1_=bbox(i,1.0); k_=size*.74/max(x1_-x0_,y1_-y0_)
        globals()['s']=k_; globals()['ax']=(size-(x1_-x0_)*k_)/2-x0_*k_
        st_=''.join(stage(i,(size-(y1_-y0_)*k_)/2-y0_*k_))
        def rs(m):
            tag,cls=m.group(1),m.group(2)
            if tag=='polygon':
                da='stroke-dasharray:2.4 1.8;' if ('odt' in cls or 'od ' in cls+' ') else ''
                if col:
                    fl=(col+'40') if 'right' in cls else ('none' if 'odt' in cls else '#0B0B0C')
                    return f'<polygon style="fill:{fl};stroke:{col};stroke-width:1.3;stroke-linejoin:round;{da}"'
                fl='#D6D4CE' if 'right' in cls else ('none' if 'odt' in cls else '#FFFFFF')
                return f'<polygon style="fill:{fl};stroke:#0B0B0C;stroke-width:1.3;stroke-linejoin:round;{da}"'
            lc_=col or '#0B0B0C'
            if any(c in cls for c in ('tv','ete','jt')): return f'<line style="stroke:{lc_};stroke-width:.8;stroke-dasharray:2.4 1.8"'
            return f'<line style="stroke:{lc_};stroke-width:1.3"'
        st_=_re.sub(r'<(polygon|line) class="([^"]*)"',rs,st_)
        st_=_re.sub(r'<g class="np"[^>]*>','<g>',st_)
        globals()['s'],globals()['ax']=s0,a0
        return f'<svg viewBox="0 0 {size} {size}" width="{size}" height="{size}" aria-hidden="true" style="display:block">{st_}</svg>'
    # ---------- the showcase on the right ----------
    AV1='/_blob/0221315f71086124974a9ecf072f44e7'; AV2='/_blob/13f3de0932dc86326c60b106d5e3d82b'
    SX=700; SY=150; SW=PW-44-SX;
    FX=lambda fw: min((SW-fw)/2+40, SW-fw); SH=top_y-56-SY
    ET2='stroke:rgba(242,240,234,.16);stroke-width:1;stroke-dasharray:5 5'
    ET3='stroke:rgba(242,240,234,.42);stroke-width:1;stroke-dasharray:5 4'
    FB=[0]
    def box(x,y,w,h):   # an etched cube frame with guides running out to the panel edge
        FB[0]=y+h
        o_=f'<line x1="0" y1="{y}" x2="{SW}" y2="{y}" style="{ET2}"></line><line x1="0" y1="{y+h}" x2="{SW}" y2="{y+h}" style="{ET2}"></line>'
        o_+=f'<line x1="{x}" y1="0" x2="{x}" y2="{SH}" style="{ET2}"></line><line x1="{x+w}" y1="0" x2="{x+w}" y2="{SH}" style="{ET2}"></line>'
        o_+=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" style="fill:none;{ET3}"></rect>'
        for cx_,cy_ in ((x,y),(x+w,y),(x,y+h),(x+w,y+h)): o_+=f'<path d="M{cx_-7} {cy_}H{cx_+7}M{cx_} {cy_-7}V{cy_+7}" style="stroke:#F2F0EA;stroke-width:1.4"></path>'
        return o_
    def lead(x1,y1,x2,y2,col='#F2F0EA'): return f'<circle cx="{x1}" cy="{y1}" r="2.8" style="fill:{col}"></circle><path d="M{x1} {y1}H{x2}" style="stroke:rgba(242,240,234,.5);stroke-width:1;stroke-dasharray:5 4"></path>'
    def call(px,py,side,kk,vv,src,isrc,fx,fy,fw,fh):
        col=LVC[isrc]; d_=f'<circle cx="{px}" cy="{py}" r="2.8" style="fill:{col}"></circle>'
        if side=='R': return d_+f'<path d="M{px} {py}H{fx+fw+26}" style="stroke:rgba(242,240,234,.5);stroke-width:1;stroke-dasharray:5 4"></path>', note(fx+fw+34,py,kk,vv,src,isrc)
        if side=='L': return d_+f'<path d="M{px} {py}H{fx-26}" style="stroke:rgba(242,240,234,.5);stroke-width:1;stroke-dasharray:5 4"></path>', note(fx-34,py,kk,vv,src,isrc,True)
        ny=fy-24-62
        return d_+f'<path d="M{px} {py}V{fy-22}" style="stroke:rgba(242,240,234,.5);stroke-width:1;stroke-dasharray:5 4"></path>', note(px-2,ny+14,kk,vv,src,isrc)
    def note(x,y,k,v,src,i_src,right=False):
        al='right' if right else 'left'; jf='flex-end' if right else 'flex-start'
        return (f'<div style="position:absolute;left:{x-(172 if right else 0)}px;top:{y-14}px;width:172px;text-align:{al}">'
                f'<div style="{MONO};font-size:10px;letter-spacing:.14em;color:{LVC[i_src]};opacity:.85">{k}</div>'
                f'<div style="{SANS};font-size:15px;font-weight:600;color:#F2F0EA;margin:3px 0 6px">{v}</div>'
                f'<div style="display:flex;align-items:center;gap:7px;justify-content:{jf}"><span style="width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center">{sym(i_src,18,LVC[i_src])}</span>'
                f'<span style="{MONO};font-size:10px;letter-spacing:.1em;color:#6E6B66">FROM {src}</span></div></div>')
    def avi(x,y,sz,src,ring=None,gap=6):
        r_=f'<div style="position:absolute;left:{x-gap-3}px;top:{y-gap-3}px;width:{sz+2*gap+6}px;height:{sz+2*gap+6}px;border-radius:50%;box-sizing:border-box;border:3px solid {ring}"></div>' if ring else ''
        r_=r_.replace('<div style=','<div class="in-av" style=',1)
        return r_+f'<img class="in-av" src="{src}" alt="" style="position:absolute;left:{x}px;top:{y}px;width:{sz}px;height:{sz}px;border-radius:50%;object-fit:cover;filter:grayscale(.15)">'
    def chp(t,col,sz=12): return f'<span style="display:inline-flex;align-items:center;height:{sz*2}px;padding:0 {sz*.8}px;border-radius:999px;border:1px solid {col};background:{col}22;{SANS};font-size:{sz}px;font-weight:600;color:{col}">{t}</span>'
    def rowc(av_,n,role,chip_t,col,w,sz=1.0):
        return (f'<div style="display:flex;align-items:center;gap:{14*sz}px;width:{w}px;padding:{12*sz}px {16*sz}px;box-sizing:border-box">'
                f'<img src="{av_}" alt="" style="width:{40*sz}px;height:{40*sz}px;border-radius:50%;object-fit:cover">'
                f'<div style="flex:1"><div style="{SANS};font-size:{15*sz}px;font-weight:600;color:#F2F0EA">{n}</div><div style="{SANS};font-size:{12.5*sz}px;color:#8A8A8A;margin-top:2px">{role}</div></div>{chp(chip_t,col,11*sz)}</div>')
    SV=''; HT=''; CALLS=[]; CWS=''
    def legend(items,fx,fy,fw,fh):
        o_s=''; o_h=''; n_=len(items); ny=fy+fh+50
        for k,(px,py,kk,vv,src,isrc) in enumerate(items):
            nx=fx+k*max(fw/n_,190)
            o_s+=f'<circle cx="{px}" cy="{py}" r="2.6" style="fill:{LVC[isrc]}"></circle><path d="M{px} {py}V{fy+fh+22}H{nx}V{ny-16}" style="fill:none;stroke:rgba(242,240,234,.5);stroke-width:1"></path>'
            o_h+=note(nx,ny,kk,vv,src,isrc)
        return o_s,o_h
    if CUR==1:
        A_=168; fw=250; fy=46; fx=40; FB[0]=fy+fw
        cx_,cy_=fx+fw/2,fy+fw/2; HT+=avi(cx_-A_/2,cy_-A_/2,A_,AV2,'#38BDF8',7)
        R_=A_/2+10
        Rr=A_/2+8.5
        from PIL import ImageFont as _IF3
        _r3=_IF3.truetype('/tmp/gf/package/dist/fonts/geist-mono/GeistMono-Regular.ttf',11); _b3=_IF3.truetype('/tmp/gf/package/dist/fonts/geist-mono/GeistMono-Bold.ttf',11)
        _w3=lambda t,ft: ft.getlength(t.upper())+0.12*11*len(t)
        items=[('RING','Sky tone'),('SIZE','XL · 168 px'),('RADIUS','Full circle'),('GAP','Step 2 · 7 px')]
        cw3=max(16+22+_w3('01 SETTINGS',_r3)+33+_w3(k+' ',_r3)+_w3(v,_b3)+20 for k,v in items)+4
        chx=fx+fw+70
        for k,(kk,vv) in enumerate(items):
            yy=cy_+(k-1.5)*54; tx_=cx_+math.sqrt(max(Rr*Rr-(yy-cy_)**2,0))
            SV+=f'<path d="M{f(tx_)} {f(yy)}H{f(chx)}" style="fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4"></path><circle cx="{f(tx_)}" cy="{f(yy)}" r="2.4" style="fill:#38BDF8"></circle>'
            HT+=(f'<a href="#" class="eye" style="position:absolute;left:{f(chx)}px;top:{f(yy-20)}px;width:{f(cw3)}px;height:40px">'
                 f'<span class="eye__seg">{sym(0,14,LVC[0])}<span>01 SETTINGS</span></span>'
                 f'<span class="eye__seg"><span style="color:{LVC[0]}">{kk}</span><strong>{vv}</strong></span></a>')



        sizes=[('XS',20),('S',28),('M',36),('L',46),('XL',58)]; tw=sum(z for _,z in sizes)+4*22; x_=cx_-tw/2; base=fy+fw+96
        for n,z in sizes:
            HT+=f'<img class="in-ch" src="{AV2}" alt="" style="--d:{.9+sizes.index((n,z))*.06:.2f}s;position:absolute;left:{x_}px;top:{base-z}px;width:{z}px;height:{z}px;border-radius:50%;object-fit:cover;opacity:{1 if n=="XL" else .55}">'
            HT+=f'<div class="in-ch" style="--d:{.9+sizes.index((n,z))*.06:.2f}s;position:absolute;left:{x_}px;top:{base+10}px;width:{z}px;text-align:center;{MONO};font-size:10px;letter-spacing:.12em;color:{"#F2F0EA" if n=="XL" else "#6E6B66"}">{n}</div>'; x_+=z+22
        HT+=f'<div class="in-ch" style="--d:.85s;position:absolute;left:{cx_-tw/2-96}px;top:{base-14}px;{MONO};font-size:10px;letter-spacing:.14em;color:#6E6B66">SIZE SCALE</div>'
    if CUR!=1:
        EDGE='border:1px dashed rgba(242,240,234,.3);border-radius:3px;background:transparent'
        ETCHB='border:1px dashed rgba(242,240,234,.24);border-radius:3px;background:transparent'
        def pill(t,col,fs=12): return f'<span style="display:inline-flex;align-items:center;height:{fs*2}px;padding:0 {fs*.8}px;border-radius:999px;border:1px solid {col};background:{col}22;{SANS};font-size:{fs}px;font-weight:600;color:{col}">{t}</span>'
        def avr(src,sz,ring=None): return (f'<span style="position:relative;display:inline-block;width:{sz}px;height:{sz}px;flex:none">'+(f'<span style="position:absolute;inset:-{sz*.07:.0f}px;border-radius:50%;border:{max(2,sz*.03):.1f}px solid {ring}"></span>' if ring else '')+f'<img src="{src}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block"></span>')
        if CUR==0:   # tone orbit
            iw=ih=300; cxo=cyo=150; RO=128; RI=80
            tones=['#38BDF8','#A78BFA','#2DD4BF','#FBBF24','#FF5A1F','#A3E635','#F472B6','#60A5FA','#DA3A00']
            IT=f'<div style="position:relative;width:{iw}px;height:{ih}px"><span style="position:absolute;left:{cxo-RO}px;top:{cyo-RO}px;width:{2*RO}px;height:{2*RO}px;border-radius:50%;border:1px dashed rgba(242,240,234,.22)"></span><span style="position:absolute;left:{cxo-RI}px;top:{cyo-RI}px;width:{2*RI}px;height:{2*RI}px;border-radius:50%;border:1px dashed rgba(242,240,234,.14)"></span>'
            for k,c in enumerate(tones):
                a=math.radians(-90+40*k); IT+=f'<i style="position:absolute;left:{cxo+RO*math.cos(a)-15:.1f}px;top:{cyo+RO*math.sin(a)-15:.1f}px;width:30px;height:30px;border-radius:50%;background:{c}"></i>'
            for k in range(12):
                a=math.radians(-90+30*k); IT+=f'<i style="position:absolute;left:{cxo+RI*math.cos(a)-6:.1f}px;top:{cyo+RI*math.sin(a)-6:.1f}px;width:12px;height:12px;border-radius:3px;background:hsl(0 0% {12+k*7.2}%)"></i>'
            IT+=(f'<span style="position:absolute;left:0;right:0;top:{cyo-34}px;text-align:center;{SANS};font-size:44px;font-weight:800;letter-spacing:-.04em;color:#F2F0EA">Aa</span>'
                 f'<span style="position:absolute;left:0;right:0;top:{cyo+16}px;display:flex;justify-content:center;gap:5px">'+''.join(f'<i style="width:13px;height:13px;border:1.4px solid #BDBBB5;border-radius:{r}px"></i>' for r in (0,3,7))+'</span></div>')
            a=math.radians(-10); a2=math.radians(60)
            TG=[(cxo+RO*math.cos(a)+15,cyo+RO*math.sin(a),'TONES','9 tones','01 SETTINGS',0),(cxo+28,cyo-8,'TYPE','Geist + Mono','01 SETTINGS',0),(cxo+24,cyo+22,'RADIUS','4 steps','01 SETTINGS',0),(cxo+RI*math.cos(a2)+6,cyo+RI*math.sin(a2),'NEUTRALS','12 steps','01 SETTINGS',0)]
        if CUR==2:   # avatar, name and chip joined, very large
            iw,ih=580,270
            CPL=[('Lead','#38BDF8'),('Online','#2DD4BF'),('Away','#FBBF24'),('Busy','#FF5A1F')]
            pills=''.join(f'<span class="cvp cvp--{k}">{pill(t,c,16)}</span>' for k,(t,c) in enumerate(CPL))
            IT=(f'<div class="cv-card" style="display:flex;align-items:center;gap:34px;height:{ih}px;padding:0 40px;box-sizing:border-box;border:1px dashed rgba(242,240,234,.3);border-radius:var(--rad);transition:border-radius .4s">'
                f'<span style="position:relative;display:inline-block;width:170px;height:170px;flex:none"><span style="position:absolute;inset:-12px;border-radius:50%;border:5.1px solid var(--ring);transition:border-color .4s"></span><img src="{AV2}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block"></span>'
                f'<div style="flex:1"><div style="font-family:var(--nf);font-size:46px;font-weight:800;letter-spacing:var(--nls);color:#F2F0EA;line-height:1;white-space:nowrap">Theo Grant</div><div style="{SANS};font-size:19px;color:#8A8A8A;margin:10px 0 18px">Brand designer</div>{pills}</div></div>')
            IT=f'<div style="position:relative">{IT}<span style="position:absolute;left:18px;top:14px;display:inline-flex;align-items:center;gap:8px"><span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:15px;border-radius:2px;background:{LVC[2]};{MONO};font-size:9px;font-weight:700;color:#161616">03</span><span style="{MONO};font-size:9.5px;letter-spacing:.14em;color:#8A8A8A">COMPOSITES</span></span></div>'
            COMP=IT
            TG=[(40+85,ih/2+85+12,'AVATAR','Size L','02 SEGMENTS',1),(470,119,'NAME','Geist 800','01 SETTINGS',0),(268,201,'CHIP','Tone','02 SEGMENTS',1)]
        if CUR==3:   # three composites on a rail, no table chrome
            iw,ih=370,262
            rows=[(AV2,'Theo Grant','Brand designer','Lead','#38BDF8'),(AV1,'Mason Reed','Product','Online','#A78BFA'),(AV2,'June Hale','Engineering','Away','#FBBF24')]
            IT=(f'<div style="position:relative"><div style="display:flex;padding:0 14px 12px 58px;{MONO};font-size:10px;letter-spacing:.14em;color:#8A8A8A"><span style="flex:1">NAME</span><span>STATUS</span></div>'
                f'<i style="position:absolute;left:33px;top:46px;bottom:36px;border-left:1px dashed {C}"></i>'
                +''.join(f'<div style="display:flex;align-items:center;gap:14px;height:64px;margin-bottom:10px;padding:0 14px;box-sizing:border-box;{EDGE}">{avr(a,38)}<div style="flex:1"><div style="{SANS};font-size:15px;font-weight:600;color:#F2F0EA">{n}</div><div style="{SANS};font-size:12px;color:#8A8A8A">{r_}</div></div>{pill(c_,col,11)}</div>' for a,n,r_,c_,col in rows)+'</div>')
            TG=[(iw-60,8,'HEADER','Mono · XS','01 SETTINGS',0),(iw,32+64+42,'ROW','Composite ×3','03 COMPOSITES',2),(iw-40,32+2*74+32,'STATUS','Tone chip','02 SEGMENTS',1)]
        if CUR==4:   # a section: edges, a title, a face pile and one action
            iw,ih=380,236
            pile=''.join(f'<span style="margin-left:{0 if k==0 else -12}px;border-radius:50%;box-shadow:0 0 0 3px #161616">{avr([AV2,AV1][k%2],44)}</span>' for k in range(5))
            IT=(f'<div style="height:{ih}px;box-sizing:border-box;padding:28px 26px;{EDGE};display:flex;flex-direction:column;justify-content:space-between">'
                f'<div><div style="{MONO};font-size:10px;letter-spacing:.14em;color:{C};margin-bottom:10px">SECTION · TEAM</div><div style="{SANS};font-size:34px;font-weight:800;letter-spacing:-.035em;color:#F2F0EA;line-height:1">Your team</div><div style="{SANS};font-size:14px;color:#8A8A8A;margin-top:8px">The people behind every release.</div></div>'
                f'<div style="display:flex;align-items:center;justify-content:space-between"><div style="display:flex;align-items:center">{pile}<span style="margin-left:10px;{MONO};font-size:11px;color:#8A8A8A">+12</span></div>'
                f'<span style="display:inline-flex;align-items:center;height:36px;padding:0 18px;border-radius:999px;background:#F2F0EA;{SANS};font-size:13px;font-weight:700;color:#161616">Invite</span></div></div>')
            TG=[(250,64,'TITLE','Geist 800','01 SETTINGS',0),(150,ih-28,'FACES','Avatar pile','03 COMPOSITES',2,'D'),(iw-26,ih-46,'ACTION','Button · M','02 SEGMENTS',1)]
        if CUR==5:   # a page: chrome edges, sections inside, more pages behind
            iw,ih=340,270
            IT=(f'<div style="position:relative;width:{iw}px;height:{ih}px">'
                f'<div style="position:absolute;left:28px;top:-18px;width:{iw}px;height:{ih}px;{ETCHB};opacity:.6"></div><div style="position:absolute;left:14px;top:-9px;width:{iw}px;height:{ih}px;{ETCHB};opacity:.8"></div>'
                f'<div style="position:absolute;inset:0;{EDGE};background:rgba(22,22,22,.55);padding:14px 16px;box-sizing:border-box">'
                f'<div style="display:flex;align-items:center;gap:8px;padding-bottom:12px;border-bottom:1px dashed rgba(242,240,234,.2)"><i style="width:12px;height:12px;border-radius:3px;background:#DA3A00"></i><span style="{SANS};font-size:12px;font-weight:600;color:#F2F0EA;flex:1">_acme</span><i style="width:26px;height:4px;border-radius:2px;background:#3A3A40"></i><i style="width:26px;height:4px;border-radius:2px;background:#3A3A40"></i></div>'
                f'<div style="padding:20px 2px 14px"><div style="{SANS};font-size:24px;font-weight:800;letter-spacing:-.03em;color:#F2F0EA">Meet the team</div><div style="width:70%;height:5px;border-radius:3px;background:#2C2C30;margin-top:10px"></div></div>'
                f'<div style="{EDGE};padding:12px 12px;display:flex;align-items:center;gap:10px">{avr(AV2,30)}<div style="flex:1"><div style="width:70%;height:6px;border-radius:3px;background:#3A3A40"></div><div style="width:45%;height:5px;border-radius:3px;background:#2C2C30;margin-top:6px"></div></div>{pill("Lead","#38BDF8",10)}</div>'
                f'<div style="{ETCHB};height:64px;margin-top:12px;display:flex;align-items:center;justify-content:center;{MONO};font-size:10px;letter-spacing:.14em;color:#6E6B66">+ SECTION</div></div></div>')
            TG=[(iw-16,22,'NAV','Menu row','04 COMPONENTS',3),(200,82,'HEADING','Geist 800','01 SETTINGS',0),(iw-16,150,'SECTION','Structure','05 STRUCTURES',4)]
        # exploded stack: the current level in front, every level it is built from layered behind it
        OFF=26 if CUR<5 else 19; NB=CUR
        def mini(j):
            if j==0: return ''.join(f'<i style="width:9px;height:9px;border-radius:50%;background:{c}"></i>' for c in LVC[:5])
            if j==1: return f'<img src="{AV2}" alt="" style="width:16px;height:16px;border-radius:50%;object-fit:cover"><i style="width:26px;height:12px;border-radius:999px;border:1px solid #38BDF8"></i>'
            if j==2: return f'<i style="width:12px;height:12px;border-radius:50%;background:#3A3A40"></i><i style="width:44px;height:4px;border-radius:2px;background:#3A3A40"></i><i style="width:22px;height:10px;border-radius:999px;border:1px solid #A78BFA"></i>'
            if j==3: return ''.join(f'<i style="width:{w}px;height:4px;border-radius:2px;background:#3A3A40"></i>' for w in (40,40,40))
            return f'<i style="width:46px;height:6px;border-radius:2px;background:#3A3A40"></i><i style="width:24px;height:12px;border-radius:999px;background:#5A5A60"></i>'
        Wt=iw+NB*OFF; Ht=ih+NB*OFF
        plates=''
        for j in range(NB):
            d=NB-j
            plates+=(f'<div class="xpl" style="--d:{d};position:absolute;left:{d*OFF}px;top:{(NB-d)*OFF}px;width:{iw}px;height:{ih}px;box-sizing:border-box;border:1px dashed rgba(242,240,234,.3);border-radius:3px;background:rgba(22,22,22,.62);z-index:{j}">'
                     f'<div style="display:flex;align-items:center;justify-content:space-between;height:{OFF}px;padding:0 10px">'
                     f'<span style="display:inline-flex;align-items:center;gap:8px"><span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:15px;border-radius:2px;background:{LVC[j]};{MONO};font-size:9px;font-weight:700;color:#161616">0{j+1}</span><span style="{MONO};font-size:9.5px;letter-spacing:.14em;color:#8A8A8A">{NAMES[j].upper()}</span></span>'
                     f'<span style="display:inline-flex;align-items:center;gap:5px">{mini(j)}</span></div></div>')
        axis=''
        if NB:
            for (x0_,y0_) in ((0,NB*OFF),(iw,NB*OFF),(iw,NB*OFF+ih)):
                axis+=f'<line x1="{x0_}" y1="{y0_}" x2="{x0_+NB*OFF}" y2="{y0_-NB*OFF}" style="stroke:rgba(242,240,234,.22);stroke-width:1;stroke-dasharray:3 4"></line>'
        IT=(f'<div class="xst" style="position:relative;width:{Wt}px;height:{Ht}px">{plates}'
            f'<svg width="{Wt}" height="{Ht}" style="position:absolute;left:0;top:0;overflow:visible;z-index:{NB}" aria-hidden="true">{axis}</svg>'
            f'<div class="xpl xpl--front" style="--d:0;position:absolute;left:0;top:{NB*OFF}px;width:{iw}px;height:{ih}px;z-index:{NB+1};background:rgba(22,22,22,.55)">{IT}</div></div>')
        if CUR==2: IT=carousel(COMP,iw,ih,OFF,MONO,SANS,AV1,AV2)
        TG=[(t[0],t[1]+NB*OFF)+tuple(t[2:]) for t in TG]
        ih_front=ih; iw_front=iw; iw,ih=Wt,Ht
        from PIL import ImageFont as _IF4
        _r4=_IF4.truetype('/tmp/gf/package/dist/fonts/geist-mono/GeistMono-Regular.ttf',11); _b4=_IF4.truetype('/tmp/gf/package/dist/fonts/geist-mono/GeistMono-Bold.ttf',11)
        _w4=lambda t,ft: ft.getlength(t.upper())+0.12*11*len(t)
        cw4=max(16+22+_w4(t[4],_r4)+33+_w4(t[2]+' ',_r4)+_w4(t[3],_b4)+20 for t in TG)+4
        chx=SW-cw4; ix=chx-90-iw; iy=192-ih/2; icy=iy+NB*OFF+ih_front/2; IX_LEFT=ix
        if CUR==2:
            ix=SW+4-iw-64; iy=118 if NORAIL else 58; icy=iy+ih/2; IX_LEFT=ix; FACTS_Y=SY+iy+ih
            HT+=f'<div class="in-av" style="position:absolute;left:{f(ix)}px;top:{f(iy)}px;width:{iw}px">{IT}</div>'
            CHY=iy+ih+64; gapc=18; rowg=56
            POS=[(ix+(k%2)*(cw4+gapc), CHY+(k//2)*rowg) for k in range(len(TG))]
            CHIPS2=(POS,cw4)
            for k,((tx_,ty_,kk,vv,src,isrc),(x_,y_)) in enumerate(zip(TG,POS)):
                px_,py_=ix+tx_,iy+ty_; col=LVC[isrc]; mx_=x_+cw4/2
                ym=iy+ih+22; gx=ix+cw4+gapc/2
                if k<2: pth=f'M{f(px_)} {f(py_)}V{f(y_-20)}'; ex,ey=px_,y_-20
                else: pth=f'M{f(px_)} {f(py_)}V{f(ym)}H{f(gx)}V{f(y_)}H{f(x_+cw4)}'; ex,ey=x_+cw4,y_
                CWS+=f'<g class="cw"><path d="{pth}" style="fill:none;stroke:rgba(242,240,234,.34);stroke-width:.8;stroke-dasharray:3 4"></path><circle cx="{f(px_)}" cy="{f(py_)}" r="3" style="fill:{col}"></circle><circle cx="{f(px_)}" cy="{f(py_)}" r="6.5" style="fill:none;stroke:{col};stroke-width:.8;opacity:.55"></circle><circle cx="{f(ex)}" cy="{f(ey)}" r="2" style="fill:#F2F0EA;opacity:.6"></circle></g>'
                HT+=(f'<a href="#" class="eye cwc" style="position:absolute;left:{f(x_)}px;top:{f(y_-20)}px;width:{f(cw4)}px;height:40px">'
                     f'<span class="eye__seg">{sym(isrc,14,col)}<span>{src}</span></span>'
                     f'<span class="eye__seg"><span style="color:{col}">{kk}</span><strong>{vv}</strong></span></a>')
            HT=HT.replace('<strong>Geist 800</strong>','<strong><span class="nmv nmv--0">Geist 800</span><span class="nmv nmv--1">Mono 700</span></strong>')
            HT=HT.replace('<strong>Tone</strong>','<strong>'+''.join(f'<span class="chv chv--{k}">{t}</span>' for k,t in enumerate(('Lead','Online','Away','Busy')))+'</strong>')
            TG=[]
        if CUR!=2: HT+=f'<div class="in-av" style="position:absolute;left:{f(ix)}px;top:{f(iy)}px;width:{iw}px">{IT}</div>'
        TGs=sorted(TG,key=lambda t:t[1]); n_=len(TGs); kx=ix+iw+44
        for k,tg_ in enumerate(TGs):
            tx_,ty_,kk,vv,src,isrc=tg_[:6]
            px_,py_=ix+tx_,iy+ty_; cyk=icy+(k-(n_-1)/2)*54; col=LVC[isrc]
            if len(tg_)>6: pth=f'M{f(px_)} {f(py_)}V{f(iy+ih+18)}H{f(kx)}V{f(cyk)}H{f(chx)}'
            else: pth=f'M{f(px_)} {f(py_)}H{f(chx)}' if abs(py_-cyk)<1 else f'M{f(px_)} {f(py_)}H{f(kx)}V{f(cyk)}H{f(chx)}'
            SV+=f'<path d="{pth}" style="fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4"></path><circle cx="{f(px_)}" cy="{f(py_)}" r="2.6" style="fill:{col}"></circle>'
            HT+=(f'<a href="#" class="eye" style="position:absolute;left:{f(chx)}px;top:{f(cyk-20)}px;width:{f(cw4)}px;height:40px">'
                 f'<span class="eye__seg">{sym(isrc,14,col)}<span>{src}</span></span>'
                 f'<span class="eye__seg"><span style="color:{col}">{kk}</span><strong>{vv}</strong></span></a>')
        FB[0]=icy
        _fw=_IF4.truetype('/tmp/gf/package/dist/fonts/geist-sans/Geist-Variable.ttf',124)
        try: _fw.set_variation_by_axes([800])
        except Exception: pass
        w124=_fw.getlength(NAMES[CUR])-0.05*124*len(NAMES[CUR])+0.2*124
        TS=min(124,124*((SX+ix-96)-60)/w124)
        if NORAIL:
            bb=BB[CUR]; SYM=(A[CUR]+bb[0]-6,AY+bb[2]-6,bb[1]-bb[0]+12,bb[3]-bb[2]+12); SSC=.5
            YC=SY+iy+NB*OFF; XC=SX+ix
            TS=min(124,124*((XC-60-SYM[2]*SSC-130))/w124)
    else:
        IX_LEFT=None; icy=cy_
    _k=[0]
    def _ch(m): _k[0]+=1; return f'<a href="#" class="eye in-ch" style="--d:{.45+_k[0]*.1:.2f}s;'
    HT=re.sub(r'<a href="#" class="eye" style="',_ch,HT)
    _j=[0]
    def _ln(m):
        _j[0]+=1; t_=m.group(0); mm=re.search(r'd="M([\d.]+) ([\d.]+)H([\d.]+)"',t_)
        pl=''
        if mm:
            x1_,y1_,x2_=map(float,mm.groups()); a_,b_=(x1_,x2_) if x1_<x2_ else (x2_,x1_)
            pl=f'<circle class="pl" cx="{f(a_)}" cy="{f(y1_)}" r="2.6" style="fill:{C};--dx:{f(b_-a_)}px;--pd:{2.2+_j[0]*.18:.2f}s"></circle>'
        return f'<g class="in-ln" style="--d:{.4+_j[0]*.1:.2f}s">'+t_+pl+'</g>'
    SV=re.sub(r'<path d="[^"]*" style="fill:none;stroke:rgba\(242,240,234,\.24\);stroke-width:\.8;stroke-dasharray:3 4"></path><circle [^>]*></circle>',_ln,SV)
    show=f'<div style="position:absolute;left:{SX}px;top:{SY}px;width:{SW}px;height:{SH}px"><svg width="{SW}" height="{SH}" style="position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">{SV}</svg>{HT}<svg width="{SW}" height="{SH}" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:6" aria-hidden="true">{CWS}</svg></div>'
    from PIL import ImageFont as _IF
    _f2=_IF.truetype('/tmp/gf/package/dist/fonts/geist-sans/Geist-Variable.ttf',TS); _as,_ds=_f2.getmetrics()
    _boff=(TS*.9-(_as+_ds))/2+_as
    ty0=SY+FB[0]-_boff; tyc=ty0+TS*.45
    ty0=SY+icy-TS*.45; tyc=ty0+TS*.45; FB[0]=ty0+_boff-SY
    if NORAIL: ty0=YC-34-TS*.9; tyc=ty0+TS*.45; FB[0]=ty0+_boff-SY
    title=(T(60,ty0,f'<span style="color:{C}">{NAMES[CUR]}</span><span style="display:inline-block;width:.16em;height:.16em;background:{WH};margin-left:.04em;align-self:flex-end;margin-bottom:.14em"></span>',f'display:flex;align-items:center;white-space:nowrap;{SANS};font-size:{TS}px;font-weight:800;letter-spacing:-.05em;line-height:.9')
           )
    FBp=SY+FB[0]; ttop=FBp-TS*.74
    _ftw=_IF.truetype('/tmp/gf/package/dist/fonts/geist-sans/Geist-Variable.ttf',TS)
    try: _ftw.set_variation_by_axes([800])
    except Exception: pass
    dxr=60+_ftw.getlength(NAMES[CUR])-0.05*TS*len(NAMES[CUR])+0.2*TS; dyc=FBp-0.22*TS
    ax_=(SX+cx_-math.sqrt(max(Rr*Rr-(dyc-SY-cy_)**2,0))) if CUR==1 else SX+IX_LEFT
    if NORAIL:
        SXI=dxr+70; SYI=dyc-SYM[3]*SSC/2-TS*.05; ax_=SXI-12
        svg=svg.replace('</svg>',f'<g class="in-ln" style="--d:1.05s"><path d="M{f(dxr+10)} {f(dyc)}H{f(ax_)}" style="fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4"></path><circle class="dp" cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:none;stroke:{C};stroke-width:1.5"></circle><circle class="dp dp2" cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:none;stroke:{C};stroke-width:1.5"></circle><circle cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:{C}"></circle><circle class="pl" cx="{f(dxr+10)}" cy="{f(dyc)}" r="2.6" style="fill:{C};--dx:{f(ax_-dxr-10)}px;--pd:1.9s"></circle></g></svg>')
        dxr,ax_,dyc=64+300+16-10,XC,YC+13
        svg=svg.replace('</svg>',f'<g class="in-ln" style="--d:1.05s"><path d="M{f(dxr+10)} {f(dyc)}H{f(ax_)}" style="fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4"></path><circle class="dp" cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:none;stroke:{C};stroke-width:1.5"></circle><circle class="dp dp2" cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:none;stroke:{C};stroke-width:1.5"></circle><circle cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:{C}"></circle><circle class="pl" cx="{f(dxr+10)}" cy="{f(dyc)}" r="2.6" style="fill:{C};--dx:{f(ax_-dxr-10)}px;--pd:1.9s"></circle></g></svg>')
    else:
        svg=svg.replace('</svg>',f'<g class="in-ln" style="--d:1.05s"><path d="M{f(dxr+10)} {f(dyc)}H{f(ax_)}" style="fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4"></path><circle class="dp" cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:none;stroke:{C};stroke-width:1.5"></circle><circle class="dp dp2" cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:none;stroke:{C};stroke-width:1.5"></circle><circle cx="{f(ax_)}" cy="{f(dyc)}" r="4" style="fill:{C}"></circle><circle class="pl" cx="{f(dxr+10)}" cy="{f(dyc)}" r="2.6" style="fill:{C};--dx:{f(ax_-dxr-10)}px;--pd:1.9s"></circle></g></svg>')
    if CUR==2:
        POS_,cw_=CHIPS2; bxr=dxr+40; ys_=sorted(set(p[1] for p in POS_)); yy_=SY+ys_[-1]
        _chip_hit=any(SX+p[0]-4<=cx<=SX+p[0]+cw_+4 for p in POS_)
        pass
    if CUR==2 and _chip_hit: _ly=yy_+20
    elif CUR==2 and bxr<cx: _ly=yy_
    elif CUR!=1 and SX+IX_LEFT<=cx<=SX+IX_LEFT+iw: _ly=SY+iy+ih+2
    elif cx<=dxr: _ly=FBp+30+(len(DESC)//50+1)*23.5+22+40+14
    else: _ly=dyc
    svg=svg.replace('__LY__',f(_ly))
    HUM=['Browse the tokens', 'Browse the 17', 'Browse the 14', 'Browse the 2', 'See what is coming', 'See what is coming'][CUR]
    btns=(f'<div style="display:flex;align-items:center;gap:10px;margin-top:22px"><a href="#" style="display:inline-flex;align-items:center;gap:10px;height:40px;padding:0 18px;border:1px dashed rgba(242,240,234,.34);border-radius:3px;{MONO};font-size:11px;letter-spacing:.12em;color:#F2F0EA;text-decoration:none">{plane}SEND TO AN AGENT</a>'
          f'<a href="#" style="display:inline-flex;align-items:center;height:40px;padding:0 18px;border-radius:3px;background:#F2F0EA;{SANS};font-size:14px;font-weight:600;color:#0B0B0C;text-decoration:none">{HUM}</a></div>')
    head=T(64,FBp+30,f'<div style="{SANS};font-size:15px;line-height:1.55;color:#F2F0EA;width:380px">{DESC}</div>'+btns,'')
    if SPLIT:
        bx_,by_,bh_=DESC_BAND
        if CUR==1: DX0=SX+cx_-tw/2-96; DW0=max(cx_+Rr,cx_+tw/2)-(cx_-tw/2-96)
        else: DX0=SX+IX_LEFT; DW0=max(iw,380)
        aL_,aR_=A[CUR]+BB[CUR][0],A[CUR]+BB[CUR][1]
        if DX0<aR_+40 and DX0+DW0>aL_-40:
            if PW-56-(aR_+60)>=360: DX0=aR_+60; DW0=min(DW0,PW-56-DX0)
            else: DW0=min(DW0,aL_-60-64); DX0=aL_-60-DW0
        head=T(64,FBp+30,btns.replace('margin-top:22px','margin-top:6px'),'')+T(DX0,by_,f'<div style="height:{f(bh_)}px;display:flex;align-items:center;width:{f(DW0)}px;{SANS};font-size:17px;line-height:1.5;color:#F2F0EA">{DESC}</div>','')
    if NORAIL:
        bb=BB[CUR]; vx,vy,vw,vh=A[CUR]+bb[0]-6,AY+bb[2]-6,bb[1]-bb[0]+12,bb[3]-bb[2]+12; ssc=.5
        symb=f'<svg viewBox="{f(vx)} {f(vy)} {f(vw)} {f(vh)}" width="{f(vw*ssc)}" height="{f(vh*ssc)}" style="display:block;overflow:visible" aria-hidden="true">{ACT}</svg>'
        arr=f'<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4.5 3H9v4.5" style="fill:none;stroke:{C};stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"></path></svg>'
        agent=f'<a href="#" class="fhb">SEND TO AN AGENT{arr}</a>'
        head=(T(SXI,SYI,f'<div class="in-ch" style="--d:.9s">{symb}</div>','')
              +T(64,YC,f'<div style="{SANS};font-size:17px;line-height:1.55;color:#F2F0EA;width:300px;text-wrap:pretty">{DESC}</div><div style="margin-top:28px">{agent}</div>',''))
    from PIL import ImageFont as _IF2
    _mr=_IF2.truetype('/tmp/gf/package/dist/fonts/geist-mono/GeistMono-Regular.ttf',11); _mb=_IF2.truetype('/tmp/gf/package/dist/fonts/geist-mono/GeistMono-Bold.ttf',11)
    def _mw(t,fnt): return fnt.getlength(t.upper())+0.12*11*len(t)
    def pw(c): return 16+14+8+_mw(f'{c[5]}',_mr)+16+1+16+_mw(c[3]+' ',_mr)+_mw(c[4],_mb)+20
    CW=max([pw(c) for c in CALLS] or [0])+4; CH=40; GAPc=12; cs=sorted(CALLS,key=lambda c:c[1]); cy=[]
    for c in cs:
        t_=SY+c[1]; cy.append(max(t_, (cy[-1]+CH+GAPc) if cy else 0))
    lim=ttop-28-CH/2
    if cy and cy[-1]>lim:
        dl=cy[-1]-lim; cy=[v-dl for v in cy]
    chips=''; cl=''; LS='fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4'
    kx=SX+min([c_[0] for c_ in CALLS] or [0])-36
    for (px,py,ap,kk,vv,src,isrc),yc in zip(cs,cy):
        dx_,dy_=SX+px,SY+py; x0=64+CW; col=LVC[isrc]
        if abs(yc-dy_)<1: pth=f'M{f(x0)} {f(dy_)}H{f(dx_)}'
        elif ap=='T' and yc<dy_-8: pth=f'M{f(x0)} {f(yc)}H{f(dx_)}V{f(dy_)}'
        else: pth=f'M{f(x0)} {f(yc)}H{f(kx)}V{f(dy_)}H{f(dx_)}'
        cl+=f'<path d="{pth}" style="{LS}"></path><circle cx="{f(dx_)}" cy="{f(dy_)}" r="2.4" style="fill:{col}"></circle>'
        chips+=(f'<a href="#" class="eye" style="position:absolute;left:64px;top:{f(yc-CH/2)}px;width:{f(CW)}px;height:{CH}px">'
                f'<span class="eye__seg">{sym(isrc,14,col)}<span>{src}</span></span>'
                f'<span class="eye__seg"><span style="color:{col}">{kk}</span><strong>{vv}</strong></span></a>')
    head+=chips+f'<svg width="{PW}" height="{HERO}" style="position:absolute;left:0;top:0;pointer-events:none;overflow:visible" aria-hidden="true">{cl}</svg>'
    # site header, after the live site (site-bar): nav left, wordmark centre, scheme + download right
    gh='<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:#161616;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.4 6-6.5a5 5 0 0 0-1.4-3.6 4.6 4.6 0 0 0-.1-3.6s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.5 0C6 1.6 4.9 1.9 4.9 1.9a4.6 4.6 0 0 0-.1 3.6A5 5 0 0 0 3.4 9c0 5.1 3 6.2 6 6.5a3 3 0 0 0-.9 2.4V21"/></svg>'
    navl=''.join(f'<a href="#" style="display:inline-flex;align-items:center;padding:7px 13px;border-radius:999px;{MONO};font-size:11.5px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;color:{"#F2F0EA" if k==0 else "#8A8A8A"};{"background:rgba(242,240,234,.08);" if k==0 else ""}">{t}</a>' for k,t in enumerate(['Docs','Pro','The Stable','Rascode']))
    NAV2=(f'<header style="position:absolute;left:0;top:0;width:{PW}px;height:76px;box-sizing:border-box;padding:12px 56px;background:#161616;display:grid;grid-template-columns:1fr auto 1fr;align-items:center">'
          f'<nav aria-label="Main" style="display:flex;gap:2px;margin-left:-13px">{navl}</nav>'
          f'<a href="#" aria-label="Firehorse home" style="text-decoration:none;color:#F2F0EA"><b style="display:inline-flex;align-items:flex-end;{SANS};font-size:26px;font-weight:700;letter-spacing:-.045em;line-height:1"><i style="display:inline-block;width:.42em;height:.13em;margin:0 .05em .08em 0;background:{C}"></i>firehorse</b></a>'
          f'<div style="display:flex;align-items:center;gap:10px;justify-self:end"><div role="group" aria-label="Colour scheme" style="display:inline-flex;align-items:center;gap:2px;height:30px;padding:0 3px;border:1px dashed rgba(242,240,234,.22);border-radius:999px">'
          f'<button type="button" aria-pressed="false" style="height:24px;padding:0 8px;border:0;border-radius:999px;background:transparent;{SANS};font-size:12.5px;color:#8A8A8A">Light</button><button type="button" aria-pressed="true" style="height:24px;padding:0 8px;border:0;border-radius:999px;background:#F2F0EA;{SANS};font-size:12.5px;font-weight:600;color:#161616">Dark</button></div>'
          f'<a href="#" style="display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 15px;border-radius:999px;background:#F2F0EA;{MONO};font-size:11px;font-weight:600;letter-spacing:.12em;color:#161616;text-decoration:none">{gh}DOWNLOAD</a></div></header>')
    # level menu: numbered cube cards between double etched rules
    mi=''
    for k,n in enumerate(NAMES):
        act=k==CUR
        cube=(f'<span class="mcube-on" style="--mc:{LVC[k]}aa;display:inline-flex;align-items:center;justify-content:center;width:26px;height:20px;border-radius:3px;background:{LVC[k]};{MONO};font-size:11px;font-weight:700;color:#161616">0{k+1}</span>' if act else
              f'<span style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:20px;border-radius:3px;border:1px dashed rgba(242,240,234,.24);box-sizing:border-box;{MONO};font-size:11px;color:#8A8A8A">0{k+1}</span>')
        LVD=['Tones, sizes, type and radius. The decisions under everything.','Single parts: avatar, button, chip, field. Each reads settings.','Segments joined into one row: an avatar, a name and a chip.','Composites arranged into tables, lists and menus.','Components closed into a section with one job.','Sections stacked into a whole page, ready to publish.']
        prev=(f'<span class="mp"><span style="display:flex;align-items:center;gap:12px;margin-bottom:10px">{sym(k,40,LVC[k])}<span><span style="display:block;{MONO};font-size:10px;letter-spacing:.14em;color:{LVC[k]}">LEVEL 0{k+1}</span><span style="display:block;{SANS};font-size:16px;font-weight:700;color:#F2F0EA">{n}</span></span></span>'
              f'<span style="display:block;{SANS};font-size:13px;line-height:1.5;color:#8A8A8A">{LVD[k]}</span></span>')
        mi+=(f'<a href="#" class="mi" {"aria-current=\"page\" " if act else ""}style="display:flex;align-items:center;gap:12px;height:38px;padding:0 14px;border-radius:3px;{"background:rgba(242,240,234,.06);" if act else ""}text-decoration:none">{cube}'
             f'<span style="{MONO};font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;font-weight:{600 if act else 400};color:{"#F2F0EA" if act else "#8A8A8A"}">{n}</span>{prev}</a>')
    dbl='border-top:1px dashed rgba(242,240,234,.16);box-shadow:inset 0 3px 0 -2px rgba(242,240,234,.10)'
    MENU=(f'<nav aria-label="Levels" style="position:absolute;left:0;top:76px;width:{PW}px;box-sizing:border-box;background:#161616;z-index:30">'
          f'<div style="border-top:1px dashed rgba(242,240,234,.18)"></div>'
          f'<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:7px 40px">{mi}</div>'
          f'<div style="border-top:1px dashed rgba(242,240,234,.18)"></div></nav>')
    body=svg+NAV2+MENU+f'<div class="in-tt">{title}{head}</div>'+show+info+lab+tags
    c2=(css+CSSX
        +''.join(f" svg .lc{i}{{stroke:{c}!important}}" for i,c in enumerate(LVC))+f" svg .lc{CUR}.nw{{stroke-width:3!important}}"
        +" svg .odt{fill:none;stroke:#8A8781;stroke-width:1.25;stroke-dasharray:6 4;stroke-linejoin:round} svg .we{stroke:#F2F0EA;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}"
        +f" svg .bigv .lc{CUR}.nw{{stroke-width:2.5!important}}"+" svg .hx{fill:#0B0B0C!important;stroke:rgba(242,240,234,.17)!important;stroke-width:3!important;stroke-dasharray:5 4!important;stroke-linejoin:round}"
        +" svg .hxt{stroke:rgba(242,240,234,.09)!important;stroke-width:1!important;stroke-dasharray:6 4!important}"
        +f" .fly{{animation:fly .8s cubic-bezier(.16,.84,.24,1) both;animation-delay:var(--d)}} @keyframes fly{{from{{opacity:0;transform:translateX(140px)}}to{{opacity:1;transform:none}}}}"
        +" .fly .np{animation:npin .75s cubic-bezier(.16,.84,.24,1) both;animation-delay:calc(var(--d) + .22s)} @keyframes npin{from{transform:translate(var(--dx),var(--dy))}to{transform:none}}"
        +" .yah{animation:yah .5s ease-out both;animation-delay:1.15s} @keyframes yah{from{opacity:0}to{opacity:1}}"
        +f" .dop{{position:relative;display:inline-block;width:7px;height:7px;border-radius:50%;background:{C};margin-right:10px;vertical-align:1px}} .dop::before,.dop::after{{content:'';position:absolute;inset:0;border-radius:50%;border:1.5px solid {C};animation:ping 2.2s ease-out infinite;animation-delay:1.4s}} .dop::after{{animation-delay:2.5s}} @keyframes ping{{0%{{transform:scale(1);opacity:.9}}100%{{transform:scale(4.6);opacity:0}}}}"
        +" svg .past *{stroke:#F2F0EA!important;stroke-dasharray:none!important;stroke-width:3!important} svg .past .tv, svg .past .jt{display:none} svg .past .ete{stroke-width:1!important;opacity:.6}"
        +" .eye{box-sizing:border-box;display:flex;align-items:center;gap:16px;padding:0 20px 0 16px;border:1px dashed rgba(242,240,234,.22);border-radius:999px;background:transparent;font-family:'Geist Mono',monospace;font-size:11px;line-height:1.15;letter-spacing:.12em;text-transform:uppercase;color:#8A8A8A;text-decoration:none;white-space:nowrap}"
        +" .eye__seg{display:inline-flex;align-items:center;gap:8px} .eye__seg+.eye__seg{padding-left:16px;border-left:1px dashed rgba(242,240,234,.18);align-self:stretch} .eye strong{color:#F2F0EA;font-weight:700}"
        +" .in-av{animation:inav .7s cubic-bezier(.2,.9,.25,1.15) both;animation-delay:.1s} @keyframes inav{0%{opacity:0;transform:scale(.6)}60%{opacity:1}100%{opacity:1;transform:none}} div.in-av{animation-delay:.22s}"
        +" .in-ch{animation:inch .55s cubic-bezier(.16,.84,.24,1) both;animation-delay:var(--d)} @keyframes inch{from{opacity:0;transform:translateX(44px)}to{opacity:1;transform:none}} img.in-ch{animation-name:inpop} @keyframes inpop{from{opacity:0;transform:translateY(10px) scale(.7)}to{opacity:1;transform:none}}"
        +" .in-ln{animation:infd .4s ease-out both;animation-delay:var(--d)} @keyframes infd{from{opacity:0}to{opacity:1}}"
        +" .in-tt{animation:intt .55s cubic-bezier(.16,.84,.24,1) both;animation-delay:1s} @keyframes intt{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}"
        +" .ffs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr)) auto;padding:0 40px;border-top:1px dashed rgba(242,240,234,.14);border-bottom:1px dashed rgba(242,240,234,.14)}"
        +" .ff{display:flex;flex-direction:column;gap:12px;padding:20px 20px 22px;border-right:1px dashed rgba(242,240,234,.14);min-width:0} .ff:first-child{padding-left:0}"
        +" .ff__k{display:inline-flex;align-items:center;gap:7px;font-family:'Geist Mono',monospace;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:#8A8A8A}"
        +" .ff__v{display:flex;align-items:center;gap:12px;min-height:34px} .ff__v>span:not(.fg){display:flex;flex-direction:column;gap:2px;min-width:0}"
        +" .ff__v b{font-family:Geist,sans-serif;font-size:16px;font-weight:600;line-height:1.15;color:#F2F0EA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .ff__v small{font-family:Geist,sans-serif;font-size:12px;color:#8A8A8A;white-space:nowrap}"
        +" .fg{flex:none;display:inline-flex;align-items:flex-end;gap:3px;width:44px;height:22px} .fg i{display:block;flex:1;height:22px;border-radius:2px;background:color-mix(in oklab,var(--lv) 22%,#0B0B0C)} .fg i[data-on]{background:var(--lv)}"
        +" .fg--bars i[data-on]:nth-child(1){background:color-mix(in oklab,var(--lv) 40%,#0B0B0C)} .fg--bars i[data-on]:nth-child(2){background:color-mix(in oklab,var(--lv) 55%,#0B0B0C)} .fg--bars i[data-on]:nth-child(3){background:color-mix(in oklab,var(--lv) 72%,#0B0B0C)} .fg--bars i[data-on]:nth-child(4){background:color-mix(in oklab,var(--lv) 86%,#0B0B0C)} .fg--cells i[data-on]:nth-child(4n+2){background:color-mix(in oklab,var(--lv) 78%,#0B0B0C)} .fg--cells i[data-on]:nth-child(4n+3){background:color-mix(in oklab,var(--lv) 58%,#0B0B0C)} .fg--cells i[data-on]:nth-child(4n){background:color-mix(in oklab,var(--lv) 40%,#0B0B0C)} .fg--bars i:nth-child(1){height:7px} .fg--bars i:nth-child(2){height:10px} .fg--bars i:nth-child(3){height:14px} .fg--bars i:nth-child(4){height:18px} .fg--bars i:nth-child(5){height:22px}"
        +" .fg--lad i{position:relative;background:none} .fg--lad i::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:1.5px;transform:translateX(-50%);background:#4A4A50} .fg--lad i[data-on]{background:var(--c);box-shadow:0 0 10px color-mix(in oklab,var(--c) 45%,transparent)} .fg--lad i[data-on]::after{display:none} .ff__v small{color:color-mix(in oklab,var(--lv) 55%,#8A8A8A)}"
        +" .fg--cells{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:6px;align-content:end;gap:2px} .fg--cells i{height:6px} .fg--ticks i{flex:none;width:2px;height:16px}"
        +" .ff--acts{flex-direction:column;justify-content:center;gap:8px;padding-right:0;border-right:0} .ffb{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 14px;border:1px dashed rgba(242,240,234,.24);border-radius:3px;font-family:'Geist Mono',monospace;font-size:10.5px;letter-spacing:.12em;color:#F2F0EA;text-decoration:none;white-space:nowrap}"
        +" .pl{opacity:0;animation:pl 6s ease-in-out infinite;animation-delay:var(--pd)} @keyframes pl{0%{opacity:0;transform:translateX(0)}4%{opacity:1}18%{opacity:1;transform:translateX(var(--dx))}22%,100%{opacity:0;transform:translateX(var(--dx))}}"
        +" .mcube-on{animation:mping 3s ease-out infinite;animation-delay:2.2s} @keyframes mping{0%{box-shadow:0 0 0 0 var(--mc)}60%,100%{box-shadow:0 0 0 7px transparent}}"
        +" .mi{position:relative} .mp{position:absolute;left:0;top:calc(100% + 10px);z-index:40;width:250px;padding:16px;border:1px dashed rgba(242,240,234,.26);border-radius:3px;background:#161616;box-shadow:0 18px 40px rgba(0,0,0,.45);opacity:0;visibility:hidden;transform:translateY(-4px);transition:opacity .18s,transform .18s,visibility .18s;pointer-events:none}"
        +" .mi:hover .mp, .mi:focus-visible .mp{opacity:1;visibility:visible;transform:none}"
        +" .xpl{transition:transform .45s cubic-bezier(.2,.9,.25,1.1)} .xst:hover .xpl{transform:translate(calc(var(--d)*14px),calc(var(--d)*-14px))}"
        +" .fhb{display:inline-flex;align-items:center;gap:12px;height:44px;padding:0 20px;border:1px dashed rgba(242,240,234,.34);border-radius:999px;background:rgba(242,240,234,.04);font-family:'Geist Mono',monospace;font-size:11.5px;font-weight:700;letter-spacing:.16em;color:#F2F0EA;text-decoration:none;transition:background .2s,border-color .2s} .fhb:hover{background:rgba(242,240,234,.09);border-color:rgba(242,240,234,.6)} .fhb svg{transition:transform .2s} .fhb:hover svg{transform:translate(2px,-2px)}"
        +CCSS+" html,body{background:#161616} .ffs--etched .ff{border-right:0;background-image:repeating-linear-gradient(to bottom,rgba(242,240,234,.26) 0 4px,transparent 4px 10px);background-size:1.3px 100%;background-repeat:no-repeat;background-position:right top} .ffs--etched .ff:last-child{background-image:none} .ffs--etched{border-top:0;border-bottom:0;background-image:repeating-linear-gradient(to right,rgba(242,240,234,.26) 0 4px,transparent 4px 10px),repeating-linear-gradient(to right,rgba(242,240,234,.26) 0 4px,transparent 4px 10px);background-size:100% 1.3px,100% 1.3px;background-position:0 0,0 100%;background-repeat:no-repeat} .ffs--notop{background-image:repeating-linear-gradient(to right,rgba(242,240,234,.26) 0 4px,transparent 4px 10px)!important;background-size:100% 1.3px!important;background-position:0 100%!important} .ffs--split{padding:0;border:0} .ffs--split .ff{box-sizing:border-box;height:var(--bh);justify-content:center;gap:10px;padding:0 20px;border-right:0;background-image:repeating-linear-gradient(to bottom,rgba(242,240,234,.26) 0 4px,transparent 4px 10px);background-size:1.3px 100%;background-repeat:no-repeat;background-position:right top} .ffs--split .ff:first-child{padding-left:0} .ffs--split .ff:last-child{background-image:none}"
        +" svg .dp{transform-box:fill-box;transform-origin:center;animation:ping 2.2s ease-out infinite;animation-delay:1.4s} svg .dp2{animation-delay:2.5s}"
        ).replace('{','{{').replace('}','}}').format()
    extra=''; HT_=HERO
    if CUR==1:
        extra=open('/tmp/seg_code.html').read()+open('/tmp/seg_quote.html').read()+open('/tmp/seg_explain.html').read()+open('/tmp/seg_details.html').read()+open('/tmp/seg_closing.html').read(); c2+=open('/tmp/seg_details.css').read()+open('/tmp/seg_code.css').read(); HT_=HERO+EXTRA_H
    html=doc(f'{NAMES[CUR]} · P5 Title and level row',c2,f'<div style="position:relative;width:{PW}px;height:{HERO}px;background:#0B0B0C;overflow:hidden">{body}</div>'+extra,PW,HT_)
    html=html.replace('family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500;700','family=Geist:wght@300;400;500;600;700;800&amp;family=Geist+Mono:wght@400;500').replace("'JetBrains Mono'","'Geist Mono'").replace('font-family:Inter,','font-family:Geist,').replace('#E5322D','#DA3A00')
    html=html.replace('#0B0B0C','#161616').replace('#0b0b0c','#161616')
    open(f'{R}/'+['01-settings','02-segments','03-composites','04-components','05-structures','06-templates'][CUR]+'.dc.html','w').write(html)
    print('sc',round(sc,2),'yT',round(yT),'tagy',round(tagy),'bottom',round(max(b[3] for b in BB)+AY))
P5()
