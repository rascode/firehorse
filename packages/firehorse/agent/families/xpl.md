# XPL · Exploded view

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/content/exploded-view/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

A part taken apart into its layers, tilted and stacked top to bottom: Tokens, Classes and attributes, Markup, Anatomy, and the Rendered part, solid, at the bottom, with the ghosted layers above it. Each layer has a dot-and-line callout. Pick a callout or a plate and that layer lifts and slides left, a line sweeps across it once, its callout line draws in, a pill on the left names it, and the other layers dim. Every part page draws one. Motion is the motion contract only, and it is still under reduced motion. `exploded-view.js` (`firehorse/exploded-view`) adds click-to-select and the arrow keys; without it the pressed callout's layer is shown.

States, on its page at `#state-<key>` with sub-ID `XPL.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `pressed` (`:active` or `[aria-pressed="true"]`), `rtl` (`[dir="rtl"]` or `:dir(rtl)`).

Layer: composite. Slots: `stage`.

Classes: `fh-exploded` `fh-exploded__head` `fh-exploded__title` `fh-exploded__meta` `fh-exploded__count` `fh-exploded__layers` `fh-exploded__layer` `fh-exploded__pill` `fh-exploded__plate` `fh-exploded__plate-name` `fh-exploded__chips` `fh-exploded__chip` `fh-exploded__lead` `fh-exploded__callout` `fh-exploded__num` `fh-exploded__text` `fh-exploded__name` `fh-exploded__note` `fh-exploded__code` `fh-exploded__anatomy` `fh-exploded__rail` `fh-exploded__part` `fh-exploded__layer--base` `fh-button` `fh-roll`

## XPL-1 · Exploded view

### XPL-1.1 · Exploded view

```html
<section class="fh-exploded" aria-label="Exploded view of the Button" data-fh="XPL-1.1">
  <header class="fh-exploded__head"><p class="fh-exploded__title">Exploded view</p><p class="fh-exploded__meta">BTN-1.1 Solid · M · 1 : 1</p><p class="fh-exploded__count">5 layers · top to bottom</p></header>
  <ol class="fh-exploded__layers">
    <li class="fh-exploded__layer" data-layer="tokens">
      <span class="fh-exploded__pill" aria-hidden="true">05 · Tokens</span>
      <div class="fh-exploded__plate"><span class="fh-exploded__plate-name">05 · Tokens</span><ul class="fh-exploded__chips"><li class="fh-exploded__chip"><i aria-hidden="true" style="background: var(--fh-color-primary)"></i>--fh-color-primary</li><li class="fh-exploded__chip"><i aria-hidden="true" style="background: var(--fh-color-on-primary)"></i>--fh-color-on-primary</li><li class="fh-exploded__chip">--fh-size-control</li><li class="fh-exploded__chip">--fh-size-control-pad</li><li class="fh-exploded__chip">--fh-size-control-caps</li><li class="fh-exploded__chip">--fh-radius-sm</li><li class="fh-exploded__chip">--fh-border-thin</li></ul></div>
      <span class="fh-exploded__lead" aria-hidden="true"></span>
      <button class="fh-exploded__callout" type="button" aria-pressed="false"><span class="fh-exploded__num" style="color: var(--fh-color-text-strong)">05</span><span class="fh-exploded__text"><b class="fh-exploded__name">Tokens <small>What it reads</small></b><span class="fh-exploded__note">Fill <code>--fh-color-primary</code>, text <code>--fh-color-on-primary</code>, height <code>--fh-size-control</code>, corner <code>--fh-radius-sm</code>. Theme it with the --fh-button-* knobs.</span></span></button>
    </li>
    <li class="fh-exploded__layer" data-layer="classes">
      <span class="fh-exploded__pill" aria-hidden="true">04 · Classes</span>
      <div class="fh-exploded__plate"><span class="fh-exploded__plate-name">04 · Classes and attributes</span><ul class="fh-exploded__chips"><li class="fh-exploded__chip">.fh-button</li><li class="fh-exploded__chip">--soft</li><li class="fh-exploded__chip">--etched</li><li class="fh-exploded__chip">--ghost</li><li class="fh-exploded__chip">--pill</li><li class="fh-exploded__chip">--icon</li><li class="fh-exploded__chip">[data-tone]</li><li class="fh-exploded__chip">[data-fh-size]</li></ul></div>
      <span class="fh-exploded__lead" aria-hidden="true"></span>
      <button class="fh-exploded__callout" type="button" aria-pressed="false"><span class="fh-exploded__num" style="color: var(--fh-color-text-strong)">04</span><span class="fh-exploded__text"><b class="fh-exploded__name">Classes and attributes <small>How you pick it</small></b><span class="fh-exploded__note">One class, <code>.fh-button</code>. Style --soft, --etched, --ghost; shape --pill, --icon. Tone by <code>data-tone</code>, size by <code>data-fh-size</code>. No size classes.</span></span></button>
    </li>
    <li class="fh-exploded__layer" data-layer="markup">
      <span class="fh-exploded__pill" aria-hidden="true">03 · Markup</span>
      <div class="fh-exploded__plate"><span class="fh-exploded__plate-name">03 · Markup</span><pre class="fh-exploded__code">&lt;a <b>class</b>=<em>"fh-button"</em> <b>href</b>=<em>"/contact"</em>
   <b>data-fh</b>=<em>"BTN-1.1"</em>&gt;
  &lt;span <b>class</b>=<em>"fh-roll"</em>&gt;Discuss a project&lt;/span&gt;
&lt;/a&gt;</pre></div>
      <span class="fh-exploded__lead" aria-hidden="true"></span>
      <button class="fh-exploded__callout" type="button" aria-pressed="false"><span class="fh-exploded__num" style="color: var(--fh-color-text-strong)">03</span><span class="fh-exploded__text"><b class="fh-exploded__name">Markup <small>What you write</small></b><span class="fh-exploded__note">An <code>a</code> or a <code>button</code> with the class and its Index ID in <code>data-fh</code>, so the audit can trace it. The label sits in <code>fh-roll</code>.</span></span></button>
    </li>
    <li class="fh-exploded__layer" data-layer="anatomy">
      <span class="fh-exploded__pill" aria-hidden="true">02 · Anatomy</span>
      <div class="fh-exploded__plate"><span class="fh-exploded__plate-name">02 · Anatomy</span><div class="fh-exploded__anatomy" data-label="Frame · .fh-button" data-note="Radius · --fh-radius-sm"><span class="fh-exploded__rail">Control rail</span><span class="fh-exploded__part">Label · .fh-roll</span></div></div>
      <span class="fh-exploded__lead" aria-hidden="true"></span>
      <button class="fh-exploded__callout" type="button" aria-pressed="false"><span class="fh-exploded__num" style="color: var(--fh-color-text-strong)">02</span><span class="fh-exploded__text"><b class="fh-exploded__name">Anatomy <small>What it is made of</small></b><span class="fh-exploded__note">A frame on the control rail and a label in mono caps. Solid text buttons add the up-right arrow on their own.</span></span></button>
    </li>
    <li class="fh-exploded__layer fh-exploded__layer--base" data-layer="rendered">
      <span class="fh-exploded__pill" aria-hidden="true">01 · Rendered</span>
      <div class="fh-exploded__plate"><span class="fh-exploded__plate-name">01 · Rendered</span><a class="fh-button" href="#c-exploded-view" tabindex="-1" data-fh="BTN-1.1" data-fh-slot="stage"><span class="fh-roll">Discuss a project</span></a></div>
      <span class="fh-exploded__lead" aria-hidden="true"></span>
      <button class="fh-exploded__callout" type="button" aria-pressed="false"><span class="fh-exploded__num" style="color: var(--fh-color-text-strong)">01</span><span class="fh-exploded__text"><b class="fh-exploded__name">Rendered <small>What people see</small></b><span class="fh-exploded__note">BTN-1.1 Solid at M, live, in the page's scheme.</span></span></button>
    </li>
  </ol>
</section>
```
