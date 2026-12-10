# firehorse-data

The data display contract of [Firehorse](https://firehorse.design), the agent-first CSS design system: what kinds of data exist, and how each kind is drawn. Use it to make every screen show the same value the same way, for example a status as a colored dot in a table cell and as a chip on a card.

```sh
npm i firehorse-data
```

## What is inside

| Import | What you get |
| --- | --- |
| `firehorse-data` | `semanticTypes`, `displayRules` and `optionSets`, with TypeScript types |
| `firehorse-data/semantic-types.json` | 243 semantic types. A semantic type is a kind of data, such as a date, a price, a person or a status, with its label, input hints and display shape |
| `firehorse-data/display-rules.json` | The rule grid: for each shape and each context (table cell, record, card, metric, form, plain text), which display to draw |
| `firehorse-data/option-sets.json` | Shared lists of values (statuses, priorities, countries), each with its labels, tones and order |
| `firehorse-data/*.schema.json` | JSON Schemas for the files above and for the entity object every relation sends (`entity.schema.json`) |

```js
import { semanticTypes, optionSets } from "firehorse-data";

const price = semanticTypes.types.find((t) => t.key === "price_amount");
price.display.shape; // "money"
```

```ts
import type { SemanticTypeKey, OptionSetKey, Entity } from "firehorse-data";
```

To draw the values in a page, use `firehorse-js/values`, which reads the same rules.

## Versions

`firehorse-data` ships with `firehorse` from one release and shares its version.

MIT licensed. Source and issues: [github.com/rascode/firehorse](https://github.com/rascode/firehorse).
