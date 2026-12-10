// RIIG rules on value facets (idea #220, semantic facets T4, migration 521):
// riig.expression.tabular_values and riig.interaction.masked_reveal. Each passes on today's tree and fails on a fixture.
//   node test/value-facet-rules.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCssContext } from "../scripts/linters/css-context.mjs";
import { runCheck } from "../scripts/linters/checks.mjs";
import { resolveEffectiveRiigOffline, valueFacetsOf } from "../scripts/linters/facets-data.mjs";
import * as values from "../src/js/values.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const exp = JSON.parse(readFileSync(join(root, "site/riig-rules.json"), "utf8"));
const TABULAR = "riig.expression.tabular_values";
const MASKED = "riig.interaction.masked_reveal";
const rule = (key) => {
  const r = exp.rules.find((x) => x.key === key);
  return { ...r, check: { kind: r.checks[0].kind, ...r.checks[0].settings } };
};
let n = 0;
const t = (name, fn) => { fn(); n++; };

// The real tree: core's CSS and the real renderer.
const css = buildCssContext(join(root, "src"), join(root, "src"));
const realCtx = { ...css, packageRoot: root, meta: exp.meta ?? {}, flags: {}, semanticTypeFacets: exp.semantic_type_facets };
const lines = (text) => ({ css: text, lines: text.split("\n") });

t("both rules are in the export: active, required on their value facet, with a standard and a value_facet_render check", () => {
  for (const [key, facet] of [[TABULAR, "components.value.tabular"], [MASKED, "components.value.masked"]]) {
    const r = rule(key);
    assert.ok(r, `${key} in site/riig-rules.json`);
    assert.equal(r.status, "active");
    assert.equal(r.check.kind, "value_facet_render");
    assert.equal(r.check.facet, facet);
    assert.ok(r.human_body && r.agent_body, `${key} has human and agent text`);
    assert.ok(r.standards.some((s) => s.cite_role === "primary"), `${key} cites a primary standard`);
    assert.ok(exp.rule_facets.some((f) => f.rule_key === key && f.facet_key === facet && f.requirement === "required"));
  }
});

t("matching: a unit presenting a type with the value facet is in scope; one without is not", () => {
  const keys = (unit) => resolveEffectiveRiigOffline(exp, unit).rules.map((r) => r.rule.key);
  assert.ok(valueFacetsOf(exp, "fiat_amount").includes("components.value.tabular"));
  assert.ok(keys({ unitLevelKey: "semantic_types", unitId: "fiat_amount", facets: [] }).includes(TABULAR));
  assert.ok(keys({ unitLevelKey: "components", unitId: "INV", facets: [], semanticType: "fiat_amount" }).includes(TABULAR));
  assert.ok(keys({ unitLevelKey: "components", unitId: "KEY", facets: [], semanticType: "api_key_secret_ref" }).includes(MASKED));
  const plain = keys({ unitLevelKey: "components", unitId: "BTN", facets: [] });
  assert.ok(!plain.includes(TABULAR) && !plain.includes(MASKED));
  assert.ok(!keys({ unitLevelKey: "components", unitId: "INV", facets: [], semanticType: "fiat_amount" }).includes(MASKED));
});

t("the renderer carries the rules: value-rules.js has the rules and each type's value facets", () => {
  assert.deepEqual(values.valueFacetRules.map((r) => r.key).sort(), [MASKED, TABULAR].sort());
  assert.ok(values.semanticTypes.fiat_amount.facets.includes("components.value.tabular"));
  assert.ok(values.semanticTypes.api_key_secret_ref.facets.includes("components.value.masked"));
});

t("tabular: tabular figures in every read context, whatever the shape; alignment stays left (Rascode 2026-11-15)", () => {
  const f = { key: "total", semanticType: "fiat_amount", currency: "USD" };
  for (const context of ["cell", "record", "card"]) {
    assert.match(values.renderValue(f, 1250.5, context), /^<span class="[^"]*fh-value--tabular/, context);
    assert.equal(values.resolveValue(f, context).figures, "tabular", context);
  }
  assert.equal(values.resolveValue(f, "cell").align, "start");
  // A non-numeric shape wearing the facet (a currency code, an option) gets tabular figures too.
  const code = { key: "ccy", semanticType: "fiat_currency_code" };
  assert.match(values.renderValue(code, "USD", "cell"), /fh-value--tabular/);
  assert.doesNotMatch(values.renderValue({ key: "name", semanticType: "full_name" }, "Ava Reid", "cell"), /fh-value--tabular/);
});

t("masked: masked with a reveal control, never in plain text or the text form", () => {
  const f = { key: "api_key", label: "API key", semanticType: "api_key_secret_ref" };
  const secret = "sk_" + "live_abcdef123456";
  const cell = values.renderValue(f, secret, "cell");
  assert.match(cell, /fh-value--masked/);
  assert.match(cell, /data-fh-reveal="api_key"/);
  assert.match(cell, /aria-pressed="false"/);
  assert.ok(!cell.includes(secret), "no secret in the default markup");
  const inline = values.renderValue(f, secret, "record", { reveal: "inline" });
  assert.match(inline, new RegExp(`<span data-fh-secret hidden>${secret}</span>`));
  assert.doesNotMatch(values.renderValue(f, secret, "card", { reveal: false }), /data-fh-reveal/);
  assert.doesNotMatch(values.renderValue(f, secret, "form"), /data-fh-reveal/);
  assert.equal(values.textOf(f, secret), null);
  assert.equal(values.resolveValue(f, "cell").masked, true);
});

t(`${TABULAR} passes on today's tree`, () => {
  assert.deepEqual(runCheck(rule(TABULAR), realCtx), []);
});

t(`${MASKED} passes on today's tree`, () => {
  assert.deepEqual(runCheck(rule(MASKED), realCtx), []);
});

// Fixtures: a renderer that ignores the rules, and CSS that drops the declarations.
const ignoring = {
  ...values,
  renderValue: (field, value) => `<span class="fh-value fh-value--line">${typeof value === "object" ? JSON.stringify(value) : value}</span>`,
  textOf: (field, value) => String(value),
};

t(`${TABULAR} fails on a fixture: CSS without tabular-nums, a renderer without the class`, () => {
  const fixture = {
    ...realCtx,
    files: [{ rel: "components/data/values.css", ...lines(".fh-value--tabular { color: red; }") }],
    values: ignoring,
  };
  const found = runCheck(rule(TABULAR), fixture);
  const details = found.map((f) => f.detail).join("\n");
  assert.match(details, /\.fh-value--tabular does not set font-variant-numeric: tabular-nums/);
  assert.match(details, /no tabular figures/);
  assert.ok(found.every((f) => f.severity === "error"));
});

t("the align lever is checked: a rule asking for end alignment in a cell fails until the renderer carries it", () => {
  const asks = rule(TABULAR);
  const found = runCheck({ ...asks, check: { ...asks.check, render: { ...asks.check.render, align: { cell: "end" } } } }, realCtx);
  assert.ok(found.length > 0);
  assert.ok(found.every((f) => /cell: not aligned to the end/.test(f.detail)));
});

t(`${MASKED} fails on a fixture: a renderer that prints the secret, with no reveal and a text form`, () => {
  const found = runCheck(rule(MASKED), { ...realCtx, values: ignoring });
  const details = found.map((f) => f.detail).join("\n");
  assert.match(details, /not masked/);
  assert.match(details, /the value shows in plain text/);
  assert.match(details, /no reveal control/);
  assert.match(details, /text: the value has a text form/);
});

t("both fail when value-rules.js is stale (the renderer does not carry the rule)", () => {
  const stale = { ...values, valueFacetRulesOf: () => [] };
  for (const key of [TABULAR, MASKED]) {
    const found = runCheck(rule(key), { ...realCtx, values: stale });
    assert.ok(found.length > 0, `${key} reports a stale renderer`);
    assert.match(found.map((f) => f.detail).join("\n"), /does not apply/);
  }
});

console.log(`value-facet-rules ok (${n} checks)`);
