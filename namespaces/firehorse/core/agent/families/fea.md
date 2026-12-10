# FEA · Features

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/content/features/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

States, on its page at `#state-<key>` with sub-ID `FEA.<key>`: `default`, `selected` (`[aria-selected="true"]`), `overflow`, `zero`, `one`, `many`. Missing (no CSS yet): `loading`, `error`, `empty`.

Layer: composite. Slots: `icon`.

Classes: `fh-grid` `fh-feature` `fh-feature__icon`

```html
<div class="fh-grid" data-cols="2" style="--fh-grid-min: 12rem; --fh-gap: var(--fh-space-9)">
  <div class="fh-feature" data-tone="teal" data-fh="FEA"><span class="fh-feature__icon" data-fh-slot="icon">CQ</span><h3>Container queries</h3><p>Every slot is a query container.</p></div>
  <div class="fh-feature" data-tone="amber" data-fh="FEA"><span class="fh-feature__icon" data-fh-slot="icon">L8</span><h3>Eight layers</h3><p>Override without !important.</p></div>
  <div class="fh-feature" data-tone="fuchsia" data-fh="FEA"><span class="fh-feature__icon" data-fh-slot="icon">◐</span><h3>Two schemes</h3><p>light-dark() on every role.</p></div>
  <div class="fh-feature" data-tone="violet" data-fh="FEA"><span class="fh-feature__icon" data-fh-slot="icon">AI</span><h3>Agent-ready</h3><p>Contract, markup and tokens.</p></div>
</div>
```
