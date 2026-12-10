<!-- This file and namespaces/firehorse/core/README.md (the one npm shows) are kept identical. Edit both. -->

<h1 align="center">Firehorse</h1>

<p align="center">
  <strong>The agent-first CSS design system. Every component fits its container, not the screen.</strong>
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

Firehorse is a CSS design system that a person or an AI coding agent can build with correctly the first time. Link one stylesheet and write ordinary HTML with `fh-` classes: you get a dark-first, accessible interface that works in any framework or in none. Every component fits its container, not the screen, so a card in a narrow sidebar and the same card in a wide grid each lay themselves out, with no breakpoints and no JavaScript.

> **Status:** Firehorse is in beta (`1.0.0-beta.4`), and betas install from the `next` tag. Class names can still change before 1.0, so pin your version.

## Install

```sh
npm i firehorse@next          # then, once at the top of your app: import "firehorse";
```

Or link it from a CDN. The link is pinned to one version and carries an integrity hash, so the browser loads that exact file or nothing:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/firehorse@1.0.0-beta.4/dist/firehorse.min.css" integrity="sha384-lHFHIEFC/8Kc/5X+aKlWr7rKdWY7BrlT93UmJkFiiq80Qp1yRMMRUzzvqaYPsGXS" crossorigin="anonymous">
```

Step-by-step guides: [plain HTML](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/docs/getting-started/html.md), [Vite](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/docs/getting-started/vite.md), [Next.js](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/docs/getting-started/nextjs.md), [Astro](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/docs/getting-started/astro.md), and [importing one area at a time](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/docs/getting-started/areas.md).

## A first page

```html
<div class="fh-grid fh-grid--ruled fh-grid--etched" data-cols="3">
  <article class="fh-card" data-tone="sky">
    <p class="fh-card__meta">Agents</p>
    <h3 class="fh-card__title"><a href="/agents">Lead follow-up</a></h3>
    <p class="fh-card__body">Answers, books and follows up, around the clock.</p>
  </article>
</div>
```

Narrow the grid's container and the cards stack. Add `data-fh-scheme="light"` to any element to see it in light mode. Every component's markup is at [firehorse.design/components](https://firehorse.design/components/).

## Why Firehorse

- **Components fit their container.** The CSS holds no screen-width breakpoints, and the build fails if one appears.
- **Your CSS wins without `!important`.** Firehorse sits in cascade layers, so any style you write outside them overrides it.
- **The build checks contrast.** Every text color meets WCAG (Web Content Accessibility Guidelines) AA in light and dark.
- **Native HTML does the work.** Accordions use `<details>`, modals `<dialog>` and menus `popover`, so they work before any script runs.
- **Agents get what people get.** An MCP (Model Context Protocol) server, a stable ID for every component, and written rules every build checks.

## Packages

All seven ship from one release with one version. Add the others only when you need them.

| Package | What it adds |
| --- | --- |
| `firehorse` | The CSS, tokens and agent files. No dependencies |
| `firehorse-js` | Behavior: data tables, text folds, menus, money fields, the record sidecar |
| `firehorse-react` | React components: Radix handles focus and keyboard, Firehorse classes the look |
| `firehorse-tokens` | `tokens.json` in the W3C Design Tokens format, with a resolver for light, dark and density |
| `firehorse-data` | The 243 semantic types, their display rules and the shared option sets |
| `firehorse-cli` | Commands: `npx firehorse-cli check page.html` checks a page against the rules |
| `firehorse-mcp` | The MCP server for agents |

## For agents

**Firehorse ships a [`DESIGN.md`](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/DESIGN.md)** in Google's open DESIGN.md format: the whole design system in one file (colors, type, layout, shapes, motion, voice, every component and every rule), with the real token values. Any agent or design tool that reads DESIGN.md reads Firehorse, and Google's own checker passes it on every build.

Connect the MCP server, and your agent looks up real components and tokens instead of inventing markup. In Claude Code: `claude mcp add firehorse -- npx -y firehorse-mcp`. Other clients run `npx -y firehorse-mcp`.

Every component has a stable ID: `CHP-1.3` always means "filled chip with an icon". An agent reads [`agent/system.md`](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/agent/system.md) first, looks the ID up in [`agent/index.md`](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/agent/index.md), and opens only that family's file. [firehorse.design/llms.txt](https://firehorse.design/llms.txt) maps the rest.

## More

- **Browsers:** Chrome and Edge 123+, Firefox 128+, Safari 17.5+. `firehorse/compat.css` reaches back to Chrome 108, Firefox 115 and Safari 16.4.
- **Size:** `firehorse.min.css` is 84 kB gzipped with every public component; the themes add 6 kB.
- **Rules:** the [Rascode Infrastructure and Interface Guide (RIIG)](https://firehorse.design/guidelines/) holds the 80 rules, each citing its standard.
- **What never changes without a major version:** [PUBLIC-API.md](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/PUBLIC-API.md).
- **Firehorse Pro** adds calendar pickers, a board and key fields, in early access at [firehorse.design/pro](https://firehorse.design/pro/).

## Contributing and license

Report bugs and ideas in [GitHub issues](https://github.com/rascode/firehorse/issues). To work on Firehorse itself, read [CONTRIBUTING.md](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/CONTRIBUTING.md). From the repo root, `npm install` and `npm test` build and check everything.

[MIT](https://github.com/rascode/firehorse/blob/main/LICENSE) © Rascode. Firehorse Pro carries its own license; see [firehorse.design/licensing](https://firehorse.design/licensing/).
