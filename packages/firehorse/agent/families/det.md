# DET · Code and divider

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/content/code-and-divider/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

A code block with its copy button, a divider with a word in it, and keyboard keys (the key Badge). The description list that sat here moved to the Record table (TBL-3.5, Stacked).

Layer: segment.

Classes: `fh-vcluster` `fh-vcluster--lg` `fh-divider` `fh-code` `fh-button` `fh-button--ghost` `fh-body-sm` `fh-muted` `fh-badge` `fh-badge--key`

```html
<div class="fh-vcluster fh-vcluster--lg">
  <p class="fh-divider" data-fh="DET">or install</p>
  <figure class="fh-code">
    <figcaption>terminal <button class="fh-button fh-button--ghost" type="button">Copy</button></figcaption>
    <pre><code>npm i https://firehorse.design/npm/firehorse-1.1.0.tgz</code></pre>
  </figure>
  <p class="fh-body-sm fh-muted">Open the command menu with <kbd class="fh-badge fh-badge--key">⌘</kbd> <kbd class="fh-badge fh-badge--key">K</kbd>.</p>
</div>
```
