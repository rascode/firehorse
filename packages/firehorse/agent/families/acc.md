# ACC · Accordion

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/overlays/accordion/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Native `<details>` with a shared `name`, so only one stays open. The height animates where the browser supports it.

States, on its page at `#state-<key>` with sub-ID `ACC.<key>`: `default`, `focus-visible` (`:focus-visible` or `:focus-within`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`), `closed` (`[aria-expanded="false"]` or `[data-state="closed"]`).

Layer: composite.

Classes: `fh-accordion`

```html
<div class="fh-accordion" data-fh="ACC">
  <details name="faq" open>
    <summary>How long does an assessment take?</summary>
    <p>Two to three weeks from kickoff. You get the findings, a risk register and a migration plan.</p>
  </details>
  <details name="faq">
    <summary>Do you work with our existing team?</summary>
    <p>Yes. Most engagements pair with an in-house engineer so the knowledge stays with you.</p>
  </details>
  <details name="faq">
    <summary>What happens after the 30-day follow-up?</summary>
    <p>Nothing automatic. If you want ongoing help, managed services is a separate monthly plan.</p>
  </details>
</div>
```
