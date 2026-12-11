# SPT · Spacer

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/layout/spacer/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

.fh-spacer · --fh-spacer

Layer: segment (transparent).

Classes: `fh-chip` `fh-spacer`

## SPT-1 · Spacer

### SPT-1.1 · In a row

```html
<div style="display: flex; align-items: center"><span class="fh-chip" data-tone="sky" data-fh="SPT-1.1">Before</span><div class="fh-spacer" aria-hidden="true" data-fh="SPT-1.1"></div><span class="fh-chip" data-tone="sky" data-fh="SPT-1.1">After</span></div>
```

### SPT-1.2 · Large, spacious

```html
<div style="display: flex; align-items: center" data-fh-size="lg" data-fh-density="spacious"><span class="fh-chip" data-tone="lime" data-fh="SPT-1.2">Before</span><div class="fh-spacer" aria-hidden="true" data-fh="SPT-1.2"></div><span class="fh-chip" data-tone="lime" data-fh="SPT-1.2">After</span></div>
```

### SPT-1.3 · Small, compress

```html
<div style="display: flex; align-items: center" data-fh-size="sm" data-fh-density="compress"><span class="fh-chip" data-tone="violet" data-fh="SPT-1.3">Before</span><div class="fh-spacer" aria-hidden="true" data-fh="SPT-1.3"></div><span class="fh-chip" data-tone="violet" data-fh="SPT-1.3">After</span></div>
```
