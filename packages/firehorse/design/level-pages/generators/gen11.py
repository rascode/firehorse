src=open('/home/claude/gen8.py').read()
exec(src[:src.index("NEWPT.clear()\ng=[]")])
exec(src[src.index('css=(icss('):src.index('def brand(')])
import re as _re
R='/home/claude/lv8/project'
SKY='#38BDF8'; NAMES=['Settings','Segments','Composites','Components','Structures','Templates']
PW=1440; HERO=880
def ghostify(st): return _re.sub(r'class="(nw|od|tv|nwf|nwl|ete|jt)([^"]*)"',r'class="gh\2"',st)
def lvl(i,axx,ayy,lit=False):
    globals()['ax']=axx; st=''.join(stage(i,ayy))
    if not lit: return ghostify(st)
    a=S(Xl,Yt,D/2,ayy); b=S(Xr,Yt,D/2,ayy)
    return st+f'<line x1="{f(a[0])}" y1="{f(a[1])}" x2="{f(b[0])}" y2="{f(b[1])}" style="stroke:{SKY};stroke-width:2.5;stroke-dasharray:6 5"></line>'
def bbox(i,sc):
    globals()['s']=sc; globals()['ax']=0; REC.clear(); stage(i,0)
    xs=[p[0] for p in REC]; ys=[p[1] for p in REC]; return min(xs),max(xs),min(ys),max(ys)
mark='<svg viewBox="0 0 32 32" style="width:26px;height:26px;display:block" aria-hidden="true"><rect width="32" height="32" rx="4" fill="#DA3A00"></rect><rect x="6" y="20" width="20" height="4.5" fill="#000000"></rect></svg>'
NAV=(f'<div style="position:absolute;left:40px;top:24px;display:flex;align-items:center;gap:10px">{mark}<span style="{SANS};font-size:19px;font-weight:600;letter-spacing:-.02em;color:{WH}">_firehorse</span></div>'
     f'<nav aria-label="Main" style="position:absolute;left:50%;top:20px;transform:translateX(-50%);display:flex;gap:2px;border:1px dashed #44444A;border-radius:999px;padding:4px 6px">'
     +''.join(f'<a href="#" style="{MONO};font-size:11px;letter-spacing:.1em;color:{WH};text-decoration:none;padding:8px 14px;border-radius:999px">{t}</a>' for t in ['DOCS','PRO','THE STABLE','RASCODE'])+'</nav>'
     f'<a href="#" style="position:absolute;right:40px;top:22px;{MONO};font-size:11px;letter-spacing:.1em;color:#0B0B0C;background:{WH};text-decoration:none;padding:10px 18px;border-radius:999px">DOWNLOAD</a>')
plane='<svg viewBox="0 0 16 16" style="width:13px;height:13px" aria-hidden="true"><path d="M2 8 L14 2 L10 14 L8 9 Z" style="fill:none;stroke:#F2F0EA;stroke-width:1.4;stroke-linejoin:round"></path></svg>'
def HEROTXT(x=64,y=230):
    return (T(x,y,f'<span style="display:inline-flex;align-items:center;gap:8px;border:1px solid #2C2C30;border-radius:999px;padding:6px 12px;{MONO};font-size:11px;letter-spacing:.12em;color:#8A8A8A"><i style="width:6px;height:6px;border-radius:50%;background:{SKY};display:inline-block"></i>FIREHORSE <span style="color:#55555A">›</span> <span style="color:{WH}">SETTINGS</span></span>','')
     +T(x-6,y+48,f'<span style="color:{SKY}">Settings</span><span style="display:inline-block;width:.16em;height:.16em;background:{WH};margin-left:.03em"></span>',f'{SANS};font-size:176px;font-weight:800;letter-spacing:-.055em;line-height:.95')
     +T(x,y+250,f'The decisions under everything. <b style="color:{WH};font-weight:600">Nine setting sets</b>: colour, space, size, type, radius and elevation, set once and read by every segment. Change a setting and the whole site follows.',f'{SANS};font-size:20px;line-height:1.55;color:#BDBBB5',w=600)
     +T(x,y+380,f'<div style="display:flex;align-items:center;gap:28px"><a href="#" style="display:inline-flex;align-items:center;gap:10px;{MONO};font-size:12px;letter-spacing:.12em;color:{WH};text-decoration:none;padding:12px 18px;border:1px solid #4A4A4F;border-radius:4px;background:#111113">{plane}SEND TO AN AGENT</a><a href="#" style="{MONO};font-size:12px;letter-spacing:.12em;color:#8A8A8A;text-decoration:none">OPEN THE INDEX</a></div>',''))
DOTS=lambda h,idd: f'<defs><pattern id="{idd}" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="0.9" fill="#232327"></circle></pattern></defs><rect width="{PW}" height="{h}" fill="url(#{idd})"></rect>'
SUM=[('9','Setting sets','Space to elevation'),('5','Sizes','XS, S, M, L, XL'),('9','Tones','Read by every segment'),('1','Root colour','The palette walks from it')]
FAM=[('SPC','Space','One spacing step, used for every gap and margin.','9','steps','Space and size'),
     ('SZS','Size scale','XS to XL: height, padding, label and hit area move together.','5','sizes','Space and size'),
     ('DEN','Density and spacers','Compact, cozy and roomy; one switch for the whole page.','3','densities','Space and size'),
     ('WTR','Width tiers','The widths a slot can be, from rail to full bleed.','4','tiers','Space and size'),
     ('NEU','Neutral ramp','Twelve greys that every surface, line and text reads.','12','steps','Colour and type'),
     ('TON','Tones','Nine named colours; any segment can wear any tone.','9','tones','Colour and type'),
     ('TYP','Type','Geist and Geist Mono on one scale, set by container.','2','families','Colour and type'),
     ('RAD','Radius','From square to pill; themes decide how round.','6','steps','Shape'),
     ('ELV','Elevation','Flat by default; three lifts for things that float.','4','levels','Shape')]
def viz(k,big=1.0):
    z=big
    if k=='SPC': return ''.join(f'<i style="display:inline-block;width:{(4+j*3)*z:.0f}px;height:{14*z:.0f}px;background:{SKY};opacity:{.35+j*.07};margin-right:{4*z:.0f}px"></i>' for j in range(9))
    if k=='SZS': return ''.join(f'<span style="display:inline-flex;align-items:center;justify-content:center;height:{(14+j*4)*z:.0f}px;padding:0 {(4+j)*z:.0f}px;border:1px solid {SKY};border-radius:3px;{MONO};font-size:{(9+j)*z:.0f}px;color:{SKY};margin-right:6px">{t}</span>' for j,t in enumerate(['XS','S','M','L','XL']))
    if k=='DEN': return ''.join(f'<span style="display:inline-flex;flex-direction:column;gap:{(2+j*3)*z:.0f}px;margin-right:14px">'+f'<i style="display:block;width:{26*z:.0f}px;height:3px;background:#E8E6E0"></i>'*3+'</span>' for j in range(3))
    if k=='WTR': return '<span style="display:inline-flex;flex-direction:column;gap:5px">'+''.join(f'<i style="display:block;width:{(30+j*34)*z:.0f}px;height:4px;background:{SKY};opacity:{.5+j*.15}"></i>' for j in range(4))+'</span>'
    if k=='NEU': return ''.join(f'<i style="display:inline-block;width:{13*z:.0f}px;height:{22*z:.0f}px;background:hsl(0 0% {8+j*7.5}%);margin-right:2px"></i>' for j in range(12))
    if k=='TON': return ''.join(f'<i style="display:inline-block;width:{15*z:.0f}px;height:{15*z:.0f}px;border-radius:50%;background:{c};margin-right:5px"></i>' for c in ['#38BDF8','#A78BFA','#2DD4BF','#FBBF24','#FF5A1F','#A3E635','#F472B6','#60A5FA','#DA3A00'])
    if k=='TYP': return f'<span style="{SANS};font-size:{30*z:.0f}px;font-weight:700;color:#E8E6E0;letter-spacing:-.03em">Aa</span><span style="{MONO};font-size:{22*z:.0f}px;color:{SKY};margin-left:12px">Aa 123</span>'
    if k=='RAD': return ''.join(f'<i style="display:inline-block;width:{22*z:.0f}px;height:{22*z:.0f}px;border:1.5px solid {SKY};border-radius:{[0,2,4,7,11,999][j]}px;margin-right:6px"></i>' for j in range(6))
    if k=='ELV': return ''.join(f'<i style="display:inline-block;width:{26*z:.0f}px;height:{20*z:.0f}px;background:#1E1E21;border:1px solid #3A3A3F;margin-right:10px;box-shadow:0 {j*3}px {j*6}px rgba(0,0,0,.6)"></i>' for j in range(4))
CSSX=(" svg .gh{stroke:#3E3D3A;stroke-width:1.1;stroke-dasharray:3 3;fill:#0B0B0C} svg .gh.right{fill:#0E0E10}"
      " svg .ln{stroke:#2C2C32;stroke-width:1;stroke-dasharray:8 7} svg .ln2{stroke:#3A3A40;stroke-width:1;stroke-dasharray:2 4}"
      " svg .tg{fill:#6E6B66;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.14em} svg .tgon{fill:#38BDF8;font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.12em}"
      " svg .lk{stroke:#55555A;stroke-width:1;stroke-dasharray:1 4;stroke-linecap:round} svg .lkon{stroke:#38BDF8;stroke-width:1;stroke-dasharray:1 4;stroke-linecap:round} svg .cr{stroke:#33333A;stroke-width:1}")
def page(name,title,body,H):
    c2=(css+CSSX).replace('{','{{').replace('}','}}').format()
    html=doc(title,c2,f'<div style="position:relative;width:{PW}px;height:{H}px;background:#0B0B0C;overflow:hidden">{body}</div>',PW,H)
    html=html.replace('family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500;700','family=Geist:wght@300;400;500;600;700;800&amp;family=Geist+Mono:wght@400;500').replace("'JetBrains Mono'","'Geist Mono'").replace('font-family:Inter,','font-family:Geist,').replace('#E5322D','#DA3A00')
    open(f'{R}/{name}.dc.html','w').write(html)
def crosses(h): return ''.join(f'<line class="cr" x1="{x-10}" y1="{y}" x2="{x+10}" y2="{y}"></line><line class="cr" x1="{x}" y1="{y-10}" x2="{x}" y2="{y+10}"></line>' for x,y in [(40,100),(PW-40,100),(40,h-40),(PW-40,h-40)])

# ================= P1 · Elevation stack, with an enlarged detail =================
TCOL={'SPC':'#38BDF8','SZS':'#A78BFA','DEN':'#2DD4BF','WTR':'#FBBF24','NEU':'#9A9893','TON':'#FF5A1F','TYP':'#A3E635','RAD':'#F472B6','ELV':'#60A5FA'}
def chip(k,sz=14):
    c=TCOL[k]
    return f'<i style="display:inline-block;width:{sz+4:.0f}px;height:{sz-2:.0f}px;border-radius:3px;background:{c};opacity:.85;vertical-align:-1px"></i>'
def P1():
    g=[DOTS(HERO,'d1')]
    # small stack, far right
    sc=0.9; X=1300; gap=20; hs=[]
    for i in range(6): x0,x1,y0,y1=bbox(i,sc); hs.append(y1-y0)
    k=min(1.0,(600-5*gap)/sum(hs)); sc=sc*k
    ys=[]; y=800
    for i in range(6):
        x0,x1,y0,y1=bbox(i,sc); ys.append(y-y1); y=y-(y1-y0)-gap
    lab=''
    for i in range(6):
        x0,x1,y0,y1=bbox(i,sc); axx=X-x0
        g.append(lvl(i,axx,ys[i],lit=False if i else True))
        ym=ys[i]+(y0+y1)/2; on=i==0
        g.append(f'<text class="{"tgon" if on else "tg"}" x="{f(axx+x1+14)}" y="{f(ym+4)}">0{i+1}</text>')
        if on: c0=(axx+(x0+x1)/2, ym)
    g.append(f'<text class="tg" x="{X-10}" y="140">THE STACK</text>')
    # enlarged plane
    sc2=6.6; x0,x1,y0,y1=bbox(0,sc2); bx=915-(x0+x1)/2; by=515-(y0+y1)/2
    globals()['s']=sc2; globals()['ax']=bx
    g.append(lvl(0,bx,by,lit=False).replace('class="gh','class="nw') if False else ''.join(stage(0,by)))
    corners=[S(Xl,Yt,0,by),S(Xr,Yt,0,by),S(Xr,Yt,D,by),S(Xl,Yt,D,by)]
    # detail circle on the small level + etched connection to the enlargement
    r=30
    g.append(f'<circle cx="{f(c0[0])}" cy="{f(c0[1])}" r="{r}" style="fill:none;stroke:{SKY};stroke-width:1.25;stroke-dasharray:4 4"></circle>')
    for cn in (corners[2],corners[1]):
        g.append(f'<line x1="{f(c0[0]-r*.7)}" y1="{f(c0[1]+(-r*.7 if cn is corners[2] else r*.7))}" x2="{f(cn[0])}" y2="{f(cn[1])}" style="stroke:{SKY};stroke-width:1;stroke-dasharray:2 5;opacity:.7"></line>')
    g.append(f'<text class="tgon" x="{f(c0[0]-r)}" y="{f(c0[1]+r+22)}">DETAIL 01</text>')
    # the nine setting sets sit on the plane as raised tokens
    keys=['SPC','SZS','DEN','WTR','NEU','TON','TYP','RAD','ELV']
    T_=[]
    for idx,kk in enumerate(keys):
        row,col=divmod(idx,3)
        xa=Xl+3.5+col*11.6; xb=xa+9.4; za=D-3.5-(row+1)*11.6+2.2; zb=za+9.4; h=2.4
        T_.append((zb,xa,kk,xa,xb,za,zb,h))
    T_.sort(key=lambda t:(-t[0],t[1]))
    toks=''
    for _,_,kk,xa,xb,za,zb,h in T_:
        c=TCOL[kk]
        top=[S(xa,Yt,za,by),S(xb,Yt,za,by),S(xb,Yt,zb,by),S(xa,Yt,zb,by)]
        P_=lambda q:' '.join(f'{f(x)},{f(y)}' for x,y in q)
        toks+=f'<polygon points="{P_(top)}" style="fill:{c};fill-opacity:.7;stroke:{c};stroke-opacity:.7;stroke-width:5;stroke-linejoin:round"></polygon>'
        cx=sum(p[0] for p in top)/4; cy=sum(p[1] for p in top)/4
        toks+=f'<text x="{f(cx)}" y="{f(cy+3.5)}" text-anchor="middle" style="font-family:\'JetBrains Mono\',monospace;font-size:10px;letter-spacing:.06em;fill:#0B0B0C;font-weight:500">{kk}</text>'
    g.append(toks)
    # one dimension line + label tying the plane to the count
    p0,p1=corners[0],corners[1]; dy=44
    g.append(f'<line class="ln2" x1="{f(p0[0])}" y1="{f(p0[1]+8)}" x2="{f(p0[0])}" y2="{f(p0[1]+dy+8)}"></line><line class="ln2" x1="{f(p1[0])}" y1="{f(p1[1]+8)}" x2="{f(p1[0])}" y2="{f(p1[1]+dy+8)}"></line><line style="stroke:#6E6B66;stroke-width:1" x1="{f(p0[0])}" y1="{f(p0[1]+dy)}" x2="{f(p1[0])}" y2="{f(p1[1]+dy)}"></line>')
    g.append(f'<text class="tg" x="{f((p0[0]+p1[0])/2)}" y="{f(p0[1]+dy+20)}" text-anchor="middle">9 SETTING SETS · READ BY EVERY SEGMENT</text>')
    g.append(f'<line class="ln" x1="{X-50}" y1="110" x2="{X-50}" y2="{HERO-40}"></line>'+crosses(HERO))
    hero=f'<svg viewBox="0 0 {PW} {HERO}" style="position:absolute;left:0;top:0;width:{PW}px;height:{HERO}px" role="img" aria-label="Settings enlarged from the base of the stack: one plane carrying the nine setting sets">{"".join(g)}</svg>'+NAV+HEROTXT(64,200)
    # summary: four counts on one etched ruler
    sy=HERO; s_='<svg viewBox="0 0 1440 260" style="position:absolute;left:0;top:'+str(sy)+'px;width:1440px;height:260px" aria-hidden="true">'
    s_+='<line class="ln2" x1="40" y1="150" x2="1400" y2="150"></line>'
    xs=[160,480,800,1120]
    for x in xs: s_+=f'<line style="stroke:{SKY};stroke-width:1.5" x1="{x-6}" y1="156" x2="{x+6}" y2="144"></line><line class="ln2" x1="{x}" y1="60" x2="{x}" y2="200"></line>'
    s_+='</svg>'
    for x,(n,t,d) in zip(xs,SUM):
        s_+=T(x+22,sy+40,f'<div style="{SANS};font-size:88px;font-weight:800;letter-spacing:-.05em;line-height:1;color:{SKY}">{n}</div>','')
        s_+=T(x+22,sy+168,f'<div style="{SANS};font-size:18px;font-weight:600;color:{WH}">{t}</div><div style="{MONO};font-size:11px;letter-spacing:.1em;color:#8A8A8A;margin-top:6px">{d.upper()}</div>','')
    # facets: open columns; each carries the same token as the drawing
    fy=sy+260+120; cols=''
    for idx,(k_,n,dsc,num,unit,grp) in enumerate(FAM):
        cx=64+(idx%3)*448; cy=fy+150+(idx//3)*330
        cols+=T(cx,cy,f'<div style="width:376px;border-top:1px solid {TCOL[k_]};padding-top:20px"><div style="display:flex;justify-content:space-between;align-items:center"><span style="display:inline-flex;align-items:center;gap:8px">{chip(k_)}<span style="{MONO};font-size:11px;letter-spacing:.14em;color:{TCOL[k_]}">{k_}</span></span><span style="{MONO};font-size:11px;letter-spacing:.12em;color:#6E6B66">{grp.upper()}</span></div><div style="{SANS};font-size:28px;font-weight:700;letter-spacing:-.02em;color:{WH};margin-top:14px">{n}</div><div style="height:56px;display:flex;align-items:center;margin:18px 0">{viz(k_,1.1)}</div><div style="{SANS};font-size:15px;line-height:1.55;color:#9E9C96;max-width:320px">{dsc}</div><div style="{MONO};font-size:12px;letter-spacing:.1em;color:{TCOL[k_]};margin-top:16px">{num} {unit.upper()} · LIVE</div></div>','')
    sec=T(64,fy,f'<div style="{MONO};font-size:12px;letter-spacing:.14em;color:{SKY}">SETTING SETS · THE TOKENS ON THE PLANE</div><h2 style="margin:12px 0 0;{SANS};font-size:84px;font-weight:800;letter-spacing:-.045em;line-height:1;color:{WH}">Nine sets. One system.</h2>','')
    H=fy+150+3*330+80
    page('Level-1-P1','Settings · P1 Elevation stack',hero+s_+sec+cols,H); return H

# ================= P2 · Horizon track + schedule =================
def P2():
    g=[DOTS(HERO,'d2')]
    sc=4.6; FX,FY=820,720
    W=[];O=[]
    for i in range(6): x0,x1,y0,y1=bbox(i,sc); W.append(x1-x0); O.append(x0)
    L=[0]
    for i in range(5): L.append(L[-1]+W[i]+48)
    A=[(FX+L[i]-O[i], FY+L[i]*STY/STX) for i in range(6)]
    globals()['s']=sc
    u=(STX/math.hypot(STX,STY),STY/math.hypot(STX,STY))
    globals()['ax']=A[0][0]; r0=S(Xl,Yt,0,A[0][1])
    g.append(f'<line class="ln" x1="{f(r0[0]-1400*u[0])}" y1="{f(r0[1]-1400*u[1])}" x2="{f(r0[0]+2400*u[0])}" y2="{f(r0[1]+2400*u[1])}"></line>')
    for i in range(6): g.append(lvl(i,A[i][0],A[i][1],lit=(i==0)))
    for i in range(6):
        globals()['ax']=A[i][0]; p=S(Xl,Yb,0,A[i][1])
        g.append(f'<text class="{"tgon" if i==0 else "tg"}" x="{f(p[0])}" y="{f(p[1]+34)}">0{i+1} {NAMES[i].upper()}{"  · YOU ARE HERE" if i==0 else ""}</text>')
    g.append(crosses(HERO))
    hero=f'<svg viewBox="0 0 {PW} {HERO}" style="position:absolute;left:0;top:0;width:{PW}px;height:{HERO}px" role="img" aria-label="The six levels on one track; Settings lit at the front">{"".join(g)}</svg>'+NAV+HEROTXT(64,200)
    # summary: four cube cells, tall etched dividers rising into the hero
    sy=HERO-40; s_=f'<svg viewBox="0 0 1440 300" style="position:absolute;left:0;top:{sy-200}px;width:1440px;height:300px" aria-hidden="true">'
    for x in (360,720,1080): s_+=f'<line class="ln2" x1="{x}" y1="0" x2="{x}" y2="300"></line>'
    s_+='<line class="ln" x1="0" y1="200" x2="1440" y2="200"></line></svg>'
    for i,(n,t,d) in enumerate(SUM):
        x=64+i*360
        s_+=T(x,sy+28,f'<div style="display:flex;gap:18px;align-items:center"><span style="display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:6px;background:{SKY};{SANS};font-size:28px;font-weight:800;color:#0B0B0C;box-shadow:inset 0 -7px 0 rgba(0,0,0,.25)">{n}</span><div><div style="{SANS};font-size:20px;font-weight:600;color:{WH}">{t}</div><div style="{MONO};font-size:11px;letter-spacing:.1em;color:#8A8A8A;margin-top:5px">{d.upper()}</div></div></div>','')
    # facets: architectural schedule, full-width rows with air
    fy=sy+200; rows=''
    hdr=f'<div style="display:grid;grid-template-columns:110px 300px 300px 1fr 120px;gap:24px;padding:0 0 14px;{MONO};font-size:10px;letter-spacing:.16em;color:#6E6B66;border-bottom:1px solid #2C2C32"><span>ID</span><span>SET</span><span>SHAPE</span><span>WHAT IT DOES</span><span style="text-align:right">COUNT</span></div>'
    for k,n,dsc,num,unit,grp in FAM:
        rows+=f'<div style="display:grid;grid-template-columns:110px 300px 300px 1fr 120px;gap:24px;align-items:center;padding:30px 0;border-bottom:1px dashed #26262B"><span style="{MONO};font-size:12px;letter-spacing:.12em;color:{SKY}">{k}</span><span style="{SANS};font-size:24px;font-weight:700;letter-spacing:-.02em;color:{WH}">{n}</span><span style="display:flex;align-items:center">{viz(k)}</span><span style="{SANS};font-size:15px;line-height:1.5;color:#9E9C96">{dsc}</span><span style="text-align:right"><span style="{SANS};font-size:34px;font-weight:700;letter-spacing:-.04em;color:{SKY}">{num}</span><span style="display:block;{MONO};font-size:10px;letter-spacing:.14em;color:#6E6B66">{unit.upper()}</span></span></div>'
    sec=T(64,fy,f'<div style="{MONO};font-size:12px;letter-spacing:.14em;color:{SKY}">SCHEDULE OF SETTINGS</div><h2 style="margin:12px 0 56px;{SANS};font-size:84px;font-weight:800;letter-spacing:-.045em;line-height:1;color:{WH}">Nine sets. One system.</h2>{hdr}{rows}','',w=1312)
    H=fy+180+40+9*118+100
    page('Level-1-P2','Settings · P2 Horizon and schedule',hero+s_+sec,H); return H

# ================= P3 · Annotated plane =================
def P3():
    g=[DOTS(HERO,'d3')]
    sc=6.0; x0,x1,y0,y1=bbox(0,sc); axx=900-(x0+x1)/2; ayy=470-(y0+y1)/2
    globals()['s']=sc; g.append(lvl(0,axx,ayy,lit=True))
    # the summary lives on the drawing as numbered callouts
    globals()['ax']=axx
    pts=[S(Xl,Yt,0,ayy),S(Xr,Yt,0,ayy),S(Xr,Yt,D,ayy),S(Xl,Yt,D,ayy)]
    outs=[(pts[0][0]-50,pts[0][1]+90),(pts[1][0]+50,pts[1][1]+90),(pts[2][0]+40,pts[2][1]-10),(pts[3][0]+30,pts[3][1]-90)]
    sides=['L','R','R','R']
    lab=''
    for (p,o,sd,(n,t,d)) in zip(pts,outs,sides,SUM):
        g.append(f'<polyline style="fill:none;stroke:#6E6B66;stroke-width:1" points="{f(p[0])},{f(p[1])} {f(o[0])},{f(o[1])} {f(o[0]+(60 if sd=="R" else -60))},{f(o[1])}"></polyline><circle cx="{f(p[0])}" cy="{f(p[1])}" r="4" style="fill:{SKY}"></circle>')
        tx=o[0]+(70 if sd=='R' else -230)
        lab+=T(tx,o[1]-34,f'<div style="{SANS};font-size:52px;font-weight:800;letter-spacing:-.05em;line-height:1;color:{SKY}">{n}</div><div style="{SANS};font-size:15px;font-weight:600;color:{WH};margin-top:4px">{t}</div><div style="{MONO};font-size:10px;letter-spacing:.12em;color:#8A8A8A;margin-top:3px">{d.upper()}</div>','',w=170)
    # hierarchy strip along the bottom of the hero: only Settings lit
    g.append(f'<line class="ln2" x1="64" y1="800" x2="{PW-64}" y2="800"></line>')
    for i in range(6):
        x=64+i*((PW-128)/6); on=i==0
        g.append(f'<line style="stroke:{SKY if on else "#3A3A40"};stroke-width:{3 if on else 1}" x1="{f(x)}" y1="800" x2="{f(x+(PW-128)/6-12)}" y2="800"></line>')
        g.append(f'<text class="{"tgon" if on else "tg"}" x="{f(x)}" y="824">0{i+1} {NAMES[i].upper()}{"  · YOU ARE HERE" if on else (" · SOON" if i>3 else "")}</text>')
    g.append(crosses(HERO))
    hero=f'<svg viewBox="0 0 {PW} {HERO}" style="position:absolute;left:0;top:0;width:{PW}px;height:{HERO}px" role="img" aria-label="The Settings plane, annotated with its four headline counts">{"".join(g)}</svg>'+lab+NAV+HEROTXT(64,200)
    # facets: airy etched-outline cards, big visual, little text
    fy=HERO+120; cards=''
    for idx,(k,n,dsc,num,unit,grp) in enumerate(FAM):
        cx=64+(idx%3)*448; cy=fy+170+(idx//3)*380
        cards+=T(cx,cy,f'<div style="width:376px;height:320px;box-sizing:border-box;border:1px dashed #2E2E34;border-radius:10px;padding:28px;display:flex;flex-direction:column"><div style="display:flex;justify-content:space-between"><span style="{MONO};font-size:11px;letter-spacing:.14em;color:{SKY}">{k}</span><span style="{SANS};font-size:30px;font-weight:800;letter-spacing:-.04em;line-height:.9;color:{SKY}">{num}</span></div><div style="flex:1;display:flex;align-items:center">{viz(k,1.35)}</div><div style="{SANS};font-size:24px;font-weight:700;letter-spacing:-.02em;color:{WH}">{n}</div><div style="{SANS};font-size:14px;line-height:1.5;color:#8E8C86;margin-top:8px">{dsc}</div></div>','')
    sec=T(64,fy,f'<div style="{MONO};font-size:12px;letter-spacing:.14em;color:{SKY}">SETTING SETS</div><h2 style="margin:12px 0 0;{SANS};font-size:84px;font-weight:800;letter-spacing:-.045em;line-height:1;color:{WH}">Nine sets. One system.</h2>','')
    H=fy+170+3*380+60
    page('Level-1-P3','Settings · P3 Annotated plane',hero+sec+cards,H); return H
print(P1())
