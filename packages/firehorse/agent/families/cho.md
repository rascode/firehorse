# CHO · Choices

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/segments/choices/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Real radios and checkboxes under the styling, so they submit with the form and work with the keyboard. The radio switch is the Segment switch (SEG-1.3, SEG-2.4).

States, on its page at `#state-<key>` with sub-ID `CHO.<key>`: `default`, `focus-visible` (`:focus-visible` or `:focus-within`), `pressed` (`:active` or `[aria-pressed="true"]`), `disabled` (`:disabled` or `[disabled]` or `[aria-disabled="true"]`), `checked` (`:checked` or `[aria-checked="true"]` or `[data-state="checked"]`).

Layer: segment.

Classes: `fh-choice-row` `fh-choice`

## CHO-1 · Choice row

The Helm iOS form choice: fh-choice-row holds fh-choice pills, each led by its tone dot, and wraps. A choice is a toggle (aria-pressed); for one of many, the row is a radiogroup and each choice a radio with aria-checked. Knobs: --fh-choice-row-gap, --fh-choice-size.

### CHO-1.1 · Several

```html
<div class="fh-choice-row" role="group" aria-label="Days" onclick="const b = event.target.closest('.fh-choice'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')" data-fh="CHO-1.1">
  <button class="fh-choice" type="button" data-tone="lime" aria-pressed="true">Mon</button>
  <button class="fh-choice" type="button" data-tone="lime" aria-pressed="true">Wed</button>
  <button class="fh-choice" type="button" data-tone="lime" aria-pressed="false">Fri</button>
  <button class="fh-choice" type="button" data-tone="lime" aria-pressed="false">Sun</button>
</div>
```

### CHO-1.2 · One of many

```html
<div class="fh-choice-row" role="radiogroup" aria-label="Area" onclick="const b = event.target.closest('.fh-choice'); if (b) for (const x of this.querySelectorAll('.fh-choice')) x.setAttribute('aria-checked', x === b)" data-fh="CHO-1.2">
  <button class="fh-choice" type="button" role="radio" data-tone="lime" aria-checked="true">Health</button>
  <button class="fh-choice" type="button" role="radio" data-tone="sky" aria-checked="false">Work</button>
  <button class="fh-choice" type="button" role="radio" data-tone="amber" aria-checked="false">Money</button>
  <button class="fh-choice" type="button" role="radio" data-tone="violet" aria-checked="false">Home</button>
</div>
```
