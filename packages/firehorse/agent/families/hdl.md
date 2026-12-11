# HDL · Handle

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/segments/handle/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

What you drag. A grip moves or reorders; a resize bar changes a width. Faint until hovered, focused or dragged, then full ink; neutral, never the accent. The component places it: the sidecar's edge, a column's edge, a header's start. Each row runs extra small to extra large.

States, on its page at `#state-<key>` with sub-ID `HDL.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`).

Layer: segment.

Classes: `fh-hcluster` `fh-handle` `fh-handle--grip` `fh-icon` `fh-handle--resize`

## HDL-1 · Handle

### HDL-1.1 · Grip

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-handle fh-handle--grip" data-fh="HDL-1.1" aria-hidden="true"><i class="fh-icon fh-icon--grip-vertical"></i></span></span><span data-fh-size="sm"><span class="fh-handle fh-handle--grip" data-fh="HDL-1.1" aria-hidden="true"><i class="fh-icon fh-icon--grip-vertical"></i></span></span><span data-fh-size="md"><span class="fh-handle fh-handle--grip" data-fh="HDL-1.1" aria-hidden="true"><i class="fh-icon fh-icon--grip-vertical"></i></span></span><span data-fh-size="lg"><span class="fh-handle fh-handle--grip" data-fh="HDL-1.1" aria-hidden="true"><i class="fh-icon fh-icon--grip-vertical"></i></span></span><span data-fh-size="xl"><span class="fh-handle fh-handle--grip" data-fh="HDL-1.1" aria-hidden="true"><i class="fh-icon fh-icon--grip-vertical"></i></span></span></div>
```

### HDL-1.2 · Resize

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-handle fh-handle--resize" data-fh="HDL-1.2" aria-hidden="true"></span></span><span data-fh-size="sm"><span class="fh-handle fh-handle--resize" data-fh="HDL-1.2" aria-hidden="true"></span></span><span data-fh-size="md"><span class="fh-handle fh-handle--resize" data-fh="HDL-1.2" aria-hidden="true"></span></span><span data-fh-size="lg"><span class="fh-handle fh-handle--resize" data-fh="HDL-1.2" aria-hidden="true"></span></span><span data-fh-size="xl"><span class="fh-handle fh-handle--resize" data-fh="HDL-1.2" aria-hidden="true"></span></span></div>
```
