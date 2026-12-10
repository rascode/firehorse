# TAB · Tabs

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/navigation/tabs/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Underline tabs that scroll sideways when they run out of room. `fh-tabs--mono` for chrome.

States, on its page at `#state-<key>` with sub-ID `TAB.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `selected` (`[aria-selected="true"]`), `current` (`[aria-current]` or `[data-state="now"]`), `loading` (`[aria-busy="true"]` or `[data-state="loading"]`). Missing (no CSS yet): `pressed`, `disabled`.

Layer: composite.

Classes: `fh-vcluster` `fh-vcluster--lg` `fh-tabs` `fh-tabs--mono`

```html
<div class="fh-vcluster fh-vcluster--lg">
  <div class="fh-tabs" role="tablist" aria-label="Portal" data-fh="TAB">
    <button role="tab" aria-selected="true" type="button">Overview</button>
    <button role="tab" aria-selected="false" type="button">Invoices</button>
    <button role="tab" aria-selected="false" type="button">Proposals</button>
    <button role="tab" aria-selected="false" type="button">Activity</button>
  </div>
  <nav class="fh-tabs fh-tabs--mono" aria-label="Sections" data-fh="TAB">
    <a href="#c-tabs" aria-current="page">Scope</a>
    <a href="#c-tabs">Pricing</a>
    <a href="#c-tabs">FAQ</a>
  </nav>
</div>
```
