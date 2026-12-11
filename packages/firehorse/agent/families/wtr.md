# WTR · Width tiers

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/settings/width-tiers/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Five tiers, measured on containers, never the screen. A container query may only use 30rem, 48rem, 64rem or 80rem; tiers change layout, never the size of parts.

Layer: setting.

## WTR-1 · Tiers

### WTR-1.1 · Compact

```html
<div><b>Compact</b><code>under 30rem</code><i style="--w: 4rem"></i></div>
```

### WTR-1.2 · Narrow

```html
<div><b>Narrow</b><code>30 to 48rem</code><i style="--w: 30rem"></i></div>
```

### WTR-1.3 · Regular

```html
<div><b>Regular</b><code>48 to 64rem</code><i style="--w: 48rem"></i></div>
```

### WTR-1.4 · Wide

```html
<div><b>Wide</b><code>64 to 80rem</code><i style="--w: 64rem"></i></div>
```

### WTR-1.5 · Expanded

```html
<div><b>Expanded</b><code>from 80rem</code><i style="--w: 80rem"></i></div>
```
