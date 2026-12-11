# Firehorse — agent contract

> Firehorse is a dark-first, container-native CSS design system (v1.0.0-beta.5, MIT).
> For the design itself (colors, type, layout, shapes, motion, voice and every rule,
> with the token values), read [`DESIGN.md`](../DESIGN.md) in Google's DESIGN.md format.
> Read this file before writing any markup or CSS with it. Then look up what you
> build in [`index.md`](index.md) (one row per component family, with its ID) and
> read only that family's file, [`families/<id>.md`](families/chp.md), for its
> markup. Shared markup (page skeleton, class index) is in
> [`components.md`](components.md). Every token is in
> [`tokens.json`](https://firehorse.design/tokens.json) (W3C Design Tokens format 2025.10; the CSS variable is
> `$extensions["design.firehorse"].var`), with light, density and the lever presets in
> [`tokens.resolver.json`](https://firehorse.design/tokens.resolver.json).

kind: system-index · version: 1.0.0-beta.5 · package: `firehorse`
home: https://firehorse.design · source: https://github.com/rascode/firehorse

## Install

Pin the version. The CDN link carries an integrity hash, so the browser loads this exact file or nothing:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/firehorse@1.0.0-beta.5/dist/firehorse.min.css" integrity="sha384-lHFHIEFC/8Kc/5X+aKlWr7rKdWY7BrlT93UmJkFiiq80Qp1yRMMRUzzvqaYPsGXS" crossorigin="anonymous">
```

From npm (betas install from the `next` tag):

```sh
npm i firehorse@next
```

```js
import "firehorse";                      // dist/firehorse.css (modern browsers)
import "firehorse/compat.css";           // lowers nesting + light-dark() for 2022–23 browsers
import "firehorse/themes.css";           // every built-in theme (Mustang, Friesian, Akhal-Teke)
import "firehorse/themes/friesian.css";  // or just the one you use
import "firehorse/tokens.css";           // or one sheet per area: tokens first, then what you need
import "firehorse/components/forms.css";
```

Optional packages beside it: `firehorse-js` (behavior: data tables, folds, menus), `firehorse-react`,
`firehorse-tokens` (tokens and the resolver as data), `firehorse-data` (semantic types and display rules),
`firehorse-cli` (`npx firehorse-cli check page.html`) and `firehorse-mcp` (`npx -y firehorse-mcp`, the agent server).

Browser floor for the default build: Chrome/Edge 123, Firefox 128, Safari 17.5.

## Mental model

1. **Frame → slot → component.** Pages, sections, headers and footers are frames
   (`.fh-page`, `.fh-section`, `.fh-frame`): a grid with named `full` and
   `content` column lines. Every direct child of a frame is a *slot* that sits in
   `content` and is a query container. Components respond to the slot's width.
2. **Tokens in three tiers.** Primitives (`--fh-gray-950`) → semantic roles
   (`--fh-color-canvas`) → component knobs (`--fh-button-bg`). Components only
   read semantic tokens.
3. **Tones carry category color.** Put `data-tone="sky|teal|lime|amber|orange|rose|fuchsia|violet|accent|neutral"`
   on any element. Everything inside that reads `var(--fh-tone)` follows.
4. **Schemes come from `light-dark()`.** Default is dark.
   `data-fh-scheme="light|dark|auto"` flips any subtree.
5. **Layers.** `fh.reset < fh.tokens < fh.base < fh.layout < fh.components < fh.patterns < fh.themes < fh.utilities`.
   Unlayered author CSS beats all of them.

## Priority order when making a decision

1. Accessibility and keyboard behavior
2. An existing `fh-*` component or design pattern (see index.md, then its family file)
3. Layout primitives (`fh-vcluster`, `fh-hcluster`, `fh-grid`, `fh-split`)
4. Semantic tokens
5. New CSS (last resort, and only with tokens)

## Page skeleton

```html
<head>
  …
  <!-- Required: the design system this page is built on (audits and agents read it). -->
  <meta name="design-system" content="firehorse@1.0.0-beta.5">
  <link rel="design-system" href="https://firehorse.design/index.json">
</head>
<body>
  <a class="fh-skip" href="#main">Skip to content</a>
  <div class="fh-page">
    <header class="fh-header fh-frame">…</header>
    <main id="main" class="fh-main">
      <section class="fh-section fh-section--hero">…</section>
      <section class="fh-section fh-section--ruled">…</section>
    </main>
    <footer class="fh-footer fh-frame">…</footer>
  </div>
</body>
```

Put inline content inside a slot wrapper (`fh-vcluster`, `fh-hero`, `fh-grid`),
not directly as a section's child: direct children of a frame stretch to the
full content width.

Vertical rhythm comes from `fh-vcluster` (a flex column with `gap`), never from
margins on components: components reset their own margins. A lead eyebrow
pill or chip followed by content goes in an `fh-vcluster`, so side-by-side panes
(e.g. two `fh-etched-split__pane`s) put their first line of content at the
same height.

## MUST

1. **fh-classes-only** — Style with `fh-*` classes and `data-*` attributes from
   the family files and components.md. Do not invent component class names.
2. **tokens-only** — Colors, spacing, radius, type and motion come from
   `--fh-*` tokens. Never write a hex, `rgb()` or a raw pixel spacing value in
   product CSS.
3. **container-not-viewport** — Never use `@media (min-width…)` or
   `(max-width…)` for layout. Use the frame, the primitives, and `@container`.
   Viewport media queries are only for `prefers-*`, `pointer`, `forced-colors`
   and `print`.
4. **one-accent** — At most one filled accent (`fh-button` with `data-tone="accent"`, ember) per
   view. Primary CTAs are `fh-button` (ink fill, 3px radius, mono caps).
5. **etch-not-boxes** — Separate content with dashed etched rules
   (`fh-grid--ruled fh-grid--etched`, `fh-section--ruled`, `fh-etched-split`),
   not filled gray panels.
6. **semantic-html** — Use `<button>` for actions and `<a>` for navigation;
   `<details>` for disclosure; `<dialog>` for modals; `[popover]` for menus.
7. **labels** — Every input has a `<label for>`. Mark required inputs with the
   `required` attribute; the "Required" chip is generated from it.
8. **focus** — Never remove a focus outline without a visible replacement.
9. **motion** — New animation goes inside
   `@media (prefers-reduced-motion: no-preference)`. Content must be visible
   with animation off (use `fh-reveal`, which never hides content).
10. **sentence case** — Body and headings in sentence case. Mono uppercase is for
    chrome only: labels, eyebrows, CTAs, nav. No emoji in UI chrome.
11. **numbers line up** — Prices, stats and table figures use tabular numerals
    (`fh-price`, `fh-stats`, `.fh-num`, `.fh-tabular`).

## NEVER

- `!important` in product CSS (layers make it unnecessary)
- `width: 100vw` / `margin-left: -50vw` breakouts (use `.fh-bleed`)
- Pills as the primary CTA; ember on every button
- Light or cream marketing themes unless the brand theme asks for one
- Purple gradients, glassmorphism, glows, heavy drop shadows on cards
- Content that is invisible until JavaScript runs
- Placeholder text as the only label
- Hard-coded category colors (use `data-tone`)

## The Firehorse Index (IDs)

Every component family, group and variant has a stable ID: three letters for
the family (`CHP` chips, `TIR` pricing tiers, `DTB` datatable), a number for a
group of related variants (`CHP-1` chip kinds), and a dot for a variant in that
group (`CHP-1.3` filled chip with icon). Variants that share the number before
the dot are siblings. Retired IDs forward to their replacement under "Former
IDs" in [index.md](index.md); use the new one. When a person names an
ID, look it up in [index.md](index.md) (or `index.json`) and use that markup
exactly: same classes and structure, new content. Never invent an ID; if one
isn't listed, say so. When you describe what you built, cite the IDs you used.
KC (the Firehorse guide, [kc.md](kc.md)) turns plain descriptions into IDs.

### data-fh: the reference on the page

Every component root you ship carries `data-fh="<ID>"`: the variant when you
know it (`data-fh="EYE-5.2"`, the segmented eyebrow pill), else the group or family (`data-fh="BTN"`, buttons).
The markup in the family files and components.md already has it; keep it when you copy
or adapt a block. Parts (`fh-card__title`), layout primitives (`fh-vcluster`,
`fh-grid`) and utilities need none. Something you had to build that Firehorse
doesn't have gets `data-fh="local:<name>"`, never an invented ID: that marks it
as deliberate custom work and puts it on the list of components to add.

Check a page with `npx firehorse-cli audit <file | folder | url>`. It reports
untagged component roots (and names their ID), tags that disagree with their
classes, retired or unknown IDs, and elements that aren't connected to
Firehorse at all. `--fix` writes the missing tags; `--json` is for you.

## Design patterns (page layouts)

Design patterns are whole page layouts with an ID, like components (named for the parts
of a saddle; Firehorse is the horse, themes are the saddles, design patterns are the trees): `FND` Fender,
`CIN` Cinch, built from blocks such as `PNL` offset panel and `ESP` etched split.
Each has a spec in [patterns.md](patterns.md): what it's built from, what to
**keep** (the fit: never change these), what to **change freely** (theme,
tones, content, the listed knobs) and how it behaves on phones. When a person
names a design pattern, build that composition with its markup and keep every Keep rule.

## Floating bar (dock)

Put a `.fh-dock.fh-frame` right after the hero (inside `main`). It pins under
the header and engages on its own where `scroll-state` queries exist; load the
optional enhancer (`firehorse.js`) for every other browser, for the header CTA
hand-off, and for `data-follow` (the dock takes the tone of the section in
view). Give each `section` a `data-tone` so the dock has something to follow.
Cubes (`.fh-cubes > li > .fh-cube`) walk the tone wheel by 28° per item; chips
(`.fh-chips > .fh-chip`) jump to sections and get `aria-current` from the
enhancer. Use one dock per page. Don't repeat the dock's section chips in the
header: the header carries site destinations, the dock carries the page.
For the dock title use a segmented eyebrow pill whose parts roll with the
section in view (live dot, label, then "NN / total"):
`<p class="fh-eyebrow-pill fh-dock__heading" data-tone="accent"><span class="fh-badge fh-badge--dot fh-badge--live"></span><span class="fh-eyebrow-pill__seg"><span class="fh-rollover" data-fh-rollover="sections" data-fh-default="Name"><span class="fh-rollover__item">Name</span></span></span><span class="fh-eyebrow-pill__seg"><strong><span class="fh-rollover" data-fh-rollover="sections" data-fh-part="index" data-fh-default="v1" aria-hidden="true"><span class="fh-rollover__item">v1</span></span></strong></span></p>`
and give each section `data-fh-label` (and `data-fh-index` for its number).
The pill and its dot take the section's tone.
Number section chips with `fh-chip--indexed` + `<b class="fh-chip__index">NN</b>`
using the section's real number.

## Motion

Firehorse isn't just a site; it is a system, and motion is part of the contract. Anything a
visitor sees move on a Firehorse site is a named piece with an Index ID (MOT, on
https://firehorse.design/motion/). Build motion from these pieces; never write your own
keyframes, milliseconds or curves.
- Tokens: `--fh-duration-instant|fast|base|slow|enter|reveal|intro|scene`, `--fh-ease-out`,
  `--fh-ease-in-out`, `--fh-ease-expo-out`, `--fh-ease-spring`, `--fh-ease-glide`, `--fh-ease-in`,
  `--fh-intro-beat` (150ms), `--fh-stagger` (60ms), `--fh-motion-rise`, `--fh-recede-to`.
- Entrances (MOT-1): `data-fh-enter="rise|drop|fade|scale|blur|fold|draw|wipe|unveil|lift"`.
  Order with `data-fh-step="n"` (n × beat) or `style="--fh-at: 1.1s"`.
- Sequences (MOT-2): `data-fh-intro` on the section that owns the order;
  `data-fh-enter-children` staggers a list. Intros run only once `<html>` has `fh-js` and hold
  until `fh-ready`; put this in `<head>`:
  `<script>(d=>{d.classList.add("fh-js");setTimeout(()=>d.classList.add("fh-ready"),2e3)})(document.documentElement)</script>`
- Scroll-linked (MOT-3, CSS only): `fh-recede` (full-window art steps back, set
  `--fh-recede-range`), `fh-scroll-fade`, `fh-reveal` (+ `--fade|--scale|--left|--right|--blur`)
  or `fh-reveal-children`, `fh-parallax` (`--fh-depth`), `fh-scroll-progress`. Use reveals on a few
  key elements, not every card.
- Choreography (MOT-4, the enhancer): `Firehorse.reveal(change, fromEl)` opens a look change as
  a circle from the control (free); `data-fh-glide="center"` hands a nav from its place to a
  centred pill on scroll (free); `data-fh-lock` rides an element up and locks it on a line
  (`data-fh-lock-to`, `-align`, `-scale`, `-origin`, `="clone"` + `-href` for a logo) (free);
  `data-fh-dock-beside` slides an element beside a lock (Pro). The first lock shares `--fh-lock`.
- Drift (MOT-5, `drift.js`): a photo shows a set share at a time under a soft veil.
  `createDrift(canvas)`, `setPhoto(img, pos, lift, { fit })`, `setStyle("wave|silk|eddy|panels|ripple")`
  (free; `dapple|tides|shutters` are Pro), `setShare(0–1)`.
- Rules: everything under `prefers-reduced-motion: no-preference`; content is never parked
  hidden (no script = visible); transform, opacity, clip and mask only, never layout; one owner
  per sequence; scroll-linked motion runs on the scroll timeline, script only measures; no live
  blur on large or fixed surfaces. Word rolls: `fh-roll` on link and button labels; rollover
  headings: `.fh-rollover`.

## Optional enhancer

`<script type="module" src="…/firehorse.js">` (or `import "firehorse/js"`)
adds: dock engage + header hand-off, tone follow, scroll spy for chips / `.fh-toc`
/ `[data-spy]`, carousel dots and counter where `::scroll-marker` is missing,
dropzone drag state, in-page link scrolling, rollover headings, off-screen
animation pausing, and opt-in wheel smoothing (`<html data-fh-smooth>`; avoid it on
long pages).
Never make content depend on it.

## Themes (decide once)

A theme is every design decision in one attribute: type, color in light and
dark, radius, density, and the avatar, card, card-media, card-content, button, chip and table
styles. Put it on `<html>`:

```html
<html data-fh-theme="friesian">
```

Built in: `mustang` (compact, square avatars, solid cards, zebra tables, slate
and denim), `friesian` (monochrome, square corners, outline cards, underline
chips, spacious, serif display), `akhal-teke` (soft corners, tonal cards, flat
pill buttons, squircle avatars, sand and gold). No attribute = the Firehorse
base; `data-fh-theme="firehorse"` restores the base inside a themed page.
`data-fh-scheme` still picks light or dark inside any theme.

A theme picker is a native select with `data-fh-theme-select`; the enhancer
switches the theme and remembers it (`localStorage["fh-theme"]`):

```html
<select class="fh-select" data-fh-theme-select aria-label="Theme">
  <option value="">Firehorse</option><option value="mustang">Mustang</option>
  <option value="friesian">Friesian</option><option value="akhal-teke">Akhal-Teke</option>
</select>
```

To make a theme, write `themes/<name>.json` (see `src/themes/_template.json`) with
`config`, `color` (`neutral` hue/chroma, `accent`/`accentHover`/`accentText`/`onAccent`
as `{ light, dark }`), `font` and `tokens`, then `npx firehorse-cli theme themes/<name>.json`.
It writes `themes/<name>.css` and fails if text or accent drops below AA. Never
hand-edit a generated theme CSS file.

The `data-fh-*` presets still work as local overrides of the theme on one
section: `<section data-fh-card="solid">`. Use them sparingly; prefer a theme.

## Theming a brand (hand-written layer)

For a brand layer on top of a theme (fonts, a token or two), create
`themes/<brand>.css`, load it after the core and themes, and only re-point tokens.
Every color a theme sets must be a `light-dark(<on light>, <on dark>)` pair, so
the brand works in both schemes:

```css
@layer fh.themes {
  [data-fh-theme="brand"] {
    --fh-font-sans: "Brand Sans", system-ui, sans-serif;
    --fh-color-accent: light-dark(#1d4ed8, #60a5fa);
    --fh-button-radius: var(--fh-radius-md);
  }
}
```

Public component knobs: `--fh-button-bg`, `--fh-button-fg`, `--fh-button-border`,
`--fh-button-radius`, `--fh-button-font`, `--fh-card-radius`, `--fh-dialog-size`,
`--fh-badge-dot`, `--fh-gap`, `--fh-grid-min`, `--fh-grid-max-cols`, `--fh-split`,
`--fh-align`, `--fh-justify`, `--fh-measure-max`, `--fh-ratio`, `--fh-reel-item`,
`--fh-action-color`.

## Structured data (Schema.org)

Read `agent/schema.md`. In short: put `data-schema` on components that hold
real content (`breadcrumb`, `faq`, `offers`, `service`, `review`, `howto`,
`person`, `article`), hand-write one `Organization` with an `@id` in
`<head>`, then run `npx firehorse-cli schema <file.html> --write`. Never mark
demo or sample content, never invent reviews or ratings, and never
hand-edit the generated `#fh-schema` block.

## Surfaces and adaptive color

Text and tone tokens are computed from `--fh-color-bg`. To paint a section,
set the color and add `data-fh-surface`; never hand-pick text colors for it:
`<section data-fh-surface style="--fh-color-bg: #f3ede2">`. Presets:
`data-fh-surface="raised|sunken|chrome|inverse|tone|tone-solid"`.

## Optional modules

- Icons: `firehorse/icons.css`, then `<i class="fh-icon fh-icon--name" aria-hidden="true">`.
  Inside a chip the icon replaces the dot. Tiles: `fh-icon-tile`, `fh-icon-tile--solid`.
- Datatable: `firehorse/datatable` renders `fh-dt` from `{ fields, rows }`.
  Field types: text, long, number, currency, percent, progress, select, status, multi,
  tags, date, check, rating, user, users, url, email, phone, link, attachment, formula,
  sparkline; add more with `FirehorseTable.defineType`. Listen for `fh:row-open` to
  show a record in `fh-dialog fh-dialog--float fh-detail`.
- Audio: `fh-player` (wrap a real `<audio controls>`; it stays as the no-JS fallback),
  `fh-play` (+ `--sm|--lg|--solid`, `aria-pressed` = playing), `fh-wave` (`data-peaks`,
  `data-fh-wave-style="mirror|bottom|line"`), `fh-scrub`, `fh-volume`, `fh-audio-btn`,
  `fh-eq`, `fh-tracks` + `fh-track`, `fh-captions`, `fh-line-reel`, `fh-mixer` + `fh-channel`,
  `fh-meter-level`, `fh-params` + `fh-param`, `fh-stages`. Load `firehorse/audio`
  to wire them; it sets `--p` (progress) and `--level` (live level). Use `data-fh-play`,
  `data-fh-wave`, `data-fh-time`, `data-fh-duration`, `data-fh-volume`, `data-fh-mute`,
  `data-fh-loop`, `data-fh-skip="10"`, `data-fh-speed`, `data-fh-playlist="#player"`,
  `data-fh-captions="#player"`, `data-fh-reel="#player"`, `data-fh-mixer`.
- Cubes: `fh-cube` (+ `--sm|--lg|--xl|--outline`, an `fh-icon` inside works) in `fh-cubes`.
  Cube cards (CUB-2): `fh-cube-card` (+ `--stack`, `__text`, a Stat change `fh-stat__change[data-trend=up|down|flat]`) in
  `fh-cube-cards` (+ `--strip`, with Outline cubes); one `data-fh-size` on the card or group sets the cube, title and note; a toned group walks the hue by +28° per item.
- Floating bar: put the section chips in `.fh-dock__bar > .fh-chips` (use `fh-chip--indexed` with the
  real chapter number) and add `<p class="fh-dock__section" data-fh-dock-section></p>` before
  `.fh-dock__title`; on narrow widths it becomes the live section title.
- Chips: `fh-chip--solid`, `fh-chip--tone`, `fh-chip--underline`, `fh-chip--indexed`
  (or `fh-chips--indexed` on the group).
- Menus: `fh-burger` (+ `--arrow|--spin|--squeeze|--minus|--plus|--dots|--label`),
  `fh-overlay-nav` (popover), `fh-command` (dialog, `data-hotkey` for ⌘K), `fh-menu`
  with `fh-menu__label`, `<kbd>`, `role="menuitemcheckbox"`, `fh-menu__danger`, `fh-tabbar`.
- Commerce: `fh-product` (set `data-tone` per product; inside `fh-product-grid`), `fh-price`, `fh-swatches`, `fh-sizes`, `fh-qty`, `fh-gallery`,
  `fh-pdp`, `fh-line-item(s)`, `fh-ship-meter`, `fh-summary`, `fh-choice-card(s)`,
  `fh-paycard` (+ inputs with `data-paycard="number|name|expiry|cvc"`), `fh-card-field`,
  `fh-express`, `fh-or`, `fh-checkout`, `fh-trust`, `fh-review-bars`, `fh-confirm`.
  Payment inputs always carry the right `autocomplete` (`cc-number`, `cc-exp`, `cc-csc`).
  Stores use the normal Firehorse look; restyle them with a theme (or `data-fh-card` on the section), not a separate store stylesheet.

## When to ask the human

Only for: the product name, real copy, prices, legal claims, licensed images
or logos, and which tone maps to which product category. Decide layout and
chrome yourself from these rules.

## Self-check before you finish

- [ ] Check the draft before you commit it: the MCP tool `check` (send `html`, `css` or both) or
      `npx firehorse-cli check <file.html | file.css>`. It runs the RIIG rules, class conformance and the
      Index audit, and gives each finding its exact fix. Apply them until it reports 0 errors.
- [ ] No hex / rgb / px spacing in your CSS
- [ ] No viewport-width media queries
- [ ] Every class is `fh-*` (or your own app-prefixed class with token-only values)
- [ ] `<head>` declares the design system (`<meta name="design-system">` and `<link rel="design-system">`)
- [ ] Every component root has `data-fh`; custom blocks are `data-fh="local:<name>"`; `npx firehorse-cli audit` is clean
- [ ] One accent per view
- [ ] Narrow the container to ~320px: nothing overflows
- [ ] Tab through: every control shows focus
- [ ] `npx firehorse-cli schema <file.html>` passes (real content marked with `data-schema`, nothing invented)
