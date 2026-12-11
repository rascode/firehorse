# TBL · Table

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/data/table/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Static markup, or `table.js` from the same fields and rows the datatable takes (fields mode, no toolbar): every cell a Values part, each header naming its field and each cell its raw value, so any viewer can re-display a column from its Display as button. With `fh-table--reflow`, rows turn into labelled cards when the slot is under 36rem. `fh-table__head` in the caption is a title with a count chip.

States, on its page at `#state-<key>` with sub-ID `TBL.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `selected` (`[aria-selected="true"]`), `checked` (`:checked` or `[aria-checked="true"]` or `[data-state="checked"]`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`), `closed` (`[aria-expanded="false"]` or `[data-state="closed"]`), `overflow`, `zero`, `one`, `many`. Missing (no CSS yet): `loading`, `error`, `empty`.

Layer: composite. Slots: `body` `date` `link` `fields` `value` `actions` `chips` `hint` `kind` `input`.

Classes: `fh-table-wrap` `fh-table` `fh-table--reflow` `fh-num` `fh-badge` `fh-badge--label` `fh-table__th` `fh-roll` `fh-colmenu__button` `fh-value` `fh-value--mono` `fh-value--ref` `fh-ref` `fh-ref__label` `fh-value--avatar-name` `fh-avatar` `fh-avatar--circle` `fh-value__name` `fh-value--dot` `fh-badge--dot` `fh-value--date-relative` `fh-value__sub` `fh-value--amount` `fh-value--tabular` `fh-sr-only` `fh-table__head` `fh-h5` `fh-chip` `fh-record-table` `fh-record-table--read` `fh-value--line` `fh-value--copyable` `fh-badge--key` `fh-value__action` `fh-icon` `fh-value--plain` `fh-value--unit` `fh-value--chip` `fh-chip--tone` `fh-chip--sm` `fh-record-table--fields` `fh-value--input` `fh-value--field` `fh-input` `fh-value--email-input` `fh-value--segmented` `fh-segment` `fh-segment--mode` `fh-value--switch` `fh-check` `fh-switch` `fh-record-table__full` `fh-value--textarea` `fh-textarea` `fh-record-table--mixed` `fh-value--full` `fh-entity` `fh-entity__who` `fh-value--amount-code` `fh-value--file-row` `fh-files` `fh-value--prose` `fh-record-table--review` `fh-action` `fh-record-table__edit` `fh-value--email` `fh-link` `fh-record-table--stacked` `fh-value--date` `fh-value--chips-inline` `fh-chips` `fh-tbl` `fh-hcluster` `fh-tbl__filters` `fh-tbl__filter` `fh-tbl__filter--search` `fh-tbl__table` `fh-tbl__th` `fh-tbl__check` `fh-tbl__pick` `fh-tbl__end` `fh-tbl__more` `fh-tbl__foot` `fh-tbl__cards` `fh-tbl__card` `fh-tbl__card-lead` `fh-tbl__loading` `fh-tbl__skeleton` `fh-skeleton` `fh-skeleton--block`

## TBL-1 · Table

### TBL-1.1 · Table

```html
<div class="fh-table-wrap" data-fh="TBL-1.1">
  <table class="fh-table fh-table--reflow" data-fh="TBL-1" data-fh-slot="body">
    <thead><tr><th>Invoice</th><th>Client</th><th>Status</th><th class="fh-num">Amount</th></tr></thead>
    <tbody>
      <tr><td data-label="Invoice">RC-0142</td><td data-label="Client">Northwind</td><td data-label="Status"><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="CLS-1">Paid</span></td><td data-label="Amount" class="fh-num">$4,800.00</td></tr>
      <tr><td data-label="Invoice">RC-0143</td><td data-label="Client">Tastin</td><td data-label="Status"><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="CLS-1">Sent</span></td><td data-label="Amount" class="fh-num">$1,250.00</td></tr>
      <tr><td data-label="Invoice">RC-0144</td><td data-label="Client">Halcyon</td><td data-label="Status"><span class="fh-badge fh-badge--label" data-fh="CLS-1">Draft</span></td><td data-label="Amount" class="fh-num">$750.00</td></tr>
    </tbody>
  </table>
</div>
```

## TBL-2 · Caption head

### TBL-2.1 · Caption head

```html
<div class="fh-table-wrap" data-fh="TBL-2.1">
  <table class="fh-table" data-fh="TBL" data-fh-slot="body">
    <caption><div class="fh-table__head"><h3 class="fh-h5">Schema columns</h3><span class="fh-chip" data-tone="sky" data-fh="CHP" data-fh-slot="chips">12</span></div></caption>
    <thead><tr><th>Name</th><th>Type</th><th>Notes</th></tr></thead>
    <tbody>
      <tr><td>uuid</td><td>uuid</td><td>Primary key</td></tr>
      <tr><td>name</td><td>text</td><td>Display name</td></tr>
    </tbody>
  </table>
</div>
```

## TBL-3 · Record table

One record as a table turned on its side: a row per field, the label on the left and the value on the right, each value a Values part in the record context. --read is one column; --fields puts a field beside each label (the form context); --mixed runs two columns of rows from 38rem, with long values (fh-record-table__full) across both; --review adds an Edit action to each row; --stacked puts the label over its value in a narrow slot. record-table.js draws it from fields and a record and puts the display menu on each label. The Key value list (KVL), Review rows (RVW) and the description list moved here; their classes still work. Row spacing is set once for the page with data-fh-rows (sm · md · lg · xl) and applies to every table and record table; data-fh-rows-select on a segmented switch changes it live.

### TBL-3.1 · Read

```html
<dl class="fh-record-table fh-record-table--read" aria-label="Parcel" data-fh-was="KVL-1.1" data-fh="TBL-3.1">
  <div data-fh-field="county" data-semantic="short_text"><dt>County</dt><dd data-fh-value="&quot;Travis&quot;"><span class="fh-value fh-value--line" data-fh="VAL-11.5" data-fh-slot="value"><span class="fh-value__name">Travis</span></span></dd></div>
  <div data-fh-field="parcel" data-semantic="external_id"><dt data-fh-colmenu-host><span class="fh-roll">Parcel</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="parcel" aria-label="Display Parcel as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="&quot;0219-0402-11&quot;"><span class="fh-value fh-value--copyable" data-fh="VAL-11.8" data-fh-slot="value"><code class="fh-badge fh-badge--key" title="0219-0402-11">0219-0402-11</code><button class="fh-value__action" type="button" aria-label="Copy Parcel" title="Copy" onclick="navigator.clipboard?.writeText(this.previousElementSibling.title)"><i class="fh-icon fh-icon--copy" aria-hidden="true"></i></button></span></dd></div>
  <div data-fh-field="built" data-fh-field-json="{&quot;shape&quot;:&quot;number&quot;,&quot;kind&quot;:&quot;id&quot;}"><dt>Year built</dt><dd data-fh-value="1987"><span class="fh-value fh-value--plain fh-value--tabular" data-fh="VAL-6.1" data-fh-slot="value">1987</span></dd></div>
  <div data-fh-field="lot" data-fh-field-json="{&quot;shape&quot;:&quot;number&quot;,&quot;unit&quot;:&quot;ac&quot;}"><dt data-fh-colmenu-host><span class="fh-roll">Lot</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="lot" aria-label="Display Lot as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="0.21"><span class="fh-value fh-value--unit fh-value--tabular" data-fh="VAL-6.2" data-fh-slot="value">0.21<span class="fh-value__sub">ac</span></span></dd></div>
  <div data-fh-field="zoning" data-fh-field-json="{&quot;shape&quot;:&quot;option&quot;,&quot;options&quot;:[{&quot;value&quot;:&quot;r1&quot;,&quot;label&quot;:&quot;R-1 residential&quot;,&quot;tone&quot;:&quot;teal&quot;},{&quot;value&quot;:&quot;c2&quot;,&quot;label&quot;:&quot;C-2 commercial&quot;,&quot;tone&quot;:&quot;violet&quot;}]}"><dt data-fh-colmenu-host><span class="fh-roll">Zoning</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="zoning" aria-label="Display Zoning as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="&quot;r1&quot;"><span class="fh-value fh-value--chip" data-fh="VAL-1.2" data-fh-slot="value"><span class="fh-chip fh-chip--tone fh-chip--sm" data-tone="teal" data-fh="CHP">R-1 residential</span></span></dd></div>
</dl>
```

### TBL-3.2 · Fields

```html
<dl class="fh-record-table fh-record-table--fields" aria-label="Business" data-fh-was="KVL-1.2" data-fh="TBL-3.2">
  <div data-fh-field="legal" data-semantic="legal_name"><dt><label for="rt-fields-legal">Legal name</label></dt><dd data-fh-value="&quot;Acme Supply Co. LLC&quot;"><div class="fh-value fh-value--input fh-value--field" data-mode="edit" data-fh="VAL-11.6" data-fh-slot="value"><input class="fh-input" type="text" value="Acme Supply Co. LLC" name="legal" id="rt-fields-legal" aria-label="Legal name" data-fh="FLD"></div></dd></div>
  <div data-fh-field="dba" data-semantic="short_text"><dt><label for="rt-fields-dba">DBA</label></dt><dd data-fh-value="&quot;Acme&quot;"><div class="fh-value fh-value--input fh-value--field" data-mode="edit" data-fh="VAL-11.6" data-fh-slot="value"><input class="fh-input" type="text" value="Acme" name="dba" id="rt-fields-dba" aria-label="DBA" data-fh="FLD"></div></dd></div>
  <div data-fh-field="email" data-semantic="email"><dt><label for="rt-fields-email">Billing email</label></dt><dd data-fh-value="&quot;billing@acme.example&quot;"><div class="fh-value fh-value--email-input fh-value--field" data-mode="edit" data-fh="VAL-9.7" data-fh-slot="value"><input class="fh-input" type="email" value="billing@acme.example" name="email" id="rt-fields-email" aria-label="Billing email" data-fh="FLD"></div></dd></div>
  <div data-fh-field="priority" data-semantic="priority"><dt><label for="rt-fields-priority">Priority</label></dt><dd data-fh-value="&quot;medium&quot;"><div class="fh-value fh-value--segmented" data-mode="edit" data-fh="VAL-1.5" data-fh-slot="value"><div class="fh-segment fh-segment--mode" role="group" aria-label="Priority" onclick="const b = event.target.closest('button'); if (b &amp;&amp; !b.disabled) for (const x of this.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b))" data-fh="SEG-2"><button type="button" value="low" aria-pressed="false">Low</button><button type="button" value="medium" aria-pressed="true">Medium</button><button type="button" value="high" aria-pressed="false">High</button><button type="button" value="urgent" aria-pressed="false">Urgent</button></div></div></dd></div>
  <div data-fh-field="billable" data-semantic="checkbox"><dt><label for="rt-fields-billable">Billable</label></dt><dd data-fh-value="true"><span class="fh-value fh-value--switch" data-mode="edit" data-fh="VAL-10.4" data-fh-slot="value"><label class="fh-check" data-fh="CHO"><input class="fh-switch" role="switch" type="checkbox" checked name="billable" aria-label="Billable" data-fh="SEG"></label></span></dd></div>
  <div class="fh-record-table__full" data-fh-field="about" data-semantic="description"><dt><label for="rt-fields-about">About</label></dt><dd data-fh-value="&quot;Tools and parts for small builders.&quot;"><div class="fh-value fh-value--textarea fh-value--field" data-mode="edit" data-fh="VAL-11.4" data-fh-slot="value"><textarea class="fh-textarea" rows="4" name="about" id="rt-fields-about" aria-label="About" data-fh="FLD">Tools and parts for small builders.</textarea></div></dd></div>
</dl>
```

### TBL-3.3 · Mixed

```html
<dl class="fh-record-table fh-record-table--mixed" aria-label="Property" data-fh-was="KVL-1.3" data-fh="TBL-3.3">
  <div class="fh-record-table__full" data-fh-field="owner" data-semantic="owner_reference"><dt data-fh-colmenu-host><span class="fh-roll">Owner</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="owner" aria-label="Display Owner as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="{&quot;label&quot;:&quot;Maple Row Holdings LLC&quot;,&quot;description&quot;:&quot;Owner of record&quot;,&quot;initials&quot;:&quot;MR&quot;,&quot;tone&quot;:&quot;teal&quot;}"><div class="fh-value fh-value--full" data-fh="VAL-3.5" data-fh-slot="value"><span class="fh-entity" data-fh="ENT"><span class="fh-avatar fh-avatar--circle" data-tone="teal" aria-hidden="true" data-fh="AVT">MR</span><span class="fh-entity__who"><b>Maple Row Holdings LLC</b><small>Owner of record</small></span></span></div></dd></div>
  <div data-fh-field="since" data-fh-field-json="{&quot;shape&quot;:&quot;number&quot;,&quot;kind&quot;:&quot;id&quot;}"><dt>Since</dt><dd data-fh-value="2016"><span class="fh-value fh-value--plain fh-value--tabular" data-fh="VAL-6.1" data-fh-slot="value">2016</span></dd></div>
  <div data-fh-field="mortgage" data-semantic="fiat_amount" data-fh-field-json="{&quot;currency&quot;:&quot;USD&quot;}"><dt data-fh-colmenu-host><span class="fh-roll">Mortgage</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="mortgage" aria-label="Display Mortgage as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="212400"><span class="fh-value fh-value--amount-code fh-value--tabular fh-value--mono" data-fh="VAL-4.2" data-fh-slot="value"><data value="212400.00">$212,400.00</data><abbr class="fh-value__sub" title="US Dollar">USD</abbr></span></dd></div>
  <div data-fh-field="liens" data-semantic="short_text"><dt>Liens</dt><dd data-fh-value="&quot;None found&quot;"><span class="fh-value fh-value--line" data-fh="VAL-11.5" data-fh-slot="value"><span class="fh-value__name">None found</span></span></dd></div>
  <div data-fh-field="status" data-semantic="status"><dt data-fh-colmenu-host><span class="fh-roll">Status</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="status" aria-label="Display Status as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="&quot;active&quot;"><span class="fh-value fh-value--chip" data-fh="VAL-1.2" data-fh-slot="value"><span class="fh-chip fh-chip--tone fh-chip--sm" data-tone="sky" data-fh="CHP">Active</span></span></dd></div>
  <div class="fh-record-table__full" data-fh-field="files" data-semantic="document_file" data-fh-field-json="{&quot;multiple&quot;:true}"><dt data-fh-colmenu-host><span class="fh-roll">Files</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="files" aria-label="Display Files as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="[{&quot;name&quot;:&quot;deed.pdf&quot;,&quot;size&quot;:218000},{&quot;name&quot;:&quot;survey.png&quot;,&quot;size&quot;:64000}]"><div class="fh-value fh-value--file-row" data-fh="VAL-8.4" data-fh-slot="value"><ul class="fh-files" data-fh="SFL-2.1"><li><span><i class="fh-icon fh-icon--file-text" aria-hidden="true"></i><span>deed.pdf</span><small>213 KB</small></span></li><li><span><i class="fh-icon fh-icon--image" aria-hidden="true"></i><span>survey.png</span><small>63 KB</small></span></li></ul></div></dd></div>
  <div class="fh-record-table__full" data-fh-field="legal" data-semantic="description"><dt data-fh-colmenu-host><span class="fh-roll">Legal description</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="legal" aria-label="Display Legal description as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="&quot;Lot 4, Block B, Cedar Ridge Section 2, a subdivision in Travis County, Texas&quot;"><div class="fh-value fh-value--prose" data-fh="VAL-11.3" data-fh-slot="value"><p>Lot 4, Block B, Cedar Ridge Section 2, a subdivision in Travis County, Texas</p></div></dd></div>
</dl>
```

### TBL-3.5 · Stacked

```html
<dl class="fh-record-table fh-record-table--stacked" aria-label="Subscription" data-fh="TBL-3.5">
  <div data-fh-field="plan" data-semantic="short_text"><dt>Plan</dt><dd data-fh-value="&quot;Agents · Monthly&quot;"><span class="fh-value fh-value--line" data-fh="VAL-11.5" data-fh-slot="value"><span class="fh-value__name">Agents · Monthly</span></span></dd></div>
  <div data-fh-field="renews" data-semantic="date"><dt data-fh-colmenu-host><span class="fh-roll">Renews</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="renews" aria-label="Display Renews as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="&quot;2026-11-28&quot;"><span class="fh-value fh-value--date" data-fh="VAL-7.1" data-fh-slot="value"><time datetime="2026-11-28">Nov 28, 2026</time></span></dd></div>
  <div data-fh-field="channels" data-fh-field-json="{&quot;shape&quot;:&quot;options&quot;,&quot;options&quot;:[{&quot;value&quot;:&quot;messenger&quot;,&quot;label&quot;:&quot;Messenger&quot;,&quot;tone&quot;:&quot;sky&quot;},{&quot;value&quot;:&quot;whatsapp&quot;,&quot;label&quot;:&quot;WhatsApp&quot;,&quot;tone&quot;:&quot;lime&quot;},{&quot;value&quot;:&quot;sms&quot;,&quot;label&quot;:&quot;SMS&quot;,&quot;tone&quot;:&quot;teal&quot;}]}"><dt data-fh-colmenu-host><span class="fh-roll">Channels</span><button class="fh-colmenu__button" type="button" aria-haspopup="menu" aria-expanded="false" data-fh-colmenu="channels" aria-label="Display Channels as" title="Display as" data-fh-slot="actions"></button></dt><dd data-fh-value="[&quot;messenger&quot;,&quot;whatsapp&quot;,&quot;sms&quot;]"><span class="fh-value fh-value--chips-inline" data-fh="VAL-2.2" data-fh-slot="value"><span class="fh-chips" data-fh="CHP"><span class="fh-chip fh-chip--sm" data-tone="sky" data-fh="CHP">Messenger</span><span class="fh-chip fh-chip--sm" data-tone="lime" data-fh="CHP">WhatsApp</span><span class="fh-chip fh-chip--sm" data-tone="teal" data-fh="CHP">SMS</span></span></span></dd></div>
</dl>
```

## TBL-4 · Row spacing

### TBL-4.1 · Row spacing

```html
<fieldset class="fh-segment fh-segment--mode" data-fh-size="sm" data-fh-was="KVL-2.1" data-fh="TBL-4.1">
  <legend class="fh-sr-only">Row spacing</legend>
  <label><input type="radio" name="rt-rows" value="sm" data-fh-rows-select> S</label>
  <label><input type="radio" name="rt-rows" value="md" data-fh-rows-select checked> M</label>
  <label><input type="radio" name="rt-rows" value="lg" data-fh-rows-select> L</label>
  <label><input type="radio" name="rt-rows" value="xl" data-fh-rows-select> XL</label>
</fieldset>
```

## TBL-5 · Table surface

One surface, many levels, the same fields and rows. table-surface.js draws data, grid, simple, compact, list, card and sidecar, and tree, timeline, gallery, board and matrix when the data can fill them, from what the datatable takes, and the viewer switches level on the fly from the level switcher. Table options (Display menu) set the background from clear to solid, where the filters sit (band, in the head, off), rules, row spacing, header and editing. The filter band's parts resize from their separators; a column drags to a new place; the pin handle pins columns after the primary field, which stays locked left (set any column as primary from its display menu); double-click the title to rename it, click a cell to edit it. Everything is kept in this browser and announced as fh:title-change, fh:change, fh:level-change, fh:options-change, fh:columns-change and fh:filters-change for the app to save. Built from parts: every value is a Values part, every menu the Display menu.

### TBL-5.1 · Data

```html
<section class="fh-tbl" data-fh-surface-demo="data" data-level="data" aria-label="Client pipeline, Data level" data-fh="TBL-5.1"></section>
```

### TBL-5.2 · Grid

```html
<section class="fh-tbl" data-fh-surface-demo="grid" data-level="grid" aria-label="Client pipeline, Grid level" data-fh="TBL-5.2"></section>
```

### TBL-5.3 · Simple

```html
<section class="fh-tbl" data-fh-surface-demo="simple" data-level="simple" aria-label="Client pipeline, Simple level" data-fh="TBL-5.3"></section>
```

### TBL-5.4 · Compact

```html
<section class="fh-tbl" data-fh-surface-demo="compact" data-level="compact" aria-label="Client pipeline, Compact level" data-fh="TBL-5.4"></section>
```

### TBL-5.5 · List

```html
<section class="fh-tbl" data-fh-surface-demo="list" data-level="list" aria-label="Client pipeline, List level" data-fh="TBL-5.5"></section>
```

### TBL-5.6 · Card

```html
<section class="fh-tbl" data-fh-surface-demo="card" data-level="card" aria-label="Client pipeline, Card level" data-fh="TBL-5.6"></section>
```

### TBL-5.7 · Sidecar

```html
<section class="fh-tbl" data-fh-surface-demo="sidecar" data-level="sidecar" aria-label="Client pipeline, Sidecar level" data-fh="TBL-5.7"></section>
```

### TBL-5.8 · Tree

```html
<section class="fh-tbl" data-fh-surface-demo="tree" data-level="tree" aria-label="This week, Tree level" data-fh="TBL-5.8"></section>
```

### TBL-5.9 · Timeline

```html
<section class="fh-tbl" data-fh-surface-demo="timeline" data-level="timeline" aria-label="This week, Timeline level" data-fh="TBL-5.9"></section>
```

### TBL-5.10 · Gallery

```html
<section class="fh-tbl" data-fh-surface-demo="gallery" data-level="gallery" aria-label="Client pipeline, Gallery level" data-fh="TBL-5.10"></section>
```

### TBL-5.11 · Board

```html
<section class="fh-tbl" data-fh-surface-demo="board" data-level="board" aria-label="Client pipeline, Board level" data-fh="TBL-5.11"></section>
```

### TBL-5.12 · Matrix

```html
<section class="fh-tbl" data-fh-surface-demo="matrix" data-level="matrix" aria-label="Client pipeline, Matrix level" data-fh="TBL-5.12"></section>
```

## TBL-6 · Table components

The pieces a table surface is built from, one component each: the filter band, the header row, a table row with its cells, the footer, a card and the loading rows. One size sets each piece's text, icons, select box and more button; density moves the space inside and between rows. Neutral: hover and selected wash in the text colour, never the accent. The surface also uses Head, Row, Label and value row and Notice. Each row runs extra small to extra large.

### TBL-6.1 · Filter band

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__filters" data-fh="TBL-6.1" role="toolbar" aria-label="Filter records"><button class="fh-tbl__filter" type="button"><b>Stage</b><span>All stages</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter" type="button" data-active><b>Owner</b><span>Rascode</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter fh-tbl__filter--search" type="button" aria-label="Search records"><i class="fh-icon fh-icon--search" aria-hidden="true"></i></button></div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__filters" data-fh="TBL-6.1" role="toolbar" aria-label="Filter records"><button class="fh-tbl__filter" type="button"><b>Stage</b><span>All stages</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter" type="button" data-active><b>Owner</b><span>Rascode</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter fh-tbl__filter--search" type="button" aria-label="Search records"><i class="fh-icon fh-icon--search" aria-hidden="true"></i></button></div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__filters" data-fh="TBL-6.1" role="toolbar" aria-label="Filter records"><button class="fh-tbl__filter" type="button"><b>Stage</b><span>All stages</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter" type="button" data-active><b>Owner</b><span>Rascode</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter fh-tbl__filter--search" type="button" aria-label="Search records"><i class="fh-icon fh-icon--search" aria-hidden="true"></i></button></div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__filters" data-fh="TBL-6.1" role="toolbar" aria-label="Filter records"><button class="fh-tbl__filter" type="button"><b>Stage</b><span>All stages</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter" type="button" data-active><b>Owner</b><span>Rascode</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter fh-tbl__filter--search" type="button" aria-label="Search records"><i class="fh-icon fh-icon--search" aria-hidden="true"></i></button></div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__filters" data-fh="TBL-6.1" role="toolbar" aria-label="Filter records"><button class="fh-tbl__filter" type="button"><b>Stage</b><span>All stages</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter" type="button" data-active><b>Owner</b><span>Rascode</span><i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button><button class="fh-tbl__filter fh-tbl__filter--search" type="button" aria-label="Search records"><i class="fh-icon fh-icon--search" aria-hidden="true"></i></button></div></div></div>
```

### TBL-6.2 · Header row

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.2"><thead><tr><th scope="col"><span class="fh-tbl__th"><span>Client</span><span class="fh-badge fh-badge--label" data-fh="BDG" data-fh-slot="kind"><i class="fh-icon fh-icon--lock" aria-hidden="true"></i>Primary</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Stage</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Value</span></span></th></tr></thead></table></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.2"><thead><tr><th scope="col"><span class="fh-tbl__th"><span>Client</span><span class="fh-badge fh-badge--label" data-fh="BDG" data-fh-slot="kind"><i class="fh-icon fh-icon--lock" aria-hidden="true"></i>Primary</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Stage</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Value</span></span></th></tr></thead></table></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.2"><thead><tr><th scope="col"><span class="fh-tbl__th"><span>Client</span><span class="fh-badge fh-badge--label" data-fh="BDG" data-fh-slot="kind"><i class="fh-icon fh-icon--lock" aria-hidden="true"></i>Primary</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Stage</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Value</span></span></th></tr></thead></table></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.2"><thead><tr><th scope="col"><span class="fh-tbl__th"><span>Client</span><span class="fh-badge fh-badge--label" data-fh="BDG" data-fh-slot="kind"><i class="fh-icon fh-icon--lock" aria-hidden="true"></i>Primary</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Stage</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Value</span></span></th></tr></thead></table></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.2"><thead><tr><th scope="col"><span class="fh-tbl__th"><span>Client</span><span class="fh-badge fh-badge--label" data-fh="BDG" data-fh-slot="kind"><i class="fh-icon fh-icon--lock" aria-hidden="true"></i>Primary</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Stage</span></span></th><th scope="col"><span class="fh-tbl__th"><span>Value</span></span></th></tr></thead></table></div></div>
```

### TBL-6.3 · Table row

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.3"><tbody><tr aria-selected="true"><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Northwind Studio</td><td><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></td><td>$12,480</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr><tr><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Halcyon Health</td><td><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Won</span></td><td>$8,900</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr></tbody></table></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.3"><tbody><tr aria-selected="true"><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Northwind Studio</td><td><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></td><td>$12,480</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr><tr><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Halcyon Health</td><td><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Won</span></td><td>$8,900</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr></tbody></table></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.3"><tbody><tr aria-selected="true"><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Northwind Studio</td><td><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></td><td>$12,480</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr><tr><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Halcyon Health</td><td><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Won</span></td><td>$8,900</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr></tbody></table></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.3"><tbody><tr aria-selected="true"><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Northwind Studio</td><td><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></td><td>$12,480</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr><tr><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Halcyon Health</td><td><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Won</span></td><td>$8,900</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr></tbody></table></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><table class="fh-tbl__table" data-fh="TBL-6.3"><tbody><tr aria-selected="true"><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Northwind Studio</td><td><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></td><td>$12,480</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr><tr><td class="fh-tbl__check"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label></td><td>Halcyon Health</td><td><span class="fh-badge fh-badge--label" data-tone="lime" data-fh="BDG" data-fh-slot="kind">Won</span></td><td>$8,900</td><td class="fh-tbl__end"><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></td></tr></tbody></table></div></div>
```

### TBL-6.4 · Footer

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><footer class="fh-tbl__foot" data-fh="TBL-6.4"><span><b>24</b> of 40 records</span><span>Value <b>$184,200</b></span><span><b>2</b> selected</span></footer></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><footer class="fh-tbl__foot" data-fh="TBL-6.4"><span><b>24</b> of 40 records</span><span>Value <b>$184,200</b></span><span><b>2</b> selected</span></footer></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><footer class="fh-tbl__foot" data-fh="TBL-6.4"><span><b>24</b> of 40 records</span><span>Value <b>$184,200</b></span><span><b>2</b> selected</span></footer></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><footer class="fh-tbl__foot" data-fh="TBL-6.4"><span><b>24</b> of 40 records</span><span>Value <b>$184,200</b></span><span><b>2</b> selected</span></footer></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><footer class="fh-tbl__foot" data-fh="TBL-6.4"><span><b>24</b> of 40 records</span><span>Value <b>$184,200</b></span><span><b>2</b> selected</span></footer></div></div>
```

### TBL-6.5 · Card

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__cards" data-fh="TBL-6.5"><article class="fh-tbl__card" style="--_n: 2"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label><div class="fh-tbl__card-lead">Northwind Studio</div><dl><div><dt>Stage</dt><dd><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></dd></div><div><dt>Value</dt><dd>$12,480</dd></div></dl><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></article></div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__cards" data-fh="TBL-6.5"><article class="fh-tbl__card" style="--_n: 2"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label><div class="fh-tbl__card-lead">Northwind Studio</div><dl><div><dt>Stage</dt><dd><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></dd></div><div><dt>Value</dt><dd>$12,480</dd></div></dl><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></article></div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__cards" data-fh="TBL-6.5"><article class="fh-tbl__card" style="--_n: 2"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label><div class="fh-tbl__card-lead">Northwind Studio</div><dl><div><dt>Stage</dt><dd><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></dd></div><div><dt>Value</dt><dd>$12,480</dd></div></dl><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></article></div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__cards" data-fh="TBL-6.5"><article class="fh-tbl__card" style="--_n: 2"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label><div class="fh-tbl__card-lead">Northwind Studio</div><dl><div><dt>Stage</dt><dd><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></dd></div><div><dt>Value</dt><dd>$12,480</dd></div></dl><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></article></div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__cards" data-fh="TBL-6.5"><article class="fh-tbl__card" style="--_n: 2"><label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-fh="FLD" data-fh-slot="input"></label><div class="fh-tbl__card-lead">Northwind Studio</div><dl><div><dt>Stage</dt><dd><span class="fh-badge fh-badge--label" data-tone="amber" data-fh="BDG" data-fh-slot="kind">Proposal</span></dd></div><div><dt>Value</dt><dd>$12,480</dd></div></dl><button class="fh-tbl__more" type="button" aria-label="More actions" data-fh="BTN" data-fh-slot="actions"><i class="fh-icon fh-icon--ellipsis" aria-hidden="true"></i></button></article></div></div></div>
```

### TBL-6.6 · Loading

```html
<div class="fh-hcluster" style="flex-wrap: nowrap; align-items: flex-start"><div data-fh-size="xs" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__loading" data-fh="TBL-6.6" role="status" aria-label="Loading records"><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div></div></div><div data-fh-size="sm" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__loading" data-fh="TBL-6.6" role="status" aria-label="Loading records"><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div></div></div><div data-fh-size="md" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__loading" data-fh="TBL-6.6" role="status" aria-label="Loading records"><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div></div></div><div data-fh-size="lg" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__loading" data-fh="TBL-6.6" role="status" aria-label="Loading records"><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div></div></div><div data-fh-size="xl" style="flex: 1 1 0; min-inline-size: 0"><div class="fh-tbl__loading" data-fh="TBL-6.6" role="status" aria-label="Loading records"><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div><div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND" data-fh-slot="body"></span></div></div></div></div>
```
