src=open('/home/claude/gen8.py').read()
src=src.replace("B2x=(Xl,Xr,m,Yb,D+dz,2*D+dz); B3x=(Xl,Xr,t,m,D+dz,2*D+dz)","B2x=(Xl,Xr,Yb+dz,Yb+dz+Hu,0,D); B3x=(Xr+dz,Xr+dz+(Xr-Xl),m,Yb,0,D)")
src=src.replace("c0=S(Xl,m,D,ay); c1=S(Xl,m,D+dz,ay); gg=[]\n        for bx in (B2x,B3x):","c0=S(Xl,Yb,0,ay); c1=S(Xl,Yb+dz,0,ay); gg=[]\n        for bx in (B3x,B2x):")
src=src.replace("for c_ in ((Xl,m),(Xr,m),(Xr,Yb)): o.append(ln2((c_[0],c_[1],D),(c_[0],c_[1],D+dz),ay,'tv'))","for c_ in ((Xl,0),(Xr,0),(Xr,D)): o.append(ln2((c_[0],Yb,c_[1]),(c_[0],Yb+dz,c_[1]),ay,'tv'))\n        for c_ in ((m,0),(Yb,0),(m,D),(Yb,D)): o.append(ln2((Xr,c_[0],c_[1]),(Xr+dz,c_[0],c_[1]),ay,'tv'))")
src=src.replace("for bx in (B3x,B2x):","for bx in (B2x,):")
src=src.replace("        for c_ in ((Xl,0),(Xr,0),(Xr,D)):","        fq3=boxq(*B3x)\n        for k in ('right','top','front'): o.append(poly(fq3[k],ay,'odt '+k))\n        for c_ in ((Xl,0),(Xr,0),(Xr,D)):")
src=src.replace("        for c_ in ((Xl,0),(Xr,0),(Xr,D)):","        x1=Xr+dz+(Xr-Xl); y1=Yb+dz+Hu\n        for a_,b_ in (((x1,m,0),(x1,Yb,0)),((x1,m,D),(x1,Yb,D)),((x1,m,0),(x1,m,D)),((x1,Yb,0),(x1,Yb,D)),((Xl,y1,0),(Xr,y1,0)),((Xr,y1,0),(Xr,y1,D))): o.append(ln2(a_,b_,ay,'we'))\n        for c_ in ((Xl,0),(Xr,0),(Xr,D)):")
exec(src[:src.index("NEWPT.clear()\ng=[]")])
R='/home/claude/lv8/project'
exec(src[src.index('css=(icss('):src.index('def brand(')])

DATA={1:('09','TOKEN SETS',['Colour','Space','Size','Radius','Type'],'Nothing','LIVE','/tokens/'),
      2:('17','PARTS',['Button','Cube','Badge','Node','Stamp','+12'],'Tokens','LIVE','/parts/'),
      3:('14','COMPONENTS',['Field','Index ID','Names its parts'],'Parts','LIVE','/components/'),
      4:('02','PATTERNS',['Menus as rows','Facts list'],'Components','LIVE','/patterns/'),
      5:('V1+','SECTIONS',['One band','Own heading','One job'],'Patterns','SOON','/sections/'),
      6:('V1+','LAYOUTS',['Sections stacked','Whole page','Ready to publish'],'Sections','SOON','/layouts/')}
def desc(V,n,c,w):
    big,unit,items,frm,stt,pth=DATA[n]
    if V=='BC':
        chips=''.join(f'<span style="display:inline-block;{MONO};font-size:11px;letter-spacing:.06em;color:#E8E6E0;border:1px dashed {c}88;border-radius:999px;padding:4px 9px;margin:0 6px 6px 0">{it}</span>' for it in items)
        return (f'<div style="display:flex;align-items:baseline;gap:10px"><span style="{SANS};font-size:44px;font-weight:700;letter-spacing:-.04em;line-height:1;color:{c}">{big}</span><span style="{MONO};font-size:11px;letter-spacing:.14em;color:#BDBBB5">{unit}</span></div>'
                f'<div style="margin-top:12px;width:{w}px">{chips}</div>')
    if V=='BQ':
        cube=lambda: f'<svg viewBox="0 0 16 16" style="width:14px;height:14px;flex:none" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" style="fill:{c}"></rect><rect x="4" y="10" width="8" height="2.2" style="fill:#0B0B0C"></rect></svg>'
        rows=''.join(f'<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px dashed #34343A">{cube()}<span style="{SANS};font-size:14px;color:#E8E6E0">{it}</span></div>' for it in items[:4])
        badge=f'<span style="display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:38px;padding:0 6px;border-radius:4px;background:{c};{SANS};font-size:20px;font-weight:700;color:#0B0B0C;box-shadow:inset 0 -5px 0 rgba(0,0,0,.28)">{big}</span>'
        return f'<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">{badge}<span style="{MONO};font-size:11px;letter-spacing:.14em;color:#BDBBB5">{unit}</span></div><div style="width:{w}px">{rows}</div>'
    if V=='BS':
        r=lambda k,v,hl=False: f'<div style="display:grid;grid-template-columns:78px 1fr;padding:6px 0;border-top:1px dashed #34343A"><span style="{MONO};font-size:10px;letter-spacing:.14em;color:#8A8A8A">{k}</span><span style="{MONO};font-size:12px;color:{c if hl else "#E8E6E0"}">{v}</span></div>'
        return f'<div style="width:{w}px;border-bottom:1px dashed #34343A">'+r('COUNT',f'{big} {unit.lower()}',True)+r('BUILT FROM',frm)+r('HOLDS',', '.join(items[:3]))+r('STATUS',stt)+r('PATH',pth)+'</div>'
def build(V):
    global s
    s={'A':1.6,'B':1.85,'B2':1.85,'C':1.9}.get(V,1.85)
    CW,CH=240,(734 if V in ('A','B','B2','C') else 600); BW2=6*CW; BH2=CH+120
    COL=['#38BDF8','#A78BFA','#2DD4BF','#FBBF24','#FF5A1F','#A3E635']
    TITLES=['Tokens','Parts','Components','Patterns','Sections','Layouts']
    FOOT=['CHANGE IT HERE','PARTS FOLLOW','COMPONENTS FOLLOW','PATTERNS FOLLOW','SECTIONS FOLLOW','EVERY PAGE FOLLOWS']
    GROUND={'A':330,'B':430,'B2':430,'C':450}.get(V,400)
    HEADY={'A':352,'B':140,'B2':140,'C':140}.get(V,140)
    g=[]; cards=[]
    for i in range(6):
        globals()['ax']=0; REC.clear(); stage(i,GROUND); xs=[p[0] for p in REC]
        w=max(xs)-min(xs); x0=i*CW+(CW-w)/2-min(xs)
        globals()['ax']=x0; st=''.join(stage(i,GROUND)).replace('class="jt"','class="jt" style="display:none"')
        LN={1:[((Xl,Yt,D/2),(Xr,Yt,D/2),0)],2:[((Xr,Yt,D/2),(Xr,Yb,D/2),0)],3:[((Xr,Yt,0),(Xr,Yt,D),1)],
            4:[((Xr,Yb+e,0),(Xr,Yb+e,D),1)],5:[((Xl,Yt,-1.2*e),(Xr,Yt,-1.2*e),1)],6:[((Xr,Yt,0),(Xr,Yb,0),1),((Xl,Yb,0),(Xr,Yb,0),1)]}
        cl=''
        for a_,b_,under in LN[i+1]:
            A=S(*a_,GROUND); B=S(*b_,GROUND)
            if under: cl+=f'<line x1="{f(A[0])}" y1="{f(A[1])}" x2="{f(B[0])}" y2="{f(B[1])}" style="stroke:#161617;stroke-width:4.5;stroke-linecap:round"></line>'
            cl+=f'<line x1="{f(A[0])}" y1="{f(A[1])}" x2="{f(B[0])}" y2="{f(B[1])}" style="stroke:{COL[i]};stroke-width:2.25;stroke-dasharray:5 4;stroke-linecap:butt"></line>'
        g.append(f'<g class="lvl">{st}{cl}</g>')
    bg=''
    if V=='B2':
        s0=s; globals()['s']=6.2; defs=''
        for i in range(6):
            defs+=f'<clipPath id="cc{i}"><rect x="{i*CW}" y="122" width="{CW}" height="{CH-2}"></rect></clipPath>'
            globals()['ax']=0; REC.clear(); stage(i,0); xs=[p[0] for p in REC]; ys=[p[1] for p in REC]
            globals()['ax']=i*CW+CW*0.62-(min(xs)+max(xs))/2; gy=640-(min(ys)+max(ys))/2
            st=''.join(stage(i,gy))
            import re as _re
            st=_re.sub(r'class="[^"]*"','class="bgx"',st).replace('style="--dx','data-x="').replace('style="display:none"','')
            bg+=f'<g clip-path="url(#cc{i})">{st}</g>'
        globals()['s']=s0
        bg=f'<defs>{defs}</defs>{bg}'
    for y in (GROUND-Hu*s, GROUND):
        g.append(f'<line class="dl" x1="0" y1="{f(y)}" x2="{BW2}" y2="{f(y)}"></line>')
    for i in range(6):
        x=i*CW; c=COL[i]
        g.append(f'<line x1="{x}" y1="120" x2="{x+CW}" y2="120" style="stroke:{c};stroke-width:3"></line>')
        if i: g.append(f'<line class="cs" x1="{x}" y1="120" x2="{x}" y2="{BH2}"></line>')
        head=T(x+18,HEADY,f'<div style="display:flex;justify-content:space-between;align-items:flex-start;width:{CW-36}px"><div><div style="{MONO};font-size:22px;color:{c}">0{i+1}</div><div style="{SANS};font-size:28px;font-weight:700;letter-spacing:-.02em;color:{WH};margin-top:2px">{TITLES[i]}</div></div><svg viewBox="0 0 16 16" style="width:18px;height:18px;margin-top:6px" aria-hidden="true"><path d="M4 12 L12 4 M6 4 H12 V10" style="fill:none;stroke:#8A8A8A;stroke-width:1.6"></path></svg></div>','')
        big=''
        if V in ('A','C'):
            top={'A':440,'C':228}[V]
            stl=(f"color:{WH}" if V=='A' else "color:transparent;-webkit-text-stroke:1.25px rgba(242,240,234,.28)")
            big=T(x+CW-128,top,f'<div style="height:{BH2-top-60}px;overflow:hidden;display:flex;align-items:flex-end"><div style="writing-mode:vertical-rl;transform:rotate(180deg);{SANS};font-size:{107 if V=='C' else 60}px;font-weight:800;letter-spacing:-.04em;line-height:.86;{stl};white-space:nowrap">{TITLES[i]}</div></div>','')
        if V in ('B','B2'):
            big=T(x+18,GROUND+130,f'<div style="{SANS};font-size:16px;line-height:1.45;color:#BDBBB5;width:{CW-40}px">{ADDS[i+1][1]}</div>','')
        if V in ('BC','BQ','BS'):
            big=T(x+18,GROUND+112,desc(V,i+1,c,CW-36),'')
        foot=T(x+18,BH2-36,f'<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:{c};margin-right:10px;vertical-align:-1px"></span><span style="{MONO};font-size:11px;letter-spacing:.14em;color:{c}">{FOOT[i]}</span>','')
        cards.append(big+head+foot)
    hd=T(28,40,f'<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:4px;background:#38BDF8;{MONO};font-size:12px;color:#0B0B0C;margin-right:14px;vertical-align:2px">01</span><span style="{SANS};font-size:30px;font-weight:700;letter-spacing:-.02em;color:{WH}">Build with Firehorse</span><span style="{MONO};font-size:13px;color:{MUT};margin-left:18px">Six levels. One system.</span>','')
    dots=f'<defs><pattern id="dmc" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="0.9" fill="#2A2A2E"></circle></pattern></defs><rect y="120" width="{BW2}" height="{CH}" fill="url(#dmc)"></rect>'
    bgsvg=f'<svg viewBox="0 0 {BW2} {BH2}" style="position:absolute;inset:0;width:{BW2}px;height:{BH2}px" aria-hidden="true">{dots}{bg}</svg>'
    svg=f'<svg viewBox="0 0 {BW2} {BH2}" style="position:absolute;inset:0;width:{BW2}px;height:{BH2}px" role="img" aria-label="The six Firehorse level cards with the new level drawings">{"".join(g)}</svg>'
    # A and B: text never sits under a drawing; C: outlined title behind solid drawings
    order=f'{bgsvg}{"".join(cards)}{svg}' if V=='C' else f'{bgsvg}{svg}{"".join(cards)}'
    bod=f'<div style="position:relative;width:{BW2}px;height:{BH2}px;background:#161617;overflow:hidden">{order}{hd}</div>'
    css2=css+" svg .dl{stroke:#3A3A3F;stroke-width:1;stroke-dasharray:6 6} svg .cs{stroke:#2C2C30;stroke-width:1;stroke-dasharray:3 4} svg .lvl .nw{fill:#161617} svg .lvl .nw.right{fill:#202023} svg .lvl .nwf{fill:#161617} svg .lvl .od{fill:#161617} svg .bgx{fill:none!important;stroke:rgba(242,240,234,.1);stroke-width:1.25;stroke-linejoin:round} svg .we{stroke:#F2F0EA;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round} svg .odt{fill:none;stroke:#8A8781;stroke-width:1.25;stroke-dasharray:3 3;stroke-linejoin:round}".replace('{','{{').replace('}','}}').format()
    name={'A':'Icons above the numbers','B':'Drawing as the hero','B2':'Drawing as the hero, oversized ghost behind','C':'Etched title behind','BC':'Count and chips','BQ':'Cube rows','BS':'Spec sheet'}[V]
    html=doc(f'Homepage cards {V} · {name}',css2,bod,BW2,BH2)
    html=html.replace('family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500;700','family=Geist:wght@300;400;500;600;700;800&amp;family=Geist+Mono:wght@400;500').replace("'JetBrains Mono'","'Geist Mono'").replace('font-family:Inter,','font-family:Geist,').replace('#E5322D','#DA3A00')
    open(f'{R}/Homepage-Cards-{V}.dc.html','w').write(html)
ADDS[6]=('The page','A finished section, with more sections joining beside and below it: a complete page. After V1.')
build('B'); build('B2')
for V in ('BC','BQ','BS'): build(V)
BW2,BH2=1440,854
print(BW2,BH2)
