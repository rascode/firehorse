# Segments detail section: three mock-ups of the listing cards
g13=open('/home/claude/gen13.py').read()
exec(g13[:g13.index("CUR=int(sys.argv[1])")])
import re as _re
V=sys.argv[1] if len(sys.argv)>1 else 'X'
SKY='#38BDF8'; VIO='#A78BFA'
AV1='/_blob/0221315f71086124974a9ecf072f44e7'; AV2='/_blob/13f3de0932dc86326c60b106d5e3d82b'
def sym(i,size,col):
    s0,a0=globals()['s'],globals()['ax']
    x0_,x1_,y0_,y1_=bbox(i,1.0); k_=size*.74/max(x1_-x0_,y1_-y0_)
    globals()['s']=k_; globals()['ax']=(size-(x1_-x0_)*k_)/2-x0_*k_
    st_=''.join(stage(i,(size-(y1_-y0_)*k_)/2-y0_*k_))
    def rs(m):
        tag,cls=m.group(1),m.group(2)
        if tag=='polygon':
            fl=(col+'40') if 'right' in cls else ('none' if 'odt' in cls else '#0B0B0C')
            return f'<polygon style="fill:{fl};stroke:{col};stroke-width:1.3;stroke-linejoin:round"'
        return f'<line style="stroke:{col};stroke-width:.9"'
    st_=_re.sub(r'<(polygon|line) class="([^"]*)"',rs,st_); st_=_re.sub(r'<g class="np"[^>]*>','<g>',st_)
    globals()['s'],globals()['ax']=s0,a0
    return f'<svg viewBox="0 0 {size} {size}" width="{size}" height="{size}" aria-hidden="true" style="display:block;flex:none">{st_}</svg>'
WH='#F2F0EA'; GR='#8A8A8A'; DIM='#6E6B66'; ETCH='rgba(242,240,234,.22)'; ETS='rgba(242,240,234,.14)'
def rnd(k,sc=1.0):   # flat renderings of each segment
    z=sc
    if k=='AVT': return f'<span style="position:relative;display:inline-block;width:{64*z}px;height:{64*z}px"><span style="position:absolute;inset:{-6*z}px;border-radius:50%;border:{2.5*z}px solid {SKY}"></span><img src="{AV2}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block"></span>'
    if k=='BTN': return f'<span style="display:inline-flex;align-items:center;height:{38*z}px;padding:0 {20*z}px;border-radius:999px;background:{WH};{SANS};font-size:{14*z}px;font-weight:700;color:#0B0B0C">Invite</span>'
    if k=='CHP': return f'<span style="display:inline-flex;align-items:center;height:{28*z}px;padding:0 {12*z}px;border-radius:999px;border:1px solid {SKY};background:{SKY}22;{SANS};font-size:{13*z}px;font-weight:600;color:{SKY}">Lead</span>'
    if k=='BDG': return f'<span style="display:inline-flex;align-items:center;gap:{8*z}px;height:{28*z}px;padding:0 {12*z}px;border-radius:999px;border:1px dashed {ETCH};{MONO};font-size:{11*z}px;letter-spacing:.12em;color:{WH}"><i style="width:{7*z}px;height:{7*z}px;border-radius:50%;background:#A3E635;box-shadow:0 0 0 {4*z}px #A3E63526"></i>LIVE</span>'
    if k=='FLD': return f'<span style="display:inline-flex;align-items:center;width:{170*z}px;height:{38*z}px;padding:0 {12*z}px;box-sizing:border-box;border-radius:{8*z}px;border:1px solid #3A3A40;background:#111113;{SANS};font-size:{13*z}px;color:{DIM}">Search people</span>'
    if k=='TGL': return f'<span style="display:inline-flex;align-items:center;gap:{10*z}px"><span style="position:relative;display:inline-block;width:{44*z}px;height:{24*z}px;border-radius:999px;background:{SKY}"><i style="position:absolute;right:{3*z}px;top:{3*z}px;width:{18*z}px;height:{18*z}px;border-radius:50%;background:#0B0B0C"></i></span><span style="{SANS};font-size:{13*z}px;color:{WH}">Notify</span></span>'
    if k=='CUB': return f'<span style="position:relative;display:inline-block;width:{44*z}px;height:{44*z}px;border-radius:{7*z}px;background:{VIO}"><i style="position:absolute;left:{10*z}px;right:{10*z}px;bottom:{9*z}px;height:{5*z}px;background:#0B0B0C"></i></span>'
    if k=='DIV': return f'<span style="display:inline-flex;align-items:center;gap:{10*z}px;width:{170*z}px"><i style="flex:1;border-top:1px dashed {ETCH}"></i><span style="{MONO};font-size:{10*z}px;letter-spacing:.14em;color:{GR}">OR</span><i style="flex:1;border-top:1px dashed {ETCH}"></i></span>'
USEDIN={'AVT':['Team row','Comment','Byline'],'BTN':['Form','Dialog','Card'],'CHP':['Team row','Filter bar','Tag list'],'BDG':['Nav item','Metric tile','Row'],'FLD':['Form','Search bar','Filter bar'],'TGL':['Settings row','Form','Card'],'CUB':['Metric tile','Nav item','Stat'],'DIV':['Form','Menu','Card']}
SEGS=[('AVT','Avatar','AVT-1','A face or initials in a circle.','XS–XL','Size · Tone · Radius',6),
      ('BTN','Button','BTN-1','The one thing to do next.','S–L','Size · Tone · Type',11),
      ('CHP','Chip','CHP-1','A short label in a tone.','XS–M','Tone · Radius',8),
      ('BDG','Badge','BDG-2','Status at a glance.','XS–S','Tone · Space',5),
      ('FLD','Field','FLD-1','Where people type.','S–L','Size · Type · Radius',4),
      ('TGL','Toggle','TGL-1','On or off, nothing else.','S–M','Tone · Size',3),
      ('CUB','Cube','CUB-1','The Firehorse mark, in any tone.','XS–XL','Tone · Radius',7),
      ('DIV','Divider','DIV-1','An etched rule between things.','—','Space · Etch',9)]
def eye(left_i,left_txt,right_k,right_v,col):   # EYE-5.2 etched, small
    return (f'<span style="display:inline-flex;align-items:center;gap:10px;height:26px;padding:0 12px 0 9px;border:1px dashed {ETCH};border-radius:999px;{MONO};font-size:10px;letter-spacing:.12em;color:{GR};white-space:nowrap">'
            f'<span style="display:inline-flex;align-items:center;gap:6px">{sym(left_i,12,LVC[left_i])}{left_txt}</span>'
            f'<span style="align-self:stretch;display:inline-flex;align-items:center;gap:6px;padding-left:10px;border-left:1px dashed {ETS}"><span style="color:{col}">{right_k}</span><b style="color:{WH}">{right_v}</b></span></span>')
H=0; body=''
head=(f'<div style="display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:34px">'
      f'<div><div style="{MONO};font-size:11px;letter-spacing:.14em;color:{VIO};margin-bottom:12px">02 · SEGMENTS</div>'
      f'<div style="{SANS};font-size:44px;font-weight:800;letter-spacing:-.04em;line-height:1;color:{WH}">The 17 segments</div>'
      f'<div style="{SANS};font-size:15px;line-height:1.55;color:{GR};margin-top:12px;max-width:520px">Every single part, each reading its size, tone and shape from settings. Pick one to see where it is used.</div></div>'
      f'<a href="#" style="display:inline-flex;align-items:center;gap:10px;height:34px;padding:0 16px;border:1px dashed {ETCH};border-radius:999px;{MONO};font-size:11px;letter-spacing:.12em;color:{WH};text-decoration:none">VIEW ALL 17 <span aria-hidden="true">→</span></a></div>')
if True:   # spec-sheet cards
    def card(k,n,i_,d,sz,rd,u):
        row=lambda a,b,hl=False: f'<div style="display:grid;grid-template-columns:78px 1fr;gap:10px;padding:8px 0;border-top:1px dashed {ETS}"><span style="{MONO};font-size:10px;letter-spacing:.14em;color:{DIM}">{a}</span><span style="{MONO};font-size:11.5px;color:{VIO if hl else "#D9D7D1"}">{b}</span></div>'
        return (f'<a href="#" style="display:block;text-decoration:none;border:1px dashed {ETCH};border-radius:3px;overflow:hidden">'
                f'<div style="height:150px;display:flex;align-items:center;justify-content:center;border-bottom:1px dashed {ETS};background-image:radial-gradient(#232327 1px,transparent 1.2px);background-size:14px 14px">{rnd(k)}</div>'
                f'<div style="padding:18px 20px 14px"><div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px"><span style="{SANS};font-size:18px;font-weight:700;color:{WH}">{n}</span><span style="{MONO};font-size:10px;letter-spacing:.12em;color:{DIM}">{i_}</span></div>'
                +row('SIZES',sz)+row('READS',rd)+row('USED BY',f'{u} composites',True)+row('STATUS','Live')
                +f'<div style="padding:12px 0 2px;border-top:1px dashed {ETS}"><div style="{MONO};font-size:10px;letter-spacing:.14em;color:{DIM};margin-bottom:9px">USED IN</div><div style="display:flex;gap:6px">'
                +''.join(f'<span title="{t}" style="flex:1;display:flex;flex-direction:column;gap:6px;padding:7px;border:1px solid #2C2C30;border-radius:3px;background:#111113"><span style="display:flex;align-items:center;gap:4px"><i style="width:9px;height:9px;border-radius:50%;background:#3A3A40"></i><i style="flex:1;height:3px;background:#3A3A40;border-radius:2px"></i></span><i style="width:70%;height:3px;background:#2C2C30;border-radius:2px"></i><span style="{MONO};font-size:8.5px;letter-spacing:.08em;color:{GR};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{t}</span></span>' for t in USEDIN.get(k,['Team row','Comment','Metric tile']))
                +'</div></div></div></a>')
    grid=''.join(card(*x) for x in SEGS)
    GRID_A=f'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px">{grid}</div>'
if True:   # index table
    hdr=f'<div style="display:grid;grid-template-columns:120px 1.3fr 0.8fr 1.4fr 0.9fr 0.6fr 40px;align-items:center;padding:0 8px 12px;{MONO};font-size:10px;letter-spacing:.14em;color:{DIM};border-bottom:1px dashed {ETCH}"><span></span><span>SEGMENT</span><span>SIZES</span><span>READS FROM SETTINGS</span><span>USED BY</span><span>STATUS</span><span></span></div>'
    rows=''.join(f'<a href="#" style="display:grid;grid-template-columns:120px 1.3fr 0.8fr 1.4fr 0.9fr 0.6fr 40px;align-items:center;min-height:84px;padding:0 8px;border-bottom:1px dashed {ETS};text-decoration:none">'
                 f'<span style="display:flex;align-items:center;justify-content:flex-start;height:84px">{rnd(k,.62)}</span>'
                 f'<span><span style="display:block;{SANS};font-size:16px;font-weight:700;color:{WH}">{n}</span><span style="display:block;{SANS};font-size:13px;color:{GR};margin-top:3px">{d}</span></span>'
                 f'<span style="{MONO};font-size:12px;color:#D9D7D1">{sz}</span>'
                 f'<span style="display:flex;align-items:center;gap:8px">{sym(0,14,SKY)}<span style="{MONO};font-size:12px;color:#D9D7D1">{rd}</span></span>'
                 f'<span style="{SANS};font-size:13px;color:{WH}"><b style="color:{VIO};font-weight:700">{u}</b> composites</span>'
                 f'<span style="display:inline-flex;align-items:center;gap:7px;{MONO};font-size:11px;letter-spacing:.12em;color:{WH}"><i style="width:6px;height:6px;border-radius:50%;background:#A3E635"></i>LIVE</span>'
                 f'<span style="{MONO};font-size:14px;color:{DIM};text-align:right">→</span></a>' for k,n,i_,d,sz,rd,u in SEGS)
    TABLE_B=hdr+rows

head2=(f'<div class="sdv__head" style="display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:34px">'
      f'<div><div style="{MONO};font-size:11px;letter-spacing:.14em;color:{VIO};margin-bottom:12px">02 · SEGMENTS</div>'
      f'<h2 style="margin:0;{SANS};font-size:44px;font-weight:800;letter-spacing:-.04em;line-height:1;color:{WH}">The 17 segments</h2>'
      f'<p style="margin:12px 0 0;{SANS};font-size:15px;line-height:1.55;color:{GR};max-width:520px">Every single part, each reading its size, tone and shape from settings. Pick one to see where it is used.</p></div>'
      f'<div style="display:flex;align-items:center;gap:12px"><div class="sdv__toggle" role="group" aria-label="View as"><label for="sdv-cards">CARDS</label><label for="sdv-table">TABLE</label></div>'
      f'<a href="#" style="display:inline-flex;align-items:center;gap:10px;height:34px;padding:0 16px;border:1px dashed {ETCH};border-radius:999px;{MONO};font-size:11px;letter-spacing:.12em;color:{WH};text-decoration:none">VIEW ALL 17 <span aria-hidden="true">→</span></a></div></div>')
frag=(f'<section class="sdv" aria-label="The 17 segments" style="position:relative;box-sizing:border-box;width:{PW}px;padding:72px 64px 96px;border-top:1px dashed {ETS};background:#0B0B0C">'
      '<input type="radio" name="sdv" id="sdv-cards" class="sdv__r" checked><input type="radio" name="sdv" id="sdv-table" class="sdv__r">'
      +head2+f'<div class="sdv__cards">{GRID_A}</div><div class="sdv__table">{TABLE_B}</div></section>')
fcss=(" .sdv__r{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}"
      " #sdv-cards:checked~.sdv__table{display:none} #sdv-table:checked~.sdv__cards{display:none}"
      f" .sdv__toggle{{display:inline-flex;align-items:center;height:34px;border:1px dashed {ETCH};border-radius:999px;padding:0 4px;gap:2px}}"
      f" .sdv__toggle label{{display:inline-flex;align-items:center;height:26px;padding:0 12px;border-radius:999px;font-family:'Geist Mono',monospace;font-size:11px;letter-spacing:.12em;color:{GR};cursor:pointer}}"
      f" #sdv-cards:checked~.sdv__head label[for=sdv-cards], #sdv-table:checked~.sdv__head label[for=sdv-table]{{background:{WH};color:#0B0B0C}}"
      " #sdv-cards:focus-visible~.sdv__head label[for=sdv-cards], #sdv-table:focus-visible~.sdv__head label[for=sdv-table]{outline:2px solid #A78BFA;outline-offset:2px}")
open('/tmp/seg_details.html','w').write(frag); open('/tmp/seg_details.css','w').write(fcss); print('frag',len(frag))
# ---------- the "what is a segment" section: the story, large ----------
crn=lambda: ''.join(f'<i style="position:absolute;{a}:-7px;{b}:-7px;width:14px;height:14px;background:linear-gradient({WH},{WH}) center/14px 1.3px no-repeat,linear-gradient({WH},{WH}) center/1.3px 14px no-repeat"></i>' for a in ('top','bottom') for b in ('left','right'))
def stage_(n,lab,inner,title,desc,col):
    return (f'<div style="display:flex;flex-direction:column">'
            f'<div style="position:relative;height:300px;display:flex;align-items:center;justify-content:center;border:1px dashed {ETS};background-image:radial-gradient(#232327 1px,transparent 1.2px);background-size:14px 14px;">'
            f'<span style="position:absolute;left:16px;top:14px;{MONO};font-size:10px;letter-spacing:.14em;color:{col}">{lab}</span>{inner}</div>'
            f'<div style="display:flex;align-items:baseline;gap:12px;margin-top:26px"><span style="{MONO};font-size:11px;letter-spacing:.14em;color:{col}">{n}</span>'
            f'<h3 style="margin:0;{SANS};font-size:26px;font-weight:700;letter-spacing:-.02em;color:{WH}">{title}</h3></div>'
            f'<p style="margin:10px 0 0;{SANS};font-size:15.5px;line-height:1.6;color:{GR};max-width:360px">{desc}</p></div>')
link=lambda t: (f'<div style="position:relative;width:96px;height:300px;display:flex;align-items:center;justify-content:center">'
                f'<i style="position:absolute;left:0;right:0;top:50%;border-top:1px dashed rgba(242,240,234,.28)"></i>'
                f'<span style="position:relative;display:inline-flex;align-items:center;height:24px;padding:0 10px;border:1px dashed {ETCH};border-radius:999px;background:#0B0B0C;{MONO};font-size:9.5px;letter-spacing:.14em;color:{GR}">{t}</span></div>')
pal=(f'<div style="display:flex;flex-direction:column;align-items:center;gap:22px"><div style="display:flex;gap:10px">'
     +''.join(f'<i class="sw sw{k}" title="Hover to use this tone" style="width:34px;height:34px;border-radius:50%;background:{c};cursor:pointer"></i>' for k,c in enumerate(['#38BDF8','#A78BFA','#2DD4BF','#FBBF24','#FF5A1F']))
     +f'</div><div style="display:flex;gap:3px">'+''.join(f'<i style="width:15px;height:18px;background:hsl(0 0% {10+k*8}%)"></i>' for k in range(11))+'</div>'
     +f'<div style="display:flex;align-items:center;gap:16px"><span style="{SANS};font-size:26px;font-weight:700;color:{WH}">Aa</span>'+''.join(f'<i style="width:20px;height:20px;border:1.5px solid #BDBBB5;border-radius:{r}px"></i>' for r in [0,4,10])+'</div></div>')
segv=(f'<div style="display:flex;flex-direction:column;align-items:center;gap:26px"><span style="position:relative;display:inline-block;width:122px;height:122px"><span class="st-ring" style="position:absolute;inset:-11px;border-radius:50%;border:4.5px solid {SKY}"></span><img src="{AV2}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block"></span>'
      f'<div style="display:flex;align-items:flex-end;gap:10px">'+''.join(f'<img src="{AV2}" alt="" style="width:{z}px;height:{z}px;border-radius:50%;object-fit:cover;opacity:{1 if z==30 else .5}">' for z in (14,18,22,26,30))+'</div></div>')
compv=(f'<div style="display:flex;flex-direction:column;gap:10px;width:300px">'
       +''.join(f'<div style="display:flex;align-items:center;gap:12px;padding:11px 14px;border:1px solid #2C2C30;border-radius:3px;background:#111113;opacity:{o}">'
                f'<img src="{a}" alt="" style="width:34px;height:34px;border-radius:50%;object-fit:cover"><div style="flex:1"><div style="{SANS};font-size:14px;font-weight:600;color:{WH}">{n}</div><div style="{SANS};font-size:12px;color:{GR}">{r}</div></div>'
                f'<span class="{"st-chip" if o==1 else ""}" style="display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;border:1px solid {c};background:{c}22;{SANS};font-size:11px;font-weight:600;color:{c}">{t}</span></div>'
                for a,n,r,t,c,o in [(AV2,'Theo Grant','Brand designer','Lead',SKY,1),(AV1,'Mason Reed','Product','Online',VIO,.55)])+'</div>')
explain=(f'<section class="story" aria-label="What a segment is" style="box-sizing:border-box;width:{PW}px;min-height:1000px;padding:130px 64px 120px;border-top:1px dashed {ETS};background:#0B0B0C">'
         f'<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:60px;margin-bottom:72px">'
         f'<div><p style="margin:0 0 26px;display:inline-flex;align-items:center;gap:12px;height:30px;padding:0 14px;border:1px dashed {ETCH};border-radius:999px;{MONO};font-size:11px;letter-spacing:.12em;color:{GR}"><i style="width:7px;height:7px;border-radius:50%;background:{VIO}"></i>HOW A SEGMENT IS MADE<span style="align-self:stretch;border-left:1px dashed {ETS};padding-left:12px;display:inline-flex;align-items:center;color:{WH}">LEVEL 02</span></p>'
         f'<h2 style="margin:0;max-width:820px;{SANS};font-size:60px;font-weight:800;letter-spacing:-.045em;line-height:1.02;color:{WH}">Settings go in. <span style="color:{VIO}">One part</span> comes out.</h2></div>'
         f'<p style="margin:0 0 8px;max-width:400px;{SANS};font-size:17px;line-height:1.6;color:{GR}">A segment is the smallest part that still means something on its own. It brings nothing of its own; it reads everything from the level below and hands itself to the level above.</p></div>'
         f'<div style="display:grid;grid-template-columns:1fr 96px 1fr 96px 1fr;align-items:start">'
         +stage_('01','01 · SETTINGS',pal,'The settings','Tones, greys, type and radius, decided once. Hover a tone: the avatar ring and the row chip follow.',SKY)
         +link('READ')
         +stage_('02','02 · SEGMENT',segv,'One part','The avatar reads its size, ring tone and radius. It does one job, at any of five sizes.',VIO)
         +link('JOINED')
         +stage_('03','03 · COMPOSITE',compv,'Many parts, one row','Avatar, name and chip joined into a row. Fix the avatar once and every row follows.','#2DD4BF')
         +'</div></section>')
open('/tmp/seg_explain.html','w').write(explain); print('explain',len(explain))
# ---------- code surface: preview + markup, copy, send to an agent ----------
def hl(code):   # tiny HTML highlighter
    import html as _h
    out=[]
    for line in code.split('\n'):
        e=_h.escape(line)
        e=_re.sub(r'(&lt;!--.*?--&gt;)',r'<span class="c-cm">\1</span>',e)
        e=_re.sub(r'(&lt;/?)([a-z0-9-]+)',r'\1<span class="c-tg">\2</span>',e)
        e=_re.sub(r'([a-z-:]+)=(&quot;.*?&quot;)',r'<span class="c-at">\1</span>=<span class="c-st">\2</span>',e)
        e=_re.sub(r'(--fh-[a-z0-9-]+)',r'<span class="c-at">\1</span>',e)
        out.append(e)
    return '\n'.join(f'<span class="c-ln">{i+1:>2}</span>{l}' for i,l in enumerate(out))
HTML_CODE='''<!-- AVT-1 · Avatar, ringed, extra large -->
<span class="fh-avatar fh-avatar--xl" data-tone="sky" data-fh="AVT-1">
  <img src="/people/theo.jpg" alt="Theo Grant">
</span>

<!-- the same avatar, every size -->
<span class="fh-avatar fh-avatar--xs" data-fh="AVT-1"><img src="/people/theo.jpg" alt=""></span>
<span class="fh-avatar fh-avatar--s"  data-fh="AVT-1"><img src="/people/theo.jpg" alt=""></span>
<span class="fh-avatar fh-avatar--m"  data-fh="AVT-1"><img src="/people/theo.jpg" alt=""></span>
<span class="fh-avatar fh-avatar--l"  data-fh="AVT-1"><img src="/people/theo.jpg" alt=""></span>'''
TOK_CODE='''<!-- what the avatar reads from settings -->
<style>
  .fh-avatar {
    inline-size: var(--fh-size-control);    /* SIZE · step from XS to XL */
    border-radius: var(--fh-radius-round);   /* RADIUS · full circle */
    outline: 3px solid var(--fh-tone);       /* RING · data-tone="sky" */
    outline-offset: var(--fh-space-2);       /* GAP · space step 2 */
  }
</style>'''
pv=(f'<div style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;height:100%;border:1px dashed {ETS};background-image:radial-gradient(#232327 1px,transparent 1.2px);background-size:14px 14px;">'
    f'<span style="position:absolute;left:16px;top:14px;{MONO};font-size:10px;letter-spacing:.14em;color:{DIM}">PREVIEW</span>'
    f'<span style="position:absolute;right:16px;top:14px;{MONO};font-size:10px;letter-spacing:.14em;color:{DIM}">AVT-1 · XL</span>'
    f'{rnd("AVT",1.6)}<div style="display:flex;align-items:flex-end;gap:14px">'
    +''.join(f'<span style="display:flex;flex-direction:column;align-items:center;gap:8px"><img src="{AV2}" alt="" style="width:{z}px;height:{z}px;border-radius:50%;object-fit:cover"><span style="{MONO};font-size:9.5px;letter-spacing:.12em;color:{DIM}">{n}</span></span>' for n,z in (('XS',18),('S',24),('M',32),('L',42)))
    +'</div></div>')
btn=lambda t,ic='': f'<a href="#" style="display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 12px;border:1px dashed {ETCH};border-radius:3px;{MONO};font-size:10.5px;letter-spacing:.12em;color:{WH};text-decoration:none">{ic}{t}</a>'
copy_ic='<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:#F2F0EA;stroke-width:2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>'
code_panel=(f'<div class="cdv" style="display:flex;flex-direction:column;border:1px solid #232327;border-radius:3px;background:#0F0F11;overflow:hidden">'
            '<input type="radio" name="cdv" id="cdv-html" class="cdv__r" checked><input type="radio" name="cdv" id="cdv-tok" class="cdv__r">'
            f'<div class="cdv__bar" style="display:flex;align-items:center;justify-content:space-between;height:48px;padding:0 10px 0 6px;border-bottom:1px solid #232327">'
            f'<div style="display:flex;gap:2px"><label for="cdv-html">avatar.html</label><label for="cdv-tok">reads.css</label></div>'
            f'<div style="display:flex;gap:8px">{btn("COPY",copy_ic)}{btn("SEND TO AN AGENT",plane)}</div></div>'
            f'<pre class="cdv__p cdv__p--html">{hl(HTML_CODE)}</pre><pre class="cdv__p cdv__p--tok">{hl(TOK_CODE)}</pre></div>')
code_sec=(f'<section aria-label="The code" style="box-sizing:border-box;width:{PW}px;padding:110px 64px 120px;border-top:1px dashed {ETS};background:#0B0B0C">'
          f'<div style="display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:40px">'
          f'<div><p style="margin:0 0 22px;display:inline-flex;align-items:center;gap:12px;height:30px;padding:0 14px;border:1px dashed {ETCH};border-radius:999px;{MONO};font-size:11px;letter-spacing:.12em;color:{GR}"><i style="width:7px;height:7px;border-radius:50%;background:{VIO}"></i>OUT OF THE BOX<span style="align-self:stretch;border-left:1px dashed {ETS};padding-left:12px;display:inline-flex;align-items:center;color:{WH}">HTML + CSS</span></p>'
          f'<h2 style="margin:0;{SANS};font-size:48px;font-weight:800;letter-spacing:-.04em;line-height:1.02;color:{WH}">Copy it. Paste it. It works.</h2>'
          f'<p style="margin:16px 0 0;max-width:520px;{SANS};font-size:16px;line-height:1.6;color:{GR}">Plain HTML with one class and two attributes. No build step and no JavaScript; it picks up your settings the moment the stylesheet loads.</p></div>'
          f'<a href="#" style="display:inline-flex;align-items:center;gap:10px;height:40px;padding:0 18px;border:1px dashed rgba(242,240,234,.34);border-radius:3px;{MONO};font-size:11px;letter-spacing:.12em;color:{WH};text-decoration:none">{plane}SEND ALL 17 TO AN AGENT</a></div>'
          f'<div style="display:grid;grid-template-columns:440px 1fr;gap:24px;height:420px">{pv}{code_panel}</div></section>')
code_css=(" .cdv__r{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none} .cdv__p{margin:0;padding:22px 24px;flex:1;overflow:auto;font-family:'Geist Mono',monospace;font-size:13px;line-height:1.75;color:#D9D7D1;white-space:pre}"
          " #cdv-html:checked~.cdv__p--tok{display:none} #cdv-tok:checked~.cdv__p--html{display:none}"
          " .cdv__bar label{display:inline-flex;align-items:center;height:34px;padding:0 14px;border-radius:3px;font-family:'Geist Mono',monospace;font-size:12px;color:#8A8A8A;cursor:pointer}"
          " #cdv-html:checked~.cdv__bar label[for=cdv-html], #cdv-tok:checked~.cdv__bar label[for=cdv-tok]{background:#1A1A1D;color:#F2F0EA}"
          " #cdv-html:focus-visible~.cdv__bar label[for=cdv-html], #cdv-tok:focus-visible~.cdv__bar label[for=cdv-tok]{outline:2px solid #A78BFA;outline-offset:2px}"
          " .c-ln{display:inline-block;width:28px;margin-right:14px;color:#4A4A50;text-align:right;user-select:none} .c-tg{color:#A78BFA} .c-at{color:#38BDF8} .c-st{color:#A3E635} .c-cm{color:#6E6B66}")
open('/tmp/seg_code.html','w').write(code_sec); open('/tmp/seg_code.css','w').write(code_css); print('code',len(code_sec))
# ---------- 1) live code: size + tone switch the preview and the code ----------
SZ=[('xs',40),('s',60),('m',84),('l',112),('xl',150)]; TN=[('sky','#38BDF8'),('teal','#2DD4BF'),('violet','#A78BFA'),('amber','#FBBF24')]
rad=''.join(f'<input type="radio" name="lsz" id="lsz-{n}" class="cdv__r"{" checked" if n=="xl" else ""}>' for n,_ in SZ)+''.join(f'<input type="radio" name="ltn" id="ltn-{n}" class="cdv__r"{" checked" if n=="sky" else ""}>' for n,_ in TN)
ctl=(f'<div style="position:absolute;left:16px;right:16px;bottom:14px;display:flex;align-items:center;justify-content:space-between">'
     f'<div class="lc-seg" role="group" aria-label="Size">'+''.join(f'<label for="lsz-{n}">{n.upper()}</label>' for n,_ in SZ)+'</div>'
     f'<div class="lc-tn" role="group" aria-label="Tone">'+''.join(f'<label for="ltn-{n}" title="{n}" style="--c:{c}"><i></i></label>' for n,c in TN)+'</div></div>')
pv2=(f'<div style="position:relative;display:flex;align-items:center;justify-content:center;height:100%;border:1px dashed {ETS};background-image:radial-gradient(#232327 1px,transparent 1.2px);background-size:14px 14px">'
     f'<span style="position:absolute;left:16px;top:14px;{MONO};font-size:10px;letter-spacing:.14em;color:{DIM}">PREVIEW · TRY IT</span>'
     f'<span class="pv-av"><span class="pv-ring"></span><img src="{AV2}" alt="Theo Grant"></span>{ctl}</div>')
szv=''.join(f'<span class="v szv-{n}">{n}</span>' for n,_ in SZ); tnv=''.join(f'<span class="v tnv-{n}">{n}</span>' for n,_ in TN)
L=lambda i,h: f'<span class="c-ln">{i:>2}</span>{h}'
code_live='\n'.join([
 L(1,'<span class="c-cm">&lt;!-- AVT-1 · Avatar, ringed --&gt;</span>'),
 L(2,f'&lt;<span class="c-tg">span</span> <span class="c-at">class</span>=<span class="c-st">&quot;fh-avatar fh-avatar--<span class="chg">{szv}</span>&quot;</span> <span class="c-at">data-tone</span>=<span class="c-st">&quot;<span class="chg">{tnv}</span>&quot;</span> <span class="c-at">data-fh</span>=<span class="c-st">&quot;AVT-1&quot;</span>&gt;'),
 L(3,'  &lt;<span class="c-tg">img</span> <span class="c-at">src</span>=<span class="c-st">&quot;/people/theo.jpg&quot;</span> <span class="c-at">alt</span>=<span class="c-st">&quot;Theo Grant&quot;</span>&gt;'),
 L(4,'&lt;/<span class="c-tg">span</span>&gt;'),
 L(5,''),
 L(6,'<span class="c-cm">&lt;!-- size reads --fh-size-control · tone reads --fh-tone --&gt;</span>')])
code_panel2=(f'<div class="cdv" style="display:flex;flex-direction:column;border:1px solid #232327;border-radius:3px;background:#0F0F11;overflow:hidden">'
            '<input type="radio" name="cdv" id="cdv-html" class="cdv__r" checked><input type="radio" name="cdv" id="cdv-tok" class="cdv__r">'
            f'<div class="cdv__bar" style="display:flex;align-items:center;justify-content:space-between;height:48px;padding:0 10px 0 6px;border-bottom:1px solid #232327">'
            f'<div style="display:flex;gap:2px"><label for="cdv-html">avatar.html</label><label for="cdv-tok">reads.css</label></div>'
            f'<div style="display:flex;gap:8px">{btn("COPY",copy_ic)}{btn("SEND TO AN AGENT",plane)}</div></div>'
            f'<pre class="cdv__p cdv__p--html">{code_live}</pre><pre class="cdv__p cdv__p--tok">{hl(TOK_CODE)}</pre></div>')
code_sec=code_sec.replace(f'<div style="display:grid;grid-template-columns:440px 1fr;gap:24px;height:420px">{pv}{code_panel}</div>',
                          f'{rad}<div class="lc-grid" style="display:grid;grid-template-columns:440px 1fr;gap:24px;height:420px">{pv2}{code_panel2}</div>')
code_sec=code_sec.replace('Plain HTML with one class and two attributes.','Plain HTML with one class and two attributes. Pick a size and a tone: the preview and the code change together.')
code_css+=(" .pv-av{--z:150px;--t:#38BDF8;position:relative;display:block;width:var(--z);height:var(--z);margin-top:-30px;transition:width .35s cubic-bezier(.2,.9,.25,1.1),height .35s cubic-bezier(.2,.9,.25,1.1)}"
           " .pv-av img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover} .pv-ring{position:absolute;inset:calc(var(--z)*-.06);border-radius:50%;border:3px solid var(--t);transition:border-color .3s}"
           +''.join(f" #lsz-{n}:checked~.lc-grid .pv-av{{--z:{z}px}}" for n,z in SZ)+''.join(f" #ltn-{n}:checked~.lc-grid .pv-av{{--t:{c}}}" for n,c in TN)
           +" .v{display:none} .chg{padding:1px 3px;border-radius:3px;background:rgba(167,139,250,.16);color:#F2F0EA}"
           +''.join(f" #lsz-{n}:checked~.lc-grid .szv-{n}{{display:inline}}" for n,_ in SZ)+''.join(f" #ltn-{n}:checked~.lc-grid .tnv-{n}{{display:inline}}" for n,_ in TN)
           +" .lc-seg{display:inline-flex;gap:2px;padding:3px;border:1px dashed rgba(242,240,234,.22);border-radius:999px;background:#161616} .lc-seg label{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:999px;font-family:'Geist Mono',monospace;font-size:10.5px;letter-spacing:.1em;color:#8A8A8A;cursor:pointer}"
           +''.join(f" #lsz-{n}:checked~.lc-grid label[for=lsz-{n}]{{background:#F2F0EA;color:#161616}}" for n,_ in SZ)
           +" .lc-tn{display:inline-flex;gap:6px} .lc-tn label{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;border:1px dashed transparent;cursor:pointer} .lc-tn i{width:14px;height:14px;border-radius:50%;background:var(--c)}"
           +''.join(f" #ltn-{n}:checked~.lc-grid label[for=ltn-{n}]{{border-color:var(--c)}}" for n,_ in TN)
           +''.join(f" #lsz-{n}:focus-visible~.lc-grid label[for=lsz-{n}], #ltn-{n}:focus-visible~.lc-grid label[for=ltn-{n}]{{outline:2px solid #A78BFA;outline-offset:2px}}" for n,_ in SZ+TN if True)
           # 2) story hover
           +" .story .st-ring, .story .st-chip{transition:border-color .3s,color .3s,background-color .3s}"
           +''.join(f" .story:has(.sw{k}:hover) .st-ring{{border-color:{c}}} .story:has(.sw{k}:hover) .st-chip{{border-color:{c};color:{c};background:{c}22}}" for k,c in enumerate(['#38BDF8','#A78BFA','#2DD4BF','#FBBF24','#FF5A1F']))
           +" .story .sw{transition:transform .2s} .story .sw:hover{transform:scale(1.15)}")
# ---------- 6) the quote band ----------
quote=(f'<section aria-label="The rule" style="box-sizing:border-box;width:{PW}px;padding:120px 64px;border-top:1px dashed {ETS};text-align:center">'
       f'<div style="display:flex;align-items:center;gap:24px;max-width:1100px;margin:0 auto"><i style="flex:1;border-top:1px dashed rgba(242,240,234,.24)"></i>'
       f'<span style="{MONO};font-size:11px;letter-spacing:.16em;color:{VIO}">THE ONE RULE</span><i style="flex:1;border-top:1px dashed rgba(242,240,234,.24)"></i></div>'
       f'<blockquote style="margin:36px auto 0;max-width:1000px;{SANS};font-size:64px;font-weight:800;letter-spacing:-.045em;line-height:1.04;color:{WH}">Change it once.<br><span style="color:{VIO}">It changes everywhere.</span></blockquote>'
       f'<p style="margin:28px auto 0;max-width:520px;{SANS};font-size:16px;line-height:1.6;color:{GR}">Every segment reads the same settings, so a single edit travels up through every composite, component and page built from it.</p></section>')
# ---------- 7) closing: build with segments, hand it to an agent ----------
sug=''.join(f'<a href="#" style="display:inline-flex;align-items:center;height:28px;padding:0 12px;border:1px dashed {ETCH};border-radius:999px;{SANS};font-size:13px;color:#D9D7D1;text-decoration:none">{t}</a>' for t in ('A profile card','A team list','A comment thread','A login form'))
closing=(f'<section aria-label="Build with segments" style="box-sizing:border-box;width:{PW}px;padding:120px 64px 140px;border-top:1px dashed {ETS};display:grid;grid-template-columns:1fr 640px;gap:72px;align-items:center">'
         f'<div><p style="margin:0 0 22px;display:inline-flex;align-items:center;gap:12px;height:30px;padding:0 14px;border:1px dashed {ETCH};border-radius:999px;{MONO};font-size:11px;letter-spacing:.12em;color:{GR}"><i style="width:7px;height:7px;border-radius:50%;background:{VIO}"></i>BUILD WITH SEGMENTS</p>'
         f'<h2 style="margin:0;{SANS};font-size:56px;font-weight:800;letter-spacing:-.045em;line-height:1.02;color:{WH}">Describe it.<br>An agent builds it<br>from these 17.</h2>'
         f'<p style="margin:22px 0 0;max-width:440px;{SANS};font-size:16px;line-height:1.6;color:{GR}">Your agent gets the segments, their Index IDs and your settings, so what it builds already looks like your site.</p></div>'
         f'<div style="padding:26px;border:1px dashed {ETCH};border-radius:3px;background-image:radial-gradient(#232327 1px,transparent 1.2px);background-size:14px 14px">'
         f'<label for="seg-prompt" style="display:block;{MONO};font-size:10.5px;letter-spacing:.14em;color:{DIM};margin-bottom:10px">ASK AN AGENT</label>'
         f'<textarea id="seg-prompt" rows="4" style="display:block;width:100%;box-sizing:border-box;resize:none;padding:16px;border:1px solid #2C2C30;border-radius:3px;background:#111113;{SANS};font-size:16px;line-height:1.5;color:{WH}">Make a profile card with an extra large avatar, a name, a role and a Follow button.</textarea>'
         f'<div style="display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 22px">{sug}</div>'
         f'<div style="display:flex;justify-content:flex-end;gap:10px">{btn("COPY PROMPT",copy_ic)}<a href="#" style="display:inline-flex;align-items:center;gap:10px;height:40px;padding:0 18px;border-radius:3px;background:{WH};{MONO};font-size:11px;font-weight:600;letter-spacing:.12em;color:#161616;text-decoration:none">{plane.replace("#F2F0EA","#161616")}SEND TO AN AGENT</a></div></div></section>')
open('/tmp/seg_code.html','w').write(code_sec); open('/tmp/seg_code.css','w').write(code_css)
open('/tmp/seg_quote.html','w').write(quote); open('/tmp/seg_closing.html','w').write(closing)
