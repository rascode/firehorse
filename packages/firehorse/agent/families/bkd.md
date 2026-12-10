# BKD · Backdrop

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/layout/backdrop/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

A quiet abstract picture behind a whole page or app: soft tone fields under the sign-in page's etched contours, fixed to the viewport, or a blueprint sheet with data-fh-backdrop="blueprint". --fh-backdrop-strength sets how much tone or grid shows. A grid of option tiles with data-fh-backdrop-select picks the backdrop and remembers it. Glass over it frosts by --fh-frost (0–1), a theme token; a range with data-fh-frost-select dials it live and remembers it. The frost line frosts the art behind a hero from a line down, with a hard edge: --fh-backdrop-frost-from places the line.

Layer: composite. Slots: `body` `label` `fields` `items`.

Classes: `fh-backdrop` `fh-field` `fh-field__label` `fh-range` `fh-backdrop--frost` `fh-grid` `fh-options` `fh-options--tiles` `fh-option` `fh-option--tile` `fh-option__media` `fh-option__name` `fh-option__note` `fh-sr-only`

## BKD-1 · Backdrop

### BKD-1.1 · Backdrop

```html
<div class="fh-backdrop" aria-hidden="true" style="position: absolute" data-fh="BKD-1.1"></div>
```

### BKD-1.2 · Frost slider

```html
<label class="fh-field" style="position: relative; z-index: 1; max-inline-size: 16rem; margin-block-end: var(--fh-space-6)" data-fh="BKD-1.2"><span class="fh-field__label" data-fh-slot="label">Frost</span><input class="fh-range" type="range" min="0" max="100" value="60" data-fh-frost-select data-fh="FLD" data-fh-slot="fields"></label>
```

## BKD-2 · Frost

### BKD-2.1 · Frost line

```html
<div style="position: relative; overflow: hidden; contain: paint; min-block-size: 16rem; margin-block-start: var(--fh-space-8); border-radius: var(--fh-radius-sm); border: var(--fh-border-thin) var(--fh-card-border-style, dashed) var(--fh-color-etch)">
  <div style="position: absolute; inset: 0; background-color: var(--fh-color-text); mask: url(/img/backdrop/firehorse-horse.webp) center 30% / cover no-repeat" aria-hidden="true"></div>
  <div class="fh-backdrop fh-backdrop--frost" style="--fh-backdrop-frost-from: 55%" aria-hidden="true" data-fh="BKD-2.1"></div>
</div>
```

## BKD-3 · Blueprint

### BKD-3.1 · Blueprint

```html
<div class="fh-grid" data-cols="2" style="--fh-grid-min: 10rem; --fh-gap: var(--fh-space-6); position: relative; z-index: 1; margin-block-start: var(--fh-space-8)">
  <div data-fh-scheme="light" style="position: relative; overflow: hidden; contain: paint; min-block-size: 11rem; border-radius: var(--fh-radius-sm); border: var(--fh-border-thin) var(--fh-card-border-style, dashed) var(--fh-color-etch)">
    <div class="fh-backdrop" data-fh-backdrop="blueprint" style="position: absolute" aria-hidden="true" data-fh="BKD-3.1"></div>
  </div>
  <div data-fh-scheme="dark" style="position: relative; overflow: hidden; contain: paint; min-block-size: 11rem; border-radius: var(--fh-radius-sm); border: var(--fh-border-thin) var(--fh-card-border-style, dashed) var(--fh-color-etch)">
    <div class="fh-backdrop" data-fh-backdrop="blueprint" style="position: absolute" aria-hidden="true" data-fh="BKD-3.1"></div>
  </div>
</div>
```

## BKD-4 · Chooser

### BKD-4.1 · Background chooser

```html
<ul class="fh-options fh-options--tiles" aria-label="Backdrop" style="position: relative; z-index: 1; max-inline-size: 40rem; margin-block-start: var(--fh-space-8)" data-fh="BKD-4.1">
  <li><button class="fh-option fh-option--tile" type="button" data-fh-backdrop-select data-backdrop="default" aria-pressed="true" data-fh="OPT" data-fh-slot="items"><span class="fh-option__media" style="background-color: var(--fh-color-canvas); background-image: radial-gradient(42% 48% at 16% 22%, color-mix(in oklab, var(--fh-tone-violet) 22%, transparent), transparent 72%), radial-gradient(38% 42% at 82% 78%, color-mix(in oklab, var(--fh-tone-teal) 16%, transparent), transparent 72%)" data-fh-slot="media"></span><b class="fh-option__name" data-fh-slot="name">Default</b><span class="fh-option__note" data-fh-slot="note">Tone · etched art</span></button></li>
  <li><button class="fh-option fh-option--tile" type="button" data-fh-backdrop-select data-backdrop="blueprint" aria-pressed="false" data-fh="OPT" data-fh-slot="items"><span class="fh-option__media" style="background-color: light-dark(color-mix(in oklab, var(--fh-color-canvas) 94%, var(--fh-tone-sky)), color-mix(in oklab, var(--fh-color-canvas) 72%, var(--fh-tone-sky))); background-image: linear-gradient(light-dark(color-mix(in oklab, var(--fh-tone-sky) 26%, transparent), var(--fh-color-etch)) 1px, transparent 1px), linear-gradient(90deg, light-dark(color-mix(in oklab, var(--fh-tone-sky) 26%, transparent), var(--fh-color-etch)) 1px, transparent 1px); background-size: 16px 16px" data-fh-slot="media"></span><b class="fh-option__name" data-fh-slot="name">Blueprint</b><span class="fh-option__note" data-fh-slot="note">Grid · drafting sheet</span></button></li>
  <li><button class="fh-option fh-option--tile" type="button" data-fh-backdrop-select data-backdrop="image" data-image="/img/backdrop/hv-hat-thumb.webp" aria-pressed="false" data-fh="OPT" data-fh-slot="items"><span class="fh-option__media" data-fh-slot="media"><img src="/img/backdrop/hv-hat-thumb.webp" alt loading="lazy"></span><b class="fh-option__name" data-fh-slot="name">Photo</b><span class="fh-option__note" data-fh-slot="note">Image · still</span></button></li>
  <li><label class="fh-option fh-option--tile" data-fh="OPT" data-fh-slot="items"><input type="file" accept="image/*" class="fh-sr-only" data-fh-backdrop-select data-backdrop="image"><span class="fh-option__media" style="display: grid; place-items: center; border: var(--fh-border-thin) dashed var(--fh-color-etch); color: var(--fh-color-text-muted); font-family: var(--fh-font-mono); font-size: var(--fh-type-body-lg)" data-fh-slot="media">+</span><b class="fh-option__name" data-fh-slot="name">Add an image</b><span class="fh-option__note" data-fh-slot="note">Your file</span></label></li>
</ul>
```
