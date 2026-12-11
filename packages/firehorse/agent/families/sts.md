# STS · Stat

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/segments/stat/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

A figure, its label and its change. The figure takes the title rail (H6 at XS to H1 at XL), the label the caps rail, the change the badge rail; data-fh-size sets it and density never does. Neutral: the ink, never the accent; up is the success colour, down the danger colour, flipped by data-good="down". The metric tile, the stats strip and the Values figures draw their figures from it.

Layer: segment.

Classes: `fh-hcluster` `fh-stat` `fh-stat__label` `fh-stat__figure` `fh-stat__change` `fh-stat--inline` `fh-stat--end`

## STS-1 · Stat

### STS-1.1 · Stat

```html
<div class="fh-hcluster"><span data-fh-size="xs"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span></div></span><span data-fh-size="sm"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span></div></span><span data-fh-size="md"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span></div></span><span data-fh-size="lg"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span></div></span><span data-fh-size="xl"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span></div></span></div>
```

### STS-1.2 · With change

```html
<div class="fh-hcluster"><span data-fh-size="xs"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span><span class="fh-stat__change" data-trend="up">8%</span></div></span><span data-fh-size="sm"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span><span class="fh-stat__change" data-trend="up">8%</span></div></span><span data-fh-size="md"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span><span class="fh-stat__change" data-trend="up">8%</span></div></span><span data-fh-size="lg"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span><span class="fh-stat__change" data-trend="up">8%</span></div></span><span data-fh-size="xl"><div class="fh-stat" data-fh="STS"><span class="fh-stat__label">Revenue</span><span class="fh-stat__figure">$12.4k</span><span class="fh-stat__change" data-trend="up">8%</span></div></span></div>
```

### STS-1.3 · Change, down is good

```html
<div class="fh-hcluster"><span data-fh-size="xs"><div class="fh-stat" data-fh="STS" data-good="down"><span class="fh-stat__label">Cost</span><span class="fh-stat__figure">$3.1k</span><span class="fh-stat__change" data-trend="down">4%</span></div></span><span data-fh-size="sm"><div class="fh-stat" data-fh="STS" data-good="down"><span class="fh-stat__label">Cost</span><span class="fh-stat__figure">$3.1k</span><span class="fh-stat__change" data-trend="down">4%</span></div></span><span data-fh-size="md"><div class="fh-stat" data-fh="STS" data-good="down"><span class="fh-stat__label">Cost</span><span class="fh-stat__figure">$3.1k</span><span class="fh-stat__change" data-trend="down">4%</span></div></span><span data-fh-size="lg"><div class="fh-stat" data-fh="STS" data-good="down"><span class="fh-stat__label">Cost</span><span class="fh-stat__figure">$3.1k</span><span class="fh-stat__change" data-trend="down">4%</span></div></span><span data-fh-size="xl"><div class="fh-stat" data-fh="STS" data-good="down"><span class="fh-stat__label">Cost</span><span class="fh-stat__figure">$3.1k</span><span class="fh-stat__change" data-trend="down">4%</span></div></span></div>
```

## STS-2 · Layout

### STS-2.1 · Inline

```html
<div class="fh-hcluster"><span data-fh-size="xs"><div class="fh-stat fh-stat--inline" data-fh="STS"><span class="fh-stat__label">day streak</span><span class="fh-stat__figure">12</span></div></span><span data-fh-size="sm"><div class="fh-stat fh-stat--inline" data-fh="STS"><span class="fh-stat__label">day streak</span><span class="fh-stat__figure">12</span></div></span><span data-fh-size="md"><div class="fh-stat fh-stat--inline" data-fh="STS"><span class="fh-stat__label">day streak</span><span class="fh-stat__figure">12</span></div></span><span data-fh-size="lg"><div class="fh-stat fh-stat--inline" data-fh="STS"><span class="fh-stat__label">day streak</span><span class="fh-stat__figure">12</span></div></span><span data-fh-size="xl"><div class="fh-stat fh-stat--inline" data-fh="STS"><span class="fh-stat__label">day streak</span><span class="fh-stat__figure">12</span></div></span></div>
```

### STS-2.2 · End

```html
<div class="fh-hcluster"><span data-fh-size="xs"><div class="fh-stat fh-stat--end" data-fh="STS"><span class="fh-stat__label">Balance</span><span class="fh-stat__figure">$4,820</span><span class="fh-stat__change" data-trend="flat">0%</span></div></span><span data-fh-size="sm"><div class="fh-stat fh-stat--end" data-fh="STS"><span class="fh-stat__label">Balance</span><span class="fh-stat__figure">$4,820</span><span class="fh-stat__change" data-trend="flat">0%</span></div></span><span data-fh-size="md"><div class="fh-stat fh-stat--end" data-fh="STS"><span class="fh-stat__label">Balance</span><span class="fh-stat__figure">$4,820</span><span class="fh-stat__change" data-trend="flat">0%</span></div></span><span data-fh-size="lg"><div class="fh-stat fh-stat--end" data-fh="STS"><span class="fh-stat__label">Balance</span><span class="fh-stat__figure">$4,820</span><span class="fh-stat__change" data-trend="flat">0%</span></div></span><span data-fh-size="xl"><div class="fh-stat fh-stat--end" data-fh="STS"><span class="fh-stat__label">Balance</span><span class="fh-stat__figure">$4,820</span><span class="fh-stat__change" data-trend="flat">0%</span></div></span></div>
```
