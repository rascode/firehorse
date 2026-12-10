# BDG · Badge

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/segments/badge/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

One part, four variants. A label holds a short metadata word, a count a number, a dot a tone and a key one keyboard key. `fh-badge--fill` fills any of them one step, and `data-tone` sets the tone. The status of a record is an `fh-chip` with `data-status`, never a badge. Each row runs extra small to extra large.

Layer: segment.

Classes: `fh-hcluster` `fh-badge` `fh-badge--label` `fh-badge--fill` `fh-badge--count` `fh-badge--dot` `fh-badge--ring` `fh-badge--square` `fh-badge--diamond` `fh-badge--bar` `fh-badge--live` `fh-badge--key`

## BDG-1 · Label

### BDG-1.1 · Label

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--label">Required</span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--label">Required</span></span><span data-fh-size="md"><span class="fh-badge fh-badge--label">Required</span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--label">Required</span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--label">Required</span></span></div>
```

### BDG-1.2 · Label, toned

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--label" data-tone="lime">Live</span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--label" data-tone="lime">Live</span></span><span data-fh-size="md"><span class="fh-badge fh-badge--label" data-tone="lime">Live</span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--label" data-tone="lime">Live</span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--label" data-tone="lime">Live</span></span></div>
```

### BDG-1.3 · Label, filled

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--label fh-badge--fill">Beta</span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--label fh-badge--fill">Beta</span></span><span data-fh-size="md"><span class="fh-badge fh-badge--label fh-badge--fill">Beta</span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--label fh-badge--fill">Beta</span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--label fh-badge--fill">Beta</span></span></div>
```

### BDG-1.4 · Label, filled, toned

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--label fh-badge--fill" data-tone="amber">Beta</span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--label fh-badge--fill" data-tone="amber">Beta</span></span><span data-fh-size="md"><span class="fh-badge fh-badge--label fh-badge--fill" data-tone="amber">Beta</span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--label fh-badge--fill" data-tone="amber">Beta</span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--label fh-badge--fill" data-tone="amber">Beta</span></span></div>
```

## BDG-2 · Count

### BDG-2.1 · Count

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--count">14</span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--count">14</span></span><span data-fh-size="md"><span class="fh-badge fh-badge--count">14</span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--count">14</span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--count">14</span></span></div>
```

### BDG-2.2 · Count, toned

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--count" data-tone="sky">3 new</span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--count" data-tone="sky">3 new</span></span><span data-fh-size="md"><span class="fh-badge fh-badge--count" data-tone="sky">3 new</span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--count" data-tone="sky">3 new</span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--count" data-tone="sky">3 new</span></span></div>
```

### BDG-2.3 · Count, filled

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--count fh-badge--fill">8</span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--count fh-badge--fill">8</span></span><span data-fh-size="md"><span class="fh-badge fh-badge--count fh-badge--fill">8</span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--count fh-badge--fill">8</span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--count fh-badge--fill">8</span></span></div>
```

### BDG-2.4 · Count, filled, toned

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--count fh-badge--fill" data-tone="danger">2</span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--count fh-badge--fill" data-tone="danger">2</span></span><span data-fh-size="md"><span class="fh-badge fh-badge--count fh-badge--fill" data-tone="danger">2</span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--count fh-badge--fill" data-tone="danger">2</span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--count fh-badge--fill" data-tone="danger">2</span></span></div>
```

## BDG-3 · Dot

### BDG-3.1 · Dot

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--dot" data-tone="lime"></span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--dot" data-tone="lime"></span></span><span data-fh-size="md"><span class="fh-badge fh-badge--dot" data-tone="lime"></span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--dot" data-tone="lime"></span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--dot" data-tone="lime"></span></span></div>
```

### BDG-3.2 · Dot, ring

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--dot fh-badge--ring" data-tone="sky"></span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--dot fh-badge--ring" data-tone="sky"></span></span><span data-fh-size="md"><span class="fh-badge fh-badge--dot fh-badge--ring" data-tone="sky"></span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--dot fh-badge--ring" data-tone="sky"></span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--dot fh-badge--ring" data-tone="sky"></span></span></div>
```

### BDG-3.3 · Dot, square

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--dot fh-badge--square" data-tone="violet"></span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--dot fh-badge--square" data-tone="violet"></span></span><span data-fh-size="md"><span class="fh-badge fh-badge--dot fh-badge--square" data-tone="violet"></span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--dot fh-badge--square" data-tone="violet"></span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--dot fh-badge--square" data-tone="violet"></span></span></div>
```

### BDG-3.4 · Dot, diamond

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--dot fh-badge--diamond" data-tone="amber"></span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--dot fh-badge--diamond" data-tone="amber"></span></span><span data-fh-size="md"><span class="fh-badge fh-badge--dot fh-badge--diamond" data-tone="amber"></span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--dot fh-badge--diamond" data-tone="amber"></span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--dot fh-badge--diamond" data-tone="amber"></span></span></div>
```

### BDG-3.5 · Dot, bar

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--dot fh-badge--bar" data-tone="teal"></span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--dot fh-badge--bar" data-tone="teal"></span></span><span data-fh-size="md"><span class="fh-badge fh-badge--dot fh-badge--bar" data-tone="teal"></span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--dot fh-badge--bar" data-tone="teal"></span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--dot fh-badge--bar" data-tone="teal"></span></span></div>
```

### BDG-3.6 · Dot, live

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-badge fh-badge--dot fh-badge--live" data-tone="lime"></span></span><span data-fh-size="sm"><span class="fh-badge fh-badge--dot fh-badge--live" data-tone="lime"></span></span><span data-fh-size="md"><span class="fh-badge fh-badge--dot fh-badge--live" data-tone="lime"></span></span><span data-fh-size="lg"><span class="fh-badge fh-badge--dot fh-badge--live" data-tone="lime"></span></span><span data-fh-size="xl"><span class="fh-badge fh-badge--dot fh-badge--live" data-tone="lime"></span></span></div>
```

## BDG-4 · Key

### BDG-4.1 · Key

```html
<div class="fh-hcluster"><span data-fh-size="xs"><kbd class="fh-badge fh-badge--key">K</kbd></span><span data-fh-size="sm"><kbd class="fh-badge fh-badge--key">K</kbd></span><span data-fh-size="md"><kbd class="fh-badge fh-badge--key">K</kbd></span><span data-fh-size="lg"><kbd class="fh-badge fh-badge--key">K</kbd></span><span data-fh-size="xl"><kbd class="fh-badge fh-badge--key">K</kbd></span></div>
```

### BDG-4.2 · Key, filled

```html
<div class="fh-hcluster"><span data-fh-size="xs"><kbd class="fh-badge fh-badge--key fh-badge--fill">Esc</kbd></span><span data-fh-size="sm"><kbd class="fh-badge fh-badge--key fh-badge--fill">Esc</kbd></span><span data-fh-size="md"><kbd class="fh-badge fh-badge--key fh-badge--fill">Esc</kbd></span><span data-fh-size="lg"><kbd class="fh-badge fh-badge--key fh-badge--fill">Esc</kbd></span><span data-fh-size="xl"><kbd class="fh-badge fh-badge--key fh-badge--fill">Esc</kbd></span></div>
```

### BDG-4.3 · Shortcut

```html
<div class="fh-hcluster"><span data-fh-size="xs"><kbd class="fh-badge fh-badge--key"><kbd>CMD</kbd><kbd>K</kbd></kbd></span><span data-fh-size="sm"><kbd class="fh-badge fh-badge--key"><kbd>CMD</kbd><kbd>K</kbd></kbd></span><span data-fh-size="md"><kbd class="fh-badge fh-badge--key"><kbd>CMD</kbd><kbd>K</kbd></kbd></span><span data-fh-size="lg"><kbd class="fh-badge fh-badge--key"><kbd>CMD</kbd><kbd>K</kbd></kbd></span><span data-fh-size="xl"><kbd class="fh-badge fh-badge--key"><kbd>CMD</kbd><kbd>K</kbd></kbd></span></div>
```
