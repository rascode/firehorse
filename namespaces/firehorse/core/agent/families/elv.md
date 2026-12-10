# ELV · Elevation

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/settings/elevation/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Drop shadows are a theme setting, data-fh-shadow (or "shadow" in a theme's config): none, hint (the default: no shadow on panels, bars, cards and rows, a barely visible one under menus and overlays), soft or full. A style that asks for a shadow keeps it, like the convex button (data-fh-button="convex"): bends out at rest, the shadow inverts on hover, it sinks on press.

Layer: setting.

Classes: `fh-hcluster` `fh-button`

```html
<div class="fh-hcluster" style="--fh-gap: var(--fh-space-8)">
  <a class="fh-button" href="#foundations" data-fh="BTN">Rest</a>
  <span class="fh-button" style="box-shadow: var(--fh-shadow-convex-hover)" data-fh="BTN">Hover</span>
  <span class="fh-button" style="translate: 0 2px; box-shadow: var(--fh-shadow-convex-active)" data-fh="BTN">Press</span>
</div>
```
