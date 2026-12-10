# GRD · Auto grid

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/layout/auto-grid/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

`.fh-grid[data-cols]`

States, on its page at `#state-<key>` with sub-ID `GRD.<key>`: `default`, `overflow`, `rtl` (`[dir="rtl"]` or `:dir(rtl)`).

Layer: segment (transparent).

Classes: `fh-grid` `fh-card` `fh-card--solid`

```html
<div class="fh-grid" data-cols="3" style="--fh-grid-min: 4rem; --fh-gap: 8px">
  <div class="fh-card fh-card--solid" data-fh="CRD">1</div>
  <div class="fh-card fh-card--solid" data-fh="CRD">2</div>
  <div class="fh-card fh-card--solid" data-fh="CRD">3</div>
</div>
```
