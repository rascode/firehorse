# MED · Media

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/segments/media-segment/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

A small framed picture of a file: the image, a portrait page, or a tile that names its kind; a row with +N after the limit, and a gallery that wraps. On the inline rail: side, corner and the tile's mono caps step together. Neutral. Each row runs extra small to extra large.

States, on its page at `#state-<key>` with sub-ID `MED.<key>`: `default`, `focus-visible` (`:focus-visible` or `:focus-within`).

Layer: segment.

Classes: `fh-hcluster` `fh-thumb` `fh-thumb--portrait` `fh-thumb--tile` `fh-thumbs-row` `fh-thumb--more` `fh-thumb-gallery`

## MED-1 · Thumbnail

### MED-1.1 · Image

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-thumb" data-fh="MED-1.1"><img src="img/shop/ceramic-jar.svg" alt></span></span><span data-fh-size="sm"><span class="fh-thumb" data-fh="MED-1.1"><img src="img/shop/ceramic-jar.svg" alt></span></span><span data-fh-size="md"><span class="fh-thumb" data-fh="MED-1.1"><img src="img/shop/ceramic-jar.svg" alt></span></span><span data-fh-size="lg"><span class="fh-thumb" data-fh="MED-1.1"><img src="img/shop/ceramic-jar.svg" alt></span></span><span data-fh-size="xl"><span class="fh-thumb" data-fh="MED-1.1"><img src="img/shop/ceramic-jar.svg" alt></span></span></div>
```

### MED-1.2 · Portrait

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-thumb fh-thumb--portrait" data-fh="MED-1.2"><img src="img/shop/candle.svg" alt></span></span><span data-fh-size="sm"><span class="fh-thumb fh-thumb--portrait" data-fh="MED-1.2"><img src="img/shop/candle.svg" alt></span></span><span data-fh-size="md"><span class="fh-thumb fh-thumb--portrait" data-fh="MED-1.2"><img src="img/shop/candle.svg" alt></span></span><span data-fh-size="lg"><span class="fh-thumb fh-thumb--portrait" data-fh="MED-1.2"><img src="img/shop/candle.svg" alt></span></span><span data-fh-size="xl"><span class="fh-thumb fh-thumb--portrait" data-fh="MED-1.2"><img src="img/shop/candle.svg" alt></span></span></div>
```

### MED-1.3 · Tile

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-thumb fh-thumb--tile" data-fh="MED-1.3">PDF</span></span><span data-fh-size="sm"><span class="fh-thumb fh-thumb--tile" data-fh="MED-1.3">PDF</span></span><span data-fh-size="md"><span class="fh-thumb fh-thumb--tile" data-fh="MED-1.3">PDF</span></span><span data-fh-size="lg"><span class="fh-thumb fh-thumb--tile" data-fh="MED-1.3">PDF</span></span><span data-fh-size="xl"><span class="fh-thumb fh-thumb--tile" data-fh="MED-1.3">PDF</span></span></div>
```

## MED-2 · Sets

### MED-2.1 · Row, +N

```html
<div class="fh-hcluster"><span data-fh-size="xs"><span class="fh-thumbs-row" data-fh="MED-2.1" role="group" aria-label="5 images"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb fh-thumb--tile fh-thumb--more" data-fh="MED" aria-hidden="true">+2</span></span></span><span data-fh-size="sm"><span class="fh-thumbs-row" data-fh="MED-2.1" role="group" aria-label="5 images"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb fh-thumb--tile fh-thumb--more" data-fh="MED" aria-hidden="true">+2</span></span></span><span data-fh-size="md"><span class="fh-thumbs-row" data-fh="MED-2.1" role="group" aria-label="5 images"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb fh-thumb--tile fh-thumb--more" data-fh="MED" aria-hidden="true">+2</span></span></span><span data-fh-size="lg"><span class="fh-thumbs-row" data-fh="MED-2.1" role="group" aria-label="5 images"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb fh-thumb--tile fh-thumb--more" data-fh="MED" aria-hidden="true">+2</span></span></span><span data-fh-size="xl"><span class="fh-thumbs-row" data-fh="MED-2.1" role="group" aria-label="5 images"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb fh-thumb--tile fh-thumb--more" data-fh="MED" aria-hidden="true">+2</span></span></span></div>
```

### MED-2.2 · Gallery

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: center"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-thumb-gallery" data-fh="MED-2.2"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/dropper.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/balm-tin.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/amber-tincture.svg" alt></span></span></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-thumb-gallery" data-fh="MED-2.2"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/dropper.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/balm-tin.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/amber-tincture.svg" alt></span></span></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-thumb-gallery" data-fh="MED-2.2"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/dropper.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/balm-tin.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/amber-tincture.svg" alt></span></span></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-thumb-gallery" data-fh="MED-2.2"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/dropper.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/balm-tin.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/amber-tincture.svg" alt></span></span></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0; display: flex; align-items: center"><span class="fh-thumb-gallery" data-fh="MED-2.2"><span class="fh-thumb" data-fh="MED"><img src="img/shop/ceramic-jar.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/candle.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/soap.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/dropper.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/balm-tin.svg" alt></span><span class="fh-thumb" data-fh="MED"><img src="img/shop/amber-tincture.svg" alt></span></span></div></div>
```
