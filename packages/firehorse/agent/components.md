# Firehorse — component markup

> Markup shared by every Firehorse page, v1.0.0-beta.5: the class index, the page
> skeleton and demos that belong to no one family. Generated from the live demos on
> https://firehorse.design; copy them exactly, then change the copy. Each component
> family's markup is in its own file, `families/<id>.md`, listed in [index.md](index.md).
> Rules live in [system.md](system.md).

## Class index

| Group | Classes |
|---|---|
| Frame | `fh-page` `fh-frame` `fh-section` (`--ruled` `--hero` `--flush` `--tight` `--narrow`) `fh-main` `fh-bleed` `fh-container` `fh-rule` `fh-cq` |
| Layout | `fh-vcluster` (`--2xs`…`--2xl`) `fh-hcluster` (`--between` `--end`) `fh-grid` (`[data-cols]` `--ruled` `--etched` `--rounded`) `fh-split` (`--wide-start` `--wide-end` `--sidebar`) `fh-center` `fh-ratio` `fh-reel` |
| Masthead | `fh-masthead` (`__mark` `__caption` `__index` `__title` `__foot` `__meta` `__tools` `--bar` `--split` `--lockup` `__above` `__wordmark` `__bar` `__etch` `__headline` `__top` `__turn` `__below`) |
| Backdrop | `fh-backdrop` (`--frost`) `fh-frost` `[data-fh-frost-select]` |
| Type | `fh-display-2` `fh-h1` `fh-h2` `fh-h5` `fh-subtitle-1` (under a title) `fh-subtitle-2` (under a heading) `fh-body` `fh-body-sm` `fh-label` `fh-overline` `fh-code` `fh-index` `fh-price` `fh-signature` `fh-prose` `fh-muted` `fh-subtle` `fh-rotator` (`--walk`) |
| Actions | `fh-button` (`--secondary` `--outline` `--ghost` `--accent` `--plain` `--sm` `--lg` `--block` `--icon`) `fh-action` (`--lg` `--cue` `__phrase`) `fh-link` (`--quiet`) `fh-roll` `fh-close` |
| Markers | `fh-badge fh-badge--dot` (`--live`) `fh-eyebrow-pill` (`--sentence`) `fh-breadcrumb` `fh-badge` (`--solid`) |
| Content | `fh-card` (`__meta` `__title` `__body` `__footer` `__price` `--solid`) `fh-stats` `fh-kv` (`__full` `--fields` `--single`) `[data-fh-rows]` `[data-fh-rows-select]` `fh-checklist` `fh-steps` (`--grid`) `fh-quote` `fh-crosses` `fh-table-wrap` `fh-table` (`--reflow`) `fh-matrix` `fh-deck` (`__card` `__card--split` `__media` `__body` `__caption` `__caption--top` `__index` `__title` `__meta` `--hero` `--fade` `--blur` `--lift` `--fan` `--count` `--x` `--reverse` `--flush` `--plain`) `fh-member` (`__art` `__glyphs` `__body` `__name` `__id` `__facts` `__role` `__stamp` `__tagline` `__meta` `__badge` `--glow` `--square` `--plates` `--smear`) `fh-story` (`__head` `__logo` `__tag` `__field` `__field--lines` `__mark` `__figure` `__figure-label` `__ring` `__chart` `__foot` `__quote` `__link` `__media` `--deep` `--ink` `--paper` `--duotone` `--glare`) `fh-speed` (`__smear` `__img` `--orbit` `--still`) `fh-dither` (`__plate` `--paper` `--lines` `--fine` `--coarse`) `fh-glass` (`--dark` `--clear` `--pill` `--prism`) |
| Metrics | `fh-metrics` `fh-metric` (`__label` `__value` `__sub` `__source` `__row` `__more` `__delta` `__figure` `--needed` `--spread` `--tinted` `--wide` `--full`) |
| Admin (admin.css) | `fh-app` `fh-record` (`--cover` `__cover`) `fh-section-card` (`__head` `__title` `__tools` `__lede` `__subhead` `__note` `__foot` `--inset` `--aside`) `fh-gauge` `fh-tracker` (`__head` `__meter` `__done` `__body` `__log`) `fh-quick` (`__label` `__action`) `fh-check-cards` `fh-check-card` (`__check` `__area` `__icon` `__title` `__meter` `__above` `__below`) |
| Commerce | `fh-invoice` (`__cover` `__head` `__logo` `__number` `__title` `__parties` `__label` `__dates` `__items` `__totals` `__total` `__sign` `__foot` `--classic`) `fh-pay` (`--float` `__mark` `__doc` `__amount` `__icon` `__panel` `__head` `__route` `__party` `__sum` `__total` `__details` `__actions`) |
| Forms | `fh-form` (`__row` `__actions`) `fh-field` (`--optional` `__hint` `__error`) `fh-input` `fh-textarea` `fh-select` `fh-select-wrap` `fh-input-group` `fh-check` `fh-switch` `fh-segment` (`--entities` `--roll` `__roll` `--mode` `--stack`) |
| Disclosure | `fh-accordion` `fh-tabs` (`--mono`) `fh-dialog` (`__header` `__body` `__footer`) `fh-menu` `fh-toaster` `fh-toast` (`__body` `__description` `__action`) |
| Chrome | `fh-header` (`__bar` `__brand` `__actions` `__toggle`) `fh-nav` `fh-nav__link` `fh-drawer` (`__group`) `fh-mega` (`__grid` `__rail`) `fh-footer` (`__columns` `__column` `__base`) |
| Design patterns | `fh-hero` `fh-hero__actions` `fh-hero-split` `fh-section-head` `fh-etched-split` (`__pane`) `fh-cta-band` (`__main` `__title` `__aside` `__people` `__fine`) `fh-window` (`__bar` `__body`) `fh-letter` (`__portrait`) `fh-panel` `fh-panel-inset` `[data-fh-panel-start]` `fh-footer--tall` |
| Helpers | `fh-sr-only` `fh-skip` `fh-reveal` `fh-reveal-children` `fh-hide-narrow` `fh-hide-wide` `fh-tone-text` `fh-text-start|center|end` `fh-nowrap` `fh-tabular` `fh-full` `fh-body-sm` `fh-fine` `fh-code` `fh-vcluster--md` |
| Spacing (HIG) | gaps by relationship: `--fh-gap-bound` (4) `--fh-gap-related` (8) `--fh-gap-grouped` (12) `--fh-gap-grouped-wide` (16) `--fh-gap-sectioned` (24) `--fh-gap-separated` (48); padding: `--fh-inset-tight` `--fh-inset-control` `--fh-inset-tile` `--fh-inset-card` `--fh-inset-page`. Never a raw `--fh-space-*` in a component (/guidelines/). |

Attributes: `data-tone` (tone), `data-fh-scheme` (light | dark | auto),
`data-fh-theme` (brand), `data-cols` (grid max columns), `data-label` (table reflow).

## Page chrome

```html
<div class="fh-page">
  <header class="fh-header fh-frame">
    <div class="fh-header__bar">
      <a class="fh-header__brand" href="/">Brand</a>
      <nav class="fh-nav" aria-label="Primary">
        <a class="fh-nav__link" href="/work">Work</a>
        <button class="fh-nav__link" type="button" popovertarget="mega-services">Services</button>
      </nav>
      <div class="fh-header__actions"><a class="fh-button" href="/contact">Contact</a></div>
      <button class="fh-header__toggle" type="button" popovertarget="drawer" aria-label="Open menu"></button>
    </div>
  </header>
  <div id="mega-services" popover class="fh-mega fh-frame">
    <div class="fh-mega__grid">
      <section data-tone="sky"><h3>Agents</h3><ul><li><a href="#">…</a></li></ul></section>
    </div>
    <div class="fh-mega__rail"><a class="fh-action" href="/services">All services</a></div>
  </div>
  <div id="drawer" popover class="fh-drawer">
    <div class="fh-drawer__group"><p class="fh-label">Menu</p><ul><li><a href="/work">Work</a></li></ul></div>
  </div>
  <main id="main" class="fh-main">
    <section class="fh-section fh-section--hero">
      <div class="fh-hero">
        <p class="fh-eyebrow-pill" data-tone="live"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Now booking</p>
        <h1 class="fh-display-2">Headline in sentence case.</h1>
        <p class="fh-subtitle-1">One or two sentences.</p>
        <div class="fh-hero__actions"><a class="fh-button" href="/contact">Primary</a><a class="fh-button fh-button--etched" href="/work">Secondary</a></div>
      </div>
    </section>
    <section class="fh-section fh-section--ruled" aria-labelledby="s1">
      <header class="fh-section-head">
        <div><p class="fh-eyebrow-pill" data-tone="teal"><span class="fh-badge fh-badge--dot"></span>Label</p><h2 id="s1" class="fh-h2">Section title</h2></div>
        <a class="fh-action" data-fh-size="lg" href="#">View all</a>
      </header>
      <!-- components -->
    </section>
  </main>
  <footer class="fh-footer fh-frame">
    <nav class="fh-footer__columns" aria-label="Footer">
      <div class="fh-footer__column" data-tone="sky"><h2>Group</h2><ul><li><a href="#">Link</a></li></ul></div>
    </nav>
    <div class="fh-footer__base"><span>© Brand</span></div>
  </footer>
</div>
```

## Etched split (full-bleed pair)

```html
<section class="fh-section fh-section--flush">
  <div class="fh-etched-split fh-bleed">
    <div class="fh-etched-split__pane fh-crosses">…problem…</div>
    <div class="fh-etched-split__pane fh-crosses">…approach or form…</div>
  </div>
</section>
```

## More markup

Demos on the docs pages that are no Index family or group of their own.

### Size and alias helpers

New: `fh-vcluster--md` (the default gap, named), `fh-body-sm`, `fh-fine`, `fh-code`. Aliases, kept so pages that use them render the same; use the class on the right: `fh-checkbox` is `fh-check`, `fh-table--hover` is plain `fh-table` (row hover is the default).

```html
<div class="fh-vcluster fh-vcluster--md" style="max-inline-size: var(--fh-measure-narrow)">
  <p class="fh-body-sm" style="margin:0">Small text, <code class="fh-code">fh-code</code> inline.</p>
  <p class="fh-fine fh-muted" style="margin:0">Micro text for a footnote or a source line.</p>
</div>
```

### Disabled choices

A disabled option, a disabled segmented group, and a disabled switch. The control stays in the form and takes no pointer.

```html
<div class="fh-vcluster fh-vcluster--lg">
  <fieldset class="fh-segment fh-segment--mode" data-fh="SEG">
    <legend class="fh-sr-only">How should the shirt ship?</legend>
    <label><input type="radio" name="studio-ship" value="fold" checked> Fold</label>
    <label><input type="radio" name="studio-ship" value="hang"> Hang</label>
    <label><input type="radio" name="studio-ship" value="mail" disabled> Mail</label>
  </fieldset>
  <fieldset class="fh-segment fh-segment--mode" data-fh="SEG" disabled>
    <legend class="fh-sr-only">Pack size</legend>
    <label><input type="radio" name="studio-pack" value="one" checked> One</label>
    <label><input type="radio" name="studio-pack" value="six"> Six</label>
  </fieldset>
  <label class="fh-check"><input class="fh-switch" type="checkbox" role="switch" disabled> Hold the print</label>
  <label class="fh-check"><input class="fh-switch" type="checkbox" role="switch" checked disabled> Lock the size</label>
</div>
```

### Compact dropzone

One control tall, for an inspector row: icon, title, hint. While an upload runs the icon becomes the spinner and the control takes no pointer. An invalid file shows a danger border and an error line. A disabled input cannot be opened.

```html
<div class="fh-vcluster">
  <label class="fh-dropzone fh-dropzone--compact" data-tone="sky">
    <input type="file" accept="image/*">
    <span class="fh-dropzone__title">Drop art</span>
    <span class="fh-dropzone__hint">PNG or JPG</span>
  </label>
  <label class="fh-dropzone fh-dropzone--compact" data-tone="sky" data-busy>
    <input type="file" accept="image/*">
    <span class="fh-dropzone__title">Uploading art</span>
    <span class="fh-dropzone__hint">PNG or JPG</span>
  </label>
  <label class="fh-dropzone fh-dropzone--compact" data-tone="sky" data-invalid>
    <input type="file" accept="image/*">
    <span class="fh-dropzone__title">Drop art</span>
    <span class="fh-dropzone__hint">PNG or JPG</span>
    <p class="fh-dropzone__error">Use a PNG or a JPG.</p>
  </label>
  <label class="fh-dropzone fh-dropzone--compact" data-tone="sky">
    <input type="file" accept="image/*" disabled>
    <span class="fh-dropzone__title">Print file locked</span>
    <span class="fh-dropzone__hint">PNG or JPG</span>
  </label>
</div>
```

### Harmony & overlays

One root colour in, a balanced family out. Set `--fh-root` on any element and Firehorse derives tints, shades and harmonies in OKLCH, so the steps look even on every hue. Overlays paint a layer built from the same family. Pick a root:

```html
          <div class="fh-vcluster fh-vcluster--lg">
            <label class="fh-field"><span>Root colour</span><input type="color" value="#e8590c" data-harmony-root aria-label="Root colour"></label>
            <p class="fh-label">Tints and shades</p>
            <div><div><span style="background:var(--fh-root-shade-3)"></span><code>--fh-root-shade-3</code><small>Shade 3</small></div><div><span style="background:var(--fh-root-shade-2)"></span><code>--fh-root-shade-2</code><small>Shade 2</small></div><div><span style="background:var(--fh-root-shade-1)"></span><code>--fh-root-shade-1</code><small>Shade 1</small></div><div><span style="background:var(--fh-root)"></span><code>--fh-root</code><small>Root</small></div><div><span style="background:var(--fh-root-tint-1)"></span><code>--fh-root-tint-1</code><small>Tint 1</small></div><div><span style="background:var(--fh-root-tint-2)"></span><code>--fh-root-tint-2</code><small>Tint 2</small></div><div><span style="background:var(--fh-root-tint-3)"></span><code>--fh-root-tint-3</code><small>Tint 3</small></div></div>
            <p class="fh-label">Harmony</p>
            <div><div><span style="background:var(--fh-root-analog-1)"></span><code>--fh-root-analog-1</code><small>Analogous −30°</small></div><div><span style="background:var(--fh-root-analog-2)"></span><code>--fh-root-analog-2</code><small>Analogous +30°</small></div><div><span style="background:var(--fh-root-complement)"></span><code>--fh-root-complement</code><small>Complement</small></div><div><span style="background:var(--fh-root-split-1)"></span><code>--fh-root-split-1</code><small>Split 150°</small></div><div><span style="background:var(--fh-root-split-2)"></span><code>--fh-root-split-2</code><small>Split 210°</small></div><div><span style="background:var(--fh-root-triad-1)"></span><code>--fh-root-triad-1</code><small>Triad 120°</small></div><div><span style="background:var(--fh-root-triad-2)"></span><code>--fh-root-triad-2</code><small>Triad 240°</small></div><div><span style="background:var(--fh-root-muted)"></span><code>--fh-root-muted</code><small>Muted</small></div></div>
            <p class="fh-label">Overlays · <code>data-fh-overlay</code></p>
            <div class="fh-grid" style="--fh-grid-min: 12rem; --fh-grid-max-cols: 4">
              <article class="fh-card" data-fh-overlay="wash"><p class="fh-card__meta">wash</p><h4 class="fh-card__title">Flat and quiet</h4></article>
              <article class="fh-card" data-fh-overlay="glow"><p class="fh-card__meta">glow</p><h4 class="fh-card__title">Radial bloom</h4></article>
              <article class="fh-card" data-fh-overlay="aurora"><p class="fh-card__meta">aurora</p><h4 class="fh-card__title">Conic sweep</h4></article>
              <figure class="fh-card" data-fh-overlay="duotone"><img src="/img/backdrop/firehorse-horse.webp" alt="" loading="lazy"><figcaption class="fh-card__meta">duotone</figcaption></figure>
```

### MCP server

Phase 1 free guide tools over stdio: list and search the Index, fetch markup and tokens, read the agent rules, compose a page. No network. Point Claude Code, Claude Desktop or Cursor at `npx -y firehorse-mcp`; npx fetches the firehorse-mcp package the first time.

```html
<figure class="fh-window">
  <div class="fh-window__bar"><span>mcp.json</span><button class="fh-button fh-button--ghost" type="button" data-copy="#mcp-config">Copy</button></div>
  <div class="fh-window__body"><pre id="mcp-config"><code>{
  "mcpServers": {
    "firehorse": {
      "command": "npx",
      "args": ["-y", "firehorse-mcp"]
    }
  }
}</code></pre></div>
</figure>
```

