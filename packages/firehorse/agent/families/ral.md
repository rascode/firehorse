# RAL · Rail

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/segments/rail/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

The line that joins two nodes: Etched (the default hairline dash), Solid, Dashed (heavier), Done (solid in the ink, or the tone) and Remaining (dotted and faint). It fills its track and stops short of each node by the gap rail, so the space steps with the size; the line stays a hairline. fh-rail--across turns it horizontal. Neutral. Each row runs extra small to extra large.

States, on its page at `#state-<key>` with sub-ID `RAL.<key>`: `default`, `overflow`, `rtl` (`[dir="rtl"]` or `:dir(rtl)`).

Layer: segment.

Classes: `fh-hcluster` `fh-vcluster` `fh-node` `fh-rail` `fh-rail--solid` `fh-rail--dashed` `fh-rail--done` `fh-rail--remaining`

## RAL-1 · Line

### RAL-1.1 · Etched

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail" data-fh="RAL-1.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="sm"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail" data-fh="RAL-1.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="md"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail" data-fh="RAL-1.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="lg"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail" data-fh="RAL-1.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="xl"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail" data-fh="RAL-1.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span></div>
```

### RAL-1.2 · Solid

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--solid" data-fh="RAL-1.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="sm"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--solid" data-fh="RAL-1.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="md"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--solid" data-fh="RAL-1.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="lg"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--solid" data-fh="RAL-1.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="xl"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--solid" data-fh="RAL-1.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span></div>
```

### RAL-1.3 · Dashed

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--dashed" data-fh="RAL-1.3" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="sm"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--dashed" data-fh="RAL-1.3" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="md"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--dashed" data-fh="RAL-1.3" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="lg"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--dashed" data-fh="RAL-1.3" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="xl"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--dashed" data-fh="RAL-1.3" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span></div>
```

## RAL-2 · State

### RAL-2.1 · Done

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--done" data-fh="RAL-2.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="sm"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--done" data-fh="RAL-2.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="md"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--done" data-fh="RAL-2.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="lg"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--done" data-fh="RAL-2.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="xl"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--done" data-fh="RAL-2.1" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span></div>
```

### RAL-2.2 · Remaining

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--remaining" data-fh="RAL-2.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="sm"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--remaining" data-fh="RAL-2.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="md"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--remaining" data-fh="RAL-2.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="lg"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--remaining" data-fh="RAL-2.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span><span data-fh-size="xl"><span class="fh-vcluster" style="--fh-gap: 0; align-items: center"><span class="fh-node" data-fh="NOD" aria-hidden="true"></span><span class="fh-rail fh-rail--remaining" data-fh="RAL-2.2" aria-hidden="true"></span><span class="fh-node" data-fh="NOD" aria-hidden="true"></span></span></span></div>
```
