# SPC · Space

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/settings/spacing/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Fourteen steps, numbered in order: --fh-space-1 is the smallest (2px), --fh-space-14 the largest (96px). A hairline is --fh-border-thin, not a space. Every inset, gap and margin in Firehorse reads one of these, or a size, density or spacer token built on them: never a raw length.

Layer: setting.

Classes: `fh-space-scale`

```html
<div class="fh-space-scale" data-tone="lime" data-fh="SPC">
  <div><span>--fh-space-1</span><span>2px</span><i style="--s: var(--fh-space-1)"></i></div>
  <div><span>--fh-space-2</span><span>4px</span><i style="--s: var(--fh-space-2)"></i></div>
  <div><span>--fh-space-3</span><span>6px</span><i style="--s: var(--fh-space-3)"></i></div>
  <div><span>--fh-space-4</span><span>8px</span><i style="--s: var(--fh-space-4)"></i></div>
  <div><span>--fh-space-5</span><span>12px</span><i style="--s: var(--fh-space-5)"></i></div>
  <div><span>--fh-space-6</span><span>16px</span><i style="--s: var(--fh-space-6)"></i></div>
  <div><span>--fh-space-7</span><span>20px</span><i style="--s: var(--fh-space-7)"></i></div>
  <div><span>--fh-space-8</span><span>24px</span><i style="--s: var(--fh-space-8)"></i></div>
  <div><span>--fh-space-9</span><span>32px</span><i style="--s: var(--fh-space-9)"></i></div>
  <div><span>--fh-space-10</span><span>40px</span><i style="--s: var(--fh-space-10)"></i></div>
  <div><span>--fh-space-11</span><span>48px</span><i style="--s: var(--fh-space-11)"></i></div>
  <div><span>--fh-space-12</span><span>64px</span><i style="--s: var(--fh-space-12)"></i></div>
  <div><span>--fh-space-13</span><span>80px</span><i style="--s: var(--fh-space-13)"></i></div>
  <div><span>--fh-space-14</span><span>96px</span><i style="--s: var(--fh-space-14)"></i></div>
  <div><span>--fh-section-space</span><span>fluid</span><i style="--s: var(--fh-section-space)"></i></div>
</div>
```
