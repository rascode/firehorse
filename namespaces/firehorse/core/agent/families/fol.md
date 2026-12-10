# FOL · Text fold

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/content/text-fold/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Long text (an agent's reply, an update, a note) folds to `--fh-fold-lines` lines (6 by default), the last line fading into whatever surface it sits on, with a ghost Show all / Show less button. `fold.js` (`firehorse/fold`) sets the clamp and shows the button only when the text is taller than it, measured on load and when the width changes. Without the script it is plain full text.

States, on its page at `#state-<key>` with sub-ID `FOL.<key>`: `default`, `closed` (`[aria-expanded="false"]` or `[data-state="closed"]`). Missing (no CSS yet): `focus-visible`, `expanded`.

Layer: segment (transparent).

Classes: `fh-fold` `fh-fold__body` `fh-body` `fh-button` `fh-button--ghost` `fh-fold__toggle`

## FOL-1 · Text fold

### FOL-1.1 · Short text

```html
<div class="fh-fold" style="max-inline-size: 34rem" data-fh="FOL-1.1">
  <div class="fh-fold__body fh-body" id="fold-short"><p>Round 2 is in. The index check passes now.</p></div>
  <button class="fh-button fh-button--ghost fh-fold__toggle" type="button" aria-expanded="false" aria-controls="fold-short" hidden data-fh="BTN-2.2">Show all</button>
</div>
```

### FOL-1.2 · Long text

```html
<div class="fh-fold" style="max-inline-size: 34rem; --fh-fold-lines: 4" data-fh="FOL-1.2">
  <div class="fh-fold__body fh-body" id="fold-long">
    <p>Round 2 is in. The index check passes now: the three new code variants were missing from the ledger, and the day mark had no slot in sections.json. I took the 375 shot again; the Tokens table scrolls inside its frame and the page no longer scrolls sideways.</p>
    <p>Three commits on the relay branch, none pushed. The report is at platform/docs/relays/runs/rs1-fh-relay-sidecar-parts.report.md, with the timetable and the last lines of every check. The full build hash changed, so it is recorded in test/builds.test.mjs, as the last relay did.</p>
  </div>
  <button class="fh-button fh-button--ghost fh-fold__toggle" type="button" aria-expanded="false" aria-controls="fold-long" hidden data-fh="BTN-2.2">Show all</button>
</div>
```

### FOL-1.3 · Open

```html
<div class="fh-fold" style="max-inline-size: 34rem; --fh-fold-lines: 4" data-open data-fh="FOL-1.3">
  <div class="fh-fold__body fh-body" id="fold-open">
    <p>Round 2 is in. The index check passes now: the three new code variants were missing from the ledger, and the day mark had no slot in sections.json. I took the 375 shot again; the Tokens table scrolls inside its frame and the page no longer scrolls sideways.</p>
    <p>Three commits on the relay branch, none pushed. The report is at platform/docs/relays/runs/rs1-fh-relay-sidecar-parts.report.md, with the timetable and the last lines of every check. The full build hash changed, so it is recorded in test/builds.test.mjs, as the last relay did.</p>
  </div>
  <button class="fh-button fh-button--ghost fh-fold__toggle" type="button" aria-expanded="true" aria-controls="fold-open" hidden data-fh="BTN-2.2">Show less</button>
</div>
```
