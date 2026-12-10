# firehorse-tokens

The design tokens of [Firehorse](https://firehorse.design), the agent-first CSS design system, for tools: Style Dictionary, Figma plugins, theme builders and your own scripts. The CSS package, `firehorse`, already carries these tokens as CSS custom properties, so a site that only loads the CSS does not need this package.

```sh
npm i firehorse-tokens
```

## What is inside

| Import | What you get |
| --- | --- |
| `firehorse-tokens/tokens.json` | Every token in the [W3C Design Tokens format](https://www.designtokens.org/tr/2025.10/) (2025.10), at its default: the dark scheme and standard density |
| `firehorse-tokens/tokens.resolver.json` | The resolver document (same format, Resolver module): the light scheme, the three densities and every theme lever as modifiers over `tokens.json` |
| `firehorse-tokens` | `tokens`, a map by CSS variable (`tokens["--fh-color-text"].$value`), and the `FirehorseToken` type, a union of every variable name |
| `firehorse-tokens/resolve` | `resolveTokens()` and `flattenTokens()`, which apply the resolver for you |

## Get the tokens for one choice

```js
import tokens from "firehorse-tokens/tokens.json" with { type: "json" };
import resolver from "firehorse-tokens/tokens.resolver.json" with { type: "json" };
import { resolveTokens, flattenTokens, modifiersOf } from "firehorse-tokens/resolve";

modifiersOf(resolver).scheme; // { default: "dark", contexts: ["dark", "light"] }
const light = flattenTokens(resolveTokens(tokens, resolver, { scheme: "light", density: "compress" }));
light["--fh-tone-sky"].$value; // "{primitives.sky.700}"
```

A modifier you leave out takes its default. An unknown modifier or choice throws, and the message lists the ones that exist.

## Type-safe variable names

```ts
import type { FirehorseToken } from "firehorse-tokens";
const accent: FirehorseToken = "--fh-color-accent"; // a typo fails to compile
```

## Versions

`firehorse-tokens` ships with `firehorse` from one release and shares its version, so `firehorse-tokens@1.0.0-beta.3` describes the CSS in `firehorse@1.0.0-beta.3`.

MIT licensed. Source and issues: [github.com/rascode/firehorse](https://github.com/rascode/firehorse).
