# COL · Columns

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/layout/columns/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

The grid itself. `data-cols="16"` for the finer one; a child `.fh-cols[data-subgrid]` keeps nested content on the parent's lines.

States, on its page at `#state-<key>` with sub-ID `COL.<key>`: `default`, `overflow`, `rtl` (`[dir="rtl"]` or `:dir(rtl)`).

Layer: segment (transparent).

Classes: `fh-cols` `fh-card` `fh-card--solid` `fh-vcluster` `fh-eyebrow-pill` `fh-badge` `fh-badge--dot` `fh-h2` `fh-body`

## COL-1 · Columns

### COL-1.1 · 12 columns

```html
<div class="fh-cols" data-fh="COL-1.1">
  <div class="fh-card fh-card--solid" data-span="12" data-fh="CRD">12</div>
  <div class="fh-card fh-card--solid" data-span="8" data-fh="CRD">8</div>
  <div class="fh-card fh-card--solid" data-span="4" data-fh="CRD">4</div>
  <div class="fh-card fh-card--solid" data-span="3" data-fh="CRD">3</div>
  <div class="fh-card fh-card--solid" data-span="6" data-fh="CRD">6</div>
  <div class="fh-card fh-card--solid" data-span="3" data-fh="CRD">3</div>
</div>
```

### COL-1.2 · 16 columns

```html
<div class="fh-cols" data-cols="16" data-fh="COL-1.2">
  <div class="fh-card fh-card--solid" data-span="10" data-fh="CRD">10 of 16</div>
  <div class="fh-card fh-card--solid" data-span="6" data-fh="CRD">6</div>
  <div class="fh-card fh-card--solid" data-span="5" data-start="3" data-fh="CRD">5, from 3</div>
  <div class="fh-card fh-card--solid" data-span="7" data-start="10" data-fh="CRD">7, from 10</div>
</div>
```

### COL-1.3 · Subgrid

```html
<div class="fh-cols" data-fh="COL-1.3">
  <div class="fh-cols" data-subgrid data-span="8" data-start="3" data-fh="COL">
    <div class="fh-card fh-card--solid" data-span="5" data-fh="CRD">Nested 5</div>
    <div class="fh-card fh-card--solid" data-span="3" data-fh="CRD">Nested 3</div>
  </div>
</div>
```

## COL-2 · Compositions

Three placements to start from. Offset: copy held to the left, the image breaking right. Asymmetric: a 5 / 7 split with the image dropped. Broken: two pieces sharing rows, so one overlaps the other.

### COL-2.1 · Offset

```html
<div class="fh-cols" data-fh="COL-2.1">
  <div class="fh-vcluster" data-span="5" data-start="2" data-span-md="8">
    <p class="fh-eyebrow-pill" data-tone="violet" data-fh="EYE-1.1"><span class="fh-badge fh-badge--dot"></span>Offset</p>
    <h3 class="fh-h2">Copy from column 2</h3>
    <p class="fh-body">The text starts one column in; the picture takes the right half and runs to the edge of the grid.</p>
  </div>
  <div class="fh-card fh-card--solid" data-span="6" data-start="7" data-row="1" style="min-block-size: 12rem" data-fh="CRD">Image · 7–12</div>
</div>
```

### COL-2.2 · Asymmetric

```html
<div class="fh-cols" data-fh="COL-2.2">
  <div class="fh-card fh-card--solid" data-span="5" style="min-block-size: 10rem" data-fh="CRD">5</div>
  <div class="fh-card fh-card--solid" data-span="7" data-align="end" style="min-block-size: 16rem" data-fh="CRD">7 · dropped to the bottom</div>
</div>
```

### COL-2.3 · Broken

```html
<div class="fh-cols" data-fh="COL-2.3">
  <div class="fh-card fh-card--solid" data-span="7" data-start="1" data-row="1" data-row-span="2" style="min-block-size: 16rem" data-fh="CRD">Image · 1–7, two rows</div>
  <div class="fh-card" data-span="6" data-start="6" data-row="2" data-layer="over" data-fh="CRD">Card · 6–11, over the image</div>
</div>
```
