# FBK · Feedback

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/overlays/feedback/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Alerts, progress, meters, rings, spinners, skeletons, empty states and tooltips.

States, on its page at `#state-<key>` with sub-ID `FBK.<key>`: `default`, `loading` (`[aria-busy="true"]` or `[data-state="loading"]`).

Layer: segment.

Classes: `fh-grid` `fh-vcluster` `fh-alert` `fh-alert__title` `fh-alert__actions` `fh-button` `fh-close` `fh-vcluster--lg` `fh-field` `fh-field__label` `fh-field__value` `fh-progress` `fh-meter` `fh-hcluster` `fh-ring` `fh-spinner` `fh-button--icon` `fh-button--etched` `fh-skeleton` `fh-skeleton--circle` `fh-skeleton--block`

```html
<div class="fh-grid" data-cols="2" style="--fh-grid-min: 18rem; --fh-gap: var(--fh-space-8)">
  <div class="fh-vcluster">
    <div class="fh-alert" data-tone="sky" role="status" data-fh="FBK"><p class="fh-alert__title">Your agent goes live Monday</p><p>We'll text you when Wes answers his first lead.</p></div>
    <div class="fh-alert" data-tone="live" role="status" data-fh="FBK"><p class="fh-alert__title">Payment received</p><p>Invoice RC-0142 is paid in full.</p></div>
    <div class="fh-alert" data-tone="amber" role="status" data-fh="FBK"><p class="fh-alert__title">Trial ends in 2 days</p><p>Add a card to keep Maya on shift.</p><div class="fh-alert__actions"><a class="fh-button" href="#c-feedback" data-fh="BTN">Add card</a></div></div>
    <div class="fh-alert" data-tone="danger" role="alert" data-fh="FBK"><p class="fh-alert__title">Messenger disconnected</p><p>Reconnect your Facebook page to resume replies.</p><button class="fh-close" type="button" aria-label="Dismiss"></button></div>
  </div>
  <div class="fh-vcluster fh-vcluster--lg">
    <div class="fh-field" data-fh="FLD-8"><span class="fh-field__label">Scope complete</span><span class="fh-field__value">64%</span><progress data-fh-slot="input" class="fh-progress" data-tone="lime" value="64" max="100" data-fh="IND">64%</progress></div>
    <div class="fh-field" data-fh="FLD-8"><span class="fh-field__label">Uploading</span><span class="fh-field__value">…</span><progress data-fh-slot="input" class="fh-progress" data-tone="sky" data-fh="IND"></progress></div>
    <div class="fh-field" data-fh="FLD-8"><span class="fh-field__label">Message quota</span><span class="fh-field__value">820 / 1,000</span><meter data-fh-slot="input" class="fh-meter" min="0" max="1000" low="700" high="900" optimum="200" value="820" data-fh="IND"></meter></div>
    <div class="fh-hcluster" style="--fh-gap: var(--fh-space-7)">
      <div class="fh-ring" data-tone="teal" style="--fh-value: 72" role="img" aria-label="72 percent" data-fh="MET-4.2">72%</div>
      <div class="fh-ring" data-tone="fuchsia" style="--fh-value: 38; --fh-ring-size: 3.5rem" role="img" aria-label="38 percent" data-fh="MET-4.2">38</div>
      <span class="fh-spinner" aria-label="Loading" role="status" data-fh="IND"></span>
      <button class="fh-button fh-button--icon fh-button--etched" type="button" aria-label="Copy" data-tooltip="Copy link" data-fh="BTN-2.1">⧉</button>
    </div>
    <div class="fh-hcluster" style="--fh-align: flex-start; --fh-gap: var(--fh-space-5)">
      <span class="fh-skeleton fh-skeleton--circle" data-fh="IND"></span>
      <div class="fh-skeleton" style="--fh-lines: 3; flex: 1" data-fh="IND"></div>
    </div>
    <span class="fh-skeleton fh-skeleton--block" style="block-size: 6rem; inline-size: 100%" aria-hidden="true" data-fh="IND"></span>
  </div>
</div>
```
