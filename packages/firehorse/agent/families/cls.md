# CLS · Hcluster

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/layout/hcluster/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

`.fh-hcluster · --between · --end`

States, on its page at `#state-<key>` with sub-ID `CLS.<key>`: `default`, `overflow`, `rtl` (`[dir="rtl"]` or `:dir(rtl)`).

Layer: segment (transparent).

Classes: `fh-hcluster` `fh-badge` `fh-badge--label` `fh-hcluster--between` `fh-label` `fh-hcluster--end`

## CLS-1 · Hcluster

### CLS-1.1 · Default

```html
<div class="fh-hcluster">
  <span class="fh-badge fh-badge--label" data-tone="sky">Agents</span>
  <span class="fh-badge fh-badge--label" data-tone="teal">Data</span>
  <span class="fh-badge fh-badge--label" data-tone="orange">Automation</span>
  <span class="fh-badge fh-badge--label">Managed</span>
</div>
```

### CLS-1.2 · Between

```html
<div class="fh-hcluster fh-hcluster--between" style="inline-size: 100%">
  <span class="fh-label">Between</span>
  <span class="fh-badge fh-badge--label" data-tone="lime">Flush ends</span>
</div>
```

### CLS-1.3 · End

```html
<div class="fh-hcluster fh-hcluster--end" style="inline-size: 100%">
  <span class="fh-badge fh-badge--label" data-tone="sky">End</span>
  <span class="fh-badge fh-badge--label" data-tone="teal">aligned</span>
</div>
```
