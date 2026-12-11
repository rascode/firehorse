# MRK · Markers

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/actions/markers/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

The breadcrumb. Dots, counts, labels and keyboard keys are the Badge.

States, on its page at `#state-<key>` with sub-ID `MRK.<key>`: `default`, `hover` (`:hover`), `current` (`[aria-current]` or `[data-state="now"]`).

Layer: segment.

Classes: `fh-breadcrumb` `fh-breadcrumb__back` `fh-badge` `fh-badge--dot` `fh-badge--live`

## MRK-1 · Markers

### MRK-1.1 · Breadcrumb

```html
<nav class="fh-breadcrumb" aria-label="Breadcrumb" data-tone="teal" data-fh="MRK-1.1">
  <a class="fh-breadcrumb__back" href="#c-markers" aria-label="Back"><span class="fh-badge fh-badge--dot fh-badge--live"></span></a>
  <ol>
    <li><a href="#c-markers">Services</a></li>
    <li><a href="#c-markers">Data</a></li>
    <li><span aria-current="page">Schema design</span></li>
  </ol>
</nav>
```
