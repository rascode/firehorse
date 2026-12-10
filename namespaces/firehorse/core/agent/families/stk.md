# STK · Vcluster

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/layout/vcluster/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

`.fh-vcluster · --2xs … --2xl`

States, on its page at `#state-<key>` with sub-ID `STK.<key>`: `default`, `overflow`, `rtl` (`[dir="rtl"]` or `:dir(rtl)`).

Layer: segment (transparent).

Classes: `fh-vcluster` `fh-vcluster--2xs` `fh-label` `fh-body-sm` `fh-muted` `fh-vcluster--sm` `fh-body` `fh-action` `fh-vcluster--2xl`

## STK-1 · Vcluster

### STK-1.1 · 2xs

```html
<div class="fh-vcluster fh-vcluster--2xs">
  <p class="fh-label">2xs</p>
  <p class="fh-body-sm fh-muted" style="margin:0">Tightest sibling gap.</p>
</div>
```

### STK-1.2 · sm

```html
<div class="fh-vcluster fh-vcluster--sm">
  <p class="fh-label">sm</p>
  <p class="fh-body" style="margin:0">One gap between siblings, set by <code>--fh-gap</code>.</p>
  <a class="fh-action" href="#layout" data-fh="STK-1.2">Read more</a>
</div>
```

### STK-1.3 · 2xl

```html
<div class="fh-vcluster fh-vcluster--2xl">
  <p class="fh-label">2xl</p>
  <p class="fh-body-sm fh-muted" style="margin:0">Widest stack gap.</p>
</div>
```
