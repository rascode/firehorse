# CRD · Card in a ruled grid

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/content/card-in-a-ruled-grid/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Dashed cells that share their rules, a tone-colored meta line, and a title link that covers the whole card. Narrow cards stack their footer.

Layer: composite. Slots: `meta` `title` `body` `value` `link` `media` `chips`.

Classes: `fh-grid` `fh-grid--ruled` `fh-grid--etched` `fh-card` `fh-card__meta` `fh-card__title` `fh-card__body` `fh-card__footer` `fh-card__price` `fh-action`

```html
<div class="fh-grid fh-grid--ruled fh-grid--etched" data-cols="3">
  <article class="fh-card" data-tone="sky" data-fh="CRD">
    <p class="fh-card__meta" data-fh-slot="meta">Agents</p>
    <h3 class="fh-card__title" data-fh-slot="title"><a href="#c-card">Lead follow-up agent</a></h3>
    <p class="fh-card__body" data-fh-slot="body">Answers, books and follows up on your own channels, around the clock.</p>
    <footer class="fh-card__footer">
      <p class="fh-card__price" data-fh-slot="value">Monthly <b>$1,700</b></p>
      <span class="fh-action" data-tone data-fh="ACT-1" data-fh-slot="link">Meet Wes</span>
    </footer>
  </article>
  <article class="fh-card" data-tone="teal" data-fh="CRD">
    <p class="fh-card__meta" data-fh-slot="meta">Data architecture</p>
    <h3 class="fh-card__title" data-fh-slot="title"><a href="#c-card">Schema design</a></h3>
    <p class="fh-card__body" data-fh-slot="body">Data models that match how the business actually runs.</p>
    <footer class="fh-card__footer">
      <p class="fh-card__price" data-fh-slot="value">From <b>$1,250</b></p>
      <span class="fh-action" data-tone data-fh="ACT-1" data-fh-slot="link">View</span>
    </footer>
  </article>
  <article class="fh-card" data-tone="orange" data-fh="CRD">
    <p class="fh-card__meta" data-fh-slot="meta">Automation</p>
    <h3 class="fh-card__title" data-fh-slot="title"><a href="#c-card">Process automation</a></h3>
    <p class="fh-card__body" data-fh-slot="body">Hand-offs that happen on their own, with an audit trail.</p>
    <footer class="fh-card__footer">
      <p class="fh-card__price" data-fh-slot="value">From <b>$2,400</b></p>
      <span class="fh-action" data-tone data-fh="ACT-1" data-fh-slot="link">View</span>
    </footer>
  </article>
</div>
```
