# DRW · Drawer

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/navigation/drawer/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

The mobile menu: a full-width popover under the header with grouped links. Open it from the menu button below, or use the site header's drawer on a narrow viewport.

States, on its page at `#state-<key>` with sub-ID `DRW.<key>`: `default`, `hover` (`:hover`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`).

Layer: composite.

Classes: `fh-drawer` `fh-drawer__group` `fh-label`

## DRW-1 · Drawer

### DRW-1.1 · Drawer

```html
<div id="demo-drawer" popover class="fh-drawer" data-fh="DRW-1.1">
  <div class="fh-drawer__group">
    <p class="fh-label">Docs</p>
    <ul>
      <li><a href="#c-drawer">Foundations</a></li>
      <li><a href="#c-drawer">Components</a></li>
      <li><a href="#c-drawer">Forms</a></li>
    </ul>
  </div>
  <div class="fh-drawer__group">
    <p class="fh-label">Pro</p>
    <ul>
      <li><a href="#c-drawer">Overview</a></li>
      <li><a href="#c-drawer">Key fields</a></li>
    </ul>
  </div>
</div>
```
