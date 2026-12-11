# TIL · Tiles

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/content/tiles/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Open tiles on one ruled grid: a solid icon block in the tile's tone, a numbered mono eyebrow, a large title and a muted note, the arrow top right. Index tiles go somewhere; launch tiles do something. A tile that picks one is an Option (OPT, on the Forms page).

States, on its page at `#state-<key>` with sub-ID `TIL.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`).

Layer: composite. Slots: `media` `items` `key` `stage` `title` `eyebrow` `note` `link`.

Classes: `fh-tiles` `fh-tiles--lg` `fh-tile` `fh-tile__cube` `fh-icon` `fh-tile__eyebrow` `fh-tile__title` `fh-tile__note` `fh-tile__go` `fh-tile--row` `fh-tiles--launch` `fh-tile--compact` `fh-tile--command`

## TIL-1 · Index tiles

### TIL-1.1 · Index tile

```html
<ul class="fh-tiles fh-tiles--lg" data-fh="TIL-1.1">
  <li><a class="fh-tile" href="#c-tiles" data-tone="teal" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--book-open" aria-hidden="true"></i></span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">01 · Guide</small><b class="fh-tile__title" data-fh-slot="title">Guidelines</b><span class="fh-tile__note" data-fh-slot="note">The rules every Rascode design system follows.</span><i class="fh-icon fh-icon--arrow-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></a></li>
  <li><a class="fh-tile" href="#c-tiles" data-tone="violet" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--layers" aria-hidden="true"></i></span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">02 · 6 families</small><b class="fh-tile__title" data-fh-slot="title">Foundations</b><span class="fh-tile__note" data-fh-slot="note">Tones, type, space, radius and every token.</span><i class="fh-icon fh-icon--arrow-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></a></li>
  <li><a class="fh-tile" href="#c-tiles" data-tone="rose" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--layout-grid" aria-hidden="true"></i></span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">03 · 4 families</small><b class="fh-tile__title" data-fh-slot="title">Layout</b><span class="fh-tile__note" data-fh-slot="note">The frame, container queries and the auto grid.</span><i class="fh-icon fh-icon--arrow-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></a></li>
</ul>
```

### TIL-1.2 · Row

```html
<ul class="fh-tiles" style="--fh-tiles-min: 16rem" data-fh="TIL-1.2">
  <li><a class="fh-tile fh-tile--row" href="#c-tiles" data-tone="neutral" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--book-open" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Guidelines</b><span class="fh-tile__note" data-fh-slot="note">How to use it well</span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">01</small><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></a></li>
  <li><a class="fh-tile fh-tile--row" href="#c-tiles" data-tone="accent" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--box" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Components</b><span class="fh-tile__note" data-fh-slot="note">Every fh-* part</span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">02</small><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></a></li>
  <li><a class="fh-tile fh-tile--row" href="#c-tiles" data-tone="teal" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--pen-line" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Forms</b><span class="fh-tile__note" data-fh-slot="note">Inputs and flows</span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">03</small><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></a></li>
</ul>
```

## TIL-2 · Launch tiles

### TIL-2.1 · Launch tile

```html
<div class="fh-tiles fh-tiles--launch" data-fh="TIL-2.1">
  <button class="fh-tile" type="button" data-tone="violet" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--sparkles" aria-hidden="true"></i></span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">01</small><b class="fh-tile__title" data-fh-slot="title">Claude</b><span class="fh-tile__note" data-fh-slot="note">Anthropic</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
  <button class="fh-tile" type="button" data-tone="fuchsia" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--bot" aria-hidden="true"></i></span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">02</small><b class="fh-tile__title" data-fh-slot="title">ChatGPT</b><span class="fh-tile__note" data-fh-slot="note">OpenAI</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
  <button class="fh-tile" type="button" data-tone="neutral" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--terminal" aria-hidden="true"></i></span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">03</small><b class="fh-tile__title" data-fh-slot="title">Cursor</b><span class="fh-tile__note" data-fh-slot="note">Agent in your editor</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
  <button class="fh-tile" type="button" data-tone="lime" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--heart" aria-hidden="true"></i></span><small class="fh-tile__eyebrow" data-fh-slot="eyebrow">04</small><b class="fh-tile__title" data-fh-slot="title">Lovable</b><span class="fh-tile__note" data-fh-slot="note">Builds the app</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
</div>
```

### TIL-2.2 · Compact

```html
<div class="fh-tiles fh-tiles--launch" data-fh="TIL-2.2">
  <button class="fh-tile fh-tile--compact" type="button" data-tone="violet" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--sparkles" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Claude</b><span class="fh-tile__note" data-fh-slot="note">Anthropic</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
  <button class="fh-tile fh-tile--compact" type="button" data-tone="teal" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--bot" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">ChatGPT</b><span class="fh-tile__note" data-fh-slot="note">OpenAI</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
  <button class="fh-tile fh-tile--compact" type="button" data-tone="rose" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--heart" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Lovable</b><span class="fh-tile__note" data-fh-slot="note">Builds the app</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
  <button class="fh-tile fh-tile--compact" type="button" data-tone="sky" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--search" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Perplexity</b><span class="fh-tile__note" data-fh-slot="note">Research the brief</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
</div>
```

### TIL-2.3 · Command

```html
<div class="fh-tiles fh-tiles--launch" style="--fh-tiles-min: 12rem" data-fh="TIL-2.3">
  <button class="fh-tile fh-tile--command" type="button" data-tone="violet" data-fh="TIL" data-fh-slot="items"><b class="fh-tile__title" data-fh-slot="title">Claude Code</b><code>claude "…"</code><i class="fh-icon fh-icon--copy fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
  <button class="fh-tile fh-tile--command" type="button" data-tone="teal" data-fh="TIL" data-fh-slot="items"><b class="fh-tile__title" data-fh-slot="title">Codex CLI</b><code>codex "…"</code><i class="fh-icon fh-icon--copy fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
  <button class="fh-tile fh-tile--command" type="button" data-tone="sky" data-fh="TIL" data-fh-slot="items"><b class="fh-tile__title" data-fh-slot="title">Gemini CLI</b><code>gemini -p "…"</code><i class="fh-icon fh-icon--copy fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button>
</div>
```
