# CUB · Cubes

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/segments/cube/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Tone blocks. The value cube carries a short mono value, the icon cube (`fh-cube--icon`) one icon in a square. Solid is the default; `fh-cube--soft` is a tint, `fh-cube--outline` a dashed frame. No tone means neutral, never the accent. Both sit on the inline rail; each row runs extra small to extra large.

States, on its page at `#state-<key>` with sub-ID `CUB.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`).

Layer: segment. Slots: `mark` `value` `body` `items`.

Classes: `fh-hcluster` `fh-cube` `fh-icon` `fh-cube--outline` `fh-cube--icon` `fh-cube--soft` `fh-cube-cards` `fh-cube-card` `fh-cube-card__text` `fh-stat__change` `fh-cube-card--stack` `fh-cubes` `fh-cube-cards--strip`

## CUB-1 · Cubes

### CUB-1.1 · Value, Solid

```html
<div class="fh-hcluster"><span data-fh-size="xs"><b data-fh="CUB-1.1" class="fh-cube">14</b></span><span data-fh-size="sm"><b data-fh="CUB-1.1" class="fh-cube">14</b></span><span data-fh-size="md"><b data-fh="CUB-1.1" class="fh-cube">14</b></span><span data-fh-size="lg"><b data-fh="CUB-1.1" class="fh-cube">14</b></span><span data-fh-size="xl"><b data-fh="CUB-1.1" class="fh-cube">14</b></span></div>
```

### CUB-1.2 · Value, Solid, toned

```html
<div class="fh-hcluster"><span data-fh-size="xs"><b data-fh="CUB-1.2" class="fh-cube" data-tone="fuchsia">98</b></span><span data-fh-size="sm"><b data-fh="CUB-1.2" class="fh-cube" data-tone="fuchsia">98</b></span><span data-fh-size="md"><b data-fh="CUB-1.2" class="fh-cube" data-tone="fuchsia">98</b></span><span data-fh-size="lg"><b data-fh="CUB-1.2" class="fh-cube" data-tone="fuchsia">98</b></span><span data-fh-size="xl"><b data-fh="CUB-1.2" class="fh-cube" data-tone="fuchsia">98</b></span></div>
```

### CUB-1.3 · Value with an icon

```html
<div class="fh-hcluster"><span data-fh-size="xs"><b data-fh="CUB-1.3" class="fh-cube" data-tone="sky"><i class="fh-icon fh-icon--clock" aria-hidden="true"></i>30</b></span><span data-fh-size="sm"><b data-fh="CUB-1.3" class="fh-cube" data-tone="sky"><i class="fh-icon fh-icon--clock" aria-hidden="true"></i>30</b></span><span data-fh-size="md"><b data-fh="CUB-1.3" class="fh-cube" data-tone="sky"><i class="fh-icon fh-icon--clock" aria-hidden="true"></i>30</b></span><span data-fh-size="lg"><b data-fh="CUB-1.3" class="fh-cube" data-tone="sky"><i class="fh-icon fh-icon--clock" aria-hidden="true"></i>30</b></span><span data-fh-size="xl"><b data-fh="CUB-1.3" class="fh-cube" data-tone="sky"><i class="fh-icon fh-icon--clock" aria-hidden="true"></i>30</b></span></div>
```

### CUB-1.4 · Value, Outline

```html
<div class="fh-hcluster"><span data-fh-size="xs"><b data-fh="CUB-1.4" class="fh-cube fh-cube--outline" data-tone="amber">MIT</b></span><span data-fh-size="sm"><b data-fh="CUB-1.4" class="fh-cube fh-cube--outline" data-tone="amber">MIT</b></span><span data-fh-size="md"><b data-fh="CUB-1.4" class="fh-cube fh-cube--outline" data-tone="amber">MIT</b></span><span data-fh-size="lg"><b data-fh="CUB-1.4" class="fh-cube fh-cube--outline" data-tone="amber">MIT</b></span><span data-fh-size="xl"><b data-fh="CUB-1.4" class="fh-cube fh-cube--outline" data-tone="amber">MIT</b></span></div>
```

### CUB-1.5 · Icon, Solid

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span data-fh="CUB-1.5" class="fh-cube fh-cube--icon" data-tone="sky"><i class="fh-icon fh-icon--calendar" aria-hidden="true"></i></span></span><span data-fh-size="sm"><span data-fh="CUB-1.5" class="fh-cube fh-cube--icon" data-tone="sky"><i class="fh-icon fh-icon--calendar" aria-hidden="true"></i></span></span><span data-fh-size="md"><span data-fh="CUB-1.5" class="fh-cube fh-cube--icon" data-tone="sky"><i class="fh-icon fh-icon--calendar" aria-hidden="true"></i></span></span><span data-fh-size="lg"><span data-fh="CUB-1.5" class="fh-cube fh-cube--icon" data-tone="sky"><i class="fh-icon fh-icon--calendar" aria-hidden="true"></i></span></span><span data-fh-size="xl"><span data-fh="CUB-1.5" class="fh-cube fh-cube--icon" data-tone="sky"><i class="fh-icon fh-icon--calendar" aria-hidden="true"></i></span></span></div>
```

### CUB-1.6 · Icon, Soft

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span data-fh="CUB-1.6" class="fh-cube fh-cube--icon fh-cube--soft" data-tone="violet"><i class="fh-icon fh-icon--layers" aria-hidden="true"></i></span></span><span data-fh-size="sm"><span data-fh="CUB-1.6" class="fh-cube fh-cube--icon fh-cube--soft" data-tone="violet"><i class="fh-icon fh-icon--layers" aria-hidden="true"></i></span></span><span data-fh-size="md"><span data-fh="CUB-1.6" class="fh-cube fh-cube--icon fh-cube--soft" data-tone="violet"><i class="fh-icon fh-icon--layers" aria-hidden="true"></i></span></span><span data-fh-size="lg"><span data-fh="CUB-1.6" class="fh-cube fh-cube--icon fh-cube--soft" data-tone="violet"><i class="fh-icon fh-icon--layers" aria-hidden="true"></i></span></span><span data-fh-size="xl"><span data-fh="CUB-1.6" class="fh-cube fh-cube--icon fh-cube--soft" data-tone="violet"><i class="fh-icon fh-icon--layers" aria-hidden="true"></i></span></span></div>
```

### CUB-1.7 · Icon, Outline

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span data-fh="CUB-1.7" class="fh-cube fh-cube--icon fh-cube--outline" data-tone="teal"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i></span></span><span data-fh-size="sm"><span data-fh="CUB-1.7" class="fh-cube fh-cube--icon fh-cube--outline" data-tone="teal"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i></span></span><span data-fh-size="md"><span data-fh="CUB-1.7" class="fh-cube fh-cube--icon fh-cube--outline" data-tone="teal"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i></span></span><span data-fh-size="lg"><span data-fh="CUB-1.7" class="fh-cube fh-cube--icon fh-cube--outline" data-tone="teal"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i></span></span><span data-fh-size="xl"><span data-fh="CUB-1.7" class="fh-cube fh-cube--icon fh-cube--outline" data-tone="teal"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i></span></span></div>
```

### CUB-1.8 · Value, Soft

```html
<div class="fh-hcluster"><span data-fh-size="xs"><b data-fh="CUB-1.8" class="fh-cube fh-cube--soft" data-tone="lime">v1.1</b></span><span data-fh-size="sm"><b data-fh="CUB-1.8" class="fh-cube fh-cube--soft" data-tone="lime">v1.1</b></span><span data-fh-size="md"><b data-fh="CUB-1.8" class="fh-cube fh-cube--soft" data-tone="lime">v1.1</b></span><span data-fh-size="lg"><b data-fh="CUB-1.8" class="fh-cube fh-cube--soft" data-tone="lime">v1.1</b></span><span data-fh-size="xl"><b data-fh="CUB-1.8" class="fh-cube fh-cube--soft" data-tone="lime">v1.1</b></span></div>
```

### CUB-1.9 · Icon, Solid, neutral

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span data-fh="CUB-1.9" class="fh-cube fh-cube--icon"><i class="fh-icon fh-icon--layout-grid" aria-hidden="true"></i></span></span><span data-fh-size="sm"><span data-fh="CUB-1.9" class="fh-cube fh-cube--icon"><i class="fh-icon fh-icon--layout-grid" aria-hidden="true"></i></span></span><span data-fh-size="md"><span data-fh="CUB-1.9" class="fh-cube fh-cube--icon"><i class="fh-icon fh-icon--layout-grid" aria-hidden="true"></i></span></span><span data-fh-size="lg"><span data-fh="CUB-1.9" class="fh-cube fh-cube--icon"><i class="fh-icon fh-icon--layout-grid" aria-hidden="true"></i></span></span><span data-fh-size="xl"><span data-fh="CUB-1.9" class="fh-cube fh-cube--icon"><i class="fh-icon fh-icon--layout-grid" aria-hidden="true"></i></span></span></div>
```

## CUB-2 · Cube cards

Cards led by a cube: the value is the headline, the text says what it measures. Built from parts: a Cube, a title and its note, and a Stat change or a facts list. One data-fh-size on a card or its group sets every part inside at the same step (the cube on the inline rail, 18 to 44px; the title on the control text rail; the note on the inline text rail; the change on the badge rail); density moves its inset and gaps. Tone colours the cube, the edge and a faint ground, and walks the hue wheel across a group; with no tone it is neutral. The strip joins the cards into one etched strip with Outline cubes. Each row runs extra small to extra large.

### CUB-2.1 · Row

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="lime" data-fh="CUB-2.1"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">14</b><div class="fh-cube-card__text"><b>Days</b><small>Kickoff to handoff</small></div></article></div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="lime" data-fh="CUB-2.1"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">14</b><div class="fh-cube-card__text"><b>Days</b><small>Kickoff to handoff</small></div></article></div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="lime" data-fh="CUB-2.1"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">14</b><div class="fh-cube-card__text"><b>Days</b><small>Kickoff to handoff</small></div></article></div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="lime" data-fh="CUB-2.1"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">14</b><div class="fh-cube-card__text"><b>Days</b><small>Kickoff to handoff</small></div></article></div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="lime" data-fh="CUB-2.1"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">14</b><div class="fh-cube-card__text"><b>Days</b><small>Kickoff to handoff</small></div></article></div></div></div>
```

### CUB-2.2 · Trend

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="teal" data-fh="CUB-2.2"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$184k</b><div class="fh-cube-card__text"><b>Pipeline</b><small>Open deals · sample</small></div><span data-fh-slot="value" class="fh-stat__change" data-trend="up" data-fh="STS">12%</span></article></div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="teal" data-fh="CUB-2.2"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$184k</b><div class="fh-cube-card__text"><b>Pipeline</b><small>Open deals · sample</small></div><span data-fh-slot="value" class="fh-stat__change" data-trend="up" data-fh="STS">12%</span></article></div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="teal" data-fh="CUB-2.2"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$184k</b><div class="fh-cube-card__text"><b>Pipeline</b><small>Open deals · sample</small></div><span data-fh-slot="value" class="fh-stat__change" data-trend="up" data-fh="STS">12%</span></article></div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="teal" data-fh="CUB-2.2"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$184k</b><div class="fh-cube-card__text"><b>Pipeline</b><small>Open deals · sample</small></div><span data-fh-slot="value" class="fh-stat__change" data-trend="up" data-fh="STS">12%</span></article></div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="teal" data-fh="CUB-2.2"><article class="fh-cube-card"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$184k</b><div class="fh-cube-card__text"><b>Pipeline</b><small>Open deals · sample</small></div><span data-fh-slot="value" class="fh-stat__change" data-trend="up" data-fh="STS">12%</span></article></div></div></div>
```

### CUB-2.3 · Stacked

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="violet" data-fh="CUB-2.3"><article class="fh-cube-card fh-cube-card--stack"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$1,695</b><div class="fh-cube-card__text"><b>AI agent</b><small>Per month, after setup</small></div><ul data-fh-slot="body" class="fh-cubes" data-fh="CUB-3"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">24/7</b> coverage</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">3</b> channels</li></ul></article></div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="violet" data-fh="CUB-2.3"><article class="fh-cube-card fh-cube-card--stack"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$1,695</b><div class="fh-cube-card__text"><b>AI agent</b><small>Per month, after setup</small></div><ul data-fh-slot="body" class="fh-cubes" data-fh="CUB-3"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">24/7</b> coverage</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">3</b> channels</li></ul></article></div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="violet" data-fh="CUB-2.3"><article class="fh-cube-card fh-cube-card--stack"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$1,695</b><div class="fh-cube-card__text"><b>AI agent</b><small>Per month, after setup</small></div><ul data-fh-slot="body" class="fh-cubes" data-fh="CUB-3"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">24/7</b> coverage</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">3</b> channels</li></ul></article></div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="violet" data-fh="CUB-2.3"><article class="fh-cube-card fh-cube-card--stack"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$1,695</b><div class="fh-cube-card__text"><b>AI agent</b><small>Per month, after setup</small></div><ul data-fh-slot="body" class="fh-cubes" data-fh="CUB-3"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">24/7</b> coverage</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">3</b> channels</li></ul></article></div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-cube-cards" data-tone="violet" data-fh="CUB-2.3"><article class="fh-cube-card fh-cube-card--stack"><b data-fh-slot="mark" class="fh-cube" data-fh="CUB">$1,695</b><div class="fh-cube-card__text"><b>AI agent</b><small>Per month, after setup</small></div><ul data-fh-slot="body" class="fh-cubes" data-fh="CUB-3"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">24/7</b> coverage</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">3</b> channels</li></ul></article></div></div></div>
```

### CUB-2.4 · Strip

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cube-cards fh-cube-cards--strip" style="--fh-cube-card-min: 8rem" data-fh="CUB-2.4"><li class="fh-cube-card" data-tone="amber"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">3</b><div class="fh-cube-card__text"><b>Tasks today</b><small>2 overdue</small></div></li><li class="fh-cube-card" data-tone="sky"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">2</b><div class="fh-cube-card__text"><b>Meetings</b><small>Next at 2:30 PM</small></div></li></ul></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cube-cards fh-cube-cards--strip" style="--fh-cube-card-min: 8rem" data-fh="CUB-2.4"><li class="fh-cube-card" data-tone="amber"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">3</b><div class="fh-cube-card__text"><b>Tasks today</b><small>2 overdue</small></div></li><li class="fh-cube-card" data-tone="sky"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">2</b><div class="fh-cube-card__text"><b>Meetings</b><small>Next at 2:30 PM</small></div></li></ul></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cube-cards fh-cube-cards--strip" style="--fh-cube-card-min: 8rem" data-fh="CUB-2.4"><li class="fh-cube-card" data-tone="amber"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">3</b><div class="fh-cube-card__text"><b>Tasks today</b><small>2 overdue</small></div></li><li class="fh-cube-card" data-tone="sky"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">2</b><div class="fh-cube-card__text"><b>Meetings</b><small>Next at 2:30 PM</small></div></li></ul></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cube-cards fh-cube-cards--strip" style="--fh-cube-card-min: 8rem" data-fh="CUB-2.4"><li class="fh-cube-card" data-tone="amber"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">3</b><div class="fh-cube-card__text"><b>Tasks today</b><small>2 overdue</small></div></li><li class="fh-cube-card" data-tone="sky"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">2</b><div class="fh-cube-card__text"><b>Meetings</b><small>Next at 2:30 PM</small></div></li></ul></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cube-cards fh-cube-cards--strip" style="--fh-cube-card-min: 8rem" data-fh="CUB-2.4"><li class="fh-cube-card" data-tone="amber"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">3</b><div class="fh-cube-card__text"><b>Tasks today</b><small>2 overdue</small></div></li><li class="fh-cube-card" data-tone="sky"><b data-fh-slot="mark" class="fh-cube fh-cube--outline" data-fh="CUB">2</b><div class="fh-cube-card__text"><b>Meetings</b><small>Next at 2:30 PM</small></div></li></ul></div></div>
```

## CUB-3 · Facts list

A short row of facts, each a value Cube and the word for what it counts. Built from parts only: the Cube draws the value; the list places the facts and walks the hue from the list's tone, so the facts read as one family. One size sets every cube and word; density moves the space between facts. Each row runs extra small to extra large.

### CUB-3.1 · Facts list

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">$1,250</b>fixed</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">14</b>days</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">4</b>deliverables</li></ul></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">$1,250</b>fixed</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">14</b>days</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">4</b>deliverables</li></ul></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">$1,250</b>fixed</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">14</b>days</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">4</b>deliverables</li></ul></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">$1,250</b>fixed</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">14</b>days</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">4</b>deliverables</li></ul></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">$1,250</b>fixed</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">14</b>days</li><li><b data-fh-slot="items" class="fh-cube" data-fh="CUB">4</b>deliverables</li></ul></div></div>
```
