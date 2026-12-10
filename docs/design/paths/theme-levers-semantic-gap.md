# Theme levers — semantic map + gaps

| value_type | semantic_type_key | Form part |
|------------|-------------------|-----------|
| color | `css_color` | VAL-11.6 (text; colour Values gap) |
| enum | `choice` | VAL-1.4 |
| enum_multi | `choice` (or `tags` if present) | VAL-1 / VAL-2 |
| length | `css_length` | VAL-6.6 |
| boolean | `checkbox` | VAL-10.4 |
| number | `number_(decimal)` | VAL-6.6 |
| token_ref | `design_token_ref` | VAL-1.6 |
| string | `short_text` | VAL-11.6 |

## Gaps (follow-on / partial this run)

1. Dedicated colour Values shape / OPT swatch wired to `css_color`.
2. CSS length FLD-7 range specimen for `css_length`.
3. Token picker row for `design_token_ref` against `firehorse.tokens`.
4. Publish new semantics into `schema/semantic-types.json` on next Firehorse schema export.

Helm theme editor uses the same controls for both kinds; semantic keys are bound and editable via Levers dropdown. Full Values/FLD gap-build can continue without blocking cascade.
