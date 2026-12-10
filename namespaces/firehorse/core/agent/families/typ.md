# TYP · Type

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/settings/type/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

One ladder of 13 steps and a role for every kind of text, generated from src/tokens/type.config.json. Steps 1 to 5 are fixed text sizes; steps 6 to 13 grow with the container they sit in. Every role names a step, a family, a weight, a leading, a tracking and a colour, as --fh-type- tokens; parts read roles, never steps.

Layer: setting.

Classes: `fh-type-scale` `fh-h1` `fh-body`

## TYP-1 · Type presets

Four faces as one attribute: data-fh-type sets the sans and display families and the heading tracking each face wants (Hanken Grotesk at −5%, Archivo at −3%). A theme picks one with config.type. Presets name the family only: load the font yourself.

### TYP-1.1 · Geist

```html
<div class="fh-type-scale" data-fh-type="geist" data-fh="TYP-1.1"><p class="fh-h1">Ink, etch and ember.</p><p class="fh-body" style="margin: 0">The quick brown fox jumps over the lazy dog, 0123456789.</p></div>
```

### TYP-1.2 · Inter

```html
<div class="fh-type-scale" data-fh-type="inter" data-fh="TYP-1.2"><p class="fh-h1">Built for every screen.</p><p class="fh-body" style="margin: 0">The quick brown fox jumps over the lazy dog, 0123456789.</p></div>
```

### TYP-1.3 · Hanken Grotesk

```html
<div class="fh-type-scale" data-fh-type="hanken" data-fh="TYP-1.3"><p class="fh-h1">Beyond the ordinary.</p><p class="fh-body" style="margin: 0">The quick brown fox jumps over the lazy dog, 0123456789.</p></div>
```

### TYP-1.4 · Archivo

```html
<div class="fh-type-scale" data-fh-type="archivo" data-fh="TYP-1.4"><p class="fh-h1">Create something different.</p><p class="fh-body" style="margin: 0">The quick brown fox jumps over the lazy dog, 0123456789.</p></div>
```
