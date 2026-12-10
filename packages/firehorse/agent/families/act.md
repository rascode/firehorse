# ACT · Action & link

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/segments/link/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Section CTAs and card actions: mono caps with a dashed underline and an arrow, at the caption size or one step larger (`--lg`), each in the ink or a tone (`data-tone`). Text links for running copy. A scroll cue is a line of heavy mono caps that ends in a down arrow, for under a hero; underline a phrase in it with `fh-action__phrase`.

States, on its page at `#state-<key>` with sub-ID `ACT.<key>`: `default`, `hover` (`:hover`).

Layer: segment.

Classes: `fh-hcluster` `fh-action` `fh-body-sm` `fh-link` `fh-link--quiet` `fh-action--cue` `fh-action__phrase`

## ACT-1 · Action

### ACT-1.1 · Action

```html
<div class="fh-hcluster"><span data-fh-size="xs"><a class="fh-action" data-fh="ACT-1.1" href="#c-action">View all</a></span><span data-fh-size="sm"><a class="fh-action" data-fh="ACT-1.1" href="#c-action">View all</a></span><span data-fh-size="md"><a class="fh-action" data-fh="ACT-1.1" href="#c-action">View all</a></span><span data-fh-size="lg"><a class="fh-action" data-fh="ACT-1.1" href="#c-action">View all</a></span><span data-fh-size="xl"><a class="fh-action" data-fh="ACT-1.1" href="#c-action">View all</a></span></div>
```

### ACT-1.2 · Toned

```html
<div class="fh-hcluster"><span data-fh-size="xs"><a class="fh-action" data-fh="ACT-1.2" data-tone="teal" href="#c-action">View all</a></span><span data-fh-size="sm"><a class="fh-action" data-fh="ACT-1.2" data-tone="teal" href="#c-action">View all</a></span><span data-fh-size="md"><a class="fh-action" data-fh="ACT-1.2" data-tone="teal" href="#c-action">View all</a></span><span data-fh-size="lg"><a class="fh-action" data-fh="ACT-1.2" data-tone="teal" href="#c-action">View all</a></span><span data-fh-size="xl"><a class="fh-action" data-fh="ACT-1.2" data-tone="teal" href="#c-action">View all</a></span></div>
```

## ACT-2 · Link

### ACT-2.1 · Text link

```html
<div class="fh-hcluster"><span data-fh-size="xs"><p class="fh-body-sm">Read the <a class="fh-link" data-fh="ACT-2.1" href="#c-action">size scale plan</a>.</p></span><span data-fh-size="sm"><p class="fh-body-sm">Read the <a class="fh-link" data-fh="ACT-2.1" href="#c-action">size scale plan</a>.</p></span><span data-fh-size="md"><p class="fh-body-sm">Read the <a class="fh-link" data-fh="ACT-2.1" href="#c-action">size scale plan</a>.</p></span><span data-fh-size="lg"><p class="fh-body-sm">Read the <a class="fh-link" data-fh="ACT-2.1" href="#c-action">size scale plan</a>.</p></span><span data-fh-size="xl"><p class="fh-body-sm">Read the <a class="fh-link" data-fh="ACT-2.1" href="#c-action">size scale plan</a>.</p></span></div>
```

### ACT-2.2 · Quiet link

```html
<div class="fh-hcluster"><span data-fh-size="xs"><p class="fh-body-sm">Read the <a class="fh-link fh-link--quiet" data-fh="ACT-2.2" href="#c-action">size scale plan</a>.</p></span><span data-fh-size="sm"><p class="fh-body-sm">Read the <a class="fh-link fh-link--quiet" data-fh="ACT-2.2" href="#c-action">size scale plan</a>.</p></span><span data-fh-size="md"><p class="fh-body-sm">Read the <a class="fh-link fh-link--quiet" data-fh="ACT-2.2" href="#c-action">size scale plan</a>.</p></span><span data-fh-size="lg"><p class="fh-body-sm">Read the <a class="fh-link fh-link--quiet" data-fh="ACT-2.2" href="#c-action">size scale plan</a>.</p></span><span data-fh-size="xl"><p class="fh-body-sm">Read the <a class="fh-link fh-link--quiet" data-fh="ACT-2.2" href="#c-action">size scale plan</a>.</p></span></div>
```

## ACT-3 · Cue

### ACT-3.1 · Scroll cue

```html
<div class="fh-hcluster"><span data-fh-size="xs"><p class="fh-action fh-action--cue" data-fh="ACT-3.1">Built for <u class="fh-action__phrase">modern workflows</u></p></span><span data-fh-size="sm"><p class="fh-action fh-action--cue" data-fh="ACT-3.1">Built for <u class="fh-action__phrase">modern workflows</u></p></span><span data-fh-size="md"><p class="fh-action fh-action--cue" data-fh="ACT-3.1">Built for <u class="fh-action__phrase">modern workflows</u></p></span><span data-fh-size="lg"><p class="fh-action fh-action--cue" data-fh="ACT-3.1">Built for <u class="fh-action__phrase">modern workflows</u></p></span><span data-fh-size="xl"><p class="fh-action fh-action--cue" data-fh="ACT-3.1">Built for <u class="fh-action__phrase">modern workflows</u></p></span></div>
```

### ACT-3.2 · Scroll cue, toned

```html
<div class="fh-hcluster"><span data-fh-size="xs"><p class="fh-action fh-action--cue" data-fh="ACT-3.2" data-tone="teal">Built for <u class="fh-action__phrase">modern workflows</u></p></span><span data-fh-size="sm"><p class="fh-action fh-action--cue" data-fh="ACT-3.2" data-tone="teal">Built for <u class="fh-action__phrase">modern workflows</u></p></span><span data-fh-size="md"><p class="fh-action fh-action--cue" data-fh="ACT-3.2" data-tone="teal">Built for <u class="fh-action__phrase">modern workflows</u></p></span><span data-fh-size="lg"><p class="fh-action fh-action--cue" data-fh="ACT-3.2" data-tone="teal">Built for <u class="fh-action__phrase">modern workflows</u></p></span><span data-fh-size="xl"><p class="fh-action fh-action--cue" data-fh="ACT-3.2" data-tone="teal">Built for <u class="fh-action__phrase">modern workflows</u></p></span></div>
```
