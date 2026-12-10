# EYE · Eyebrow pill

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/actions/eyebrow-pill/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

The Doppler pill as a full component: a dot and a short label that sit above a heading. Combine a shape, a line and any of the parts. Every variant takes the tone from `data-tone`.

States, on its page at `#state-<key>` with sub-ID `EYE.<key>`: `default`, `hover` (`:hover`), `current` (`[aria-current]` or `[data-state="now"]`).

Layer: segment.

Classes: `fh-eyebrow-pill` `fh-badge` `fh-badge--dot` `fh-badge--live` `fh-eyebrow-pill--tone` `fh-eyebrow-pill--lg` `fh-eyebrow-pill--etched` `fh-eyebrow-pill--dotted` `fh-eyebrow-pill--double` `fh-badge--square` `fh-eyebrow-pill--rounded` `fh-eyebrow-pill--sharp` `fh-badge--diamond` `fh-eyebrow-pill--oval` `fh-eyebrow-pill--tab` `fh-eyebrow-pill--solid` `fh-badge--blink` `fh-eyebrow-pill--gradient` `fh-eyebrow-pill--glass` `fh-badge--ring` `fh-eyebrow-pill--ghost` `fh-eyebrow-pill--bracket` `fh-badge--bar` `fh-eyebrow-pill--underline` `fh-eyebrow-pill__index` `fh-eyebrow-pill__seg` `fh-eyebrow-pill__count` `fh-eyebrow-pill--filled-end` `fh-eyebrow-pill--sentence` `fh-avatar` `fh-avatar--circle` `fh-eyebrow-pill__action` `fh-badge--key`

## EYE-1 · Lines

.fh-eyebrow-pill · --tone · --lg · --etched · --dotted · --double

### EYE-1.1 · Solid line

```html
<p class="fh-eyebrow-pill" data-tone="sky" data-fh="EYE-1.1"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Solid line</p>
```

### EYE-1.2 · Tone tinted

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--tone" data-tone="violet" data-fh="EYE-1.2"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Tone tinted</p>
```

### EYE-1.3 · Large

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--lg" data-tone="accent" data-fh="EYE-1.3"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Large</p>
```

### EYE-1.4 · Large, toned

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--lg fh-eyebrow-pill--tone" data-tone="amber" data-fh="EYE-1.4"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Large, toned</p>
```

### EYE-1.5 · Etched line

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--etched" data-tone="teal" data-fh="EYE-1.5"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Etched line</p>
```

### EYE-1.6 · Dotted line

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--dotted" data-tone="lime" data-fh="EYE-1.6"><span class="fh-badge fh-badge--dot"></span>Dotted line</p>
```

### EYE-1.7 · Double line

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--double" data-tone="amber" data-fh="EYE-1.7"><span class="fh-badge fh-badge--dot fh-badge--square"></span>Double line</p>
```

## EYE-2 · Shapes

--rounded · --sharp · --oval · --tab

### EYE-2.1 · Rounded

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--rounded" data-tone="orange" data-fh="EYE-2.1"><span class="fh-badge fh-badge--dot"></span>Rounded</p>
```

### EYE-2.2 · Sharp

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--sharp fh-eyebrow-pill--etched" data-tone="rose" data-fh="EYE-2.2"><span class="fh-badge fh-badge--dot fh-badge--diamond"></span>Sharp</p>
```

### EYE-2.3 · Oval

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--oval fh-eyebrow-pill--etched" data-tone="fuchsia" data-fh="EYE-2.3"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Oval</p>
```

### EYE-2.4 · Tab

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--tab fh-eyebrow-pill--etched" data-tone="sky" data-fh="EYE-2.4"><span class="fh-badge fh-badge--dot"></span>Tab</p>
```

## EYE-3 · Fills

--solid · --gradient · --glass · --ghost

### EYE-3.1 · Solid tone

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--solid" data-tone="sky" data-fh="EYE-3.1"><span class="fh-badge fh-badge--dot fh-badge--blink"></span>Solid tone</p>
```

### EYE-3.2 · Gradient sweep

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--gradient" data-tone="fuchsia" data-fh="EYE-3.2"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Gradient sweep</p>
```

### EYE-3.3 · Glass

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--glass" data-tone="teal" data-fh="EYE-3.3"><span class="fh-badge fh-badge--dot fh-badge--ring"></span>Glass</p>
```

### EYE-3.4 · Ghost

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--ghost" data-tone="lime" data-fh="EYE-3.4"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Ghost</p>
```

## EYE-4 · Edges

--bracket · --underline

### EYE-4.1 · Bracketed

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--bracket" data-tone="amber" data-fh="EYE-4.1"><span class="fh-badge fh-badge--dot fh-badge--bar"></span>Bracketed</p>
```

### EYE-4.2 · Underline

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--underline" data-tone="orange" data-fh="EYE-4.2"><span class="fh-badge fh-badge--dot"></span>Underline</p>
```

## EYE-5 · Parts

__index · __seg · __count · --filled-end

### EYE-5.1 · Indexed

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--etched" data-tone="teal" data-fh="EYE-5.1"><span class="fh-eyebrow-pill__index">02</span>Indexed section</p>
```

### EYE-5.2 · Segmented

```html
<p class="fh-eyebrow-pill" data-tone="orange" data-fh="EYE-5.2"><span class="fh-badge fh-badge--dot fh-badge--live"></span><span class="fh-eyebrow-pill__seg">Automation</span><span class="fh-eyebrow-pill__seg"><strong>4 services</strong></span></p>
```

### EYE-5.3 · Counted

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--rounded" data-tone="rose" data-fh="EYE-5.3"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Open roles <span class="fh-eyebrow-pill__count">3</span></p>
```

### EYE-5.4 · Filled end

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--filled-end" data-tone="orange" data-fh="EYE-5.4"><span class="fh-badge fh-badge--dot"></span><span class="fh-eyebrow-pill__seg">Automation</span><span class="fh-eyebrow-pill__seg"><strong>4 services</strong></span></p>
```

## EYE-6 · Sentences

--sentence · __action · .fh-badge--key

### EYE-6.1 · Accepting · action

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--sentence" data-tone="live" data-fh="EYE-6.1"><span class="fh-badge fh-badge--dot fh-badge--live"></span><span>Now accepting proposals · <strong>Book a call</strong></span></p>
```

### EYE-6.2 · Agent · avatar

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--sentence" data-tone="sky" data-fh="EYE-6.2"><span class="fh-avatar fh-avatar--circle" data-fh="AVT"><img src="img/avatars/reginald.webp" alt></span><span>Reginald is online</span><a class="fh-eyebrow-pill__action" href="#c-eyebrow">Talk</a></p>
```

### EYE-6.3 · Search · shortcut

```html
<p class="fh-eyebrow-pill fh-eyebrow-pill--etched fh-eyebrow-pill--sentence" data-tone="neutral" data-fh="EYE-6.3"><span>Search the docs</span><kbd class="fh-badge fh-badge--key">⌘K</kbd></p>
```
