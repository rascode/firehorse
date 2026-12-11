# MLN · Meta line

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/meta-line/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

The quiet line of facts beside or under a title: a time, a count, a state, who. Each fact is its own item and the line draws the dots, so nobody types them. Built from parts: a Stamp for a time, an Avatar and a name for who, a Badge for a state (parts get the gap, not a dot). One size sets the text and every part; a face never stands taller than the line. Neutral, never the accent. Each row runs extra small to extra large.

States, on its page at `#state-<key>` with sub-ID `MLN.<key>`: `default`, `selected` (`[aria-selected="true"]`), `overflow`, `zero`, `one`, `many`. Missing (no CSS yet): `loading`, `error`, `empty`.

Layer: composite. Slots: `who` `time` `kind`.

Classes: `fh-hcluster` `fh-meta-line` `fh-meta-line--caps` `fh-meta-line__who` `fh-avatar` `fh-avatar--circle` `fh-avatar--generated` `fh-stamp` `fh-badge` `fh-badge--label`

## MLN-1 · Meta line

### MLN-1.1 · Line

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.1"><span>Legal intake</span><span>14 leads today</span><span>2 open</span></p></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.1"><span>Legal intake</span><span>14 leads today</span><span>2 open</span></p></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.1"><span>Legal intake</span><span>14 leads today</span><span>2 open</span></p></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.1"><span>Legal intake</span><span>14 leads today</span><span>2 open</span></p></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.1"><span>Legal intake</span><span>14 leads today</span><span>2 open</span></p></div></div>
```

### MLN-1.2 · Caps

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line fh-meta-line--caps" data-fh="MLN-1.2"><span>7 businesses</span><span>5 owned</span></p></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line fh-meta-line--caps" data-fh="MLN-1.2"><span>7 businesses</span><span>5 owned</span></p></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line fh-meta-line--caps" data-fh="MLN-1.2"><span>7 businesses</span><span>5 owned</span></p></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line fh-meta-line--caps" data-fh="MLN-1.2"><span>7 businesses</span><span>5 owned</span></p></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line fh-meta-line--caps" data-fh="MLN-1.2"><span>7 businesses</span><span>5 owned</span></p></div></div>
```

### MLN-1.3 · People

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.3"><span class="fh-meta-line__who"><span class="fh-avatar fh-avatar--circle fh-avatar--generated" data-kind="person" data-tone="sky" role="img" aria-label="Rascode" data-fh="AVT" data-fh-slot="who">JR</span>Rascode</span><time class="fh-stamp" datetime="2026-11-19T16:40" data-fh="STM" data-fh-slot="time">2h ago</time></p></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.3"><span class="fh-meta-line__who"><span class="fh-avatar fh-avatar--circle fh-avatar--generated" data-kind="person" data-tone="sky" role="img" aria-label="Rascode" data-fh="AVT" data-fh-slot="who">JR</span>Rascode</span><time class="fh-stamp" datetime="2026-11-19T16:40" data-fh="STM" data-fh-slot="time">2h ago</time></p></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.3"><span class="fh-meta-line__who"><span class="fh-avatar fh-avatar--circle fh-avatar--generated" data-kind="person" data-tone="sky" role="img" aria-label="Rascode" data-fh="AVT" data-fh-slot="who">JR</span>Rascode</span><time class="fh-stamp" datetime="2026-11-19T16:40" data-fh="STM" data-fh-slot="time">2h ago</time></p></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.3"><span class="fh-meta-line__who"><span class="fh-avatar fh-avatar--circle fh-avatar--generated" data-kind="person" data-tone="sky" role="img" aria-label="Rascode" data-fh="AVT" data-fh-slot="who">JR</span>Rascode</span><time class="fh-stamp" datetime="2026-11-19T16:40" data-fh="STM" data-fh-slot="time">2h ago</time></p></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.3"><span class="fh-meta-line__who"><span class="fh-avatar fh-avatar--circle fh-avatar--generated" data-kind="person" data-tone="sky" role="img" aria-label="Rascode" data-fh="AVT" data-fh-slot="who">JR</span>Rascode</span><time class="fh-stamp" datetime="2026-11-19T16:40" data-fh="STM" data-fh-slot="time">2h ago</time></p></div></div>
```

### MLN-1.4 · State

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.4"><span>Due 31 Dec</span><span>3 goals</span><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Live</span></p></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.4"><span>Due 31 Dec</span><span>3 goals</span><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Live</span></p></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.4"><span>Due 31 Dec</span><span>3 goals</span><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Live</span></p></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.4"><span>Due 31 Dec</span><span>3 goals</span><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Live</span></p></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><p class="fh-meta-line" data-fh="MLN-1.4"><span>Due 31 Dec</span><span>3 goals</span><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Live</span></p></div></div>
```
