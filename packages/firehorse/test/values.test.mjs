// Data display contract (W1, W2b): resolveValue(), textOf(), data/schema/display-rules.json and the published option sets.
//   node test/values.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv/dist/2020.js";
import { resolveValue, describeField, optionSetFor, toneOf, rampOf, defaultTone, isEmpty, textOf, isoDuration, SHAPES, CONTEXTS, DRAWN_CONTEXTS, STATES, EMPTY, rules, optionSets, renderValue, variants, CHOICE_CONTEXTS, avatarOf, initialsOf, avatarMarkup, avatarImageOf, stackMarkup, AVATAR_KINDS } from "../src/js/values.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const codex = JSON.parse(readFileSync(join(root, "data/schema/semantic-types.json"), "utf8"));
const types = codex.types;
const publishedFrom = codex.publishedFrom;
// Parts may be Firehorse Pro parts (reserved): the key field is built from KEY.
const { issued, reserved = {} } = JSON.parse(readFileSync(join(root, "data/index-ledger.json"), "utf8"));
const ledger = { ...issued, ...reserved };
let n = 0;
const t = (name, fn) => { fn(); n++; };

t("fifteen shapes (series is the 14th, place the 15th), six contexts (text is the sixth)", () => {
  assert.deepEqual([...SHAPES], ["text", "prose", "number", "money", "ratio", "temporal", "option", "options", "entity", "file", "link", "flag", "code", "series", "place"]);
  assert.deepEqual([...CONTEXTS], ["cell", "record", "card", "metric", "form", "text"]);
  assert.deepEqual([...DRAWN_CONTEXTS], ["cell", "record", "card", "metric", "form"]);
});

t("every published semantic type has a shape and resolves in every context", () => {
  assert.equal(types.length, publishedFrom.types);
  assert.equal(new Set(types.map((type) => type.key)).size, types.length);
  const baselineTypes = JSON.parse(readFileSync(join(root, "test/fixtures/semantic-types-baseline.json"), "utf8")).keys.map((key) => ({ key }));
  const legacyNumber = { "number_(decimal)": "decimal_number", "number_(whole)": "whole_number" };
  const publishedKeys = new Set(types.map((type) => type.key));
  for (const base of baselineTypes) {
    const key = legacyNumber[base.key] ?? base.key;
    assert.ok(publishedKeys.has(key), `${base.key} must still publish as ${key}`);
  }
  const used = new Set();
  for (const type of types) {
    assert.ok(SHAPES.includes(type.display?.shape), `${type.key} has no valid shape`);
    used.add(type.display.shape);
    for (const c of CONTEXTS) {
      const r = resolveValue({ key: type.key, semanticType: type.key, currency: "USD" }, c);
      assert.equal(r.shape, type.display.shape, type.key);
      assert.deepEqual(r.warnings, [], `${type.key} in ${c}: ${r.warnings}`);
    }
  }
  assert.equal(used.size, 15, "all fifteen shapes are used");
});

t("the grid only names variants its shape has, and every part is a Firehorse family", () => {
  for (const row of rules.grid) {
    assert.ok(SHAPES.includes(row.shape), row.row);
    for (const c of DRAWN_CONTEXTS) if (row[c] != null) assert.ok(rules.variants[row.shape].variants[row[c]], `${row.row}.${c} = ${row[c]}`);
    assert.ok(Object.hasOwn(row, "text"), `${row.row} names its text form (null for none)`);
    if (row.text != null) assert.ok(rules.textFormats[row.text], `${row.row}.text = ${row.text}`);
  }
  for (const [shape, fam] of Object.entries(rules.variants)) {
    assert.match(fam.group, /^VAL-\d+$/, shape);
    for (const [v, meta] of Object.entries(fam.variants)) {
      for (const p of meta.parts) assert.ok(ledger[p], `${shape}.${v} built from unknown ${p}`);
      // A shared variant is the same part as its home shape's variant of that ID.
      if (meta.of) assert.ok(Object.values(rules.variants[meta.of].variants).some((x) => x.id === meta.id && !x.of), `${shape}.${v} (${meta.id}) is not a ${meta.of} part`);
    }
  }
  for (const s of SHAPES) assert.ok(rules.grid.some((r) => r.shape === s && !r.match), `${s} has a default row`);
});

t("the datatable's types are aliases that resolve", () => {
  const dt = ["text", "long", "number", "currency", "percent", "progress", "select", "status", "multi", "tags", "date", "check", "rating", "user", "users", "url", "email", "phone", "link", "attachment", "image", "images", "document", "formula", "sparkline"];
  assert.deepEqual(Object.keys(rules.aliases).sort(), [...dt].sort());
  const want = { text: "text", long: "prose", number: "number", currency: "money", percent: "ratio", progress: "ratio", select: "option", status: "option", multi: "options", tags: "options", date: "temporal", check: "flag", rating: "ratio", user: "entity", users: "entity", url: "link", email: "link", phone: "link", link: "entity", attachment: "file", image: "file", images: "file", document: "file", formula: "text", sparkline: "series" };
  for (const type of dt) {
    const d = describeField({ type });
    assert.equal(d.shape, want[type], type);
    assert.deepEqual(d.warnings, [], type);
  }
  assert.equal(resolveValue({ type: "users" }, "cell").row, "entities");
  assert.equal(resolveValue({ type: "progress" }, "record").variant, "bar", "progress keeps its bar via the alias's display");
  assert.equal(resolveValue({ type: "sparkline" }, "cell").variant, "sparkline");
});

t("status: dot in a cell, chip in a record, card and metric, select in a form", () => {
  const f = { key: "state", semanticType: "status" };
  assert.equal(resolveValue(f, "cell").variant, "dot");
  assert.equal(resolveValue(f, "record").variant, "chip");
  assert.equal(resolveValue(f, "card").variant, "chip");
  assert.equal(resolveValue(f, "metric").variant, "chip");
  const form = resolveValue(f, "form");
  assert.equal(form.variant, "select");
  assert.equal(form.editable, true);
  assert.equal(form.mode, "edit");
  assert.equal(resolveValue({ type: "status", options: [{ value: "done" }, { value: "failed" }] }, "cell").row, "option.status", "the datatable status alias stays a status");
});

t("editing outside a form keeps the read part and adds its control (rule 6)", () => {
  const r = resolveValue({ semanticType: "status" }, "cell", "edit");
  assert.equal(r.variant, "dot");
  assert.equal(r.editable, true);
  assert.equal(r.control, "select");
  const ro = resolveValue({ semanticType: "created_at" }, "cell", "edit");
  assert.equal(ro.editable, false);
  assert.equal(ro.control, null);
});

t("option form control follows the number of options", () => {
  assert.equal(resolveValue({ semanticType: "pronouns" }, "form").variant, "segmented", "3 options");
  assert.equal(resolveValue({ semanticType: "honorific" }, "form").variant, "segmented", "4 options");
  assert.equal(resolveValue({ semanticType: "barcode_format" }, "form").variant, "select", "5 options");
  assert.equal(resolveValue({ semanticType: "language_code" }, "form").variant, "select-search", "a generated code set always searches");
  assert.equal(resolveValue({ semanticType: "country_code" }, "form").row, "option.code");
  assert.equal(resolveValue({ type: "select" }, "form").variant, "select", "no options known");
  assert.equal(resolveValue({ semanticType: "honorific" }, "metric").variant, null, "a choice is not a metric");
});

t("option sets: tones fall back to the default tone map; a registry key wins over the type's options", () => {
  const set = optionSetFor({ semanticType: "status" });
  assert.equal(set.key, "workflow_status", "the published set (devops.option_sets) wins over the type's own options");
  assert.equal(set.kind, "status");
  assert.deepEqual(set.options.map((o) => [o.value, o.state, o.tone]), [["draft", "waiting", "amber"], ["active", "moving", "sky"], ["paused", "waiting", "amber"], ["archived", "ended", "neutral"]]);
  assert.equal(set.options[1].label, "Active");
  const reg = { "relay.status": { kind: "status", options: [{ value: "open", tone: "violet" }, "merged"] } };
  const r = resolveValue({ semanticType: "status", optionSet: "relay.status" }, "record", undefined, { optionSets: reg });
  assert.equal(r.optionSet.key, "relay.status");
  assert.equal(toneOf(r.optionSet, "open"), "violet");
  assert.equal(toneOf(r.optionSet, "merged"), "lime");
  assert.equal(defaultTone("In-Progress"), "sky");
  assert.equal(defaultTone("something new"), "neutral");
});

t("the tone map and the Status chip's CSS agree word for word", () => {
  const css = readFileSync(join(root, "src/components/actions/chip-status.css"), "utf8");
  const semantic = readFileSync(join(root, "src/tokens/semantic.css"), "utf8");
  // The chip names a status group (--fh-status-*); semantic.css gives each group its tone.
  for (const [group, tone] of [["done", "lime"], ["moving", "sky"], ["waiting", "amber"], ["failed", "rose"]]) {
    assert.ok(semantic.includes(`--fh-status-${group}: var(--fh-tone-${tone});`), group + " is " + tone);
    const line = css.split("\n").find((l) => l.includes(`--fh-tone: var(--fh-status-${group})`) && l.includes("&:is("));
    const words = [...line.matchAll(/data-status="([^"]+)" i/g)].map((m) => m[1]);
    assert.deepEqual(words.sort(), [...rules.toneMap[tone]].sort(), tone);
  }
});

t("options overflow, entities and people", () => {
  const tags = resolveValue({ semanticType: "tags" }, "cell");
  assert.equal(tags.variant, "chips");
  assert.equal(tags.max, 3);
  assert.equal(resolveValue({ semanticType: "tags" }, "card").max, 2);
  assert.equal(resolveValue({ semanticType: "tags" }, "metric").variant, "count");
  assert.equal(resolveValue({ type: "multi" }, "form").variant, "tag-field");
  assert.equal(resolveValue({ semanticType: "status", multiple: true }, "cell").shape, "options", "several options are the options shape");
  assert.equal(resolveValue({ semanticType: "owner_reference" }, "record").variant, "full");
  assert.equal(resolveValue({ semanticType: "owner_reference" }, "card").variant, "chip");
  assert.equal(resolveValue({ semanticType: "entity_reference" }, "cell").variant, "ref");
  assert.equal(resolveValue({ semanticType: "entity_reference" }, "record").variant, "ref-key");
  assert.equal(resolveValue({ semanticType: "entity_reference", entity: "org" }, "cell").variant, "avatar-name");
  const many = resolveValue({ semanticType: "owner_reference", multiple: true }, "cell");
  assert.equal(many.variant, "stack");
  assert.equal(many.max, 3);
});

t("avatars (DR2): shape by kind, inline and identity sizes, stacks of 3 + N, two letters", () => {
  assert.deepEqual([...AVATAR_KINDS], ["person", "org", "agent", "record"]);
  const many = resolveValue({ semanticType: "owner_reference", multiple: true }, "cell");
  for (const c of ["cell", "record", "card", "metric", "form"]) assert.equal(resolveValue({ semanticType: "owner_reference", multiple: true }, c).max, 3, `entities max in ${c}`);
  assert.deepEqual(many.avatar, { kind: "person", shape: "circle", size: "inline", token: "--fh-avatar-inline", max: 3 });
  assert.equal(resolveValue({ semanticType: "owner_reference" }, "metric").variant, "avatar-name", "one person is one face in a metric");
  assert.equal(resolveValue({ semanticType: "owner_reference" }, "record").avatar.size, "identity");
  assert.equal(resolveValue({ semanticType: "owner_reference" }, "form").avatar.size, "identity");
  assert.equal(resolveValue({ semanticType: "owner_reference" }, "card").avatar.size, "inline");
  assert.equal(resolveValue({ semanticType: "entity_reference", entity: "org" }, "cell").avatar.shape, "rounded");
  assert.equal(resolveValue({ semanticType: "status" }, "cell").avatar, null);
  assert.equal(avatarOf("planet").kind, null);
  assert.equal(initialsOf("Maya Chen"), "MC");
  assert.equal(initialsOf("Ana Lucia de la Cruz"), "AC");
  assert.equal(initialsOf("northwind"), "NO");
  assert.match(avatarMarkup({ label: "Northwind Studio", kind: "org" }), /^<span class="fh-avatar" data-kind="org" title="Northwind Studio">NS<\/span>$/);
  const people = ["Ava", "Mateo", "Eleanor", "Ray", "Isla", "Sam"].map((label) => ({ label, kind: "person" }));
  const stack = stackMarkup(people);
  assert.equal(stack.match(/class="fh-avatar"/g).length, 3, "three faces");
  assert.match(stack, /<span class="fh-avatar fh-avatars__more" data-kind="person" aria-hidden="true">\+3<\/span>/);
  assert.match(stack, /aria-label="Ava, Mateo, Eleanor and 3 more"/);
});

t("numbers and money align left like every other value, with tabular figures; money knows its currency", () => {
  const m = resolveValue({ semanticType: "fiat_amount", currency: "USD" }, "cell");
  assert.equal(m.variant, "amount");
  assert.equal(m.align, "start");
  assert.equal(m.figures, "tabular");
  assert.equal(m.mono, true);
  assert.equal(m.currency, "USD");
  assert.deepEqual(m.warnings, []);
  assert.equal(resolveValue({ semanticType: "fiat_amount" }, "cell").currencyFrom, "fiat_currency_code", "the type names the sibling that holds its currency");
  assert.match(resolveValue({ shape: "money" }, "cell").warnings[0], /currency/, "money with no currency and no source warns");
  assert.equal(resolveValue({ semanticType: "fiat_amount", currency: "USD" }, "metric").variant, "compact-delta");
  const q = resolveValue({ semanticType: "bitrate_kbps" }, "record");
  assert.equal(q.variant, "unit");
  assert.equal(q.unit, "kbps");
  assert.equal(q.align, "start");
  // A type faceted tabular has tabular figures in every read context (riig.expression.tabular_values, idea #220).
  assert.equal(resolveValue({ semanticType: "quantity" }, "card").figures, "tabular");
  assert.equal(resolveValue({ semanticType: "quantity" }, "form").figures, null);
});

t("ratio: bar, text, ring; a target makes the metric a meter", () => {
  const f = { semanticType: "percentage" };
  assert.deepEqual(DRAWN_CONTEXTS.map((c) => resolveValue(f, c).variant), ["bar", "text", "ring", "ring", "range"]);
  assert.equal(resolveValue({ ...f, target: 80 }, "metric").variant, "meter");
});

t("read-only types show their record variant in a form", () => {
  const r = resolveValue({ semanticType: "created_at" }, "form");
  assert.equal(r.readOnly, true);
  assert.equal(r.editable, false);
  assert.equal(r.variant, "datetime");
  assert.equal(resolveValue({ semanticType: "computed_rollup" }, "form").readOnly, true);
  assert.equal(resolveValue({ semanticType: "short_text" }, "form", "read").editable, false, "a form in read mode");
});

t("the field overrides the grid; an unknown variant is refused with a warning (rule 5)", () => {
  const r = resolveValue({ semanticType: "status", display: { cell: "chip" } }, "cell");
  assert.equal(r.variant, "chip");
  assert.equal(r.source, "field");
  const bad = resolveValue({ semanticType: "status", display: { cell: "ring" } }, "cell");
  assert.equal(bad.variant, "dot");
  assert.equal(bad.source, "grid");
  assert.match(bad.warnings[0], /not a option variant/);
});

t("unknown inputs: text with a warning; unknown contexts throw", () => {
  const r = resolveValue({ semanticType: "nope" }, "cell");
  assert.equal(r.shape, "text");
  assert.match(r.warnings[0], /unknown semantic type/);
  assert.match(resolveValue({ type: "nope" }, "cell").warnings[0], /unknown datatable type/);
  assert.throws(() => resolveValue({}, "sidebar"), /unknown context/);
  assert.throws(() => resolveValue({}, "cell", "write"), /unknown mode/);
});

t("empty is a muted em dash (rule 7)", () => {
  assert.deepEqual(EMPTY, { text: "—", tone: "muted" });
  assert.equal(resolveValue({ semanticType: "title" }, "cell").empty.text, "—");
  assert.ok(isEmpty(null) && isEmpty("") && isEmpty([]) && !isEmpty(0) && !isEmpty(false));
});

t("specific kinds: secrets masked, JSON as a block, time and duration, actions", () => {
  assert.equal(resolveValue({ semanticType: "api_key_secret_ref" }, "cell").variant, "masked");
  assert.equal(resolveValue({ semanticType: "api_key_secret_ref" }, "form").variant, "key-field");
  assert.equal(resolveValue({ semanticType: "json_object" }, "record").variant, "code-block");
  assert.equal(resolveValue({ semanticType: "time" }, "cell").variant, "time");
  assert.equal(resolveValue({ semanticType: "duration_iso8601" }, "record").variant, "duration");
  assert.equal(resolveValue({ semanticType: "computed_button" }, "cell").variant, "action");
  assert.equal(resolveValue({ semanticType: "email" }, "cell").variant, "email");
  assert.equal(resolveValue({ semanticType: "date" }, "record").variant, "date");
  assert.equal(resolveValue({ semanticType: "timestamp" }, "record").variant, "datetime");
});

t("every variant is a Values part: its ID is in the Index, with the same name, in grid order", () => {
  const index = JSON.parse(readFileSync(new URL("../dist/full/index.json", import.meta.url), "utf8"));
  const val = index.families.find((f) => f.id === "VAL");
  assert.ok(val, "VAL is in dist/full/index.json (run the build)");
  // Shared variants (`of`) are the same part as their home shape's, so they are left out of the count.
  const ids = Object.values(rules.variants).flatMap((f) => Object.values(f.variants).filter((v) => !v.of).map((v) => v.id));
  assert.equal(new Set(ids).size, ids.length, "variant IDs are unique");
  // The Index lists a group in ID order; a shape that grows inside a shared group (text's title variants, VAL-11.17
  // on, after code's VAL-11.16) keeps its issued IDs, so the comparison is by ID order, not file order.
  const byNumber = (a, b) => a.localeCompare(b, "en", { numeric: true });
  assert.deepEqual(val.variants.map((v) => v.id), [...ids].sort(byNumber), "the Index has one part per variant, in ID order");
  for (const f of Object.values(rules.variants)) for (const v of Object.values(f.variants).filter((x) => !x.of)) {
    assert.ok(v.id.startsWith(f.group + "."), `${v.id} is in ${f.group}`);
    assert.equal(val.variants.find((x) => x.id === v.id).name, v.label, `${v.id} is named ${v.label}`);
  }
  assert.equal(resolveValue({ semanticType: "status" }, "cell").id, "VAL-1.1");
  assert.equal(resolveValue({ semanticType: "status" }, "record").id, "VAL-1.2");
});

t("published option sets: valid against the schema, every option type has one, states carry their tones (decision 7)", () => {
  const ajv = new Ajv({ allErrors: true, allowUnionTypes: true });
  const one = JSON.parse(readFileSync(join(root, "data/schema/option-set.schema.json"), "utf8"));
  ajv.addSchema(one, "option-set.schema.json");
  const check = (schema, data, what) => {
    const ok = ajv.validate(schema, data);
    assert.ok(ok, `${what}: ${ajv.errorsText()}`);
  };
  const published = JSON.parse(readFileSync(join(root, "data/schema/option-sets.json"), "utf8"));
  check(JSON.parse(readFileSync(join(root, "data/schema/option-sets.schema.json"), "utf8")), published, "data/schema/option-sets.json");
  check(JSON.parse(readFileSync(join(root, "data/schema/semantic-types.schema.json"), "utf8")), JSON.parse(readFileSync(join(root, "data/schema/semantic-types.json"), "utf8")), "data/schema/semantic-types.json");
  assert.equal(published.sets.length, 57); // 23 until Dec 5, 2026; 34 option lists added in Helm that day (thread 21)
  for (const type of types) if (["option", "options"].includes(type.display.shape)) assert.ok(optionSets[type.display.optionSet], `${type.key} has a published set`);
  for (const set of published.sets) for (const o of set.options) {
    if (set.kind === "status") assert.equal(o.tone, STATES[o.state], `${set.key}.${o.value}`);
    if (set.kind === "choice") assert.ok(o.tone && !["lime", "amber", "rose"].includes(o.tone) || set.ordinal, `${set.key}.${o.value} is toned with a hue no state uses`);
    if (set.kind === "code") assert.ok(!o.tone && set.generator, `${set.key} is a generated, untoned code set`);
  }
  assert.equal(resolveValue({ key: "size", optionSet: { kind: "choice", ordinal: true, options: ["s", "m", "l"] } }, "cell").row, "option.ordinal.few", "a field that brings a set is an option, never text (rule 2)");
  assert.equal(resolveValue({ key: "region", options: ["a", "b", "c", "d", "e", "f", "g", "h"] }, "form").variant, "select-search");
  // A status option's tone is its state's even when only the state is given.
  assert.equal(optionSetFor({ optionSet: { kind: "status", options: [{ value: "x", state: "failed" }] } }).options[0].tone, "rose");
});

t("priority is ordinal: a ramp in order, sorted by order, never status tones (decision 6)", () => {
  const cell = resolveValue({ semanticType: "priority" }, "cell");
  assert.equal(cell.row, "option.ordinal.few");
  assert.equal(cell.variant, "dot");
  assert.equal(cell.ramp, true);
  assert.equal(cell.sort, "order");
  assert.deepEqual(cell.optionSet.options.map((o) => [o.value, o.ramp, o.tone]), [["low", 1, "orange"], ["medium", 2, "orange"], ["high", 3, "orange"], ["urgent", 4, "orange"]]);
  assert.equal(rampOf(cell.optionSet, "high"), 3);
  assert.deepEqual(DRAWN_CONTEXTS.map((c) => resolveValue({ semanticType: "priority" }, c).variant), ["dot", "chip", "dot", "chip", "segmented"]);
  const life = resolveValue({ semanticType: "lifecycle_stage" }, "cell");
  assert.equal(life.row, "option.status", "an ordered status set keeps state tones");
  assert.equal(life.ramp, false);
  assert.equal(life.sort, "order");
  assert.equal(toneOf(life.optionSet, "building"), "sky");
  const css = readFileSync(join(root, "src/utilities/tone.css"), "utf8");
  for (let i = 1; i <= rules.ramp.steps; i++) assert.ok(css.includes(`[data-ramp="${i}"]`), `tone.css has ramp step ${i}`);
});

t("the nine types of decision 4 resolve where the Sheet puts them", () => {
  const sem = (k) => describeField({ semanticType: k });
  assert.deepEqual([sem("chain_id").shape, sem("chain_id").kind], ["number", "id"]);
  assert.equal(resolveValue({ semanticType: "chain_id" }, "cell").grouping, false, "chain_id has no thousands separators");
  assert.equal(resolveValue({ semanticType: "quantity" }, "cell").grouping, true);
  for (const k of ["slug", "computed_slug"]) assert.deepEqual([sem(k).shape, sem(k).kind], ["code", "id"], k);
  assert.deepEqual([sem("domain_name").shape, sem("domain_name").kind], ["link", "url"]);
  assert.equal(resolveValue({ semanticType: "domain_name" }, "cell").variant, "link");
  const dur = resolveValue({ semanticType: "duration_iso8601" }, "cell");
  assert.deepEqual([dur.shape, dur.row, dur.variant, dur.id, dur.group, dur.unit], ["number", "number.duration", "duration", "VAL-7.8", "VAL-7", "s"]);
  assert.equal(resolveValue({ semanticType: "duration_minutes" }, "form").variant, "duration-input");
  const gas = resolveValue({ semanticType: "gas_price" }, "record");
  assert.deepEqual([gas.shape, gas.kind, gas.unit, gas.currencyFrom, gas.warnings.length], ["money", "crypto", "gwei", "network_name", 0]);
  const btn = resolveValue({ semanticType: "computed_button" }, "cell");
  assert.deepEqual([btn.shape, btn.row, btn.variant, btn.id, btn.group], ["text", "text.action", "action", "VAL-9.5", "VAL-9"]);
  assert.deepEqual(btn.excluded, ["sort", "filter", "export"]);
  assert.equal(resolveValue({ semanticType: "computed_formula" }, "cell").shape, "text", "a formula with no result shape is text");
  const f = resolveValue({ semanticType: "computed_formula", resultShape: "money", currency: "USD" }, "cell");
  assert.deepEqual([f.shape, f.variant, f.formula, f.readOnly], ["money", "amount", true, true]);
  assert.match(resolveValue({ semanticType: "computed_formula", resultShape: "nope" }, "cell").warnings[0], /unknown result shape/);
  const wave = DRAWN_CONTEXTS.map((c) => resolveValue({ semanticType: "waveform_data" }, c));
  assert.deepEqual(wave.map((r) => r.variant), ["sparkline", "sparkline-last", "sparkline", "sparkline-last", "sparkline-last"], "a series is computed: the form shows its record variant");
  assert.equal(wave[4].readOnly, true);
  assert.deepEqual(wave.slice(0, 2).map((r) => [r.id, r.last]), [["VAL-6.5", false], ["VAL-6.5", true]]);
});

t("status in a table cell is dot and word; chip in record, card and board (decision 5)", () => {
  for (const k of ["status", "key_status", "transaction_status", "barcode_scan_status", "lifecycle_stage"]) {
    assert.equal(resolveValue({ semanticType: k }, "cell").variant, "dot", k);
    assert.equal(resolveValue({ semanticType: k }, "card").variant, "chip", k);
  }
  assert.match(rules.rules[0], /dot and word in a table cell/);
});

t("the text context: one plain string per value, none for a secret (decision 8)", () => {
  for (const type of types) {
    const r = resolveValue({ semanticType: type.key, currency: "USD" }, "text");
    assert.equal(r.id, null, type.key);
    if (type.display.kind === "secret") assert.equal(r.variant, null, `${type.key} has no text form`);
    else assert.ok(rules.textFormats[r.variant], `${type.key} text = ${r.variant}`);
  }
  assert.equal(resolveValue({ semanticType: "status" }, "text", "edit").mode, "read", "text is never edited");
  const cases = [
    [{ semanticType: "status" }, "active", "Active"],
    [{ semanticType: "tags" }, ["demo", "internal"], "demo, internal"],
    [{ semanticType: "priority" }, "urgent", "Urgent"],
    [{ semanticType: "fiat_amount", currency: "USD" }, 1250, "1,250.00 USD"],
    [{ semanticType: "fiat_amount" }, { amount: 12.5, currency: "EUR" }, "12.50 EUR"],
    [{ semanticType: "crypto_amount" }, { amount: 0.12345678, currency: "ETH" }, "0.12345678 ETH"],
    [{ semanticType: "gas_price" }, 31.5, "31.50 gwei"],
    [{ semanticType: "percentage" }, 42.5, "42.5%"],
    [{ semanticType: "percentage" }, [{ label: "Firehorse", value: 62 }, { label: "candidate", value: 23 }, { label: "raw", value: 15 }], "Firehorse 62% · candidate 23% · raw 15%"],
    [{ semanticType: "duration_minutes" }, 514, "PT8H34M"],
    [{ semanticType: "duration_seconds" }, 90, "PT1M30S"],
    [{ semanticType: "duration_iso8601" }, 30840, "PT8H34M"],
    [{ semanticType: "duration_iso8601" }, "PT2H", "PT2H"],
    [{ semanticType: "chain_id" }, 11155111, "11155111"],
    [{ semanticType: "bitrate_kbps" }, 320, "320 kbps"],
    [{ semanticType: "date" }, "2026-11-27", "2026-11-27"],
    [{ semanticType: "time" }, "09:27:00", "09:27"],
    [{ semanticType: "updated_at" }, new Date("2026-11-14T22:01:00Z"), "2026-11-14T22:01:00Z"],
    [{ semanticType: "checkbox" }, false, "No"],
    [{ semanticType: "owner_reference", multiple: true }, [{ id: 1, label: "Maya Chen" }, { id: 2, label: "Sam Hale" }], "Maya Chen, Sam Hale"],
    [{ semanticType: "document_file", multiple: true }, [{ name: "Brief.pdf" }, { name: "Plan.docx" }], "Brief.pdf, Plan.docx"],
    [{ semanticType: "markdown" }, "**Ship** it, see [notes](https://example.com)", "Ship it, see notes"],
    [{ semanticType: "json_object" }, { a: 1 }, '{"a":1}'],
    [{ semanticType: "waveform_data" }, [3, 5, 8], "8"],
    [{ semanticType: "computed_button" }, "Open", "Open"],
    [{ semanticType: "title" }, null, ""],
  ];
  for (const [field, value, want] of cases) assert.equal(textOf(field, value), want, `${field.semanticType} ${JSON.stringify(value)}`);
  assert.equal(textOf({ semanticType: "api_key_secret_ref" }, "vault:abc"), null, "a secret has no text, export included");
  assert.equal(isoDuration(0), "PT0S");
  assert.equal(isoDuration(90061), "P1DT1H1M1S");
});

// —— W3: renderValue() and variants() (the surfaces draw from the contract) ——
t("every grid row lists choices for cell, record and card, the grid's own first, all of them its shape's variants", () => {
  for (const row of rules.grid) {
    for (const c of CHOICE_CONTEXTS) {
      const list = row.choices?.[c];
      assert.ok(Array.isArray(list), `${row.row} has choices.${c}`);
      if (list.length) assert.equal(list[0], row[c], `${row.row} ${c}: the grid's own variant comes first`);
      for (const v of list) assert.ok(rules.variants[row.shape].variants[v], `${row.row} ${c}: ${v} is a ${row.shape} variant`);
      for (const v of list) assert.ok(!rules.variants[row.shape].variants[v].editable, `${row.row} ${c}: ${v} is a read variant`);
    }
  }
});

t("variants(): the default first, none for a secret, none in metric or form, a meter only with a target", () => {
  const s = variants({ semanticType: "status" }, "cell");
  assert.deepEqual(s.map((v) => v.variant), ["dot", "chip", "cube"]);
  assert.ok(s[0].default && !s[1].default);
  assert.deepEqual(variants({ semanticType: "api_key_secret_ref" }, "cell"), []);
  assert.deepEqual(variants({ semanticType: "status" }, "metric"), []);
  assert.deepEqual(variants({ semanticType: "status" }, "form"), []);
  assert.ok(!variants({ semanticType: "percentage" }, "card").some((v) => v.variant === "meter"));
  const own = variants({ semanticType: "status", display: { cell: "chip" } }, "cell");
  assert.equal(own[0].variant, "chip", "a field's own variant is the default");
  for (const type of types) for (const c of CHOICE_CONTEXTS) for (const v of variants({ semanticType: type.key, currency: "USD" }, c)) assert.match(v.id ?? "", /^VAL-\d+\.\d+$/, `${type.key} ${c} ${v.variant}`);
});

t("renderValue(): every semantic type draws in every drawn context as the part resolveValue() names", () => {
  const sample = { option: "active", options: ["demo"], entity: { label: "Ava Mendes", key: "AM-1" }, money: 1250, ratio: 42, number: 12, series: [1, 3, 2], temporal: "2026-11-27", file: [{ name: "brief.pdf" }], link: "https://example.com", flag: true, prose: "Two\n\nparagraphs", text: "Line", code: "rc_01HF3K9ZQ4", place: { lines: ["16 Market Street", "Austin, TX 78701"], match: "matched" } };
  for (const type of types) {
    for (const c of DRAWN_CONTEXTS) {
      const field = { key: "f", label: "F", semanticType: type.key, currency: "USD" };
      const r = resolveValue(field, c);
      const html = renderValue(field, sample[type.display.shape], c, { now: new Date("2026-11-14T12:00") });
      if (!r.variant) { assert.equal(html, "", `${type.key} ${c} is left out`); continue; }
      const id = html.match(/data-fh="([^"]+)"/)?.[1];
      assert.equal(id, r.id ?? rules.variants[r.shape].variants[r.variant]?.id, `${type.key} ${c} draws ${r.variant}`);
      assert.ok(html.startsWith("<span class=\"fh-value") || html.startsWith("<div class=\"fh-value") || html.startsWith("<span class=\"fh-vcluster"), `${type.key} ${c} is a Values part`);
      assert.ok(!/fh-pill|fh-status\b/.test(html), `${type.key} ${c}: no private pill or status`);
    }
  }
});

t("renderValue(): the empty dash, a viewer's pick only when allowed, escaping, and the form's live controls", () => {
  const empty = renderValue({ semanticType: "status" }, null, "cell");
  assert.match(empty, /data-empty/);
  assert.match(empty, /—/);
  assert.match(renderValue({ semanticType: "status" }, "active", "cell", { variant: "chip" }), /data-fh="VAL-1\.2"/);
  assert.match(renderValue({ semanticType: "status" }, "active", "cell", { variant: "amount" }), /data-fh="VAL-1\.1"/, "a variant the grid does not allow is ignored");
  assert.ok(!renderValue({ semanticType: "short_text" }, "<b>x</b>", "cell").includes("<b>x</b>"), "values are escaped");
  assert.match(renderValue({ semanticType: "email", label: "Email" }, "a@b.co", "form"), /<input class="fh-input" type="email" value="a@b.co" name="undefined"|<input class="fh-input" type="email"/);
  assert.match(renderValue({ semanticType: "status", key: "s", label: "Status" }, "active", "form"), /<select class="fh-value__select" name="s" aria-label="Status">/);
  assert.match(renderValue({ semanticType: "date", overdue: true }, "2026-11-10", "cell", { now: new Date("2026-11-14T12:00") }), /data-fh="VAL-7\.6"[^>]*>.*4d overdue/);
  assert.match(renderValue({ type: "currency", currency: "USD" }, 4800, "cell", { cents: false }), />\$4,800</);
  assert.match(renderValue({ semanticType: "fiat_amount", currency: "USD" }, 4800, "record"), /\$4,800\.00<\/data><abbr class="fh-value__sub" title="US Dollar">USD/);
  assert.equal(renderValue({ semanticType: "api_key_secret_ref" }, "vault:abcd", "text"), "");
});

t("a rich record (application, organization, brand) draws its avatar beside its reference (VAL-3.12, decision 10)", () => {
  const shape = { application: "record", organization: "org", brand: "org", model: "agent", agent: "agent" };
  for (const entity of ["application", "organization", "brand", "model", "agent"]) {
    const f = { key: "r", label: "Record", semanticType: "entity_reference", entity };
    assert.equal(resolveValue(f, "cell").variant, "avatar-ref", entity);
    const html = renderValue(f, { label: "Helm", initials: "HM", sidecar: "app-helm", href: "/apps/helm" }, "cell");
    assert.match(html, new RegExp(String.raw`data-fh="VAL-3\.12"><span class="fh-avatar" data-kind="${shape[entity]}"[^>]*>HM<\/span><a class="fh-ref" href="\/apps\/helm" data-sidecar="app-helm">`));
  }
  assert.equal(resolveValue({ semanticType: "entity_reference", entity: "organization" }, "metric").variant, "avatar-ref", "a summary tile shows the logo too");
  assert.equal(resolveValue({ semanticType: "entity_reference" }, "cell").variant, "ref", "a plain record stays a reference");
  assert.deepEqual(variants({ semanticType: "entity_reference", entity: "brand" }, "cell").map((v) => v.variant), ["avatar-ref", "ref", "ref-key", "name", "cube"]);
});

t("a value can draw as a Cube: option, entity, money and number (VAL-1.7, 3.13, 4.7, 6.7)", () => {
  const status = { semanticType: "status", optionSet: { options: [{ value: "won", label: "Won", tone: "lime" }] } };
  assert.match(renderValue(status, "won", "cell", { variant: "cube" }), /data-fh="VAL-1\.7"><b class="fh-cube" data-tone="lime">Won<\/b>/);
  assert.match(renderValue({ semanticType: "entity_reference", entity: "organization" }, { label: "Claude", tone: "orange" }, "cell", { variant: "cube" }), /data-fh="VAL-3\.13"><b class="fh-cube" data-tone="orange">Claude<\/b>/);
  assert.match(renderValue({ type: "currency", currency: "USD", tone: "teal" }, 48200, "cell", { variant: "cube" }), /data-fh="VAL-4\.7"><b class="fh-cube" data-tone="teal" title="\$48,200\.00 USD">\$48\.2K<\/b>/);
  assert.match(renderValue({ type: "number", tone: "sky" }, 1250, "cell", { variant: "cube" }), /data-fh="VAL-6\.7"><b class="fh-cube" data-tone="sky">1,250<\/b>/);
  for (const f of [status, { type: "currency" }, { type: "number" }, { semanticType: "entity_reference", entity: "brand" }]) assert.ok(variants(f, "cell").some((v) => v.variant === "cube"), JSON.stringify(f));
  assert.ok(!variants({ type: "currency" }, "cell").length || variants({ type: "currency" }, "cell")[0].variant !== "cube", "a cube is never the default");
});

t("a branch and a path draw in mono with the full value as their title (VAL-11.14 to 11.16, RS1)", () => {
  const branch = { semanticType: "git_branch", label: "Branch" }, path = { semanticType: "file_path", label: "Path" };
  assert.deepEqual(["cell", "record", "card", "form"].map((c) => resolveValue(branch, c).variant), ["branch", "branch", "branch", "input-mono"]);
  assert.deepEqual(["cell", "record", "card", "form"].map((c) => resolveValue(path, c).variant), ["path", "path-copy", "path", "input-mono"]);
  assert.match(renderValue(branch, "relay/rs1", "cell"), /fh-value--branch fh-value--mono" data-fh="VAL-11\.14"><i class="fh-icon fh-icon--git-branch" aria-hidden="true"><\/i><span class="fh-value__name" title="relay\/rs1">relay\/rs1<\/span>/);
  assert.match(renderValue(path, "namespaces/rascode/helm/web/scripts/claim.mts", "cell"), /data-fh="VAL-11\.15"><span class="fh-value__name" title="namespaces\/rascode\/helm\/web\/scripts\/claim\.mts">…\/scripts\/claim\.mts<\/span>/);
  assert.match(renderValue(path, "README.md", "cell"), /title="README\.md">README\.md</, "a short path is shown whole");
  assert.match(renderValue(path, "a/b/c.md", "record"), /data-fh="VAL-11\.16">.*…\/b\/c\.md<\/span><button class="fh-value__action" type="button" aria-label="Copy Path"/);
  assert.equal(textOf(path, "a/b/c.md"), "a/b/c.md", "the text form is the full path");
});

t("a place (VAL-12): two lines, hours today and the match chip on the status states, a map link from the host, one line in a cell", () => {
  const field = { key: "address", label: "Address", semanticType: "postal_address_snapshot" };
  const v = { lines: ["2200 NE MLK Blvd", "Suite 140", "Portland, OR 97212"], hours: { state: "open", until: "18:00" }, mapUrl: "https://maps.example/?q=2200", match: "review" };
  assert.equal(resolveValue(field, "cell").variant, "cell");
  assert.equal(resolveValue(field, "record").id, "VAL-12.1");
  assert.equal(resolveValue(field, "card").id, "VAL-12.2");
  assert.equal(resolveValue(field, "form").id, "VAL-11.4", "the form is the prose textarea");
  assert.equal(resolveValue(field, "metric").variant, null);
  const record = renderValue(field, v, "record");
  assert.match(record, /^<div class="fh-value fh-value--place-address" data-fh="VAL-12\.1"><address class="fh-value__lines"><span>2200 NE MLK Blvd<\/span><span>Suite 140, Portland, OR 97212<\/span><\/address>/);
  assert.match(record, /<a class="fh-value__action" href="https:\/\/maps\.example\/\?q=2200"[^>]*><i class="fh-icon fh-icon--map-pin"/);
  assert.match(record, /class="fh-value__hours" data-tone="lime"><span class="fh-badge fh-badge--dot"><\/span><span class="fh-value__sub">Open until 6 PM</);
  assert.match(record, /data-match="review" class="fh-chip fh-chip--tone fh-chip--sm" data-tone="sky">Review</);
  assert.match(renderValue(field, { ...v, hours: { state: "closed", opens: "09:00" } }, "card"), /data-tone="neutral">.*Closed · Opens 9 AM/);
  assert.match(renderValue(field, { ...v, hours: { state: "closing", until: "17:30" } }, "card"), /data-tone="amber">.*Closes at 5:30 PM/);
  const cell = renderValue(field, { ...v, match: "unmatched" }, "cell");
  assert.match(cell, /fh-value--place-cell" data-fh="VAL-12\.4"><span class="fh-value__name" title="2200 NE MLK Blvd, Suite 140, Portland, OR 97212">2200 NE MLK Blvd<\/span><span data-match="unmatched"[^>]*data-tone="amber">Unmatched</);
  assert.ok(!/fh-value__action/.test(renderValue(field, { lines: ["16 Market Street"] }, "record")), "no map link unless the host gives one");
  assert.match(renderValue(field, { lines: [] }, "cell"), /data-empty/);
  assert.match(renderValue(field, "16 Market Street\nAustin, TX", "form"), /<textarea class="fh-textarea"[^>]*>16 Market Street\nAustin, TX<\/textarea>/);
  assert.equal(textOf(field, v), "2200 NE MLK Blvd, Suite 140, Portland, OR 97212");
  for (const [m, tone] of [["matched", "lime"], ["review", "sky"], ["unmatched", "amber"]]) assert.equal(STATES[rules.place.match[m]], tone, m);
});

t("the avatar cascade: own image, then the family's, then the platform's, then initials (G4, RS1)", () => {
  const plat = { label: "CLI", image: "/p.svg" };
  assert.equal(avatarImageOf({ label: "M", image: "/m.svg", fallback: plat })?.image, "/m.svg");
  assert.equal(avatarImageOf({ label: "M", fallback: { label: "F", image: "/f.svg", fallback: plat } })?.image, "/f.svg");
  assert.equal(avatarImageOf({ label: "M", fallback: { label: "F", fallback: plat } })?.image, "/p.svg");
  assert.equal(avatarImageOf({ label: "M", fallback: { label: "F" } }), null);
  assert.match(avatarMarkup({ label: "Claude Opus 5.5", kind: "agent", fallback: { label: "F", fallback: plat } }), /<img src="\/p\.svg"/);
  assert.match(renderValue({ semanticType: "entity_reference", entity: "model" }, { id: 1, label: "Claude Opus 5.5", kind: "model", fallback: { label: "F", fallback: plat } }, "record"), /data-fh="VAL-3\.12"><span class="fh-avatar" data-kind="agent"><img src="\/p\.svg"/);
  assert.match(renderValue({ semanticType: "entity_reference", entity: "model" }, { id: 1, label: "Local Model", kind: "model" }, "record"), />LM<\/span>/);
});

console.log(`values: ${n} checks passed`);
