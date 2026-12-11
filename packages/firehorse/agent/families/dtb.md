# DTB · Datatable

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/data/datatable/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Fields and rows in, a database out: search, filters, multi-sort, grouping with totals, three views and expandable rows. Every value is drawn by the data display contract (`renderValue()`, the Values parts): status as dot and word in a cell and a chip on a card or lane, money with its currency, people as avatars. Rest on a header, or press its Display as button, to show that column another way the contract allows; your pick stays in this browser. `expand: true` opens a row's other fields under it as a record table.

States, on its page at `#state-<key>` with sub-ID `DTB.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `disabled` (`:disabled` or `[disabled]` or `[aria-disabled="true"]`), `selected` (`[aria-selected="true"]`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`), `closed` (`[aria-expanded="false"]` or `[data-state="closed"]`), `overflow`, `rtl` (`[dir="rtl"]` or `:dir(rtl)`), `zero`, `one`, `many`. Missing (no CSS yet): `loading`, `error`, `empty`.

Layer: composite. Slots: `head` `title` `actions` `count` `value` `chips` `body` `stage` `caption` `link`.

Classes: `fh-dt` `fh-dt--records` `fh-dt__scroll` `fh-dt__table` `fh-value` `fh-value--ref-key` `fh-ref` `fh-ref__label` `fh-ref__key` `fh-value--ref` `fh-value--duration` `fh-value--tabular` `fh-value--dot` `fh-badge` `fh-badge--dot` `fh-ref--gone` `fh-ref__note` `fh-sr-only` `fh-dt__expand` `fh-value--plain` `fh-dt__detail` `fh-panel-section__stage` `fh-button` `fh-button--etched` `fh-panel-section__caption` `fh-chips` `fh-chips--wrap` `fh-chip` `fh-value--date` `fh-dt--tree` `fh-dt__node`

## DTB-1 · Datatable

### DTB-1.1 · Datatable

```html
<div class="fh-dt" id="pipeline" style="--fh-dt-height: 36rem" data-tone="sky" aria-label="Client pipeline (sample data)" data-fh="DTB-1.1"></div>
```
