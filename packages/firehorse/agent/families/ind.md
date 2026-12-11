# IND · Indicator

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/segments/indicator/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

What shows that something is loading, filling or full: the spinner, the skeleton, the progress bar, the meter and the ring. With no tone an indicator is neutral, never the accent; `data-tone` colours it, and the meter colours itself by its value. On the icon rail (the ring on the avatar rail). Each row runs extra small to extra large.

Layer: segment.

Classes: `fh-hcluster` `fh-spinner` `fh-skeleton` `fh-skeleton--block` `fh-skeleton--circle` `fh-progress` `fh-meter` `fh-ring`

## IND-1 · Spinner

### IND-1.1 · Spinner

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.1" role="status" aria-label="Loading"></span></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.1" role="status" aria-label="Loading"></span></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.1" role="status" aria-label="Loading"></span></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.1" role="status" aria-label="Loading"></span></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.1" role="status" aria-label="Loading"></span></div></div>
```

### IND-1.2 · Spinner, toned

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.2" data-tone="sky" role="status" aria-label="Loading"></span></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.2" data-tone="sky" role="status" aria-label="Loading"></span></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.2" data-tone="sky" role="status" aria-label="Loading"></span></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.2" data-tone="sky" role="status" aria-label="Loading"></span></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-spinner" data-fh="IND-1.2" data-tone="sky" role="status" aria-label="Loading"></span></div></div>
```

## IND-2 · Skeleton

### IND-2.1 · Skeleton, lines

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-skeleton" data-fh="IND-2.1" style="--fh-lines: 3; inline-size: 100%" aria-hidden="true"></div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-skeleton" data-fh="IND-2.1" style="--fh-lines: 3; inline-size: 100%" aria-hidden="true"></div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-skeleton" data-fh="IND-2.1" style="--fh-lines: 3; inline-size: 100%" aria-hidden="true"></div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-skeleton" data-fh="IND-2.1" style="--fh-lines: 3; inline-size: 100%" aria-hidden="true"></div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-skeleton" data-fh="IND-2.1" style="--fh-lines: 3; inline-size: 100%" aria-hidden="true"></div></div></div>
```

### IND-2.2 · Skeleton, block

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--block" data-fh="IND-2.2" style="inline-size: 100%" aria-hidden="true"></span></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--block" data-fh="IND-2.2" style="inline-size: 100%" aria-hidden="true"></span></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--block" data-fh="IND-2.2" style="inline-size: 100%" aria-hidden="true"></span></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--block" data-fh="IND-2.2" style="inline-size: 100%" aria-hidden="true"></span></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--block" data-fh="IND-2.2" style="inline-size: 100%" aria-hidden="true"></span></div></div>
```

### IND-2.3 · Skeleton, circle

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--circle" data-fh="IND-2.3" aria-hidden="true"></span></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--circle" data-fh="IND-2.3" aria-hidden="true"></span></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--circle" data-fh="IND-2.3" aria-hidden="true"></span></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--circle" data-fh="IND-2.3" aria-hidden="true"></span></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-skeleton fh-skeleton--circle" data-fh="IND-2.3" aria-hidden="true"></span></div></div>
```

## IND-3 · Progress

### IND-3.1 · Progress

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.1" value="64" max="100">64%</progress></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.1" value="64" max="100">64%</progress></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.1" value="64" max="100">64%</progress></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.1" value="64" max="100">64%</progress></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.1" value="64" max="100">64%</progress></div></div>
```

### IND-3.2 · Progress, toned

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.2" data-tone="lime" value="64" max="100">64%</progress></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.2" data-tone="lime" value="64" max="100">64%</progress></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.2" data-tone="lime" value="64" max="100">64%</progress></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.2" data-tone="lime" value="64" max="100">64%</progress></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.2" data-tone="lime" value="64" max="100">64%</progress></div></div>
```

### IND-3.3 · Progress, indeterminate

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.3" data-tone="sky">Loading</progress></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.3" data-tone="sky">Loading</progress></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.3" data-tone="sky">Loading</progress></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.3" data-tone="sky">Loading</progress></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><progress class="fh-progress" data-fh="IND-3.3" data-tone="sky">Loading</progress></div></div>
```

## IND-4 · Meter

### IND-4.1 · Meter, good

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.1" min="0" max="100" low="70" high="90" optimum="10" value="40">40</meter></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.1" min="0" max="100" low="70" high="90" optimum="10" value="40">40</meter></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.1" min="0" max="100" low="70" high="90" optimum="10" value="40">40</meter></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.1" min="0" max="100" low="70" high="90" optimum="10" value="40">40</meter></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.1" min="0" max="100" low="70" high="90" optimum="10" value="40">40</meter></div></div>
```

### IND-4.2 · Meter, high

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.2" min="0" max="100" low="70" high="90" optimum="10" value="80">80</meter></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.2" min="0" max="100" low="70" high="90" optimum="10" value="80">80</meter></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.2" min="0" max="100" low="70" high="90" optimum="10" value="80">80</meter></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.2" min="0" max="100" low="70" high="90" optimum="10" value="80">80</meter></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.2" min="0" max="100" low="70" high="90" optimum="10" value="80">80</meter></div></div>
```

### IND-4.3 · Meter, over

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.3" min="0" max="100" low="70" high="90" optimum="10" value="96">96</meter></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.3" min="0" max="100" low="70" high="90" optimum="10" value="96">96</meter></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.3" min="0" max="100" low="70" high="90" optimum="10" value="96">96</meter></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.3" min="0" max="100" low="70" high="90" optimum="10" value="96">96</meter></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><meter class="fh-meter" data-fh="IND-4.3" min="0" max="100" low="70" high="90" optimum="10" value="96">96</meter></div></div>
```

## IND-5 · Ring

### IND-5.1 · Ring

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.1" style="--fh-value: 72" role="img" aria-label="72 percent">72</div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.1" style="--fh-value: 72" role="img" aria-label="72 percent">72</div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.1" style="--fh-value: 72" role="img" aria-label="72 percent">72</div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.1" style="--fh-value: 72" role="img" aria-label="72 percent">72</div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.1" style="--fh-value: 72" role="img" aria-label="72 percent">72</div></div></div>
```

### IND-5.2 · Ring, toned

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.2" data-tone="teal" style="--fh-value: 38" role="img" aria-label="38 percent">38</div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.2" data-tone="teal" style="--fh-value: 38" role="img" aria-label="38 percent">38</div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.2" data-tone="teal" style="--fh-value: 38" role="img" aria-label="38 percent">38</div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.2" data-tone="teal" style="--fh-value: 38" role="img" aria-label="38 percent">38</div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><div class="fh-ring" data-fh="IND-5.2" data-tone="teal" style="--fh-value: 38" role="img" aria-label="38 percent">38</div></div></div>
```
