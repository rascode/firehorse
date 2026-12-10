# BTN · Button

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/segments/button/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

One button on the size scale's control rail. Four styles: Solid (the default, the text colour as the fill), `--soft` (the one gray), `--etched` (a frost inside the dashed etch) and `--ghost`. Three shapes: the flat 3px rect, `--pill` and `--icon` (with `--pill`, a disc). `data-tone` colours any style, held legible on light and dark. Size is `data-fh-size` on the button or any ancestor, XS to XL; there are no size classes. Busy, disabled and pressed are states. A `fh-button__menu` glyph makes it the menu button: three bars that cross while open.

States, on its page at `#state-<key>` with sub-ID `BTN.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `pressed` (`:active` or `[aria-pressed="true"]`), `disabled` (`:disabled` or `[disabled]` or `[aria-disabled="true"]`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`), `loading` (`[aria-busy="true"]` or `[data-state="loading"]`).

Layer: segment.

Classes: `fh-button` `fh-roll` `fh-button--etched` `fh-button--ghost` `fh-button--soft` `fh-button--icon` `fh-button--pill` `fh-icon` `fh-button__menu` `fh-button__label`

## BTN-1 · Solid

### BTN-1.1 · Solid

```html
<a class="fh-button" href="#c-button" data-fh="BTN-1.1"><span class="fh-roll">Discuss a project</span></a>
```

### BTN-1.2 · Solid, toned

```html
<a class="fh-button" href="#c-button" data-tone="sky" data-fh="BTN-1.2">Start a trial</a>
```

### BTN-1.3 · Large

```html
<a class="fh-button" data-fh-size="lg" href="#c-button" data-fh="BTN-1.3">Discuss a project</a>
```

### BTN-1.4 · Large, toned

```html
<a class="fh-button" data-fh-size="lg" href="#c-button" data-tone="sky" data-fh="BTN-1.4">Start a trial</a>
```

### BTN-1.5 · Small

```html
<button class="fh-button" data-fh-size="sm" type="button" data-fh="BTN-1.5">Log</button>
```

### BTN-1.6 · Accent

```html
<button class="fh-button" data-tone="accent" type="button" data-fh="BTN-1.6">Book the call</button>
```

### BTN-1.7 · Extra large

```html
<a class="fh-button" data-fh-size="xl" href="#c-button" data-fh="BTN-1.7">Get Firehorse</a>
```

## BTN-2 · Quiet

### BTN-2.1 · Etched

```html
<button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1">Cancel</button>
```

### BTN-2.2 · Ghost

```html
<button class="fh-button fh-button--ghost" type="button" data-fh="BTN-2.2">Skip</button>
```

### BTN-2.3 · Soft

```html
<button class="fh-button fh-button--soft" type="button" data-fh="BTN-2.3">Save draft</button>
```

### BTN-2.4 · Soft, toned

```html
<button class="fh-button fh-button--soft" type="button" data-tone="lime" data-fh="BTN-2.4">Approve</button>
```

### BTN-2.5 · Etched, toned

```html
<button class="fh-button fh-button--etched" type="button" data-tone="violet" data-fh="BTN-2.5">Preview</button>
```

### BTN-2.6 · Ghost, toned

```html
<button class="fh-button fh-button--ghost" type="button" data-tone="danger" data-fh="BTN-2.6">Delete</button>
```

## BTN-3 · States

### BTN-3.1 · Busy

```html
<button class="fh-button" type="button" aria-busy="true" data-fh="BTN-3.1">Saving</button>
```

### BTN-3.2 · Disabled

```html
<button class="fh-button" type="button" disabled data-fh="BTN-3.2">Disabled</button>
```

### BTN-3.3 · Pressed

```html
<button class="fh-button fh-button--soft" type="button" aria-pressed="true" data-fh="BTN-3.3">Following</button>
```

## BTN-4 · Icon

### BTN-4.1 · Disc

```html
<button class="fh-button fh-button--icon fh-button--pill" type="button" aria-label="Typeface" data-fh="BTN-4.1"><i class="fh-icon fh-icon--type" aria-hidden="true"></i></button>
```

### BTN-4.2 · Disc, tone

```html
<button class="fh-button fh-button--icon fh-button--pill" type="button" data-tone="accent" aria-label="Theme colour" data-fh="BTN-4.2"><i class="fh-icon fh-icon--palette" aria-hidden="true"></i></button>
```

### BTN-4.3 · Icon, ghost

```html
<button class="fh-button fh-button--ghost fh-button--icon" type="button" aria-label="Copy link" data-fh="BTN-4.3"><i class="fh-icon fh-icon--copy" aria-hidden="true"></i></button>
```

### BTN-4.4 · Icon, etched

```html
<button class="fh-button fh-button--etched fh-button--icon" type="button" aria-label="Search" data-fh="BTN-4.4"><i class="fh-icon fh-icon--search" aria-hidden="true"></i></button>
```

## BTN-5 · Pill

### BTN-5.1 · Etched pill

```html
<button class="fh-button fh-button--etched fh-button--pill" type="button" data-fh="BTN-5.1">Send to an agent</button>
```

### BTN-5.2 · Solid pill

```html
<a class="fh-button fh-button--pill" href="#c-button" data-fh="BTN-5.2">Get Firehorse</a>
```

## BTN-6 · Menu

### BTN-6.1 · Menu

```html
<button class="fh-button fh-button--ghost fh-button--icon" type="button" aria-label="Menu" aria-expanded="false" data-toggle data-fh="BTN-6.1"><span class="fh-button__menu" aria-hidden="true"></span></button>
```

### BTN-6.2 · Menu with label

```html
<button class="fh-button fh-button--etched fh-button--pill" type="button" aria-expanded="false" aria-label="Menu" data-toggle data-fh="BTN-6.2"><span class="fh-button__menu" aria-hidden="true"></span><span class="fh-button__label" data-closed="Menu" data-open="Close"></span></button>
```

### BTN-6.3 · Back arrow

```html
<button class="fh-button fh-button--etched fh-button--icon fh-button--pill" type="button" aria-label="Menu" aria-expanded="false" data-fh-morph="arrow" data-toggle data-fh="BTN-6.3"><span class="fh-button__menu" aria-hidden="true"></span></button>
```

### BTN-6.4 · Etched menu

```html
<button class="fh-button fh-button--etched fh-button--icon fh-button--pill" type="button" aria-label="Menu" aria-expanded="false" data-toggle data-fh="BTN-6.4"><span class="fh-button__menu" aria-hidden="true"></span></button>
```

### BTN-6.5 · Soft menu

```html
<button class="fh-button fh-button--soft fh-button--icon" type="button" aria-label="Menu" aria-expanded="false" data-toggle data-fh="BTN-6.5"><span class="fh-button__menu" aria-hidden="true"></span></button>
```
