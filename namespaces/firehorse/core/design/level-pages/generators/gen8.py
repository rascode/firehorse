import json, math, random
exec(open('/home/claude/geo.py').read())
exec(open('/home/claude/lvl.py').read())
exec(open('/home/claude/gen5.py').read().split("# ============ A")[0].split("R='/home/claude/lv5/project'")[1])
R='/home/claude/lv8/project'
BW,BH=2560,1760; BG='#0B0B0C'; WH='#F2F0EA'; MUT='#8A8A8A'; RED='#E5322D'
Hu=36.0; e=30.0

Hu=36.0; e=15.0; s=3.4
d=Yt*D/(Yb-Yt)   # floor back edge lands exactly on the top plane's front edge
m=Yb-Hu; t=Yb-2*Hu
TOP=[(Xl,Yt,0),(Xr,Yt,0),(Xr,Yt,D),(Xl,Yt,D)]
WALL=[(Xr,Yt,0),(Xr,Yb,0),(Xr,Yb,D),(Xr,Yt,D)]
FLOOR=[(Xl,Yb,0),(Xr,Yb,0),(Xr,Yb,D),(Xl,Yb,D)]
FRONT=[(Xl,Yt,0),(Xr,Yt,0),(Xr,Yb,0),(Xl,Yb,0)]
OFF={'TOP':(0,-e,0),'WALL':(e,0,0),'FLOOR':(0,e,0),'FRONT':(0,0,-1.2*e)}
FACE={'TOP':TOP,'WALL':WALL,'FLOOR':FLOOR,'FRONT':FRONT}
KIND={'TOP':'top','WALL':'right','FLOOR':'top','FRONT':'front'}
def mv(q,o): return [(a+o[0],b+o[1],c+o[2]) for a,b,c in q]
ax=650; base=1500
REC=[]
def S(x,y,z,ay):
    p=P(x,y,z); r=((p[0]-Xl)*s+ax,(p[1]-Yb)*s+ay); REC.append(r); return r
def poly(q,ay,cls): return f'<polygon class="{cls}" points="{" ".join(f"{f(S(*v,ay)[0])},{f(S(*v,ay)[1])}" for v in q)}"></polygon>'
def ln2(a,b,ay,cls): A=S(*a,ay);B=S(*b,ay); return f'<line class="{cls}" x1="{f(A[0])}" y1="{f(A[1])}" x2="{f(B[0])}" y2="{f(B[1])}"></line>'
def centre(q,ay): P_=[S(*v,ay) for v in q]; return (sum(p[0] for p in P_)/len(P_),sum(p[1] for p in P_)/len(P_))
g=[]; lab=[]
#FLOORS
NEWPT={}
SEATED={1,2}
def stage(i,ay):
    lv=i+1; o=[]
    def new(k):
        q=mv(FACE[k],OFF[k] if lv not in SEATED else (0,0,0))
        c0=centre(FACE[k],ay); c1=centre(mv(FACE[k],OFF[k]),ay)
        dx,dy=(c1[0]-c0[0])*2.6,(c1[1]-c0[1])*2.6
        if lv not in SEATED:
            for a,b in zip(FACE[k],q): o.append(ln2(a,b,ay,'tv'))
        o.append(f'<g class="np" style="--dx:{dx:.1f}px;--dy:{dy:.1f}px">'+poly(q,ay,'nw '+KIND[k])+'</g>'); NEWPT[lv]=centre(q,ay)
    def old(k): o.append(poly(FACE[k],ay,'nw '+KIND[k]))
    if lv==1: new('TOP')
    if lv==2: new('WALL')
    if lv==3:
        o.append(poly(WALL,ay,'nw right')); o.append(poly(TOP,ay,'nw top')); o.append(ln2((Xr,Yt,0),(Xr,Yt,D),ay,'jt'))
        NEWPT[3]=S(Xr,Yt,D*.5,ay)
    if lv==4: new('FLOOR'); old('WALL'); old('TOP')
    if lv==5:
        o.append(poly(FLOOR,ay,'nwf'))
        o.append(ln2((Xl,Yb,0),(Xr,Yb,0),ay,'nwl'))
        o.append(ln2((Xl,Yb,0),(Xl,Yb,D),ay,'ete')); o.append(ln2((Xl,Yb,D),(Xr,Yb,D),ay,'ete'))
        old('WALL'); old('TOP'); new('FRONT')
    if lv==6:
        dz=0.55*e
        def boxq(x0,x1,y0,y1,z0,z1):
            return {'top':[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],'right':[(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],'front':[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0)]}
        B2x=(Xl,Xr,m,Yb,D+dz,2*D+dz); B3x=(Xl,Xr,t,m,D+dz,2*D+dz)
        # travel lines: front block's back corners straight to the new blocks' front corners
        c0=S(Xl,m,D,ay); c1=S(Xl,m,D+dz,ay); gg=[]
        for bx in (B2x,B3x):
            fq=boxq(*bx)
            for k in ('right','top','front'): gg.append(poly(fq[k],ay,'od '+k))
        o.append(f'<g class="np" style="--dx:{(c1[0]-c0[0])*4:.1f}px;--dy:{(c1[1]-c0[1])*4:.1f}px">'+''.join(gg)+'</g>')
        fq=boxq(Xl,Xr,m,Yb,0,D)
        for k in ('right','top','front'): o.append(poly(fq[k],ay,'nw '+k))
        for c_ in ((Xl,m),(Xr,m),(Xr,Yb)): o.append(ln2((c_[0],c_[1],D),(c_[0],c_[1],D+dz),ay,'tv'))
        NEWPT[6]=centre(boxq(Xl,Xr,m,Yb,0,D)['front'],ay)
    return o
ADDS={1:('The plane','9 token sets: colour, space, size, radius, type.'),
      2:('A wall','17 parts, each on one step of XS to XL.'),
      3:('The joint','Plane and wall join. 14 components, each naming its parts.'),
      4:('A floor','Components arranged: menus as rows, the facts list.'),
      5:('The front','The box closes into a section. After V1.'),
      6:('The page','A finished section at the front, more sections stacking in behind it: a complete page. After V1.')}

STX,STY=330,150; X0,Y0=250,500
ANCH=[(X0+i*STX,Y0+i*STY) for i in range(6)]
def bbox(i,axx,ayy):
    global ax
    ax=axx; REC.clear(); stage(i,ayy); xs=[p[0] for p in REC]; return min(xs),max(xs)
G=100; OFFX=[]; WID=[]
for i in range(6):
    a,b=bbox(i,0,0); OFFX.append(a); WID.append(b-a)
def layout(Gv,pull=True):
    L=[X0]
    for i in range(5): L.append(L[-1]+WID[i]+Gv)
    if pull: L[0]+=round((L[1]-WID[0]-L[0])/3)+10
    A=[]
    for i in range(6):
        axx=L[i]-OFFX[i]; A.append((axx,Y0+(axx-X0)*STY/STX))
    return L,A
LEFT,ANCH=layout(55)
NEWPT.clear()
g=[]; lab=[]; NEWPT.clear()
dots=f'<defs><pattern id="dmx" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="0.9" fill="#2A2A2E"></circle></pattern></defs><rect width="{BW}" height="{BH}" fill="url(#dmx)"></rect>'
u=(STX/math.hypot(STX,STY),STY/math.hypot(STX,STY))
def at(v,i):
    global ax
    ax=ANCH[i][0]; return S(*v,ANCH[i][1])
# long etched rails through matching corners (sketch's long dashes)
for v in [(Xl,Yb,0),(Xl,Yt,0)]:
    a=at(v,0); b=at(v,5)
    g.append(f'<line class="rl" x1="{f(a[0]-260*u[0])}" y1="{f(a[1]-260*u[1])}" x2="{f(b[0]+380*u[0])}" y2="{f(b[1]+380*u[1])}"></line>')
# dotted connectors between the same corners of neighbouring levels (sketch's dotted links)
for i in range(5):
    for v in [(Xr,Yt,D),(Xr,Yt,0),(Xr,Yb,0)]:
        a=at(v,i); b=at(v,i+1)
        g.append(f'<line class="dc" x1="{f(a[0])}" y1="{f(a[1])}" x2="{f(b[0])}" y2="{f(b[1])}"></line>')
# stages
def etext(a,b,txt,off=14):
    A,B=a,b; ang=math.degrees(math.atan2(B[1]-A[1],B[0]-A[0]))
    if ang>90: ang-=180
    if ang<-90: ang+=180
    mx,my=(A[0]+B[0])/2,(A[1]+B[1])/2; nx,ny=-math.sin(math.radians(ang)),math.cos(math.radians(ang))
    return f'<text class="et" text-anchor="middle" transform="translate({f(mx+nx*off)} {f(my+ny*off)}) rotate({f(ang)})">{txt}</text>'
EDGE={1:[((Xl,Yt,0),(Xr,Yt,0),'9 TOKEN SETS',16)],2:[((Xr,Yb,0),(Xr,Yb,D),'17 PARTS · XS–XL',16)],
      3:[((Xr,Yb,0),(Xr,Yb,D),'14 COMPONENTS',16)],4:[((Xl,Yb+e,0),(Xr,Yb+e,0),'2 DESIGN PATTERNS',16)],
      5:[((Xl,Yb,-1.2*e),(Xr,Yb,-1.2*e),'AFTER V1',18)],6:[((Xl,Yb,0),(Xr,Yb,0),'1 SECTION + 2',16)]}
def track(active=None):
    out=[]
    for i in range(6):
        n=i+1; ax_=ANCH[i][0]
        globals()['ax']=ax_; st=''.join(stage(i,ANCH[i][1]))
        ed=''.join(etext(at(a,i),at(b,i),t,o_) for a,b,t,o_ in EDGE[n])
        if active and n!=active:
            st=st.replace('class="nw','class="gh').replace('class="jt"','class="gh"').replace('class="od','class="gh')
            ed=''
        out.append(f'<g class="lvl lv{n}">{st}{ed}</g>')
    return out
TRACK_AT=len(g)
g+=track()
# plumb + dimension string with ticks and labels
DIM=150
a=ANCH[0]; b=ANCH[5]
g.append(f'<line class="dm" x1="{f(a[0]-260*u[0])}" y1="{f(a[1]+DIM-260*u[1])}" x2="{f(b[0]+380*u[0])}" y2="{f(b[1]+DIM+380*u[1])}"></line>')
for i,(n,name,cnt,dsc,stt,pth) in enumerate(LV):
    y=ANCH[i][1]; x=LEFT[i]; yd=y+DIM+(x-ANCH[i][0])*STY/STX
    g.append(f'<line class="pl" x1="{f(x)}" y1="{f(y+8)}" x2="{f(x)}" y2="{f(yd+8)}"></line><line class="tk" x1="{f(x-5)}" y1="{f(yd+5)}" x2="{f(x+5)}" y2="{f(yd-5)}"></line>')
    lab.append(T(x+10,yd+14,f'<div style="display:flex;gap:14px;align-items:flex-start"><div style="writing-mode:vertical-rl;transform:rotate(180deg);{SANS};font-size:46px;font-weight:500;letter-spacing:-.02em;line-height:1;color:{WH};white-space:nowrap">{name}</div><div style="padding-top:2px;width:150px"><div style="{MONO};font-size:13px;letter-spacing:.12em;color:{MUT}">L{n} · {"LIVE" if stt=="LIVE" else "AFTER V1"}</div><div style="{MONO};font-size:13px;letter-spacing:.1em;color:{RED if n==1 else MUT};margin-top:14px">+ {ADDS[n][0].upper()}</div><div style="{SANS};font-size:17px;line-height:1.4;color:#D4D2CC;margin-top:6px">{ADDS[n][1]}</div><div style="{MONO};font-size:13px;color:{WH};margin-top:12px">{pth}</div></div></div>','',w=300))
v0=at((Xr,Yb-2*Hu,2*D+0.55*e),5); vp=at((0,0,0),5); L_=math.hypot(vp[0]-v0[0],vp[1]-v0[1])
g.append(f'<line class="zp" x1="{f(v0[0])}" y1="{f(v0[1])}" x2="{f(v0[0]+(vp[0]-v0[0])/L_*150)}" y2="{f(v0[1]+(vp[1]-v0[1])/L_*150)}"></line>')
lab.append(T(v0[0]+(vp[0]-v0[0])/L_*150-150,v0[1]+(vp[1]-v0[1])/L_*150-26,'TO 0 POINT ↗',f'{MONO};font-size:12px;letter-spacing:.14em;color:{MUT}'))
key=[('<line x1="0" y1="7" x2="28" y2="7" style="stroke:#F2F0EA;stroke-width:2.5"></line>','Level shape'),
     ('<rect x="2" y="0" width="24" height="14" style="fill:#1C1C1F;stroke:#F2F0EA;stroke-width:1"></rect>','Side wall'),
     ('<line x1="0" y1="7" x2="28" y2="7" style="stroke:#8A8781;stroke-width:1.25;stroke-dasharray:3 3"></line>','Ghost, still to come'),
     ('<line x1="0" y1="7" x2="28" y2="7" style="stroke:rgba(242,240,234,.5);stroke-width:1;stroke-dasharray:2 4"></line>','Travel, piece to seat'),
     ('<line x1="0" y1="7" x2="28" y2="7" style="stroke:#DA3A00;stroke-width:2;stroke-dasharray:4 3"></line>','Joint')]
krows=''.join(f'<div style="display:flex;align-items:center;gap:12px;padding:7px 0;border-top:1px dashed #34343A"><svg viewBox="0 0 28 14" style="width:28px;height:14px" aria-hidden="true">{sv}</svg><span style="{SANS};font-size:14px;color:#D4D2CC">{tx}</span></div>' for sv,tx in key)
lab.append(T(BW-330,BH-300,f'<div style="{MONO};font-size:11px;letter-spacing:.16em;color:{MUT};margin-bottom:6px">KEY</div>{krows}','',w=266))
rx,ry=at((Xr,Yb-2*Hu,2*D),5)
lab.append(T(rx+40,ry-10,'READY<br>2 SHIP',f'{MONO};font-size:14px;letter-spacing:.16em;line-height:1.5;color:{RED}'))
# header: top right is open space along the diagonal
cells=[('SHEET','01 / 01'),('DRAWING','Levels, building up'),('PROJECTION','One-point · 0 point (0,0)'),('FAMILIES','42 live · 4 of 6 levels'),('VERSION','1.1.0'),('DATE','2026-11-24')]
cw_=[ 260,300,330,300,170,200 ]
cx=480; cl=''
for (k,v),w_ in zip(cells,cw_):
    cl+=T(cx,58,f'<div style="{MONO};font-size:11px;letter-spacing:.14em;color:{MUT}">{k}</div><div style="{SANS};font-size:17px;color:{WH};margin-top:6px">{v}</div>','',w=w_-24)
    g.append(f'<line class="tb" x1="{cx-24}" y1="40" x2="{cx-24}" y2="124"></line>'); cx+=w_
mark=f'<svg viewBox="0 0 32 32" style="position:absolute;left:64px;top:52px;width:40px;height:40px" role="img" aria-label="Firehorse"><rect width="32" height="32" rx="4" fill="#DA3A00"></rect><rect x="6" y="20" width="20" height="4.5" fill="#000000"></rect></svg>'
g.append(f'<line class="tb2" x1="40" y1="32" x2="{BW-40}" y2="32"></line><line class="tb" x1="40" y1="40" x2="{BW-40}" y2="40"></line><line class="tb" x1="40" y1="124" x2="{BW-40}" y2="124"></line><line class="tb2" x1="40" y1="132" x2="{BW-40}" y2="132"></line>')
hdr=(mark+T(118,54,'_firehorse',f'{SANS};font-size:30px;font-weight:600;letter-spacing:-.02em;color:{WH}')
    +T(118,94,'DESIGN SYSTEM',f'{MONO};font-size:11px;letter-spacing:.16em;color:{MUT}')+cl
    +T(BW-1000,190,'Levels',f'{SANS};font-size:170px;font-weight:700;letter-spacing:-.04em;line-height:1;color:{WH}')
    +T(BW-420,190,'06',f'{SANS};font-size:170px;font-weight:700;letter-spacing:-.04em;line-height:1;color:{WH};width:356px;text-align:right')
    +T(BW-1000,396,'Each level is built from the one before it. Read left to right, from a single plane to a page that is ready to ship.',f'{SANS};font-size:20px;line-height:1.5;color:#D4D2CC',w=620))
foot=(T(64,BH-56,'firehorse.design',f'{MONO};font-size:12px;letter-spacing:.1em;color:{WH}'))
svg=f'<svg viewBox="0 0 {BW} {BH}" style="position:absolute;inset:0;width:{BW}px;height:{BH}px" role="img" aria-label="The six Firehorse levels on one track, each built from the one before">{dots}{"".join(g)}</svg>'
body=f'<div style="position:relative;width:{BW}px;height:{BH}px;background:{BG};overflow:hidden">{svg}{hdr}{"".join(lab)}{foot}</div>'

css=(icss(WH,'#6E6B66')+f" svg .gw{{stroke:rgba(242,240,234,.28);stroke-width:1;stroke-dasharray:3 4}} svg .ex{{stroke:rgba(242,240,234,.45);stroke-width:1;stroke-dasharray:2 5}}"
     f" svg .hd{{stroke:rgba(242,240,234,.35);stroke-width:1;stroke-dasharray:3 3}} svg .pc{{stroke:{WH};stroke-width:2.25;stroke-linejoin:round;fill:{BG}}} svg .pc.right{{fill:#17171A}} svg .pc.acc{{fill:#211110;stroke:{RED}}}"
     f" svg .jt{{stroke:{RED};stroke-width:2;stroke-dasharray:4 3}} svg .et{{fill:{MUT};font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.12em}}"
     f" svg .ld{{fill:none;stroke:rgba(242,240,234,.6);stroke-width:1}} svg .dt{{fill:{WH}}} svg .zp{{stroke:rgba(242,240,234,.4);stroke-width:1;stroke-dasharray:2 5}} svg .dq{{fill:{WH};opacity:.8}} svg .dl{{stroke:#2E2E31;stroke-width:1;stroke-dasharray:6 6}}")
css+=f" svg .fl{{stroke:#34343A;stroke-width:1;stroke-dasharray:6 6}} svg .mk{{fill:{RED}}} svg .sp{{stroke:rgba(242,240,234,.2);stroke-width:1;stroke-dasharray:3 5}} svg .tv{{stroke:rgba(242,240,234,.5);stroke-width:1;stroke-dasharray:2 4}} svg .nw{{stroke:{WH};stroke-width:2.5;stroke-linejoin:round;fill:#121214}} svg .nw.right{{fill:#1C1C1F}} svg .od{{stroke:#8A8781;stroke-width:1.25;stroke-dasharray:3 3;stroke-linejoin:round;fill:{BG}}} svg .od.right{{fill:#111113}} svg .ar{{stroke:#3A3A3D;stroke-width:1}}"
css+=f" svg .nwf{{fill:#121214;stroke:none}} svg .nwl{{stroke:{WH};stroke-width:2.5;stroke-linecap:round}} svg .ete{{stroke:{WH};stroke-width:1.5;stroke-dasharray:4 4}} svg .gh{{stroke:#55534F;stroke-width:1.1;stroke-dasharray:3 3;fill:{BG}}} svg .gh.right{{fill:#111113}} svg .tb{{stroke:#3A3A3F;stroke-width:1}} svg .tb2{{stroke:#5A5A60;stroke-width:1}} svg .rl{{stroke:#3A3A3F;stroke-width:1;stroke-dasharray:8 7}} svg .dc{{stroke:#6E6B66;stroke-width:1.25;stroke-dasharray:1 6;stroke-linecap:round}} svg .dm{{stroke:#4A4A4F;stroke-width:1}} svg .pl{{stroke:#3A3A3F;stroke-width:1;stroke-dasharray:2 4}} svg .tk{{stroke:{WH};stroke-width:1.5}}"
def brand(h):
    return h.replace('family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500;700','family=Geist:wght@300;400;500;600;700&amp;family=Geist+Mono:wght@400;500').replace("'JetBrains Mono'","'Geist Mono'").replace('font-family:Inter,','font-family:Geist,').replace('#E5322D','#DA3A00')
open(f'{R}/Concept-F.dc.html','w').write(brand(doc('Concept F · Horizontal stack',css,body,BW,BH)))
# ---- motion: each level arrives in turn, its new piece slides in along its travel lines
CY=10.0; kf=''
for i in range(6):
    st=i*12; en=st+9
    kf+=(f"@keyframes lv{i+1}{{0%,{st}%{{opacity:0}}{st+4}%,90%{{opacity:1}}97%,100%{{opacity:0}}}}"
         f"@keyframes np{i+1}{{0%,{st}%{{transform:translate(var(--dx),var(--dy))}}{en}%,100%{{transform:translate(0,0)}}}}"
         f"svg .lv{i+1}{{animation:lv{i+1} {CY}s linear infinite}} svg .lv{i+1} .np{{animation:np{i+1} {CY}s cubic-bezier(.2,.8,.2,1) infinite}}")
mcss=css+" "+kf.replace('{','{{').replace('}','}}').format()+" @media (prefers-reduced-motion:reduce){svg .lvl,svg .np{animation:none!important}}"
mbody=body.replace('aria-label="The six Firehorse levels on one track, each built from the one before"','aria-label="Animated: the six Firehorse levels arrive one by one, each new piece sliding into its seat"')
open(f'{R}/Concept-F-Motion.dc.html','w').write(brand(doc('Concept F · Motion',mcss,mbody,BW,BH)))
# ---- per-level landing-page headers: compressed track, active level at the focal point
HW,HH=1440,680; K=0.8; FX,FY=1000,410
LEFT,ANCH=layout(22)
def rails_conn():
    o=[]
    for v in [(Xl,Yb,0),(Xl,Yt,0)]:
        a=at(v,0); b=at(v,5)
        o.append(f'<line class="rl" x1="{f(a[0]-2000*u[0])}" y1="{f(a[1]-2000*u[1])}" x2="{f(b[0]+2000*u[0])}" y2="{f(b[1]+2000*u[1])}"></line>')
    for i in range(5):
        for v in [(Xr,Yt,D),(Xr,Yt,0),(Xr,Yb,0)]:
            a=at(v,i); b=at(v,i+1)
            o.append(f'<line class="dc" x1="{f(a[0])}" y1="{f(a[1])}" x2="{f(b[0])}" y2="{f(b[1])}"></line>')
    return o
for i,(n,name,cnt,dsc,stt,pth) in enumerate(LV):
    globals()['ax']=ANCH[i][0]; REC.clear(); stage(i,ANCH[i][1])
    cx=(min(p[0] for p in REC)+max(p[0] for p in REC))/2; cy=(min(p[1] for p in REC)+max(p[1] for p in REC))/2
    vb=f'{f(cx-FX/K)} {f(cy-FY/K)} {f(HW/K)} {f(HH/K)}'
    marks=''.join(f'<text x="{f(LEFT[j])}" y="{f(ANCH[j][1]+96)}" class="hl{" on" if j==i else ""}" style="font-size:{f(13/K)}px">L{j+1}</text>' for j in range(6))
    art=f'<svg viewBox="{vb}" style="position:absolute;inset:0;width:{HW}px;height:{HH}px" role="img" aria-label="Level {n} of 6, lit in the Firehorse levels drawing">{"".join(rails_conn())}{"".join(track(n))}{marks}</svg>'
    live=stt=='LIVE'
    left=(f'<svg viewBox="0 0 32 32" style="position:absolute;left:64px;top:44px;width:30px;height:30px" aria-hidden="true"><rect width="32" height="32" rx="4" fill="#DA3A00"></rect><rect x="6" y="20" width="20" height="4.5" fill="#000000"></rect></svg>'
          +T(106,46,'_firehorse',f'{SANS};font-size:22px;font-weight:600;letter-spacing:-.02em;color:{WH}')
          +T(HW-460,52,f'LEVELS / L{n} OF 6 · {"LIVE" if live else "AFTER V1"}',f'{MONO};font-size:12px;letter-spacing:.14em;color:{MUT};width:396px;text-align:right')
          +T(64,190,f'0{n}',f'{SANS};font-size:28px;font-weight:700;letter-spacing:-.02em;color:{RED}')
          +T(64,230,name,f'{SANS};font-size:84px;font-weight:700;letter-spacing:-.04em;line-height:1;color:{WH}',w=520)
          +T(64,(340 if len(name)<12 else 424),f'<div style="{SANS};font-size:20px;line-height:1.5;color:#D4D2CC">{dsc}</div><div style="{MONO};font-size:13px;letter-spacing:.12em;color:{MUT};margin-top:18px">{cnt.upper()} · <span style="color:{WH}">{pth}</span></div><div style="{MONO};font-size:13px;letter-spacing:.1em;color:{RED};margin-top:10px">+ {ADDS[n][0].upper()}</div>','',w=440))
    hb=f'<div style="position:relative;width:{HW}px;height:{HH}px;background:{BG};overflow:hidden"><svg style="position:absolute;inset:0;width:{HW}px;height:{HH}px" aria-hidden="true"><defs><pattern id="dmh" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="0.9" fill="#2A2A2E"></circle></pattern></defs><rect width="{HW}" height="{HH}" fill="url(#dmh)"></rect></svg>{art}<svg style="position:absolute;inset:0;width:{HW}px;height:{HH}px" aria-hidden="true"><line x1="40" y1="96" x2="{HW-40}" y2="96" class="tb"></line></svg>{left}</div>'
    hcss=css+f" svg .hl{{fill:#4A4A4F;font-family:'JetBrains Mono',monospace;letter-spacing:.12em}} svg .hl.on{{fill:{RED}}} svg .gh{{stroke:#4A4945}}"
    open(f'{R}/Level-{n}-Header.dc.html','w').write(brand(doc(f'Level {n} header · {name}',hcss,hb,HW,HH)))
print('ok')
