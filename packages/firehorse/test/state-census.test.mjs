// State census (ST1, idea #227): scripts/state-census.mjs maps the CSS and Index markup's states to the catalog,
// flags what it cannot map, proposes facets from the facet_signal rules, and finds the ARIA rules' problems. Runs on
// fixtures, then checks today's data/state-census.json is current.
//   node test/state-census.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ariaFindings, bemBlock, cssSelectors, facetSignals, markupStates, parseMarkup, selectorStates, signalRulesOf, stateAliasMap, stateCensus } from "../scripts/state-census.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const STATES = [
  { key: "default", group_key: "interaction", aliases: [] }, { key: "hover", group_key: "interaction", aliases: [] },
  { key: "focus-visible", group_key: "interaction", aliases: ["focus"] }, { key: "pressed", group_key: "interaction", aliases: [] },
  { key: "disabled", group_key: "interaction", aliases: [] }, { key: "selected", group_key: "interaction", aliases: [] },
  { key: "current", group_key: "interaction", aliases: ["now", "active"] }, { key: "expanded", group_key: "interaction", aliases: ["open"] },
  { key: "closed", group_key: "interaction", aliases: ["closed"] }, { key: "loading", group_key: "data", aliases: ["loading", "checking"] },
  { key: "error", group_key: "data", aliases: ["error", "failed"] }, { key: "done", group_key: "progress", aliases: ["done"] },
  { key: "rtl", group_key: "content", aliases: [] },
];
const aliases = stateAliasMap(STATES);
const riig = JSON.parse(readFileSync(join(root, "data/riig-rules.json"), "utf8"));
const RULES = signalRulesOf(riig);
let n = 0;
const t = (name, fn) => { fn(); n++; };

t("reads every selector, with nesting resolved and at-rules passed through", () => {
  const css = `/* .fh-x:hover {} */ @layer fh { .fh-button { &:is(:hover, [aria-pressed="true"]) { c: 1 } @media (hover: none) { &:active { c: 2 } } .fh-button__label { c: 3 } } }`;
  assert.deepEqual(cssSelectors(css), [".fh-button", '.fh-button:is(:hover, [aria-pressed="true"])', ".fh-button:active", ".fh-button .fh-button__label"]);
});

t("maps pseudo-classes and attributes to the catalog, on the compound's class; a negated state is not the state", () => {
  assert.deepEqual(selectorStates('.fh-button:is(:hover, [aria-pressed="true"])', aliases).map((o) => [o.state_key, o.cls]), [["hover", "fh-button"], ["pressed", "fh-button"]]);
  assert.deepEqual(selectorStates('.fh-tabs .fh-tabs__tab[aria-selected="true"]', aliases), [{ state_key: "selected", observed: "aria-selected=true", cls: "fh-tabs__tab" }]);
  assert.deepEqual(selectorStates(".fh-menu[open] > .fh-menu__panel", aliases), [{ state_key: "expanded", observed: "open", cls: "fh-menu" }]);
  assert.deepEqual(selectorStates(".fh-field:focus-within", aliases).map((o) => o.state_key), ["focus-visible"]);
  assert.deepEqual(selectorStates(".fh-row:dir(rtl)", aliases).map((o) => o.state_key), ["rtl"]);
  assert.deepEqual(selectorStates(".fh-button:hover:not(:disabled)", aliases).map((o) => o.state_key), ["hover"]);
});

t("resolves synonyms (now is current, open is expanded), splits active per file, skips tones, and flags unknowns", () => {
  assert.equal(selectorStates('.fh-node[data-state="now"]', aliases)[0].state_key, "current");
  assert.equal(selectorStates('.fh-panel[data-state="open"]', aliases)[0].state_key, "expanded");
  assert.equal(selectorStates('.fh-stages__item[data-state="failed"]', aliases)[0].state_key, "error");
  assert.equal(selectorStates('.fh-captions__line[data-state="active"]', aliases, "audio/captions.css")[0].state_key, "current");
  assert.equal(selectorStates('.fh-profile[data-state="active"]', aliases, "navigation/profile-picker.css")[0].state_key, "expanded");
  assert.equal(selectorStates('.fh-x[data-state="active"]', aliases)[0].state_key, null, "active outside its files is flagged, not guessed");
  assert.deepEqual(selectorStates('.fh-records__row[data-state="warning"]', aliases), []);
  assert.deepEqual(selectorStates('.fh-x[data-state="zany"]', aliases), [{ state_key: null, observed: "data-state=zany", cls: "fh-x" }]);
});

t("reads states from markup attributes and finds a class's BEM block", () => {
  assert.deepEqual(markupStates('<button class="fh-button" type="button" disabled>No</button>', aliases), [{ state_key: "disabled", observed: "disabled", cls: "fh-button" }]);
  assert.equal(markupStates('<li class="fh-step" data-state="done"></li>', aliases)[0].state_key, "done");
  assert.equal(markupStates('<p class="fh-x" dir="rtl">x</p>', aliases)[0].state_key, "rtl");
  assert.equal(bemBlock("fh-tabs__tab--on"), "fh-tabs");
});

t("parses markup into a tree with each element's own text", () => {
  const els = parseMarkup('<ul class="fh-list"><li class="fh-list__item">One</li><li class="fh-list__item">Two <b>!</b></li><br></ul>');
  assert.deepEqual(els.map((e) => [e.tag, e.parent, e.text]), [["ul", null, ""], ["li", 0, "One"], ["li", 0, "Two"], ["b", 2, "!"], ["br", 0, ""]]);
});

t("proposes facets from the RIIG's signal rules, with each rule's confidence and evidence", () => {
  const keys = (m, states) => facetSignals(m, RULES, states).map((s) => [s.facet_key, s.confidence]);
  assert.deepEqual(keys('<button class="fh-accordion__trigger" aria-expanded="false" aria-controls="p">More</button>'),
    [["segments.pattern.disclosure", 95], ["segments.surface.interactive", 92]]);
  assert.deepEqual(keys('<button class="fh-toggle" aria-pressed="true">Bold</button>'), [["segments.pattern.toggle", 95], ["segments.surface.interactive", 92]]);
  assert.deepEqual(keys('<label class="fh-field"><span>Name</span><input class="fh-input" type="text"></label>').map(([f]) => f), ["segments.value.input"]);
  assert.deepEqual(keys('<input type="hidden" name="x">'), [], "a hidden input is no input value");
  assert.deepEqual(keys('<hr class="fh-divider">'), [["segments.kind.presentational", 90]]);
  assert.deepEqual(keys('<span class="fh-ornament" aria-hidden="true"></span>'), [["segments.kind.presentational", 90]]);
  assert.deepEqual(keys('<div class="fh-card"><a class="fh-link" href="#">Open</a></div>'), [["segments.surface.interactive", 82]], "a link inside, not at the root, waits for review");
  const list = '<ul class="fh-list"><li class="fh-list__item">A</li><li class="fh-list__item">B</li><li class="fh-list__item">C</li></ul>';
  // Facets come in facet-key order since the signals are data (migration 730), not in rule order.
  assert.deepEqual(keys(list).map(([f]) => f).sort(), ["components.value.short_text", "composites.kind.collection"]);
  assert.deepEqual(keys('<div class="fh-table" aria-busy="true"></div>').map(([f]) => f), ["components.kind.async", "segments.kind.presentational"]);
  assert.deepEqual(keys('<div class="fh-x"><p>Hi</p></div>', new Set(["loading"])).map(([f]) => f), ["components.kind.async", "components.value.short_text"]);
  assert.ok(facetSignals('<p class="fh-body">Some words.</p>', RULES).every((s) => s.confidence < 80), "text alone is flagged, never applied");
});

t("finds the ARIA rules' problems in markup", () => {
  const rules = (m) => ariaFindings(m).findings.map((f) => f.rule_key.replace("riig.interaction.", ""));
  assert.deepEqual(rules('<div role="menu"><a role="menuitem" href="#">A</a></div>'), ["aria_menu_pattern"]);
  assert.deepEqual(ariaFindings('<div role="menu"><a role="menuitem" href="#">A</a><a role="menuitem" href="#">B</a></div>').counts.menuitems, 2);
  assert.deepEqual(rules('<label class="fh-field"><input class="fh-input"><span class="fh-field__help">Use your work email</span></label>'), ["aria_field_described"]);
  assert.deepEqual(rules('<label class="fh-field"><input class="fh-input" aria-describedby="h"><span id="h" class="fh-field__help">Help</span></label>'), []);
  assert.deepEqual(rules('<input class="fh-input" aria-invalid="true">'), ["aria_invalid_linked"]);
  assert.deepEqual(rules('<p class="fh-form__error">Failed</p>'), ["aria_announce_late"]);
  assert.deepEqual(rules('<div role="alert"><p class="fh-form__error">Failed</p></div>'), []);
  assert.deepEqual(rules('<div aria-hidden="true"><a href="#">x</a></div>'), ["aria_hidden_unfocusable"]);
  assert.deepEqual(rules('<div role="button" tabindex="0">Go</div>'), ["aria_native_first"]);
  assert.deepEqual(rules('<button role="button">Go</button>'), ["aria_native_first"]);
  assert.deepEqual(rules('<button type="button">Go</button>'), []);
});

t("the census attaches CSS states to the owning family and markup states to the variant, with a default for every unit", () => {
  const index = {
    owners: { "fh-tabs": "TAB" },
    families: [
      { id: "TAB", classes: ["fh-tabs"], markup: '<div class="fh-tabs" role="tablist"><button class="fh-tabs__tab" role="tab" aria-selected="true">A</button></div>',
        variants: [{ id: "TAB-1.1", classes: ["fh-tabs"], markup: '<div class="fh-tabs"><button class="fh-tabs__tab" disabled>B</button></div>' }] },
      { id: "BTN", classes: ["fh-button"], markup: null, variants: [{ id: "BTN-1.1", markup: '<button class="fh-button">Go</button>' }] },
    ],
  };
  const css = {
    "navigation/tabs.css": '.fh-tabs__tab:hover {} .fh-tabs__tab[aria-selected="true"] {} .fh-tabs__tab[data-state="zany"] {}',
    "actions/button.css": ".fh-button:focus-visible {} .fh-orphan:hover {}",
  };
  const c = stateCensus({ index, css, states: STATES, rules: RULES });
  const has = (u, s) => c.rows.some((r) => r.unit_id === u && r.state_key === s);
  assert.ok(has("TAB", "hover") && has("TAB", "selected") && has("BTN", "focus-visible"), "CSS states on the family that owns the class");
  assert.ok(has("TAB-1.1", "disabled") && c.rows.find((r) => r.unit_id === "TAB-1.1" && r.state_key === "disabled").markup_from === "TAB-1.1", "markup states on the variant, drawn by its markup");
  assert.equal(c.rows.find((r) => r.unit_id === "BTN" && r.state_key === "default").markup_from, "BTN-1.1", "a family with no markup is drawn by its first variant");
  assert.equal(c.rows.find((r) => r.unit_id === "BTN" && r.state_key === "focus-visible").markup_from, null, "a CSS state brings no markup of its own");
  for (const u of ["TAB", "TAB-1.1", "BTN", "BTN-1.1"]) assert.ok(has(u, "default"), `${u} has its default`);
  assert.deepEqual(c.unknown.map((u) => u.what), ["data-state=zany (navigation/tabs.css)"]);
  assert.deepEqual(c.unplaced.map((u) => u.what), ["fh-orphan (actions/button.css)"]);
  assert.equal(c.counts.by_group.interaction, c.rows.length);
  const sig = (u) => c.facet_signals.filter((s) => s.unit_id === u).map((s) => s.facet_key);
  assert.deepEqual(sig("TAB"), ["segments.pattern.selectable", "segments.surface.interactive"]);
  assert.deepEqual(sig("TAB-1.1"), [], "a variant keeps only the signals its family does not already carry");
  assert.deepEqual(sig("BTN-1.1"), ["segments.surface.interactive"]);
});

t("today's data/state-census.json is current", () => {
  const r = spawnSync(process.execPath, [join(root, "scripts/state-census.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
});

console.log(`state-census: ${n} tests pass`);
