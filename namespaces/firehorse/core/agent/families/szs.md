# SZS · Size scale

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/settings/size-scale/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Five steps, XS to XL, set with data-fh-size on any element. Every part reads its step's control height, inline height, inset, icon, gap, corner and avatar; the text changes only at the ends. Each row below is drawn by the scale itself.

Layer: setting.

Classes: `fh-size-scale__row` `fh-size-scale__cell` `fh-size-scale__box` `fh-size-scale__text`

## SZS-1 · Steps

### SZS-1.1 · XS

```html
<div class="fh-size-scale__row" data-fh-size="xs"><b>XS</b><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control)"></i><code>1.5rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-control-pad); --h: var(--fh-gap-bound)"></i><code>0.5rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-inline)"></i><code>1.125rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-inline-pad); --h: var(--fh-gap-bound)"></i><code>0.375rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-icon)"></i><code>0.75rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-gap); --h: var(--fh-gap-bound)"></i><code>0.25rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control); --r: var(--fh-size-radius)"></i><code>3px</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-avatar); --r: 50%"></i><code>1.375rem</code></span><span class="fh-size-scale__cell"><span class="fh-size-scale__text" style="font-size: var(--fh-size-control-text)">Aa</span><code>caption · micro</code></span></div>
```

### SZS-1.2 · S

```html
<div class="fh-size-scale__row" data-fh-size="sm"><b>S</b><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control)"></i><code>1.875rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-control-pad); --h: var(--fh-gap-bound)"></i><code>0.75rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-inline)"></i><code>1.375rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-inline-pad); --h: var(--fh-gap-bound)"></i><code>0.5rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-icon)"></i><code>0.875rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-gap); --h: var(--fh-gap-bound)"></i><code>0.375rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control); --r: var(--fh-size-radius)"></i><code>5px</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-avatar); --r: 50%"></i><code>1.75rem</code></span><span class="fh-size-scale__cell"><span class="fh-size-scale__text" style="font-size: var(--fh-size-control-text)">Aa</span><code>small · micro</code></span></div>
```

### SZS-1.3 · M

```html
<div class="fh-size-scale__row" data-fh-size="md"><b>M</b><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control)"></i><code>2.25rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-control-pad); --h: var(--fh-gap-bound)"></i><code>1rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-inline)"></i><code>1.75rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-inline-pad); --h: var(--fh-gap-bound)"></i><code>0.625rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-icon)"></i><code>1rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-gap); --h: var(--fh-gap-bound)"></i><code>0.5rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control); --r: var(--fh-size-radius)"></i><code>7px</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-avatar); --r: 50%"></i><code>2.25rem</code></span><span class="fh-size-scale__cell"><span class="fh-size-scale__text" style="font-size: var(--fh-size-control-text)">Aa</span><code>small · micro</code></span></div>
```

### SZS-1.4 · L

```html
<div class="fh-size-scale__row" data-fh-size="lg"><b>L</b><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control)"></i><code>3rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-control-pad); --h: var(--fh-gap-bound)"></i><code>1.25rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-inline)"></i><code>2.25rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-inline-pad); --h: var(--fh-gap-bound)"></i><code>0.75rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-icon)"></i><code>1.125rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-gap); --h: var(--fh-gap-bound)"></i><code>0.75rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control); --r: var(--fh-size-radius)"></i><code>10px</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-avatar); --r: 50%"></i><code>3rem</code></span><span class="fh-size-scale__cell"><span class="fh-size-scale__text" style="font-size: var(--fh-size-control-text)">Aa</span><code>small · micro</code></span></div>
```

### SZS-1.5 · XL

```html
<div class="fh-size-scale__row" data-fh-size="xl"><b>XL</b><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control)"></i><code>3.75rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-control-pad); --h: var(--fh-gap-bound)"></i><code>1.5rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-inline)"></i><code>2.75rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-inline-pad); --h: var(--fh-gap-bound)"></i><code>1rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-icon)"></i><code>1.25rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--w: var(--fh-size-gap); --h: var(--fh-gap-bound)"></i><code>1rem</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-control); --r: var(--fh-size-radius)"></i><code>14px</code></span><span class="fh-size-scale__cell"><i class="fh-size-scale__box" style="--h: var(--fh-size-avatar); --r: 50%"></i><code>5.5rem</code></span><span class="fh-size-scale__cell"><span class="fh-size-scale__text" style="font-size: var(--fh-size-control-text)">Aa</span><code>body · caption</code></span></div>
```
