# CHP · Chips

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/segments/chip/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Chips filter or jump; the selected one fills with its tone. Icons replace the dot. Every variant takes the tone from `data-tone`. For the status of a record use `data-status` instead (merged, running, queued, failed, archived): the tone follows the value. A chip is for status, and sits only in a record's head, a collapsed section's summary and once per row; counts are an `fh-badge--count` and metadata words an `fh-badge--label`; inline status text is an `fh-status`.

States, on its page at `#state-<key>` with sub-ID `CHP.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `pressed` (`:active` or `[aria-pressed="true"]`), `checked` (`:checked` or `[aria-checked="true"]` or `[data-state="checked"]`), `current` (`[aria-current]` or `[data-state="now"]`).

Layer: segment.

Classes: `fh-chips` `fh-chips--wrap` `fh-chip` `fh-chips--track` `fh-chip--solid` `fh-icon` `fh-chip--tone` `fh-chip--plain` `fh-chip--underline` `fh-chip--indexed` `fh-chip__index` `fh-chips--indexed` `fh-chip__remove` `fh-chip-card` `fh-chip-card__block` `fh-chip-card__text` `fh-chip-cards` `fh-chip--sm`

## CHP-1 · Kinds

### CHP-1.1 · Filter

```html
<div class="fh-chips fh-chips--wrap" data-fh="CHP-1.1">
  <a class="fh-chip" data-tone="sky" href="#c-chips" aria-current="true" data-fh="CHP">Agents</a>
  <a class="fh-chip" data-tone="teal" href="#c-chips" data-fh="CHP">Data</a>
  <a class="fh-chip" data-tone="orange" href="#c-chips" data-fh="CHP">Automation</a>
  <a class="fh-chip" data-tone="fuchsia" href="#c-chips" data-fh="CHP">AI</a>
</div>
```

### CHP-1.2 · Choice

```html
<div class="fh-chips fh-chips--track" role="group" aria-label="Contact task" data-fh="CHP-1.2">
  <label class="fh-chip" data-tone="lime" data-fh="CHP"><input type="radio" name="task" checked> Start a project</label>
  <label class="fh-chip" data-tone="sky" data-fh="CHP"><input type="radio" name="task"> Book a call</label>
  <label class="fh-chip" data-tone="rose" data-fh="CHP"><input type="radio" name="task"> Support</label>
</div>
```

### CHP-1.3 · Fill

```html
<div class="fh-chips fh-chips--wrap" data-fh="CHP-1.3">
  <span class="fh-chip fh-chip--solid" data-tone="sky" data-fh="CHP"><i class="fh-icon fh-icon--bot" aria-hidden="true"></i>Solid tone</span>
  <span class="fh-chip fh-chip--tone" data-tone="orange" data-fh="CHP"><i class="fh-icon fh-icon--workflow" aria-hidden="true"></i>Soft tone</span>
  <span class="fh-chip fh-chip--plain" data-fh="CHP">Plain</span>
</div>
```

### CHP-1.4 · Tabs

```html
<div class="fh-chips fh-chips--wrap" data-fh="CHP-1.4">
  <a class="fh-chip fh-chip--underline" data-tone="lime" href="#c-chips" aria-current="true" data-fh="CHP">Overview</a>
  <a class="fh-chip fh-chip--underline" data-tone="lime" href="#c-chips" data-fh="CHP">Pricing</a>
  <a class="fh-chip fh-chip--underline" data-tone="lime" href="#c-chips" data-fh="CHP">FAQ</a>
</div>
```

## CHP-2 · Parts

### CHP-2.1 · Indexed

```html
<div class="fh-chips fh-chips--wrap" data-fh="CHP-2.1">
  <span class="fh-chip fh-chip--indexed" data-tone="violet" data-fh="CHP"><b class="fh-chip__index">01</b>Foundations</span>
  <span class="fh-chip fh-chip--indexed" data-tone="amber" data-fh="CHP"><b class="fh-chip__index">03</b>Components</span>
  <span class="fh-chip fh-chip--indexed" data-tone="sky" data-fh="CHP"><b class="fh-chip__index">04</b>Data</span>
</div>
```

### CHP-2.2 · Counted

```html
<div class="fh-chips fh-chips--indexed fh-chips--wrap" aria-label="Open roles" data-fh="CHP-2.2">
  <a class="fh-chip fh-chip--tone" data-tone="fuchsia" href="#services" data-fh="CHP">Design engineer</a>
  <a class="fh-chip fh-chip--tone" data-tone="sky" href="#services" data-fh="CHP">AI agent builder</a>
  <a class="fh-chip fh-chip--tone" data-tone="orange" href="#services" data-fh="CHP">Automation lead</a>
</div>
```

### CHP-2.3 · Removable

```html
<div class="fh-chips fh-chips--wrap" data-fh="CHP-2.3">
  <span class="fh-chip fh-chip--plain" data-fh="CHP">Website <button class="fh-chip__remove" type="button" aria-label="Remove Website"></button></span>
  <span class="fh-chip fh-chip--plain" data-fh="CHP">Email <button class="fh-chip__remove" type="button" aria-label="Remove Email"></button></span>
</div>
```

## CHP-3 · Chip cards

Compact cards led by a tone block: categories, people, files. fh-chip-cards lines them up in one strip that scrolls along; aria-current="true" marks the one in view.

### CHP-3.1 · Data architecture

```html
<a class="fh-chip-card" data-tone="teal" href="#c-chip-cards" data-fh="CHP-3.1"><span class="fh-chip-card__block">DA</span><span class="fh-chip-card__text"><b>Data architecture</b><small>4 services</small></span></a>
```

### CHP-3.2 · Automation

```html
<a class="fh-chip-card" data-tone="orange" href="#c-chip-cards" data-fh="CHP-3.2"><span class="fh-chip-card__block">AU</span><span class="fh-chip-card__text"><b>Automation</b><small>6 services</small></span></a>
```

### CHP-3.3 · Maya

```html
<a class="fh-chip-card" data-tone="sky" href="#c-chip-cards" data-fh="CHP-3.3"><span class="fh-chip-card__block"><img src="img/avatars/maya.webp" alt></span><span class="fh-chip-card__text"><b>Maya</b><small>Dental agent</small></span></a>
```

### CHP-3.4 · Scope-of-work.pdf

```html
<a class="fh-chip-card" data-tone="rose" href="#c-chip-cards" data-fh="CHP-3.4"><span class="fh-chip-card__block">PDF</span><span class="fh-chip-card__text"><b>Scope-of-work.pdf</b><small>212 KB · signed</small></span></a>
```

### CHP-3.5 · Cards list

```html
<nav class="fh-chip-cards" aria-label="Goals" style="max-inline-size: 26rem" data-fh="CHP-3.5">
  <a class="fh-chip-card" data-tone="lime" href="#c-chip-cards" aria-current="true" data-fh="CHP-3.1"><span class="fh-chip-card__block">HE</span><span class="fh-chip-card__text"><b>Health</b><small>3 goals</small></span></a>
  <a class="fh-chip-card" data-tone="sky" href="#c-chip-cards" data-fh="CHP-3.1"><span class="fh-chip-card__block">WO</span><span class="fh-chip-card__text"><b>Work</b><small>5 goals</small></span></a>
  <a class="fh-chip-card" data-tone="amber" href="#c-chip-cards" data-fh="CHP-3.1"><span class="fh-chip-card__block">MO</span><span class="fh-chip-card__text"><b>Money</b><small>2 goals</small></span></a>
  <a class="fh-chip-card" data-tone="violet" href="#c-chip-cards" data-fh="CHP-3.1"><span class="fh-chip-card__block">HO</span><span class="fh-chip-card__text"><b>Home</b><small>4 goals</small></span></a>
</nav>
```
