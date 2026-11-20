# Firehorse — patterns

> Patterns by Index ID, v1.1.3. Generated from https://firehorse.rascode.dev/patterns/.
> A pattern is a ready-made answer to a common need, built only from the levels below it
> (tokens, parts, components). When a person names a pattern, build it from the markup here
> and change only the content. Rules: [system.md](system.md). Every component's markup:
> [components.md](components.md).

## DRP · Menus as rows

Every menu in Firehorse is a list of option rows: the button menu, the ⌘K palette and the row actions.

- **Made of Option, Row, Button.**
- **Address:** /patterns/menus-as-rows/

### DRP-1.1 · Default › Default

```html
<div class="fh-menu" role="menu" aria-label="Sample menu (static)" style="position: static; display: block; margin: 0; opacity: 1; translate: none; max-inline-size: 16rem" data-fh="DRP-1.1">
```

### DRP-1.2 · Default › Inset

```html
<div class="fh-menu fh-menu--inset" role="menu" aria-label="Sample inset menu (static)" style="position: static; display: block; margin: 0; opacity: 1; translate: none; max-inline-size: 16rem" data-fh="DRP-1.2">
```

### DRP-2.1 · Tile menu › Tile menu

```html
<div class="fh-menu fh-menu--tiles" role="dialog" aria-label="Send to an agent (static)" style="position: relative; inset: auto; margin: 0; opacity: 1; translate: none; max-block-size: none;" data-fh="DRP-2.1">
```

### DRP-3.1 · Context menu › Context menu

```html
<div class="fh-cluster" style="align-items: start">
```

### DRP-4.2 · Rich menu › Display menu

```html
<div class="fh-menu fh-menu--rich fh-menu--display" role="menu" aria-label="Stage, display (static)" style="position: static; display: block; margin: 0; opacity: 1; translate: none; max-block-size: none" data-fh="DRP-4.2">
```

## CUB-3 · Facts list

Figures with their labels, in a row or a grid. The fact strip on every level page is one.

- **Made of Cube cards.**
- **Address:** /patterns/facts-lists/

### CUB-3.1 · Facts list › Facts list

```html
<div class="fh-cluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b class="fh-cube" data-fh="CUB-3.1">$1,250</b>fixed</li><li><b class="fh-cube" data-fh="CUB-3.1">14</b>days</li><li><b class="fh-cube" data-fh="CUB-3.1">4</b>deliverables</li></ul></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b class="fh-cube" data-fh="CUB-3.1">$1,250</b>fixed</li><li><b class="fh-cube" data-fh="CUB-3.1">14</b>days</li><li><b class="fh-cube" data-fh="CUB-3.1">4</b>deliverables</li></ul></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b class="fh-cube" data-fh="CUB-3.1">$1,250</b>fixed</li><li><b class="fh-cube" data-fh="CUB-3.1">14</b>days</li><li><b class="fh-cube" data-fh="CUB-3.1">4</b>deliverables</li></ul></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b class="fh-cube" data-fh="CUB-3.1">$1,250</b>fixed</li><li><b class="fh-cube" data-fh="CUB-3.1">14</b>days</li><li><b class="fh-cube" data-fh="CUB-3.1">4</b>deliverables</li></ul></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><ul class="fh-cubes" data-tone="teal" data-fh="CUB-3.1"><li><b class="fh-cube" data-fh="CUB-3.1">$1,250</b>fixed</li><li><b class="fh-cube" data-fh="CUB-3.1">14</b>days</li><li><b class="fh-cube" data-fh="CUB-3.1">4</b>deliverables</li></ul></div></div>
```
