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

Firehorse is a CSS design system that a person or an AI coding agent can build with correctly the first time. Firehorse gives agents what most design systems give only people: a Model Context Protocol (MCP) server, a stable ID for every component, and written rules that every build checks. Link one stylesheet and write ordinary HTML with `fh-` classes. You get a dark-first, accessible interface that works in any framework or in none.

Every component fits its container, not the screen. A card in a narrow sidebar lays itself out for the sidebar, and the same card in a wide grid lays itself out for the grid. You tune no breakpoints and load no JavaScript.

> **Status:** Firehorse is in beta (`1.0.0-beta.3`). Class names can still change before 1.0, so pin your version.

## Why Firehorse

- **Components fit their container.** Every page slot is a container query box. The CSS holds no screen-width breakpoints, and the build fails if one appears.
- **Your CSS wins without `!important`.** Firehorse sits in nine cascade layers, so any style you write outside those layers overrides Firehorse.
- **The build checks contrast.** Every text color meets Web Content Accessibility Guidelines (WCAG) AA in light and dark, and the build fails if one falls short.
- **One attribute switches light and dark.** Every color is a light and dark pair. `data-fh-scheme="light"` switches a page or a single card.
- **Native HTML does the work.** Accordions use `<details>`, modals use `<dialog>` and menus use `popover`, so they work before any script runs.

## Install

Install the package:

```sh
npm i firehorse
```

Import Firehorse once, at the top of your app:

```js
import "firehorse";
```

In a React app, add the optional React components. Radix handles focus, keyboard and positioning, and Firehorse classes handle the look:

```sh
npm i firehorse-react
```

Add the other packages only when you need them. Each one ships with `firehorse` from the same release and has the same version:

| Package | What the package adds |
| --- | --- |
| `firehorse-js` | Optional behavior: data tables, text folds, menus, money fields and the record sidecar |
| `firehorse-tokens` | The tokens as `tokens.json` in the W3C Design Tokens format, with a resolver for light, dark and density |
| `firehorse-data` | The 243 semantic types, their display rules and the shared option sets, with TypeScript types |
| `firehorse-cli` | The commands (see Commands) |
| `firehorse-mcp` | The MCP server for agents (see Agents) |

Or link Firehorse from a CDN, pinned to a version:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/firehorse@1.0.0-beta.3/dist/firehorse.min.css" integrity="sha384-lHFHIEFC/8Kc/5X+aKlWr7rKdWY7BrlT93UmJkFiiq80Qp1yRMMRUzzvqaYPsGXS" crossorigin="anonymous">
```

### Import one area at a time

`firehorse` holds everything in one sheet. To load less, import only the areas you use. Load `tokens.css` first, because every other area reads the token variables:

```css
@import "firehorse/tokens.css";
@import "firehorse/base.css";
@import "firehorse/layout.css";
@import "firehorse/components/forms.css";
```

| File | What the file holds | Needs `tokens.css` |
| --- | --- | --- |
| `tokens.css` | Every token: colors, space, type, size, motion and the theme switches | |
| `colors.css` | Only the color tokens, for a palette without the rest | |
| `reset.css` | Only the reset, which clears browser defaults (margins, box sizing, form fonts) | |
| `base.css` | The reset, page defaults and text styles | ✓ |
| `typography.css` | Only the text styles (headings, prose, lists) | ✓ |
| `layout.css` | Grids, columns and the page frame | ✓ |
| `grid.css` | Only the two grids: `fh-grid` (auto-fit cards) and `fh-cols` (12 or 16 columns) | ✓ |
| `components.css` | Every public component | ✓ |
| `components/<group>.css` | One group of components: `actions`, `commerce`, `content`, `data`, `feedback`, `forms`, `media`, `navigation`, `overlays`, `people`, `sections` | ✓ |
| `patterns.css` | Page sections such as the hero and the call-to-action band | ✓ |
| `utilities.css` | Tone, motion and helper classes | ✓ |

Each file declares the same nine cascade layers as `firehorse.css`, so the files can load in any order and still stack the same way. Tokens, base, layout, components, patterns and utilities together render the same as `firehorse.css`. Components in different groups sometimes share parts (a form field inside a dialog, for example), so load every group a page uses. The files are not minified; your bundler minifies them.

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
    <summary>Does this accordion need JavaScript?</summary>
    <p>No. The accordion is plain HTML.</p>
  </details>
</div>

<a class="fh-button" href="/contact">Get in touch</a>
```

Narrow the grid's container and the cards stack. Add `data-fh-scheme="light"` to any element to see that element in light mode.

Copy the markup for any component from [firehorse.design/components](https://firehorse.design/components/).

## Agents

**The MCP server is its own package, `firehorse-mcp`.** Connect the server, and your agent looks up real components and tokens instead of inventing markup. In Claude Code, run:

```sh
claude mcp add firehorse -- npx -y firehorse-mcp
```

Other MCP clients run the same command: `npx -y firehorse-mcp`. The server offers ten MCP tools, among them `get_component` (exact markup for any ID), `get_tokens`, `compose_page`, `match_component` (finds the component for a semantic type) and `check` (reviews a draft before you commit it).

**Every component has a stable ID.** `CHP-1.3` always means "filled chip with an icon", so people and agents name a component instead of describing it.

**Agent files ship in the package.** An agent reads [`agent/system.md`](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/agent/system.md) first, and [firehorse.design/llms.txt](https://firehorse.design/llms.txt) lists the rest.

## The system

- **Six levels.** Each level builds only from the level below it. Follow one avatar up the stack: the size scale and radius **settings** shape the avatar **segment**; the masthead **composite** sets that avatar beside the page title; the menu **component** opens from the masthead; the app shell **structure** frames the page; and a page **template** fills the shell. Settings through components are live in this beta; structures and templates come after 1.0. A theme wraps a template and changes how the template looks, never what the template holds.
- **243 semantic types.** A semantic type is a kind of data, such as a date, a price, a person or a status. Each semantic type carries display rules, so "show this order's total" leads to the right component.
- **356 tokens.** The tokens follow the W3C Design Tokens format in three tiers: raw values feed roles, and roles feed component settings. Components read only roles, so light, dark and every theme change in one place.
- **80 rules.** The [Rascode Infrastructure and Interface Guide (RIIG)](https://firehorse.design/guidelines/) holds the rules in six tiers, and each rule cites the standard behind it. Read the rules at [firehorse.design/guidelines](https://firehorse.design/guidelines/). Every build fails on low contrast, a screen-width breakpoint, a stray `!important` or a raw color inside a component.

## Commands

The commands are their own package, `firehorse-cli`, so installing `firehorse` adds only the CSS and its data. Run any command without installing it first:

```sh
npx firehorse-cli check draft.html
```

Or add `firehorse-cli` to your project with `npm i -D firehorse-cli`, and each command runs by its own name, for example `npx firehorse-check draft.html`.

| Command | What the command does |
| --- | --- |
| `firehorse-check draft.html` | Checks markup or CSS against the RIIG rules before you commit |
| `firehorse-audit https://your-site.com` | Lists the parts of a site that use Firehorse, the parts that don't, and the fixes |
| `firehorse-match` | Finds the components that can show a semantic type |
| `firehorse-theme theme.json` | Builds a theme from one file and rejects any color that fails contrast |
| `firehorse-schema page.html` | Writes and validates Schema.org structured data |
| `firehorse-export page.html` | Saves every canvas on a page as a PNG (needs Playwright) |

The MCP server is the `firehorse-mcp` package (see Agents).

## Features

| Feature | What you get |
| --- | --- |
| **Components** | 75 components: buttons, cards, forms, tables, navigation, dialogs, timelines, commerce, media and more |
| **Themes** | Three built-in themes (Mustang, Friesian, Akhal-Teke), plus your own from one JSON file. The theme compiler rejects any theme that fails contrast |
| **Tokens** | `tokens.json` in the W3C Design Tokens format, read as is by Style Dictionary and Figma tools |
| **Tailwind and shadcn/ui** | One import, `@import "firehorse/tailwind.css"`, orders Firehorse with Tailwind CSS v4 and adds the Firehorse tokens as utilities |
| **Motion** | Scroll-driven entrances and rolling labels, all opt-in, all honoring reduced-motion settings |
| **Structured data** | Schema.org JSON-LD generated from components marked `data-schema="faq"` and the like |

**Browsers:** Chrome and Edge 123+, Firefox 128+ and Safari 17.5+. The compatibility build, `firehorse/compat.css`, reaches back to Chrome 108, Firefox 115 and Safari 16.4.

**Size:** `firehorse.min.css` weighs about 84 kB gzipped and holds every public component. The themes add 6 kB.

## Free and Pro

| | Firehorse (free, MIT) | Firehorse Pro |
| --- | --- | --- |
| Every public component, theme and token | ✓ | ✓ |
| Timelines | ✓ | ✓ |
| Agent files, MCP server and commands | ✓ | ✓ |
| Calendar pickers (date, date and time, range) | | ✓ |
| Board | | ✓ |
| Key fields (masked secrets with copy and reveal) | | ✓ |

Firehorse Pro is a paid layer that loads after Firehorse. Firehorse Pro is in early access at [firehorse.design/pro](https://firehorse.design/pro/).

## Docs

[firehorse.design](https://firehorse.design) holds the rest: every component with a live demo, theming, tokens, the developer portal and the agent guide.

## Contributing

Report bugs and ideas in [GitHub issues](https://github.com/rascode/firehorse/issues). To work on Firehorse itself, read [CONTRIBUTING.md](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/CONTRIBUTING.md) and the [reference](https://github.com/rascode/firehorse/blob/main/namespaces/firehorse/core/REFERENCE.md), which explains the Index, the builds, the audit and the themes. From the repo root, `npm install` and `npm test` build and check everything.

## License

[MIT](https://github.com/rascode/firehorse/blob/main/LICENSE) © Rascode. Firehorse Pro carries its own license; see [firehorse.design/licensing](https://firehorse.design/licensing/).
