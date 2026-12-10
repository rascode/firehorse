# TIR · Pricing tiers

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/content/pricing-tiers/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Each tier is a card in the new look: an Icon cube in its tone, a numbered name and the price on the stat tier. The featured tier takes a tone wash and its tag; the cards stack or sit side by side by container.

Layer: composite. Slots: `media` `name` `sub` `body` `items` `note`.

Classes: `fh-tiers` `fh-tier` `fh-tier__head` `fh-tier__cube` `fh-icon` `fh-tier__name` `fh-tier__pitch` `fh-tier__price` `fh-tier__note` `fh-checklist` `fh-tier__foot`

```html
<div class="fh-tiers" data-fh="TIR">
  <article class="fh-tier" data-tone="sky" data-fh-slot="items">
    <header class="fh-tier__head">
      <span class="fh-tier__cube" data-fh-slot="media"><i class="fh-icon fh-icon--search" aria-hidden="true"></i></span>
      <h3 class="fh-tier__name" data-fh-slot="name">Assessment</h3>
      <p class="fh-tier__pitch" data-fh-slot="sub">Find the risks before they find you.</p>
    </header>
    <div class="fh-tier__price"><b>$750</b><span>one time</span><small class="fh-tier__note" data-fh-slot="note">Readout in a week</small></div>
    <ul class="fh-checklist" data-tone data-fh="CKL" data-fh-slot="body"><li>Backend review</li><li>Risk register</li><li>30-minute readout</li></ul>
    <a class="fh-tier__foot" href="#c-pricing">Book assessment<i class="fh-icon fh-icon--arrow-right" aria-hidden="true"></i></a>
  </article>
  <article class="fh-tier" data-tone="accent" data-featured="Most chosen" data-fh-slot="items">
    <header class="fh-tier__head">
      <span class="fh-tier__cube" data-fh-slot="media"><i class="fh-icon fh-icon--bot" aria-hidden="true"></i></span>
      <h3 class="fh-tier__name" data-fh-slot="name">Agent</h3>
      <p class="fh-tier__pitch" data-fh-slot="sub">A trained agent on your channels, live in days.</p>
    </header>
      <div class="fh-tier__price"><b>$1,695</b><span>per month</span><small class="fh-tier__note" data-fh-slot="note" style="color: var(--fh-color-text)">3-day free trial</small></div>
    <ul class="fh-checklist" data-tone data-fh="CKL" data-fh-slot="body"><li>Voice and text</li><li>5 channels wired</li><li>Weekly tuning</li></ul>
    <a class="fh-tier__foot" href="#c-pricing">Add an agent<i class="fh-icon fh-icon--arrow-right" aria-hidden="true"></i></a>
  </article>
  <article class="fh-tier" data-tone="lime" data-fh-slot="items">
    <header class="fh-tier__head">
      <span class="fh-tier__cube" data-fh-slot="media"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i></span>
      <h3 class="fh-tier__name" data-fh-slot="name">Managed</h3>
      <p class="fh-tier__pitch" data-fh-slot="sub">A steady hand on the systems you already run.</p>
    </header>
    <div class="fh-tier__price"><b>$400</b><span>per month</span><small class="fh-tier__note" data-fh-slot="note">Cancel anytime</small></div>
    <ul class="fh-checklist" data-tone data-fh="CKL" data-fh-slot="body"><li>Monitoring</li><li>Monthly report</li><li>Priority fixes</li></ul>
    <a class="fh-tier__foot" href="#c-pricing">Talk to us<i class="fh-icon fh-icon--arrow-right" aria-hidden="true"></i></a>
  </article>
</div>
```
