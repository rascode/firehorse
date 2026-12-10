<!-- This file and namespaces/firehorse/core/README.md (the one npm shows) are kept identical. Edit both. -->

<h1 align="center">Firehorse</h1>

<p align="center">
  <strong>The agent-first CSS design system. Every component fits the box it's in, not the screen.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/firehorse"><img alt="npm version" src="https://img.shields.io/npm/v/firehorse?label=npm&color=e4572e"></a>
  <a href="https://github.com/rascode/firehorse/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-222"></a>
  <a href="https://firehorse.design"><img alt="Docs at firehorse.design" src="https://img.shields.io/badge/docs-firehorse.design-222"></a>
</p>

<p align="center">
  <a href="https://firehorse.design">Docs</a> ·
  <a href="https://firehorse.design/components/">Components</a> ·
  <a href="https://firehorse.design/agents/">For agents</a> ·
  <a href="https://firehorse.design/pro/">Pro</a> ·
  <a href="https://firehorse.design/stable/">News</a>
</p>

---

Firehorse is a design system built so a person or an AI coding agent can build on-system the first time, without guessing. It ships an MCP server, stable component IDs, written rules and checks, alongside plain CSS. Link one stylesheet, write ordinary HTML with `fh-` classes, and you get a dark-first, accessible interface that works in any framework, or none. A card dropped into a narrow sidebar lays itself out for the sidebar; the same card in a wide grid lays itself out for the grid. No breakpoints to tune, no JavaScript to load.

> **Status:** `1.0.0-beta.1`. The class names are settling; pin your version while Firehorse is in beta.

## Why Firehorse

- **Components respond to their container, not the window.** Every page slot is a container query box. The CSS has no screen-width breakpoints at all, and the build fails if one sneaks in.
- **Your CSS always wins, without `!important`.** Firehorse sits in nine named cascade layers, so any style you write outside them overrides it.
- **Contrast is checked, not promised.** Every text color passes WCAG AA in light and dark, and the build fails if one drops below.
- **Light and dark from one attribute.** Every color is a light and dark pair. `data-fh-scheme="light"` flips a page, or a single card.
- **Native HTML does the work.** Accordions are `<details>`, modals are `<dialog>`, menus use `popover`. They work before any script runs.

## Install

```sh
npm i firehorse
```

Then import it once, at the top of your app:

```js
import "firehorse";
```

Or link it straight from a CDN, pinned to a version:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/firehorse@1.0.0-beta.1/dist/firehorse.min.css">
```

## Quick start

```html
<div class="fh-grid fh-grid--ruled fh-grid--etched" data-cols="3">
  <article class="fh-card" data-tone="sky">
    <p class="fh-card__meta">Agents</p>
    <h3 class="fh-card__title"><a href="/agents">Lead follow-up</a></h3>
    <p class="fh-card__body">Answers, books and follows up, around the clock.</p>
  </article>
  <!-- more cards -->
</div>

<div class="fh-accordion">
  <details name="faq" open>
    <summary>Does it need JavaScript?</summary>
    <p>No. This accordion is plain HTML.</p>
  </details>
</div>

<a class="fh-button" href="/contact">Get in touch</a>
```

Narrow the grid's container and the cards stack. Add `data-fh-scheme="light"` to any element to see it in light mode.

Copy any component's markup from [firehorse.design/components](https://firehorse.design/components/).

## Key features

| | |
| --- | --- |
| **75 component families** | Buttons, cards, forms, tables, navigation, dialogs, timelines, commerce, media and more |
| **Themes** | Three built in (Mustang, Friesian, Akhal-Teke). Make your own from one JSON file; the compiler rejects any theme that fails contrast |
| **Design tokens** | `tokens.json` in the W3C Design Tokens format, ready for Style Dictionary and Figma tools |
| **Tailwind and shadcn/ui** | `@import "firehorse/tailwind.css"` puts Firehorse in order with Tailwind CSS v4 and adds its tokens as utilities |
| **Motion** | Scroll-driven entrances and rolling labels, all opt-in, all respecting reduced-motion settings |
| **Structured data** | Mark a component `data-schema="faq"` and generate the matching Schema.org JSON-LD |

**Browsers:** Chrome and Edge 123+, Firefox 128+, Safari 17.5+. `firehorse/compat.css` reaches back to Chrome 108, Firefox 115 and Safari 16.4.

**Size:** `firehorse.min.css` is about 84 kB gzipped and covers every public component. Themes are a separate 6 kB.

## Built for agents

**An MCP server comes in the package.** Connect it and your agent looks up real components and tokens instead of inventing markup:

```sh
claude mcp add firehorse -- npx -y -p firehorse firehorse-mcp
```

For other MCP clients, the command is `npx -y -p firehorse firehorse-mcp`. It has ten tools, including `get_component` (exact markup for any ID), `get_tokens`, `compose_page`, `match_component` (which component can show a given kind of data) and `check` (review a draft before committing it).

**Every component has a stable ID.** `CHP-1.3` is always "filled chip with an icon", so people and agents can name UI instead of describing it.

**Agent files ship too.** [`agent/system.md`](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/agent/system.md) is the rule sheet an agent reads first, and [firehorse.design/llms.txt](https://firehorse.design/llms.txt) points to the rest.

## A system, not a stylesheet

- **Six levels.** Settings, Segments, Composites, Components, Structures and Templates. Each level is built only from the one below it, and themes wrap a template without changing what it's made of.
- **243 semantic types.** A date, a price, a person or a status each has rules for how it's displayed, so "show this order's total" leads to the right component.
- **356 tokens** in the W3C Design Tokens format, in three tiers: raw values, named roles and component settings. Components read only named roles, so light, dark and every theme change in one place.
- **80 written rules** in six tiers, each citing the standard behind it, at [firehorse.design/guidelines](https://firehorse.design/guidelines/). Every build fails on low contrast, screen-width breakpoints, stray `!important` or raw colors in components.

## Commands

Install `firehorse`, then run these with `npx`. Without installing, use `npx -p firehorse <command>`.

| Command | What it does |
| --- | --- |
| `firehorse-mcp` | Starts the MCP server for your agent |
| `firehorse-check draft.html` | Checks markup or CSS against the Firehorse rules before you commit |
| `firehorse-audit https://your-site.com` | Lists which parts of a site use Firehorse, which don't, and what to fix |
| `firehorse-match` | Finds the components that can show a kind of data |
| `firehorse-theme theme.json` | Builds a theme from one file and rejects it if any color fails contrast |
| `firehorse-schema page.html` | Writes and validates Schema.org structured data |

These tools ship inside `firehorse` today. They are moving to their own packages, `firehorse-cli` and `firehorse-mcp`, so the CSS install stays small.

## Free and Pro

| | Firehorse (free, MIT) | Firehorse Pro |
| --- | --- | --- |
| Every public component, theme and token | ✓ | ✓ |
| Timelines | ✓ | ✓ |
| Agent files, MCP server and command-line tools | ✓ | ✓ |
| Calendar pickers (date, date and time, range) | | ✓ |
| Board | | ✓ |
| Key fields (masked secrets with copy and reveal) | | ✓ |

Pro is a paid layer you load after Firehorse. It is in early access: see [firehorse.design/pro](https://firehorse.design/pro/).

## Documentation

Everything else lives at **[firehorse.design](https://firehorse.design)**: every component with live demos, theming, tokens, the developer portal, and the agent guide.

## Contributing

Bug reports and ideas are welcome in [GitHub issues](https://github.com/rascode/firehorse/issues). To work on Firehorse itself, read [CONTRIBUTING.md](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/CONTRIBUTING.md) and the [reference](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/REFERENCE.md) (how the Index, builds, audit and themes work); `npm install` and `npm test` from the repo root build and check everything.

## License

[MIT](https://github.com/rascode/firehorse/blob/main/LICENSE) © Rascode. Firehorse Pro is licensed separately; see [firehorse.design/licensing](https://firehorse.design/licensing/).
