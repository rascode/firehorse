# DLG · Dialog, menu, toast

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/overlays/dialog-menu-toast/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Native `<dialog>` and popovers, with enter and exit animations from `@starting-style`. A toast is neutral, success or danger: a title, an optional muted description, and an optional action that is the text link.

States, on its page at `#state-<key>` with sub-ID `DLG.<key>`: `default`, `hover` (`:hover`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`), `long-text`, `rtl` (`[dir="rtl"]` or `:dir(rtl)`). Missing (no CSS yet): `focus-visible`, `disabled`, `read-only`, `loading`, `invalid`, `required`.

Layer: composite. Slots: `body` `actions`.

Classes: `fh-hcluster` `fh-button` `fh-button--etched` `fh-button--ghost` `fh-vcluster` `fh-toast` `fh-toast__body` `fh-close` `fh-link` `fh-toast__action` `fh-toast__description` `fh-menu` `fh-dialog` `fh-dialog__header` `fh-vcluster--xs` `fh-label` `fh-h5` `fh-dialog__body` `fh-body` `fh-dialog__footer` `fh-dialog--sheet` `fh-check` `fh-switch` `fh-dl`

```html
<div class="fh-hcluster" style="--fh-gap: var(--fh-space-6)">
  <button class="fh-button" type="button" data-open-dialog="demo-dialog" data-fh="BTN">Open dialog</button>
  <button class="fh-button fh-button--etched" type="button" popovertarget="demo-menu" style="anchor-name: --demo-menu" data-fh="BTN-2.1">Open menu</button>
  <button class="fh-button fh-button--ghost" type="button" data-toast="Saved. We'll be in touch within a day." data-fh="BTN-2.2">Show toast</button>
</div>
<div class="fh-vcluster" style="--fh-gap: var(--fh-gap-grouped)">
  <div class="fh-toast" data-tone="neutral" role="status" data-fh="DLG">
    <div class="fh-toast__body" data-fh-slot="body">
      <p>Saved.</p>
    </div>
    <button class="fh-close" type="button" aria-label="Dismiss" data-fh-slot="actions"></button>
  </div>
  <div class="fh-toast" data-tone="success" role="status" data-fh="DLG">
    <div class="fh-toast__body" data-fh-slot="body">
      <p>Published to X</p>
      <a class="fh-link fh-toast__action" data-fh="ACT-2.1" data-fh-slot="actions" href="https://x.com" target="_blank" rel="noreferrer">View on X</a>
    </div>
    <button class="fh-close" type="button" aria-label="Dismiss" data-fh-slot="actions"></button>
  </div>
  <div class="fh-toast" data-tone="danger" role="alert" data-fh="DLG">
    <div class="fh-toast__body" data-fh-slot="body">
      <p>Could not publish</p>
      <p class="fh-toast__description">The post did not go out. Try again in a moment.</p>
    </div>
    <button class="fh-close" type="button" aria-label="Dismiss" data-fh-slot="actions"></button>
  </div>
</div>
<div id="demo-menu" popover class="fh-menu" style="position-anchor: --demo-menu" data-fh="DRP-1.1">
  <a href="#c-overlay">Duplicate</a>
  <a href="#c-overlay">Share link</a>
  <hr>
  <button type="button">Archive</button>
</div>
<dialog class="fh-dialog" id="demo-dialog" aria-labelledby="demo-dialog-title" data-fh="DLG">
  <form method="dialog">
    <div class="fh-dialog__header">
      <div class="fh-vcluster fh-vcluster--xs">
        <p class="fh-label">Book a call</p>
        <h3 class="fh-h5" id="demo-dialog-title">15 minutes, no slides</h3>
      </div>
      <button class="fh-close" value="cancel" aria-label="Close"></button>
    </div>
    <div class="fh-dialog__body" data-fh-slot="body">
      <p class="fh-body">Tell us where it hurts and we'll tell you if we can help. If we can't, we'll say so.</p>
    </div>
    <div class="fh-dialog__footer">
      <button class="fh-button fh-button--etched" value="cancel" data-fh="BTN-2.1" data-fh-slot="actions">Not now</button>
      <button class="fh-button" value="ok" data-fh="BTN" data-fh-slot="actions">Pick a time</button>
    </div>
  </form>
</dialog>
<button class="fh-button fh-button--etched" type="button" data-open-dialog="demo-sheet" data-fh="BTN-2.1">Open side sheet</button>
<dialog class="fh-dialog fh-dialog--sheet" id="demo-sheet" aria-labelledby="demo-sheet-title" data-fh="DLG">
  <form method="dialog">
    <div class="fh-dialog__header"><h3 class="fh-h5" id="demo-sheet-title">Agent settings</h3><button class="fh-close" value="cancel" aria-label="Close"></button></div>
    <div class="fh-dialog__body fh-vcluster">
      <label class="fh-check" data-fh="CHO" data-fh-slot="body"><input class="fh-switch" type="checkbox" role="switch" checked data-fh="SEG"> Answer after hours</label>
      <label class="fh-check" data-fh="CHO" data-fh-slot="body"><input class="fh-switch" type="checkbox" role="switch" data-fh="SEG"> Voice replies</label>
      <dl class="fh-dl"><div><dt>Agent</dt><dd>Wes</dd></div><div><dt>Plan</dt><dd>Monthly</dd></div></dl>
    </div>
    <div class="fh-dialog__footer"><button class="fh-button" value="ok" data-fh="BTN" data-fh-slot="actions">Save</button></div>
  </form>
</dialog>
```
