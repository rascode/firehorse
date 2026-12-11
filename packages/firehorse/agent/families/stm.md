# STM · Stamp

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/segments/stamp/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

A time or a date in mono with tabular figures, in the subtle ink: absolute, relative or a range; caps for a date that heads a timeline entry; toned for now, due or late. It takes the caps rail's text, like a badge. Neutral. Each row runs extra small to extra large.

Layer: segment.

Classes: `fh-hcluster` `fh-stamp` `fh-stamp__sep` `fh-stamp--caps`

## STM-1 · Time

### STM-1.1 · Absolute

```html
<div class="fh-hcluster"><span data-fh-size="xs"><time class="fh-stamp" data-fh="STM-1.1" datetime="2026-11-19T20:41">8:41 PM</time></span><span data-fh-size="sm"><time class="fh-stamp" data-fh="STM-1.1" datetime="2026-11-19T20:41">8:41 PM</time></span><span data-fh-size="md"><time class="fh-stamp" data-fh="STM-1.1" datetime="2026-11-19T20:41">8:41 PM</time></span><span data-fh-size="lg"><time class="fh-stamp" data-fh="STM-1.1" datetime="2026-11-19T20:41">8:41 PM</time></span><span data-fh-size="xl"><time class="fh-stamp" data-fh="STM-1.1" datetime="2026-11-19T20:41">8:41 PM</time></span></div>
```

### STM-1.2 · Relative

```html
<div class="fh-hcluster"><span data-fh-size="xs"><time class="fh-stamp" data-fh="STM-1.2" datetime="2026-11-19T18:41">2h ago</time></span><span data-fh-size="sm"><time class="fh-stamp" data-fh="STM-1.2" datetime="2026-11-19T18:41">2h ago</time></span><span data-fh-size="md"><time class="fh-stamp" data-fh="STM-1.2" datetime="2026-11-19T18:41">2h ago</time></span><span data-fh-size="lg"><time class="fh-stamp" data-fh="STM-1.2" datetime="2026-11-19T18:41">2h ago</time></span><span data-fh-size="xl"><time class="fh-stamp" data-fh="STM-1.2" datetime="2026-11-19T18:41">2h ago</time></span></div>
```

### STM-1.3 · Range

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-stamp" data-fh="STM-1.3"><time datetime="2026-11-01">Nov 1</time><span class="fh-stamp__sep">–</span><time datetime="2026-11-09">Nov 9</time></span></span><span data-fh-size="sm"><span class="fh-stamp" data-fh="STM-1.3"><time datetime="2026-11-01">Nov 1</time><span class="fh-stamp__sep">–</span><time datetime="2026-11-09">Nov 9</time></span></span><span data-fh-size="md"><span class="fh-stamp" data-fh="STM-1.3"><time datetime="2026-11-01">Nov 1</time><span class="fh-stamp__sep">–</span><time datetime="2026-11-09">Nov 9</time></span></span><span data-fh-size="lg"><span class="fh-stamp" data-fh="STM-1.3"><time datetime="2026-11-01">Nov 1</time><span class="fh-stamp__sep">–</span><time datetime="2026-11-09">Nov 9</time></span></span><span data-fh-size="xl"><span class="fh-stamp" data-fh="STM-1.3"><time datetime="2026-11-01">Nov 1</time><span class="fh-stamp__sep">–</span><time datetime="2026-11-09">Nov 9</time></span></span></div>
```

## STM-2 · Look

### STM-2.1 · Caps

```html
<div class="fh-hcluster"><span data-fh-size="xs"><time class="fh-stamp fh-stamp--caps" data-fh="STM-2.1" datetime="2026-11-01">Nov 1</time></span><span data-fh-size="sm"><time class="fh-stamp fh-stamp--caps" data-fh="STM-2.1" datetime="2026-11-01">Nov 1</time></span><span data-fh-size="md"><time class="fh-stamp fh-stamp--caps" data-fh="STM-2.1" datetime="2026-11-01">Nov 1</time></span><span data-fh-size="lg"><time class="fh-stamp fh-stamp--caps" data-fh="STM-2.1" datetime="2026-11-01">Nov 1</time></span><span data-fh-size="xl"><time class="fh-stamp fh-stamp--caps" data-fh="STM-2.1" datetime="2026-11-01">Nov 1</time></span></div>
```

### STM-2.2 · Toned

```html
<div class="fh-hcluster"><span data-fh-size="xs"><time class="fh-stamp" data-fh="STM-2.2" data-tone="lime" datetime="2026-11-19">Today</time></span><span data-fh-size="sm"><time class="fh-stamp" data-fh="STM-2.2" data-tone="lime" datetime="2026-11-19">Today</time></span><span data-fh-size="md"><time class="fh-stamp" data-fh="STM-2.2" data-tone="lime" datetime="2026-11-19">Today</time></span><span data-fh-size="lg"><time class="fh-stamp" data-fh="STM-2.2" data-tone="lime" datetime="2026-11-19">Today</time></span><span data-fh-size="xl"><time class="fh-stamp" data-fh="STM-2.2" data-tone="lime" datetime="2026-11-19">Today</time></span></div>
```
