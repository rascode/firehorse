# Firehorse short codes (trial: Button, Chip, Masthead)

> Draft of the short-code standard (protocol 0.1), tried on three families. Read this list first. Every fh- class name and every old Index ID (BTN-2.2) still works. Code: [`src/js/short-codes.js`](../src/js/short-codes.js).

## How to read a code

- An **ID** is `UNIT[-VERSION][-SIZE]`: `BTN-GH-L` is a large ghost button. The **class list** follows after a space, in any order: `BTN-SO-L ET PIL T1`.
- A version or size in the class list **replaces** the ID's: `BTN-SO-L ET` is `BTN-ET-L`. An `fh-` class already on the element also beats the ID.
- Each code means one thing everywhere. A plain name works in place of a code, in any case: `BTN-solid-large` is `BTN-SO-L`.
- Put the code on the element as `data-code`, beside the existing classes: `<button class="fh-button" data-code="BTN-GH-L">`. `applyCodes(document)` adds the classes and attributes.
- **The classes are added only when `applyCodes()` runs.** Without the script, `data-code` is only a label: nothing is expanded and the class-beats-ID rule does not happen. Write the `fh-` classes beside `data-code` when the page must not depend on the script.
- A code in no list, or in the wrong place, is an error that lists the codes that fit (`data-code-error`). **Stop and ask. Never guess.**
- An old code (`BTN-2.2`: letters, dash, digits, dot, digits) is not a short code. Look it up in the Index; do not interpret it.

## BTN Button

ID: `BTN` then the style then the size. The first style is the default.

| Code | Name | Kind | Adds |
|---|---|---|---|
| `SO` | solid | style (ID or class list) | nothing (the default look) |
| `SF` | soft | style (ID or class list) | `.fh-button--soft` |
| `ET` | etched | style (ID or class list) | `.fh-button--etched` |
| `GH` | ghost | style (ID or class list) | `.fh-button--ghost` |
| `XS` | extra small | size (ID or class list) | `data-fh-size="xs"` |
| `S` | small | size (ID or class list) | `data-fh-size="sm"` |
| `M` | medium | size (ID or class list) | `data-fh-size="md"` |
| `L` | large | size (ID or class list) | `data-fh-size="lg"` |
| `XL` | extra large | size (ID or class list) | `data-fh-size="xl"` |
| `PIL` | pill | shape (class list) | `.fh-button--pill` |
| `T1` | accent | tone (class list) | `data-tone="accent"` |
| `DNG` | danger | intent (class list) | `data-tone="danger"` |
| `BSY` | busy | state (class list) | `aria-busy="true"` |
| `DIS` | disabled | state (class list) | `disabled` |
| `PRS` | pressed | state (class list) | `aria-pressed="true"` |

## CHP Chip

ID: `CHP` then the style. The first style is the default.

| Code | Name | Kind | Adds |
|---|---|---|---|
| `ET` | etched | style (ID or class list) | nothing (the default look) |
| `SO` | solid | style (ID or class list) | `.fh-chip--solid` |
| `NO` | none | style (ID or class list) | `.fh-chip--plain` |
| `S` | small | size (ID or class list) | `.fh-chip--sm` |
| `M` | medium | size (ID or class list) | nothing (the default look) |
| `L` | large | size (ID or class list) | `.fh-chip--lg` |
| `T1` | accent | tone (class list) | `data-tone="accent"` |
| `DNG` | danger | intent (class list) | `data-tone="danger"` |
| `IDX` | indexed | option (class list) | `.fh-chip--indexed` |
| `LIV` | live | state (class list) | `.fh-chip--live` |
| `PRS` | pressed | state (class list) | `aria-pressed="true"` |

## MST Masthead

ID: `MST` then the layout. The first layout is the default.

| Code | Name | Kind | Adds |
|---|---|---|---|
| `PG` | page | layout (ID or class list) | nothing (the default look) |
| `BR` | bar | layout (ID or class list) | `.fh-masthead--bar` |
| `SP` | split | layout (ID or class list) | `.fh-masthead--bar` `.fh-masthead--split` |
| `T1` | accent | tone (class list) | `data-tone="accent"` |
