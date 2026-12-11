# NAV · Navigation

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/navigation/navigation/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Pagination, a wizard stepper, search and a side nav. Nav links are a site's top links in mono caps: a pill wash on hover, a rolling label and an accent chevron on a link that opens a panel; `--tone` washes the current link in the nav's tone and `--lg` is the one size step. Every part reads one set of `--fh-nav-*` values.

States, on its page at `#state-<key>` with sub-ID `NAV.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `disabled` (`:disabled` or `[disabled]` or `[aria-disabled="true"]`), `current` (`[aria-current]` or `[data-state="now"]`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`), `done` (`[data-state="done"]`).

Layer: composite. Slots: `media` `label` `link` `actions` `body`.

Classes: `fh-nav` `fh-nav--links` `fh-nav__link` `fh-roll` `fh-icon` `fh-menu` `fh-nav--tone` `fh-nav--lg` `fh-search` `fh-sr-only` `fh-badge` `fh-badge--key` `fh-stepper` `fh-pagination` `fh-sidenav` `fh-label` `fh-badge--count` `fh-sidenav__area` `fh-sidenav__area-head` `fh-sidenav__row` `fh-hcluster` `fh-sidenav__label` `fh-sidenav__badge` `fh-sidenav__chevron` `fh-sidenav__children` `fh-sidenav__child`

## NAV-1 · Nav links

.fh-nav--links · .fh-nav__link · --tone · --lg

### NAV-1.1 · Nav links

```html
<nav class="fh-nav fh-nav--links" aria-label="Site (sample 1)" data-fh="NAV-1.1">
  <button class="fh-nav__link" type="button" popovertarget="nav-links-demo-1" data-fh-slot="link"><span class="fh-roll">Docs</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button>
  <a class="fh-nav__link" href="#c-nav" data-fh-slot="link"><span class="fh-roll">Build with Firehorse</span></a>
  <a class="fh-nav__link" href="#c-nav" aria-current="page" data-fh-slot="link"><span class="fh-roll">Design patterns</span></a>
  <div class="fh-menu" id="nav-links-demo-1" popover data-fh="DRP-1.1" data-fh-slot="body"><a href="#c-nav">Guidelines</a><a href="#c-nav">Foundations</a><a href="#c-nav">Components</a></div>
</nav>
```

### NAV-1.2 · Toned

```html
<nav class="fh-nav fh-nav--links fh-nav--tone" aria-label="Site (sample 2)" data-tone="violet" data-fh="NAV-1.2">
  <button class="fh-nav__link" type="button" popovertarget="nav-links-demo-2" data-fh-slot="link"><span class="fh-roll">Docs</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button>
  <a class="fh-nav__link" href="#c-nav" data-fh-slot="link"><span class="fh-roll">Build with Firehorse</span></a>
  <a class="fh-nav__link" href="#c-nav" aria-current="page" data-fh-slot="link"><span class="fh-roll">Design patterns</span></a>
  <div class="fh-menu" id="nav-links-demo-2" popover data-fh="DRP-1.1" data-fh-slot="body"><a href="#c-nav">Guidelines</a><a href="#c-nav">Foundations</a><a href="#c-nav">Components</a></div>
</nav>
```

### NAV-1.3 · Large

```html
<nav class="fh-nav fh-nav--links fh-nav--lg" aria-label="Site (sample 3)" data-fh="NAV-1.3">
  <button class="fh-nav__link" type="button" popovertarget="nav-links-demo-3" data-fh-slot="link"><span class="fh-roll">Docs</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button>
  <a class="fh-nav__link" href="#c-nav" data-fh-slot="link"><span class="fh-roll">Build with Firehorse</span></a>
  <a class="fh-nav__link" href="#c-nav" aria-current="page" data-fh-slot="link"><span class="fh-roll">Design patterns</span></a>
  <div class="fh-menu" id="nav-links-demo-3" popover data-fh="DRP-1.1" data-fh-slot="body"><a href="#c-nav">Guidelines</a><a href="#c-nav">Foundations</a><a href="#c-nav">Components</a></div>
</nav>
```

### NAV-1.4 · Large, toned

```html
<nav class="fh-nav fh-nav--links fh-nav--lg fh-nav--tone" aria-label="Site (sample 4)" data-tone="amber" data-fh="NAV-1.4">
  <button class="fh-nav__link" type="button" popovertarget="nav-links-demo-4" data-fh-slot="link"><span class="fh-roll">Docs</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button>
  <a class="fh-nav__link" href="#c-nav" data-fh-slot="link"><span class="fh-roll">Build with Firehorse</span></a>
  <a class="fh-nav__link" href="#c-nav" aria-current="page" data-fh-slot="link"><span class="fh-roll">Design patterns</span></a>
  <div class="fh-menu" id="nav-links-demo-4" popover data-fh="DRP-1.1" data-fh-slot="body"><a href="#c-nav">Guidelines</a><a href="#c-nav">Foundations</a><a href="#c-nav">Components</a></div>
</nav>
```

## NAV-2 · Search

.fh-search

### NAV-2.1 · Search field

```html
<label class="fh-search" data-fh="NAV-2.1"><span class="fh-sr-only">Search</span><input type="search" placeholder="Search components"><kbd class="fh-badge fh-badge--key">⌘K</kbd></label>
```

## NAV-3 · Stepper

.fh-stepper

### NAV-3.1 · Stepper

```html
<ol class="fh-stepper" data-tone="lime" data-fh="NAV-3.1">
  <li data-state="done">Details</li>
  <li data-state="current" aria-current="step">Scope</li>
  <li>Review</li>
  <li>Sign</li>
</ol>
```

## NAV-4 · Pagination

.fh-pagination

### NAV-4.1 · Pagination

```html
<nav class="fh-pagination" aria-label="Pages" data-fh="NAV-4.1">
  <a href="#c-nav" rel="prev">Prev</a><a href="#c-nav">1</a><a href="#c-nav" aria-current="page">2</a><a href="#c-nav">3</a><span>…</span><a href="#c-nav">9</a><a href="#c-nav" rel="next">Next</a>
</nav>
```

## NAV-5 · Sidenav

.fh-sidenav · __area · __child · __badge

### NAV-5.1 · Grouped links

```html
<nav class="fh-sidenav" aria-label="Portal" data-tone="sky" data-fh="NAV-5.1">
  <section><p class="fh-label">Portal</p>
    <a href="#c-nav" aria-current="page">Overview</a>
    <a href="#c-nav">Invoices <span class="fh-badge fh-badge--count" data-tone="amber" data-fh="CLS-1">2</span></a>
    <a href="#c-nav">Agents</a>
  </section>
</nav>
```

### NAV-5.2 · Collapsible areas

```html
<nav class="fh-sidenav" aria-label="Collapsible demo" data-tone="violet" data-fh="NAV-5.2">
  <div class="fh-sidenav__area" data-open="true">
    <div class="fh-sidenav__area-head">
      <a href="#c-nav" class="fh-sidenav__row" data-contains-active="true">
        <span class="fh-hcluster" style="--fh-gap: var(--fh-space-4)"><i class="fh-icon fh-icon--database" aria-hidden="true"></i><span class="fh-sidenav__label" data-fh-slot="label">Schemas</span></span>
        <span class="fh-badge fh-badge--count fh-sidenav__badge" data-tone="rose" data-alert="true" data-fh="CLS-1">3</span>
      </a>
      <button type="button" class="fh-sidenav__chevron" aria-expanded="true" aria-controls="demo-schemas" aria-label="Collapse Schemas"><i class="fh-icon fh-icon--chevron-right" aria-hidden="true"></i></button>
    </div>
    <div id="demo-schemas" class="fh-sidenav__children" data-state="open" role="region" aria-label="Schemas">
      <a href="#c-nav" class="fh-sidenav__child">Overview</a>
      <a href="#c-nav" class="fh-sidenav__child" aria-current="page">Codex</a>
    </div>
  </div>
  <div class="fh-sidenav__area" data-open="false">
    <div class="fh-sidenav__area-head">
      <a href="#c-nav" class="fh-sidenav__row">
        <span class="fh-hcluster" style="--fh-gap: var(--fh-space-4)"><i class="fh-icon fh-icon--store" aria-hidden="true"></i><span class="fh-sidenav__label" data-fh-slot="label">Store</span></span>
      </a>
      <button type="button" class="fh-sidenav__chevron" aria-expanded="false" aria-controls="demo-store" aria-label="Expand Store"><i class="fh-icon fh-icon--chevron-right" aria-hidden="true"></i></button>
    </div>
    <div id="demo-store" class="fh-sidenav__children" data-state="closed" hidden role="region" aria-label="Store">
      <a href="#c-nav" class="fh-sidenav__child">Overview</a>
      <a href="#c-nav" class="fh-sidenav__child">Studio</a>
      <a href="#c-nav" class="fh-sidenav__child">Products</a>
    </div>
  </div>
</nav>
```
