# WRT · Word rotator

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/foundations/word-rotator/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

The rolling word, without the usual wiring: no library, no word array in a script, no timers. Write the words in the markup and they take turns; change them by editing the HTML. `--walk` gives each word a step of the root colour's own family, held to a lightness that reads on each scheme. In a headline, or inside a paragraph.

Layer: segment.

Classes: `fh-display-2` `fh-rotator` `fh-rotator--walk` `fh-subtitle-1`

## WRT-1 · Word rotator

### WRT-1.1 · Headline

```html
<p class="fh-display-2">The design system that <span class="fh-rotator fh-rotator--walk" data-fh="WRT-1.1"><span>scales</span><span aria-hidden="true">adapts</span><span aria-hidden="true">fits</span><span aria-hidden="true">flexes</span><span aria-hidden="true">grows</span><span aria-hidden="true">adjusts</span><span aria-hidden="true">bends</span><span aria-hidden="true">shifts</span><span aria-hidden="true">responds</span></span>.</p>
```

### WRT-1.2 · In a paragraph

```html
<p class="fh-subtitle-1">Firehorse is the design system that <span class="fh-rotator fh-rotator--walk" data-fh="WRT-1.2"><span>scales</span><span aria-hidden="true">adapts</span><span aria-hidden="true">fits</span><span aria-hidden="true">grows</span><span aria-hidden="true">responds</span></span> with your product: every component reads the box it sits in, so nothing needs a breakpoint.</p>
```
