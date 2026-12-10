# MOT · Motion

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/motion/motion/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Layer: setting.

Classes: `fh-motion-tile` `fh-motion-tile--line` `fh-motion-tile--art` `fh-motion-tile--clip` `fh-motion-hero` `fh-motion-hero__mark` `fh-motion-hero__line` `fh-motion-hero__top` `fh-motion-hero__turn` `fh-motion-hero__chips` `fh-motion-art` `fh-recede` `fh-motion-art--b` `fh-scroll-fade` `fh-motion-art--c` `fh-reveal` `fh-motion-art--d` `fh-parallax` `fh-motion-note` `fh-scroll-progress` `fh-motion-card` `fh-button` `fh-motion-code` `fh-motion-pro`

## MOT-1 · Entrances

Put data-fh-enter on an element and it enters once the page is ready. Step n starts at n × --fh-intro-beat (150ms); --fh-at sets an exact time. Press Replay.

### MOT-1.1 · Rise

```html
<div class="fh-motion-tile" data-fh-enter="rise" data-fh-step="1" data-fh="MOT-1.1">rise</div>
```

### MOT-1.2 · Drop

```html
<div class="fh-motion-tile" data-fh-enter="drop" data-fh-step="2" data-fh="MOT-1.2">drop</div>
```

### MOT-1.3 · Fade

```html
<div class="fh-motion-tile" data-fh-enter="fade" data-fh-step="3" data-fh="MOT-1.3">fade</div>
```

### MOT-1.4 · Scale

```html
<div class="fh-motion-tile" data-fh-enter="scale" data-fh-step="4" data-fh="MOT-1.4">scale</div>
```

### MOT-1.5 · Blur

```html
<div class="fh-motion-tile" data-fh-enter="blur" data-fh-step="5" data-fh="MOT-1.5">blur</div>
```

### MOT-1.6 · Fold

```html
<div class="fh-motion-tile" data-fh-enter="fold" data-fh-step="6" data-fh="MOT-1.6">fold</div>
```

### MOT-1.7 · Draw

```html
<div class="fh-motion-tile fh-motion-tile--line" data-fh="MOT-1.7">draw<span data-fh-enter="draw" data-fh-step="7"></span></div>
```

### MOT-1.8 · Wipe

```html
<div class="fh-motion-tile" data-fh-enter="wipe" data-fh-step="8" data-fh="MOT-1.8">wipe</div>
```

### MOT-1.9 · Unveil

```html
<div class="fh-motion-tile fh-motion-tile--art" data-fh-enter="unveil" data-fh-step="9" data-fh="MOT-1.9">unveil</div>
```

### MOT-1.10 · Lift

```html
<div class="fh-motion-tile fh-motion-tile--clip" data-fh="MOT-1.10"><span data-fh-enter="lift" data-fh-step="10">lift</span></div>
```

## MOT-2 · Sequences

An intro's order lives on its section. data-fh-intro marks the owner; data-fh-enter-children staggers a list by --fh-stagger (60ms). The homepage hero is written exactly this way.

### MOT-2.1 · Intro

```html
<div class="fh-motion-hero" data-fh-intro data-fh="MOT-2.1">
  <p class="fh-motion-hero__mark" data-fh-enter="fold" data-fh-step="2"><span>_</span>firehorse</p>
  <span class="fh-motion-hero__line" data-fh-enter="draw" data-fh-step="4"></span>
  <p class="fh-motion-hero__top" data-fh-enter="blur" data-fh-step="6">The design system</p>
  <p class="fh-motion-hero__turn" data-fh-enter="drop" data-fh-step="7">that moves the same everywhere.</p>
  <ul class="fh-motion-hero__chips" data-fh-enter-children data-fh-step="9">
    <li>Tokens</li><li>Entrances</li><li>Sequences</li><li>Scroll</li><li>Choreography</li><li>Drift</li>
  </ul>
</div>
```

### MOT-2.2 · Staggered list

```html
<ul class="fh-motion-hero__chips" data-fh-enter-children data-fh-step="9">
  <li>Tokens</li><li>Entrances</li><li>Sequences</li><li>Scroll</li><li>Choreography</li><li>Drift</li>
</ul>
```

## MOT-3 · Scroll-linked

CSS only, on the page's scroll timeline: it tracks the scroll exactly and costs no script per frame. Scroll the page and watch these.

### MOT-3.1 · Recede

```html
<div class="fh-motion-art fh-recede" style="--fh-recede-range: 60vh" data-fh="MOT-3.1"></div>
```

### MOT-3.2 · Scroll fade

```html
<div class="fh-motion-art fh-motion-art--b fh-scroll-fade" style="--fh-recede-range: 60vh" data-fh="MOT-3.2"></div>
```

### MOT-3.3 · Reveal

```html
<div class="fh-motion-art fh-motion-art--c fh-reveal" data-fh="MOT-3.3"></div>
```

### MOT-3.4 · Parallax

```html
<div class="fh-motion-art fh-motion-art--d fh-parallax" style="--fh-depth: 0.3" data-fh="MOT-3.4"></div>
```

### MOT-3.5 · Progress

```html
<p class="fh-motion-note" data-fh="MOT-3.5">Page progress: <code>&lt;div class="fh-scroll-progress"&gt;&lt;/div&gt;</code> draws the line at the top of this page.</p>
```

## MOT-4 · Choreography

Script measures once and on resize; the motion itself still runs on the scroll timeline. The circle reveal, glide and lock are free in the enhancer (firehorse.js); dock beside is Firehorse Pro. See them together on the homepage concept.

### MOT-4.1 · Circle reveal

```html
<div class="fh-motion-card" data-fh="MOT-4.1">
  <b>Circle reveal</b><small>Free · <code>Firehorse.reveal(change, from)</code></small>
  <button type="button" class="fh-button" data-motion-reveal data-fh="BTN">Change the tone</button>
</div>
```

### MOT-4.2 · Glide

```html
<div class="fh-motion-card" data-fh="MOT-4.2">
  <b>Glide</b><small>Free · <code>data-fh-glide="center"</code></small>
  <code class="fh-motion-code" data-fh="MOT">&lt;nav&gt;&lt;div data-fh-glide="center"&gt;…links…&lt;/div&gt;&lt;/nav&gt;</code>
</div>
```

### MOT-4.3 · Lock

```html
<div class="fh-motion-card" data-fh="MOT-4.3">
  <b>Lock</b><small>Free · <code>data-fh-lock</code></small>
  <code class="fh-motion-code" data-fh="MOT">&lt;h1 data-fh-lock="clone" data-fh-lock-to=".nav a" data-fh-lock-scale="0.78" data-fh-lock-href="#top"&gt;</code>
</div>
```

### MOT-4.4 · Dock beside

```html
<div class="fh-motion-card" data-fh="MOT-4.4">
  <b>Dock beside <span class="fh-motion-pro" data-fh="MOT-5">Pro</span></b><small><code>data-fh-dock-beside="#cta"</code></small>
  <code class="fh-motion-code" data-fh="MOT">&lt;div class="tools" data-fh-dock-beside=".cta"&gt;</code>
</div>
```

## MOT-5 · Drift

A photo shows a set share at a time; the rest rests under a soft veil and drifts in, so the photo's tone holds. Five styles are free, three are Pro. import { createDrift } from "/drift.js".

### MOT-5.1 · Wave

```html
<button type="button" data-drift="wave" aria-pressed="true">Wave</button>
```

### MOT-5.2 · Silk

```html
<button type="button" data-drift="silk" aria-pressed="false">Silk</button>
```

### MOT-5.3 · Eddy

```html
<button type="button" data-drift="eddy" aria-pressed="false">Eddy</button>
```

### MOT-5.4 · Panels

```html
<button type="button" data-drift="panels" aria-pressed="false">Panels</button>
```

### MOT-5.5 · Ripple

```html
<button type="button" data-drift="ripple" aria-pressed="false">Ripple</button>
```

### MOT-5.6 · Dapple · Pro

```html
<button type="button" data-drift="dapple" aria-pressed="false">Dapple <span class="fh-motion-pro" data-fh="MOT-5.6">Pro</span></button>
```

### MOT-5.7 · Tide lines · Pro

```html
<button type="button" data-drift="tides" aria-pressed="false">Tide lines <span class="fh-motion-pro" data-fh="MOT-5.7">Pro</span></button>
```

### MOT-5.8 · Shutters · Pro

```html
<button type="button" data-drift="shutters" aria-pressed="false">Shutters <span class="fh-motion-pro" data-fh="MOT-5.8">Pro</span></button>
```
