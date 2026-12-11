# CAR · Carousel

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/content/carousel/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Multi-panel slider modelled on X media posts: swipe or scroll, panels snap, and the current dot stretches into a longer bubble. Native CSS dots in Chromium; the enhancer draws the same dots elsewhere.

States, on its page at `#state-<key>` with sub-ID `CAR.<key>`: `default`, `focus-visible` (`:focus-visible` or `:focus-within`), `disabled` (`:disabled` or `[disabled]` or `[aria-disabled="true"]`), `selected` (`[aria-selected="true"]`), `current` (`[aria-current]` or `[data-state="now"]`), `overflow`, `zero`, `one`, `many`. Missing (no CSS yet): `loading`, `error`, `empty`.

Layer: composite. Slots: `body` `count`.

Classes: `fh-carousel` `fh-carousel__track` `fh-carousel__slide` `fh-label` `fh-stats` `fh-carousel__count`

```html
<section class="fh-carousel" aria-roledescription="carousel" aria-label="Firehorse in four panels" data-fh="CAR">
  <div class="fh-carousel__track" tabindex="0">
    <figure class="fh-carousel__slide" aria-label="1 of 4">
      <img src="img/avatars/ava.webp" alt="Ava"><img src="img/avatars/cole.webp" alt="Cole"><img src="img/avatars/maya.webp" alt="Maya"><img src="img/avatars/mateo.webp" alt="Mateo"><img src="img/avatars/isla.webp" alt="Isla"><img src="img/avatars/ray.webp" alt="Ray">
      <figcaption>Ten agents, one system. Every portrait sits in the same plate.</figcaption>
    </figure>
    <figure class="fh-carousel__slide" data-tone="accent" aria-label="2 of 4">
      <p class="fh-label">Firehorse · 01</p>
      Ink, etch<br>&amp; ember.
    </figure>
    <figure class="fh-carousel__slide" data-tone="teal" aria-label="3 of 4">
      <dl class="fh-stats" data-fh="STA" data-fh-slot="body"><div><dt>Tokens</dt><dd>{{TOKENS}}</dd></div><div><dt>Layers</dt><dd>9</dd></div><div><dt>Breakpoints</dt><dd>0</dd></div></dl>
    </figure>
    <figure class="fh-carousel__slide" aria-label="4 of 4">
      <i data-tone="sky"></i><i data-tone="teal"></i><i data-tone="lime"></i><i data-tone="amber"></i><i data-tone="orange"></i><i data-tone="accent"></i><i data-tone="rose"></i><i data-tone="fuchsia"></i><i data-tone="violet"></i>
      <figcaption>Nine tones. One attribute.</figcaption>
    </figure>
  </div>
  <span class="fh-carousel__count" data-fh-slot="count"></span>
</section>
```
