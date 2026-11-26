CCSS=''
def carousel(COMP,iw,ih,OFF,MONO,SANS,AV1,AV2):
    """Composites card deck: the composite, the segments it is built from, and the settings under them.
    Plays back and forth; hover pauses; arrows step through. Tones, chip, type and radius are live:
    picking one on a back card changes the composite on the front card."""
    global CCSS
    L=['#38BDF8','#A78BFA','#2DD4BF']
    BG='background:rgba(22,22,22,.9)'
    EDGE='border:1px dashed rgba(242,240,234,.3);border-radius:3px'
    CPL=[('Lead','#38BDF8'),('Online','#2DD4BF'),('Away','#FBBF24'),('Busy','#FF5A1F')]
    TONES=['#38BDF8','#A78BFA','#2DD4BF','#FBBF24','#FF5A1F','#A3E635','#F472B6','#60A5FA','#DA3A00']
    RADS=[0,3,7,14]
    FONTS=[('Geist','Geist,sans-serif','-.035em'),('Geist Mono',"'Geist Mono',monospace",'-.06em')]
    def lab(n,name,col,hint=''):
        return (f'<span style="position:absolute;left:18px;top:14px;right:18px;display:flex;align-items:center;gap:8px">'
                f'<span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:15px;border-radius:2px;background:{col};{MONO};font-size:9px;font-weight:700;color:#161616">{n}</span>'
                f'<span style="{MONO};font-size:9.5px;letter-spacing:.14em;color:#8A8A8A;flex:1">{name}</span>'
                +(f'<span style="{MONO};font-size:9px;letter-spacing:.14em;color:{col}">{hint}</span>' if hint else '')+'</span>')
    def cap(t): return f'<div style="{MONO};font-size:9.5px;letter-spacing:.14em;color:#6E6B66;margin-bottom:10px">{t}</div>'
    # segments card: the same face as the cover, sizes shown not chosen, chip tone is live
    sizes=[('XS',20),('S',28),('M',36),('L',46),('XL',58)]
    avs=''.join(f'<span style="display:flex;flex-direction:column;align-items:center;gap:8px"><img src="{AV2}" alt="" style="width:{z}px;height:{z}px;border-radius:50%;object-fit:cover;display:block;opacity:{1 if n=="L" else .5};{"box-shadow:0 0 0 2px #161616,0 0 0 3.5px var(--ring);transition:box-shadow .4s" if n=="L" else ""}"><span style="{MONO};font-size:9.5px;letter-spacing:.12em;color:{"#F2F0EA" if n=="L" else "#6E6B66"}">{n}</span></span>' for n,z in sizes)
    chips=''.join(f'<label for="ch{k}" class="cch" style="--c:{c}"><i></i>{t}</label>' for k,(t,c) in enumerate(CPL))
    btns=(f'<span style="display:inline-flex;align-items:center;height:34px;padding:0 16px;border-radius:999px;background:#F2F0EA;{SANS};font-size:12.5px;font-weight:700;color:#161616">Invite</span>'
          f'<span style="display:inline-flex;align-items:center;height:34px;padding:0 16px;border-radius:999px;border:1px dashed rgba(242,240,234,.4);{SANS};font-size:12.5px;font-weight:600;color:#F2F0EA">Message</span>')
    SEG=(f'<div style="position:relative;width:{iw}px;height:{ih}px;box-sizing:border-box;padding:48px 32px 26px;{EDGE};{BG};display:grid;grid-template-columns:auto 1fr;column-gap:40px;align-items:end">'
         f'{lab("02","SEGMENTS · 17",L[1],"PICK A TONE")}'
         f'<div>{cap("AVATAR · SIZE L ON THE CARD")}<div style="display:flex;align-items:flex-end;gap:14px">{avs}</div></div>'
         f'<div style="display:flex;flex-direction:column;gap:22px"><div>{cap("CHIP · TONE")}<div style="display:flex;flex-wrap:wrap;gap:6px">{chips}</div></div>'
         f'<div>{cap("BUTTON")}<div style="display:flex;align-items:center;gap:8px">{btns}</div></div></div></div>')
    # settings card: accent tone, type face and radius are live
    tn=''.join(f'<label for="tn{k}" class="ctn" style="--c:{c}"></label>' for k,c in enumerate(TONES))
    nu=''.join(f'<i style="width:17px;height:14px;border-radius:2px;background:hsl(0 0% {10+k*7.6:.0f}%)"></i>' for k in range(12))
    rd=''.join(f'<label for="rd{k}" class="crd"><i style="border-radius:{r}px {r}px 0 0"></i><span>{r}</span></label>' for k,r in enumerate(RADS))
    ty=''.join(f'<label for="ty{k}" class="cty">{n.upper()}</label>' for k,(n,_,_) in enumerate(FONTS))
    SET=(f'<div style="position:relative;width:{iw}px;height:{ih}px;box-sizing:border-box;padding:44px 32px 24px;{EDGE};{BG};display:grid;grid-template-columns:170px 1fr;column-gap:36px;align-items:end">'
         f'{lab("01","SETTINGS",L[0],"TRY ONE")}'
         f'<div>{cap("TYPE")}<div style="font-family:var(--nf);font-size:92px;font-weight:800;letter-spacing:var(--nls);line-height:.9;color:#F2F0EA">Aa</div>'
         f'<div style="display:flex;gap:6px;margin-top:14px">{ty}</div></div>'
         f'<div style="display:flex;flex-direction:column;gap:14px"><div>{cap("ACCENT · 9 TONES")}<div style="display:flex;gap:8px">{tn}</div></div>'
         f'<div>{cap("NEUTRALS · 12")}<div style="display:flex;gap:3px">{nu}</div></div>'
         f'<div>{cap("RADIUS")}<div style="display:flex;gap:10px">{rd}</div></div></div></div>')
    cards=[('c',COMP),('s',SEG),('t',SET)]
    # ping-pong through the deck: composite, segments, settings, segments, composite...
    SLOTS={'c':[0,2,1,2],'s':[1,0,2,0],'t':[2,1,0,1]}
    MAN={'c':[0,2,1],'s':[1,0,2],'t':[2,1,0]}
    EZ='cubic-bezier(.65,0,.25,1)'
    def slot(k): return f'transform:translate({k*OFF}px,{-k*OFF}px);opacity:{[1,.55,.3][k]};z-index:{[3,2,1][k]}'
    css=f' .cst{{--ring:{TONES[0]};--rad:3px;--nf:Geist,sans-serif;--nls:-.035em}}'
    css+=' .ccd{position:absolute;left:0;top:%dpx;background:#161616;border-radius:3px;transition:transform .7s %s,opacity .7s;animation:var(--an) 18s %s infinite}' % (2*OFF,EZ,EZ)
    css+=' .ccd--c{border-radius:var(--rad)}'
    css+=' .cst:hover .ccd,.cst:hover .ctk i,body:has(.cst:hover) .cw,body:has(.cst:hover) .cwc{animation-play-state:paused}'
    def kf(name,seq,fn):
        out=f' @keyframes {name}{{'
        for i,k in enumerate(seq):
            a=i*25; out+=f'{a}%,{a+19}%{{{fn(k)}}}'
        return out+f'100%{{{fn(seq[0])}}}}}'
    for key,_ in cards: css+=kf('cd'+key,SLOTS[key],slot)
    front=[0 if k==0 else 1 for k in SLOTS['c']]
    css+=kf('cdw',front,lambda k:'opacity:1' if k==0 else 'opacity:0')
    css+=kf('cchip',front,lambda k:'opacity:1' if k==0 else 'opacity:.4')
    css+=f' .cw{{animation:cdw 18s {EZ} infinite}} .cwc{{animation:cchip 18s {EZ} infinite}}'
    for key,_ in cards: css+=kf('tk'+key,[1 if k==0 else 0 for k in SLOTS[key]],lambda k:'opacity:1' if k else 'opacity:.22')
    css+=f' .ctk i{{animation:var(--an) 18s {EZ} infinite}}'
    for m in range(3):
        for key,_ in cards:
            css+=f' .cst:has(#cs{m}:checked) .ccd--{key}{{animation:none;{slot(MAN[key][m])}}}'
            css+=f' .cst:has(#cs{m}:checked) .ctk--{key}{{animation:none;opacity:{1 if MAN[key][m]==0 else .22}}}'
        css+=f' body:has(#cs{m}:checked) .cw{{animation:none;opacity:{1 if m==0 else 0}}} body:has(#cs{m}:checked) .cwc{{animation:none;opacity:{1 if m==0 else .4}}}'
        css+=f' .cst:has(#cs{m}:checked) .cnv--{m}{{display:flex}}'
    css+=' .cst:has(#csa:checked) .cnv--a{display:flex} .cnv{display:none;flex-direction:column;align-items:center;gap:10px}'
    css+=' .cbt{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border:1px dashed rgba(242,240,234,.3);border-radius:3px;cursor:pointer;color:#BDBBB5;transition:border-color .2s,color .2s} .cbt:hover{border-color:#F2F0EA;color:#F2F0EA}'
    css+=' .cauto{%s;font-size:9px;letter-spacing:.14em;color:#6E6B66;cursor:pointer;margin-top:6px} .cst:has(#csa:checked) .cauto{color:#2DD4BF}' % MONO
    # live settings
    css+=' .cvp{display:none} .chv,.nmv{display:none}'
    css+=(' .cch{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;border:1px dashed color-mix(in oklab,var(--c) 55%,transparent);'
          +SANS+';font-size:11px;font-weight:600;color:color-mix(in oklab,var(--c) 70%,#8A8A8A);cursor:pointer;transition:all .2s}')
    css+=' .cch i{width:6px;height:6px;border-radius:50%;border:1px solid var(--c);box-sizing:border-box} .cch:hover{border-style:solid}'
    css+=' .ctn{width:20px;height:20px;border-radius:50%;background:var(--c);cursor:pointer;transition:box-shadow .2s,transform .2s} .ctn:hover{transform:scale(1.12)}'
    css+=' .crd{display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer} .crd i{width:24px;height:22px;border:1.4px solid #5A5A60;border-bottom:0;transition:border-color .2s} .crd span{%s;font-size:9px;color:#6E6B66} .crd:hover i{border-color:#BDBBB5}' % MONO
    css+=' .cty{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:999px;border:1px dashed rgba(242,240,234,.24);%s;font-size:9px;letter-spacing:.12em;color:#8A8A8A;cursor:pointer}' % MONO
    for k,(t,c) in enumerate(CPL):
        css+=f' .cst:has(#ch{k}:checked) .cvp--{k}{{display:inline-flex}} body:has(#ch{k}:checked) .chv--{k}{{display:inline}}'
        css+=f' .cst:has(#ch{k}:checked) label[for=ch{k}]{{border-style:solid;border-color:var(--c);background:color-mix(in oklab,var(--c) 18%,transparent);color:var(--c)}} .cst:has(#ch{k}:checked) label[for=ch{k}] i{{background:var(--c)}}'
    for k,c in enumerate(TONES):
        css+=f' .cst:has(#tn{k}:checked){{--ring:{c}}} .cst:has(#tn{k}:checked) label[for=tn{k}]{{box-shadow:0 0 0 2px #161616,0 0 0 3.5px {c}}}'
    for k,r in enumerate(RADS):
        css+=f' .cst:has(#rd{k}:checked){{--rad:{r}px}} .cst:has(#rd{k}:checked) label[for=rd{k}] i{{border-color:#F2F0EA}} .cst:has(#rd{k}:checked) label[for=rd{k}] span{{color:#F2F0EA}}'
    for k,(n,fam,ls) in enumerate(FONTS):
        css+=f' .cst:has(#ty{k}:checked){{--nf:{fam};--nls:{ls}}} .cst:has(#ty{k}:checked) label[for=ty{k}]{{border-style:solid;border-color:#F2F0EA;color:#F2F0EA}} body:has(#ty{k}:checked) .nmv--{k}{{display:inline}}'
    CCSS=css
    up='<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 8 6 4 10 8" style="fill:none;stroke:currentColor;stroke-width:1.4"></path></svg>'
    dn='<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 4 6 8 10 4" style="fill:none;stroke:currentColor;stroke-width:1.4"></path></svg>'
    ticks=('<span class="ctk" style="display:flex;flex-direction:column;gap:5px;padding:4px 0">'
           +''.join(f'<i class="ctk--{k}" style="--an:tk{k};display:block;width:3px;height:14px;border-radius:2px;background:{c}"></i>' for k,c in (('c',L[2]),('s',L[1]),('t',L[0])))+'</span>')
    def nav(cls,upto,dnto):
        return (f'<span class="cnv cnv--{cls}"><label for="cs{upto}" class="cbt" title="Previous card">{up}</label>{ticks}'
                f'<label for="cs{dnto}" class="cbt" title="Next card">{dn}</label><label for="csa" class="cauto">AUTO</label></span>')
    navs=nav('a',2,1)+''.join(nav(m,(m-1)%3,(m+1)%3) for m in range(3))
    def grp(name,n,on): return ''.join(f'<input type="radio" name="{name}" id="{name[:2]}{k}"{" checked" if k==on else ""} hidden>' for k in range(n))
    radios=('<input type="radio" name="cdeck" id="csa" checked hidden>'+''.join(f'<input type="radio" name="cdeck" id="cs{m}" hidden>' for m in range(3))
            +grp('chip',4,0)+grp('tn',9,0)+grp('rd',4,1)+grp('ty',2,0))
    W=iw+2*OFF; H=ih+2*OFF
    deck=''.join(f'<div class="ccd ccd--{k}" style="--an:cd{k};width:{iw}px;height:{ih}px">{h}</div>' for k,h in cards)
    axis=''.join(f'<line x1="{x}" y1="{y}" x2="{x+2*OFF}" y2="{y-2*OFF}" style="stroke:rgba(242,240,234,.22);stroke-width:1;stroke-dasharray:3 4"></line>' for x,y in ((0,2*OFF),(iw,2*OFF),(iw,2*OFF+ih)))
    return (f'<div class="cst" style="position:relative;width:{W}px;height:{H}px">{radios}'
            f'<svg width="{W}" height="{H}" style="position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">{axis}</svg>{deck}'
            f'<div style="position:absolute;left:{W+28}px;top:{2*OFF+ih/2}px;transform:translateY(-50%)">{navs}</div></div>')
# /carousel
