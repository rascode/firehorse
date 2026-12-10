/**
 * Check before commit (idea #228, agent edge CB1): checkDraft runs every check Firehorse has that applies to a draft
 * (markup, CSS, or both) and returns each finding with its rule, standard, location, why and the exact fix. It
 * writes nothing; agents call it on their draft (MCP tool check, firehorse-check) before anything lands.
 *
 * Sources, each a check that already exists, run here on text instead of on a tree:
 *   riig          the RIIG rules whose check reads CSS (scripts/linters/checks.mjs), on the draft's CSS: a css input,
 *                its <style> blocks and its style="" attributes, at their line in the draft. Rules come from Helm's
 *                export data/riig-rules.json, or in an npm install from its draft part check/rules.json
 *                (check/export-rules.mjs). Registry, package and render checks do not read a draft and are left out.
 *   conformance  class conformance (scripts/conformance.mjs): every class that is not a Firehorse class, with the
 *                nearest Firehorse unit as the fix; a class only the full CSS defines is a held family leaking.
 *   index        firehorse-audit (scripts/audit.mjs) on the markup: untagged roots, retired, unknown and mismatched
 *                data-fh IDs, and the design-system declaration of a whole page.
 *   states       (CB1b) every Firehorse unit in the markup (its data-fh tag, else the Index owner of its fh-* block)
 *                and the states its effective facets require (the ST1 facet-state chain as exported). A required
 *                state is provided when Firehorse's CSS draws it and the draft uses the unit's classes, or when the
 *                draft carries its trigger (attribute in the markup, or a rule in the draft's CSS). Missing: a
 *                warning (Justin, 2026-11-26: warn now, like the state-coverage gate) with the markup to add.
 *   aria         (CB1b) for each state the draft uses, the ARIA contract its facets bring (facet_state_aria):
 *                attribute and value on the right part, the linked part (aria-errormessage to the message) and
 *                the announcement, one finding per break, citing WAI-ARIA 1.2, WCAG or the APG pattern.
 * Findings from a rule with do and don't examples (Helm's riig_rule_examples) carry the do example and the closest
 * don't. Unit states come from data/unit-states.json (the repo) or data/match-data.json (an npm install); the state
 * catalog, ARIA contract and examples from data/riig-rules.json and data/unit-pages.json, or check/rules.json.
 *
 * Not yet: the dependency gate on a package.json, and code and operation rules (capabilities C4, #222). NOT_YET
 * lists them so a clean result never reads as more than it is.
 *
 *   checkDraft({ html, css, name }) → { ok, counts, by_source, findings, checked, not_yet }
 *   formatCheck(result, { full, limit }) → counts, then findings worst first (one line each unless full)
 *   stateHints(id) → the states a unit needs, what Firehorse draws and what the agent must build (match_component)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../scripts/dom.mjs";

import { runCheck } from "../scripts/linters/checks.mjs";
import { testsOf } from "../scripts/linters/tests-of.mjs";
import { auditPages, classGroups, firehorseClasses } from "../scripts/conformance.mjs";
import { loadMatchData } from "../scripts/match.mjs";

import { root } from "../scripts/package-root.mjs";

/** RIIG check kinds that read CSS text, so they apply to a draft. */
export const DRAFT_KINDS = [
  "css_forbid_var_prefix", "css_spacing_tokens", "css_container_tiers", "css_font_size_floor", "css_no_raw_color",
  "css_no_primitive_palette", "css_fh_prefix", "css_no_important", "css_defined_vars", "css_size_data_attr",
  "css_no_viewport_width_mq", "css_focus_ring", "css_reduced_motion_gate", "css_no_infinite_decorative",
];

export const SOURCES = ["riig", "conformance", "index", "states", "aria"];

export const NOT_YET = [
  { check: "dependency gate", note: "a package.json against dependencies.json" },
  { check: "code rules", note: "code and operation rules (capabilities C4, idea #222)" },
];

const SEVERITY_ORDER = { error: 0, warn: 1, info: 2 };
// firehorse-audit's own default: state and script hooks are not styling classes.
const IGNORED_PREFIXES = ["js-", "is-", "has-"];

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

/** The draft rules of a RIIG export: active standard rules whose check reads CSS, each with its standards. */
export function draftRulesOf(exp) {
  // One entry per test that reads CSS: a rule with two such tests (1.5 Spacing properties use tokens) gives two.
  return (exp.rules ?? [])
    .filter((r) => r.status === "active")
    .flatMap((r) => testsOf(r).filter((check) => DRAFT_KINDS.includes(check.kind)).map((check) => ({ r, check })))
    .map(({ r, check }) => ({
      key: r.key, rubric_id: r.rubric_id, tier_key: r.tier_key, title: r.title, ensures: r.ensures, agent_body: r.agent_body,
      severity: r.severity ?? "error", status: r.status, check,
      standards: r.standards ?? (exp.rule_refs ?? []).filter((x) => x.rule_key === r.key).map(({ reference_key, cite_role }) => ({ reference_key, cite_role })),
    }))
    .sort((a, b) => a.key.localeCompare(b.key));
}

/** Draft rules from Helm's export when present (the repo), else the shipped draft part (an npm install). */
export function loadDraftRules(base = root) {
  const full = join(base, "data/riig-rules.json");
  if (existsSync(full)) return { source: "data/riig-rules.json", rules: draftRulesOf(JSON.parse(readFileSync(full, "utf8"))) };
  const part = join(base, "check/rules.json");
  return { source: "check/rules.json", rules: JSON.parse(readFileSync(part, "utf8")).rules };
}

// ---------------------------------------------------------------------------
// States, their ARIA contract and the rules' examples
// ---------------------------------------------------------------------------

/** The rules the states and aria sections report under. A contract row no rule names reports as aria.contract. */
export const STATE_RULES = {
  missing: "riig.interaction.required_states",
  invalid: "riig.interaction.aria_invalid_linked",
  help: "riig.interaction.aria_field_described",
  feedback: "riig.interaction.aria_announce_late",
};
const ARIA_CONTRACT = { key: "aria.contract", title: "The ARIA contract of the state", severity: "warn", standards: [] };

const ruleOf = (r, exp) => ({
  key: r.key, rubric_id: r.rubric_id, tier_key: r.tier_key, title: r.title, ensures: r.ensures, agent_body: r.agent_body,
  severity: r.severity ?? "error", status: r.status,
  standards: r.standards ?? (exp.rule_refs ?? []).filter((x) => x.rule_key === r.key).map(({ reference_key, cite_role }) => ({ reference_key, cite_role })),
});

/**
 * The state part of a RIIG export: the catalog (how each state is switched on), the facet-state chain (which facet
 * requires which state, and its citation), each facet's ARIA contract per state, and the rules the sections cite.
 */
export function stateDataOf(exp) {
  return {
    states: (exp.states ?? []).map((s) => ({ key: s.key, label: s.label, mechanisms: s.mechanisms ?? [], expressed_by: s.expressed_by ?? [], standard: s.standard_key ?? null, description: s.description })),
    facet_states: (exp.facet_states ?? []).filter((f) => f.requirement === "required").map((f) => [f.facet_key, f.state_key, f.citation_key ?? null]),
    aria: (exp.facet_state_aria ?? []).reduce((acc, a) => {
      (acc[a.facet_key] ??= []).push({ state: a.state_key, attribute: a.attribute, value: a.value, part: a.part, linked_part: a.linked_part, linked_attribute: a.linked_attribute, announced: !!a.announced, citation: a.citation_key ?? null, note: a.note ?? null });
      return acc;
    }, {}),
    state_rules: Object.values(STATE_RULES).map((k) => (exp.rules ?? []).find((r) => r.key === k && r.status === "active")).filter(Boolean).map((r) => ruleOf(r, exp)),
  };
}

/** The do and don't examples of the given rules, from the unit pages export (Helm's riig_rule_examples). */
export const examplesOf = (all, keys) =>
  Object.fromEntries(keys.filter((k) => all?.[k]?.length).map((k) => [k, all[k].map(({ kind, lang, markup, why }) => ({ kind, lang, markup, why }))]));

const readJson = (f) => JSON.parse(readFileSync(f, "utf8"));
let stateCache;
/**
 * The state data a check reads, with no database: units (each with its effective facets and states) from
 * data/unit-states.json, else the families of data/match-data.json; the rest from Helm's exports, else check/rules.json.
 */
export function loadStateData(base = root, ruleKeys = []) {
  if (stateCache?.base === base) return stateCache;
  const riig = join(base, "data/riig-rules.json");
  const pages = join(base, "data/unit-pages.json");
  const part = existsSync(riig) ? null : readJson(join(base, "check/rules.json"));
  const data = part ? { states: part.states ?? [], facet_states: part.facet_states ?? [], aria: part.aria ?? {}, state_rules: part.state_rules ?? [] } : stateDataOf(readJson(riig));
  const examples = part ? part.examples ?? {} : existsSync(pages) ? examplesOf(readJson(pages).examples, [...ruleKeys, ...Object.values(STATE_RULES)]) : {};
  const match = existsSync(join(base, "data/match-data.json")) ? readJson(join(base, "data/match-data.json")) : { components: [] };
  const names = new Map(match.components.map((c) => [c.id, c.name]));
  const asking = (facets, key) => data.facet_states.filter(([f, s]) => s === key && facets.includes(f)).map(([f]) => f);
  let units;
  const statesFile = join(base, "data/unit-states.json");
  if (existsSync(statesFile)) {
    units = Object.fromEntries(Object.entries(readJson(statesFile).units).map(([id, u]) => {
      const facets = u.facets.map(([f]) => f);
      return [id, { facets, states: u.states.map(([key, requirement, coverage, , by]) => ({ key, requirement, coverage, facets: by?.length ? by : asking(facets, key) })) }];
    }));
  } else {
    units = Object.fromEntries(match.components.map((c) => [c.id, { facets: c.facets, states: c.states.map((s) => ({ key: s.key, requirement: s.requirement, coverage: s.coverage, facets: asking(c.facets, s.key) })) }]));
  }
  return (stateCache = {
    base, units, names, examples, aria: data.aria, facet_states: data.facet_states,
    catalog: new Map(data.states.map((s) => [s.key, s])),
    rules: new Map(data.state_rules.map((r) => [r.key, r])),
  });
}

const tokensOfText = (s) => new Set(String(s ?? "").toLowerCase().match(/[a-z][\w-]+|#[0-9a-f]{3,8}|\d+px/g) ?? []);
/** A rule's do example and the don't closest to what the draft wrote (most shared words), or null. */
function examplesFor(state, key, text) {
  const list = state.examples[key];
  if (!list?.length) return null;
  const does = list.find((e) => e.kind === "do");
  const donts = list.filter((e) => e.kind === "dont");
  const seen = tokensOfText(text);
  const score = (e) => [...tokensOfText(e.markup)].filter((t) => seen.has(t)).length;
  const dont = donts.reduce((best, e) => (!best || score(e) > score(best) ? e : best), null);
  return { do: does ?? null, dont };
}

// ---------------------------------------------------------------------------
// The draft's CSS, at its lines
// ---------------------------------------------------------------------------

const lineAt = (text, i) => text.slice(0, i).split("\n").length;
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));

/**
 * One CSS source of a draft, one declaration or rule head per line (the RIIG checks read lines, as Firehorse's own
 * CSS is written), with map[i] the draft line that line i came from, so findings point into the draft as written.
 */
const sourceOf = (rel, file, css, startLine) => {
  const lines = [];
  const map = [];
  stripComments(css).split("\n").forEach((line, k) => {
    for (const piece of line.split(/(?<=[{;])|(?=\})/).map((p) => p.trim()).filter(Boolean)) {
      lines.push(piece);
      map.push(startLine + k);
    }
  });
  return { rel, file, css: lines.join("\n"), lines, map, isToken: false, isIntegration: false };
};

/** Every CSS source of a draft: the css input, each <style> block and each style="" attribute. */
export function cssSourcesOf({ html = "", css = "", name = "draft" }) {
  const out = [];
  const add = (file, text, line) => out.push(sourceOf(`${file}#${out.length}`, file, text, line));
  if (css) add(html ? `${name.replace(/\.html?$/, "")}.css` : name, css, 1);
  if (html) {
    for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) add(name, m[1], lineAt(html, m.index + m[0].indexOf(">") + 1));
    for (const m of html.matchAll(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/gi)) add(name, `${m[2] ?? m[3]};`, lineAt(html, m.index));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Exact fixes
// ---------------------------------------------------------------------------

let tokenCache;
/** Firehorse's defined custom properties and its spacing tokens with their size in rem (from the built CSS). */
function tokensOf(base) {
  if (tokenCache?.base === base) return tokenCache;
  const css = ["dist/full/firehorse.css", "dist/firehorse.css", "dist/themes.css", "dist/icons.css"]
    .map((f) => join(base, f)).filter(existsSync).map((f) => readFileSync(f, "utf8")).join("\n");
  const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const m of css.matchAll(/@property\s+(--[\w-]+)/g)) defined.add(m[1]);
  const space = new Map([...css.matchAll(/(--fh-space-\d+)\s*:\s*([\d.]+)rem/g)].map((m) => [m[1], Number(m[2])]));
  const spacing = [];
  for (const m of css.matchAll(/(--fh-(gap|inset)-[\w-]+)\s*:\s*calc\(var\((--fh-space-\d+)\)/g)) {
    if (space.has(m[3]) && !spacing.some((s) => s.name === m[1])) spacing.push({ name: m[1], kind: m[2], rem: space.get(m[3]) });
  }
  return (tokenCache = { base, defined, spacing });
}

const toRem = (n, unit) => (unit === "px" ? n / 16 : n);
const nearest = (list, rem) => list.reduce((best, t) => (!best || Math.abs(t.rem - rem) < Math.abs(best.rem - rem) ? t : best), null);
const TIERS = [30, 48, 64, 80];
const nearestTier = (rem) => TIERS.reduce((a, b) => (Math.abs(b - rem) < Math.abs(a - rem) ? b : a));

const distance = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
};

/** The exact fix for one RIIG finding where the line says it; else the rule's own instruction. */
function riigFix(rule, line, detail, tokens) {
  const kind = rule.check?.kind;
  const general = { text: rule.agent_body };
  if (kind === "css_spacing_tokens") {
    const m = /^\s*([\w-]+)\s*:\s*([^;]+)/.exec(line ?? "");
    const len = m && /(-?\d*\.?\d+)(px|rem|em)\b/.exec(m[2]);
    if (!len) return general;
    const rem = toRem(Number(len[1]), len[2]);
    const want = /^padding|^inset/.test(m[1]) ? "inset" : "gap";
    const t = nearest(tokens.spacing.filter((s) => s.kind === want), rem) ?? nearest(tokens.spacing, rem);
    if (!t) return general;
    return { text: `${m[1]}: use var(${t.name}) (${t.rem}rem, the nearest ${want} step to ${len[0]}); it rescales with density.`, replace: { from: len[0], to: `var(${t.name})` } };
  }
  if (kind === "css_container_tiers" || kind === "css_no_viewport_width_mq") {
    const w = /(\d*\.?\d+)(rem|px|em)\b/.exec(line ?? "");
    if (!w) return general;
    const tier = nearestTier(toRem(Number(w[1]), w[2]));
    return kind === "css_container_tiers"
      ? { text: `Use the container tier ${tier}rem.`, replace: { from: w[0], to: `${tier}rem` } }
      : { text: `Lay out by the container, not the viewport: @container (min-width: ${tier}rem) on a frame or primitive.`, replace: { from: "@media", to: "@container" } };
  }
  if (kind === "css_font_size_floor") {
    const m = /font-size:\s*([^;]+)/.exec(line ?? "");
    return { text: "Type has a floor: use var(--fh-type-fine) or a larger type step.", replace: m ? { from: m[1].trim(), to: "var(--fh-type-fine)" } : undefined };
  }
  if (kind === "css_no_raw_color") return { text: "Use a semantic color token (get_tokens with prefix --fh-color), or data-tone / data-fh-surface for tones and surfaces; a brand color goes in a theme as a light-dark() pair." };
  if (kind === "css_no_primitive_palette") return { text: "Use the semantic token that names the role (get_tokens tier semantic), not a palette step." };
  if (kind === "css_focus_ring") return { text: "Keep the outline, or replace it in the same rule with :focus-visible { outline: var(--fh-focus-width) solid var(--fh-color-focus); outline-offset: var(--fh-focus-offset) }." };
  if (kind === "css_reduced_motion_gate") return { text: "Wrap the animation in @media (prefers-reduced-motion: no-preference) { … }; content stays visible without it." };
  if (kind === "css_no_infinite_decorative") return { text: "Run the animation once to explain a state change; only spinners, progress and skeletons loop." };
  if (kind === "css_fh_prefix") {
    const cls = /class \.([\w-]+)/.exec(detail)?.[1];
    return { text: `Style the Firehorse unit instead of .${cls ?? "a custom class"} (search_components or match_component); custom work on purpose is marked data-fh="local:<name>" in the markup.` };
  }
  if (kind === "css_no_important") return { text: "Remove !important; Firehorse's layers make it unnecessary.", replace: { from: "!important", to: "" } };
  if (kind === "css_size_data_attr") {
    const m = /\.(fh-[\w-]+)--(xs|sm|md|lg|xl|2xl)\b/.exec(line ?? detail);
    return m ? { text: `Size with the attribute: .${m[1]}[data-fh-size="${m[2]}"], and data-fh-size="${m[2]}" in the markup.`, replace: { from: `.${m[1]}--${m[2]}`, to: `.${m[1]}[data-fh-size="${m[2]}"]` } } : general;
  }
  if (kind === "css_defined_vars") {
    const name = /(--[\w-]+)/.exec(detail)?.[1];
    if (!name) return general;
    let best = null;
    for (const d of tokens.defined) {
      if (!d.startsWith("--fh-")) continue;
      const dist = distance(name, d);
      if (!best || dist < best.dist) best = { name: d, dist };
    }
    return best && best.dist <= Math.max(3, Math.floor(name.length / 4))
      ? { text: `${name} is not a Firehorse token; did you mean ${best.name}?`, replace: { from: name, to: best.name } }
      : { text: `${name} is not a Firehorse token. Use a defined --fh-* token (get_tokens), or give var() a fallback.` };
  }
  return general;
}

// ---------------------------------------------------------------------------
// The checks
// ---------------------------------------------------------------------------

const primaryStandard = (rule) => ((rule.standards ?? []).find((s) => s.cite_role === "primary") ?? (rule.standards ?? [])[0])?.reference_key ?? null;

function riigFindings(sources, rules, tokens, cssOnly) {
  const defined = new Set(tokens.defined);
  for (const f of sources) for (const m of f.css.matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
  const ctx = { files: sources, defined, meta: {}, flags: { listSpacing: true, spacing: true }, packageRoot: root };
  const out = [];
  for (const rule of rules) {
    // In markup, class conformance already reports every class that is not Firehorse's; the CSS prefix rule would say it twice.
    if (rule.check.kind === "css_fh_prefix" && !cssOnly) continue;
    for (const f of runCheck(rule, ctx)) {
      const [rel, ln] = f.path.split(/:(?=\d+$)/);
      const src = sources.find((s) => s.rel === rel);
      const text = ln ? src?.lines[Number(ln) - 1] : undefined;
      out.push({
        source: "riig", rule: rule.key, rubric_id: rule.rubric_id, title: rule.title, standard: primaryStandard(rule),
        severity: f.severity, location: { file: src?.file ?? rel, line: ln ? src?.map[Number(ln) - 1] ?? null : src?.map[0] ?? null, text },
        why: `${f.detail}. ${rule.ensures ?? ""}`.trim(), fix: riigFix(rule, text, f.detail, tokens),
      });
    }
  }
  return out;
}

const firstLineOfClass = (html, cls) => {
  const re = new RegExp(`class\\s*=\\s*["'][^"']*(?<![\\w-])${cls.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`);
  const m = re.exec(html);
  return m ? lineAt(html, m.index) : null;
};

let conformanceData;
function conformanceFindings(html, name, base) {
  conformanceData ??= (() => {
    const indexFile = [join(base, "dist/full/index.json"), join(base, "dist/index.json")].find(existsSync);
    return { data: loadMatchData({ base }), index: indexFile ? JSON.parse(readFileSync(indexFile, "utf8")) : null, fhClasses: firehorseClasses(base), groups: classGroups(base) };
  })();
  const { data, index, fhClasses, groups } = conformanceData;
  const audit = auditPages([{ path: name, html }], { data, index, fhClasses, groups });
  const ignored = (c) => IGNORED_PREFIXES.some((p) => c.startsWith(p));
  const out = [];
  for (const f of audit.findings) {
    if (ignored(f.class)) continue;
    const confident = f.unit_class && f.band !== "weak";
    out.push({
      source: "conformance", rule: "class-conformance", title: "Firehorse classes only", standard: null, severity: "error",
      location: { file: name, line: firstLineOfClass(html, f.class), selector: f.selector },
      why: `.${f.class} is not a Firehorse class (${f.occurrences} element${f.occurrences === 1 ? "" : "s"}). Style with fh-* classes and data-* attributes; do not invent component classes.`,
      fix: confident
        ? { text: `Use .${f.unit_class} (${f.name}, ${f.unit}; ${f.band} match ${f.confidence}${f.band === "fair" ? ", check it" : ""}).`, replace: { from: f.class, to: f.unit_class }, unit: f.unit, confidence: f.confidence }
        : { text: f.unit
          ? `No confident Firehorse match (best .${f.unit_class ?? f.unit} at ${f.confidence}). Ask match_component with the value's semantic type, or mark the block data-fh="local:<name>".`
          : `No Firehorse unit shares a word with it. Ask match_component with the value's semantic type, or mark the block data-fh="local:<name>".`, confidence: f.confidence },
    });
  }
  for (const c of audit.classes.filter((x) => x.group === "held")) {
    out.push({
      source: "conformance", rule: "class-conformance.held", title: "Held family on a public page", standard: null, severity: "warn",
      location: { file: name, line: firstLineOfClass(html, c.class) },
      why: `.${c.class} belongs to a held family: only the full CSS defines it, so it is unstyled with the public firehorse.css.`,
      fix: { text: "Use a live family (search_components or match_component), or load the full CSS on a private page." },
    });
  }
  return out;
}

// firehorse-audit ships beside this file (the repo, firehorse-cli and firehorse-mcp), not in the firehorse package.
const AUDIT = fileURLToPath(new URL("../scripts/audit.mjs", import.meta.url));
const AUDIT_SEVERITY = { unknown: "error", mismatch: "error", retired: "error", untagged: "warn", "no-id": "info", "custom-inside": "info" };

function indexFindings(html, name, base) {
  const dir = mkdtempSync(join(tmpdir(), "fh-check-"));
  const file = join(dir, `${name.replace(/[^\w.-]+/g, "_").replace(/\.html?$/, "")}.html`);
  let report;
  try {
    writeFileSync(file, html);
    report = JSON.parse(execFileSync(process.execPath, [AUDIT, file, "--json"], { encoding: "utf8", cwd: dir, maxBuffer: 32 << 20 }));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const out = [];
  for (const f of report.findings ?? []) {
    const severity = AUDIT_SEVERITY[f.kind];
    if (!severity) continue; // unconnected: class conformance reports the class, with the nearest unit
    const fix =
      f.kind === "untagged" ? (f.suggest ? { text: `Add data-fh="${f.suggest}" to the root.`, replace: { from: f.element, to: f.element.replace(/>$/, ` data-fh="${f.suggest}">`) } } : { text: `Tag the root by hand: it could be ${(f.candidates ?? []).join(", ")}.` })
      : f.kind === "retired" ? { text: `${f.id} was retired; use ${f.fix}.`, replace: { from: `data-fh="${f.id}"`, to: `data-fh="${f.fix}"` } }
      : f.kind === "unknown" ? (f.looksLike ? { text: `Use data-fh="${f.looksLike}": its classes say so.`, replace: { from: `data-fh="${f.id}"`, to: `data-fh="${f.looksLike}"` } } : { text: f.hint ?? `Check the ID, or use data-fh="local:<name>".` })
      : f.kind === "mismatch" ? { text: f.looksLike ? `The classes say ${[].concat(f.looksLike).join(" or ")}: fix the tag or the classes.` : `The classes do not match ${f.id}: copy its markup from get_component.` }
      : f.kind === "no-id" ? { text: "A Firehorse class with no Index ID yet: nothing to change in the draft." }
      : { text: `Custom classes inside ${f.within}: use the component's own parts, or mark the custom block data-fh="local:<name>".` };
    out.push({
      source: "index", rule: `audit.${f.kind}`, title: `firehorse-audit: ${f.kind}`, standard: null, severity,
      location: { file: name, line: f.line ?? null, selector: f.path },
      why: f.hint ?? `${f.kind}: ${f.element}`, fix,
    });
  }
  // A whole page declares the design system it is built on (agent/system.md, page skeleton); a fragment need not.
  if (/<head[\s>]/i.test(html) && report.system?.pagesWithoutDeclaration) {
    const how = (report.actions ?? []).find((a) => a.key === "declare")?.how;
    out.push({
      source: "index", rule: "audit.declare", title: "Declare the design system", standard: null, severity: "warn",
      location: { file: name, line: lineAt(html, html.search(/<head[\s>]/i)) },
      why: "The page does not say which design system it is built on; audits and agents read it to pick the right Index.",
      fix: { text: how ?? "Add <meta name=\"design-system\"> and <link rel=\"design-system\"> to <head>." },
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// States and ARIA
// ---------------------------------------------------------------------------

const familyOf = (id) => id.split(/[-.]/)[0];
const classesOf = (el) => (el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
const quoteless = (s) => s.replace(/['"\s]/g, "");

let ownerCache;
/** Block class → family ID: the Index owners, and a block the Index does not own goes to the owned block it extends. */
function ownersOf(base) {
  if (ownerCache?.base === base) return ownerCache.of;
  const file = [join(base, "dist/full/index.json"), join(base, "dist/index.json")].find(existsSync);
  const owners = new Map(Object.entries(file ? readJson(file).owners ?? {} : {}));
  const owned = [...owners.keys()].sort((a, b) => b.length - a.length);
  const of = (cls) => {
    if (!cls.startsWith("fh-") || cls.includes("__") || cls.includes("--")) return null;
    if (owners.has(cls)) return owners.get(cls);
    const parent = owned.find((o) => cls.startsWith(`${o}-`));
    return parent ? owners.get(parent) : null;
  };
  ownerCache = { base, of };
  return of;
}

/**
 * The Firehorse units in a draft's markup: each element tagged data-fh with a known ID, or carrying a block class
 * the Index owns. An element inside a unit of the same family is one of its parts (a Field's input), not a unit.
 */
function unitsInDraft(doc, html, state, base) {
  const ownerOf = ownersOf(base);
  const out = [];
  for (const el of doc.querySelectorAll("*")) {
    const tag = el.getAttribute("data-fh");
    const tagged = tag && !tag.startsWith("local:") ? [tag, familyOf(tag)].find((id) => state.units[id]) : null;
    const owned = classesOf(el).map((c) => [c, ownerOf(c)]).filter(([, id]) => id && state.units[id]);
    const id = tagged ?? owned[0]?.[1];
    if (!id) continue;
    const family = familyOf(id);
    let up = el.parentNode;
    let inside = false;
    for (; up && up.tagName; up = up.parentNode) if (out.some((u) => u.el === up && u.family === family)) { inside = true; break; }
    if (inside) continue;
    const block = owned.find(([, f]) => familyOf(f) === family)?.[0] ?? null;
    out.push({ id, family, el, block, usesCss: !!block, line: lineAt(html, el.range?.[0] ?? 0), name: state.names.get(id) ?? state.names.get(family) ?? id });
  }
  return out;
}

const at = (u) => (u.block ? `${u.el.tagName.toLowerCase()}.${u.block}` : `${u.el.tagName.toLowerCase()}[data-fh="${u.el.getAttribute("data-fh")}"]`);
const find = (r, sel) => { try { return r.matches(sel) ? r : r.querySelector(sel); } catch { return null; } };
const CONTROL = "input:not([type=hidden]), textarea, select, button, a[href], summary, [role=button], [role=switch], [role=tab], [role=option], [role=menuitem], [role=checkbox], [role=radio]";
// A unit's own help and message (fh-field__error), before any other: the same parts ST2's state stages use.
const own = (r, block, names) => {
  for (const n of names) { const el = block && r.querySelector(`.${block}__${n}`); if (el) return el; }
  return r.querySelector(names.map((n) => `[class*="__${n}"]`).join(", "));
};
const PARTS = {
  root: (r) => r,
  region: (r) => r,
  input: (r) => find(r, "input:not([type=hidden]), textarea, select, [role=textbox], [role=combobox], [role=searchbox]"),
  control: (r) => find(r, CONTROL),
  trigger: (r) => find(r, "[aria-expanded], [aria-controls], summary") ?? find(r, "button, [role=button]"),
  item: (r) => find(r, "[aria-selected], [aria-current], [role=option], [role=tab]"),
  help: (r, block) => own(r, block, ["hint", "help"]),
  message: (r, block) => own(r, block, ["error", "message"]) ?? r.querySelector("[role=alert], [role=status], [aria-live]"),
  panel: (r) => {
    const ids = (find(r, "[aria-controls]")?.getAttribute("aria-controls") ?? "").split(/\s+/).filter(Boolean);
    return (ids.length && r.querySelector(`[id="${ids[0]}"]`)) || r.querySelector("[data-fh-slot=panel], [class*='__panel']");
  },
};
const partOf = (u, part) => (PARTS[part] ?? ((r) => r.querySelector(`[data-fh-slot="${part}"], [class*="__${part}"]`)))(u.el, u.block);

// A mechanism as markup a static draft can carry; pseudo-classes only the browser sets have none.
const MARKUP_OF = { ":disabled": "[disabled]", ":checked": "[checked]", ":dir(rtl)": '[dir="rtl"]', ":indeterminate": null, ":user-invalid": null };
const markupOf = (m) => (m in MARKUP_OF ? MARKUP_OF[m] : m.startsWith("[") ? m : null);

/** The draft switches the state on in its markup: the unit or a part of it carries one of the state's triggers. */
function inMarkup(u, cat) {
  if ((cat.mechanisms ?? []).some((m) => markupOf(m) && find(u.el, markupOf(m)))) return true;
  // An error line in a field is the invalid state's content: Firehorse shows it on :user-invalid.
  return cat.key === "invalid" && !!partOf(u, "message");
}

/** The draft's own CSS switches the state on: a rule that names the trigger and one of the unit's classes. */
function inCss(u, cat, selectors) {
  const classes = new Set([u.el, ...u.el.querySelectorAll("*")].flatMap(classesOf));
  const marks = (cat.mechanisms ?? []).map(quoteless);
  return selectors.some((s) => marks.some((m) => quoteless(s).includes(m)) && [...s.matchAll(/\.([\w-]+)/g)].some((c) => classes.has(c[1])));
}

const MESSAGE = { empty: "Nothing here yet.", error: "Could not load this. Try again.", loading: "Loading…", offline: "You are offline.", "no-permission": "You do not have access." };
const attrText = (a, v) => (v == null || v === "" ? a : `${a}="${v}"`);

/** The contract rows a unit's facets bring for one state, once each (the same join ST2's stages use). */
function contractOf(state, unit, key) {
  const seen = new Set();
  return unit.facets.flatMap((facet) => (state.aria[facet] ?? []).filter((a) => a.state === key).map((a) => ({ ...a, facet })))
    .filter((a) => { const k = `${a.part}|${a.attribute}|${a.value}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

/** What to add to the markup for a state the draft does not provide: the trigger on the root and the contract's parts. */
function stateMarkupToAdd(u, cat, rows) {
  const trigger = (cat.mechanisms ?? []).map(markupOf).find(Boolean);
  const onRoot = [];
  const parts = [];
  const t = trigger && /^\[([a-z-]+)(?:="([^"]*)")?\]$/.exec(trigger);
  if (t) onRoot.push(attrText(t[1], t[2]));
  for (const a of rows) {
    if (a.part === "root" || a.part === "region") { const s = attrText(a.attribute, a.value); if (!onRoot.includes(s)) onRoot.push(s); }
    else if (a.part === "message") parts.push(`<p ${attrText(a.attribute, a.value)}>${MESSAGE[cat.key] ?? `${cat.label}.`}</p>`);
    else parts.push(`${attrText(a.attribute, a.value)} on the ${a.part}`);
  }
  const tag = u.el.tagName.toLowerCase();
  const open = `<${tag}${u.block ? ` class="${u.block}"` : ""}${onRoot.length ? ` ${onRoot.join(" ")}` : ""}>`;
  const inner = parts.filter((p) => p.startsWith("<"));
  return {
    markup: `${open}${inner.length ? `…${inner.join("")}` : "…"}</${tag}>`,
    how: [onRoot.length ? `${onRoot.join(" ")} on .${u.block ?? tag}` : null, ...parts.map((p) => (p.startsWith("<") ? `a message ${p}` : p))].filter(Boolean).join(", ") || `render the ${cat.label.toLowerCase()} content`,
  };
}

const ruleFinding = (state, key) => state.rules.get(key) ?? (key === ARIA_CONTRACT.key ? ARIA_CONTRACT : { key, title: key, severity: "warn", standards: [] });

function stateFindings(doc, html, sources, name, base) {
  const draftRules = loadDraftRules(base).rules.map((r) => r.key);
  const state = loadStateData(base, draftRules);
  const selectors = sources.flatMap((s) => s.lines.filter((l) => l.endsWith("{") && !l.startsWith("@")));
  const units = unitsInDraft(doc, html, state, base);
  const findings = [];
  const push = (source, ruleKey, u, f) => {
    const rule = ruleFinding(state, ruleKey);
    const ex = examplesFor(state, rule.key, f.text ?? u.el.outerHTML.slice(0, 400));
    findings.push({
      source, rule: rule.key, rubric_id: rule.rubric_id, title: rule.title, standard: f.standard ?? primaryStandard(rule), severity: rule.severity ?? "warn",
      unit: u.id, state: f.state, facet: f.facet,
      location: { file: name, line: f.line ?? u.line, selector: at(u) },
      why: f.why, fix: f.fix, ...(ex ? { examples: ex } : {}),
    });
  };
  for (const u of units) {
    const unit = state.units[u.id];
    for (const s of unit.states) {
      const cat = state.catalog.get(s.key) ?? { key: s.key, label: s.key, mechanisms: [], expressed_by: [] };
      const rows = contractOf(state, unit, s.key);
      // Step 2: a required state the draft does not provide.
      if (s.requirement === "required" && s.key !== "default" && s.coverage !== "not_applicable") {
        const drawn = s.coverage === "present" && u.usesCss;
        if (!drawn && !inMarkup(u, cat) && !inCss(u, cat, selectors)) {
          const facet = s.facets[0] ?? null;
          const cite = state.facet_states.find(([f, k]) => k === s.key && f === facet)?.[2] ?? cat.standard;
          const add = stateMarkupToAdd(u, cat, rows);
          push("states", STATE_RULES.missing, u, {
            state: s.key, facet, standard: cite,
            why: `${u.name} (${u.id}) needs the ${cat.label.toLowerCase()} state: ${s.facets.join(", ") || "its facets"} require${s.facets.length === 1 ? "s" : ""} it. ${cat.description ?? ""} Nothing in the draft switches it on${s.coverage === "missing" ? ", and Firehorse's CSS does not draw it for this unit" : ""}.`.replace(/\s+/g, " ").trim(),
            fix: { text: `Build the ${cat.label.toLowerCase()} state (${facet}): ${add.how}.`, markup: add.markup },
          });
        }
      }
      // Step 3: the ARIA contract of every state the draft uses.
      const used = s.key === "default" || inMarkup(u, cat);
      if (!used) continue;
      for (const a of rows) {
        // At rest, the contract's values are the elements' own (aria-expanded="false" and the like); only its links
        // are checked, and only to a part the draft has (help text).
        if (s.key === "default" && !a.linked_part) continue;
        // The part that carries the state's own trigger is the one the contract is about (the pressed toggle of three).
        const carrier = (cat.mechanisms ?? []).map(markupOf).filter((m) => m?.includes(a.attribute)).map((m) => find(u.el, m)).find(Boolean);
        const el = carrier ?? partOf(u, a.part);
        // details and summary carry the disclosure natively (open), with no aria-expanded or aria-controls.
        if (el && (a.attribute === "aria-expanded" || a.linked_attribute === "aria-controls") && el.tagName === "SUMMARY") continue;
        // A help or message link pairs one input with its text; a unit of several fields is checked field by field.
        if (["help", "message"].includes(a.linked_part) && u.el.querySelectorAll("input:not([type=hidden]), textarea, select").length > 1) continue;
        const ruleKey = s.key === "invalid" ? STATE_RULES.invalid : a.linked_part === "help" ? STATE_RULES.help : ["loading", "error", "empty"].includes(s.key) ? STATE_RULES.feedback : ARIA_CONTRACT.key;
        const cited = { state: s.key, facet: a.facet, standard: a.citation };
        const line = (x) => (x?.range ? lineAt(html, x.range[0]) : u.line);
        if (!el) {
          if (s.key === "default") continue;
          const add = stateMarkupToAdd(u, cat, [a]);
          push("aria", ruleKey, u, { ...cited, why: `In the ${cat.label.toLowerCase()} state, ${u.name} needs its ${a.part} with ${attrText(a.attribute, a.value)} (${a.citation}); the draft has no ${a.part}.`, fix: { text: `Add it: ${add.how}.`, markup: add.markup } });
          continue;
        }
        // The attribute and its value on the part (an invalid field shown by :user-invalid needs no aria-invalid).
        const has = (() => {
          if (s.key === "default") return true; // at rest only the link is checked
          if (a.attribute === "disabled" || a.attribute === "aria-disabled") return el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true";
          if (a.attribute === "role" && (a.value === "status" || a.value === "alert")) return el.getAttribute("role") === a.value || !!el.getAttribute("aria-live");
          if (a.attribute === "dir") return ["rtl", "auto"].includes(el.getAttribute("dir"));
          if (a.attribute === "aria-describedby" && a.value == null) return true;
          if (s.key === "invalid" && a.attribute === "aria-invalid" && !el.hasAttribute("aria-invalid")) return true;
          return a.value == null ? el.hasAttribute(a.attribute) : el.getAttribute(a.attribute) === a.value;
        })();
        if (!has) {
          const tagText = el.outerHTML.slice(0, el.outerHTML.indexOf(">") + 1);
          push("aria", ruleKey, u, {
            ...cited, line: line(el), text: tagText,
            why: `In the ${cat.label.toLowerCase()} state the ${a.part} carries ${attrText(a.attribute, a.value)} (${a.facet}, ${a.citation})${a.note ? `; ${a.note.replace(/\.$/, "")}` : ""}. The draft's ${a.part} ${el.hasAttribute(a.attribute) ? `has ${attrText(a.attribute, el.getAttribute(a.attribute))}` : `has no ${a.attribute}`}.`,
            fix: { text: `Set ${attrText(a.attribute, a.value)} on the ${a.part}.`, replace: { from: tagText, to: tagText.replace(/\s*\/?>$/, ` ${attrText(a.attribute, a.value)}>`) } },
          });
        }
        if (!a.linked_part) continue;
        // The link: the part references the linked part by id (an error message by aria-errormessage, or aria-describedby).
        const linked = partOf(u, a.linked_part);
        if (!linked) {
          if (a.linked_part === "help" || s.key === "default") continue;
          push("aria", ruleKey, u, { ...cited, line: line(el), why: `In the ${cat.label.toLowerCase()} state the ${a.part} links its ${a.linked_part} with ${a.linked_attribute} (${a.citation}); the draft has no ${a.linked_part}.`, fix: { text: `Add the ${a.linked_part} (<p class="${u.block ?? "fh-field"}__error" id="…">…</p>) and reference its id from the ${a.part} with ${a.linked_attribute}${a.linked_attribute === "aria-errormessage" ? " and aria-describedby" : ""}.` } });
          continue;
        }
        // Help inside the label that wraps the input is already read with it, as part of its name.
        const label = linked.closest?.("label");
        if (a.linked_part === "help" && label && label.querySelector("input, textarea, select") === el) continue;
        const lid = linked.getAttribute("id");
        const refs =(attr) => (el.getAttribute(attr) ?? "").split(/\s+/).filter(Boolean);
        const accepted = a.linked_attribute === "aria-errormessage" ? ["aria-errormessage", "aria-describedby"] : [a.linked_attribute];
        if (!lid || !accepted.some((x) => refs(x).includes(lid))) {
          const id = lid ?? `${el.getAttribute("id") ?? u.block?.replace(/^fh-/, "") ?? "unit"}-${a.linked_part === "message" ? "error" : a.linked_part}`;
          const attrs = a.linked_attribute === "aria-errormessage" ? [["aria-errormessage", id], ["aria-describedby", [...refs("aria-describedby"), id].join(" ")]] : [[a.linked_attribute, [...refs(a.linked_attribute), id].join(" ")]];
          const tagText = el.outerHTML.slice(0, el.outerHTML.indexOf(">") + 1);
          const fixed = attrs.reduce((t, [k, v]) => (new RegExp(`\\s${k}=`).test(t) ? t.replace(new RegExp(`\\s${k}="[^"]*"`), ` ${k}="${v}"`) : t.replace(/\s*\/?>$/, ` ${k}="${v}">`)), tagText);
          push("aria", ruleKey, u, {
            ...cited, line: line(el), text: tagText,
            why: `The ${a.part} does not reference its ${a.linked_part}${lid ? ` (#${lid})` : ", which has no id"}, so a screen reader does not read it with the ${a.part} (${a.citation}, ${a.facet}).`,
            fix: { text: `${lid ? "" : `Give the ${a.linked_part} id="${id}" and `}set ${attrs.map(([k, v]) => `${k}="${v}"`).join(" ")} on the ${a.part}.`, replace: { from: tagText, to: fixed }, ...(lid ? {} : { also: `id="${id}" on the ${a.linked_part}` }) },
          });
        }
        // The announcement: a message that appears says so to a screen reader (role="alert", or a live region).
        if (a.announced && !linked.getAttribute("role") && !linked.getAttribute("aria-live")) {
          const tagText = linked.outerHTML.slice(0, linked.outerHTML.indexOf(">") + 1);
          push("aria", ruleKey, u, {
            ...cited, line: line(linked), text: tagText,
            why: `The ${a.linked_part} appears with the ${cat.label.toLowerCase()} state but is not announced (${a.citation}): it needs role="alert" or a live region.`,
            fix: { text: `Set role="alert" on the ${a.linked_part}.`, replace: { from: tagText, to: tagText.replace(/\s*\/?>$/, ' role="alert">') } },
          });
        }
      }
    }
  }
  return findings;
}

/**
 * The states a unit must have, for match_component: required states Firehorse draws (nothing to build but the
 * trigger) and those the agent must build, each with its trigger and the ARIA contract it brings.
 */
export function stateHints(id, base = root) {
  const state = loadStateData(base, loadDraftRules(base).rules.map((r) => r.key));
  const unit = state.units[id] ?? state.units[familyOf(id)];
  if (!unit) return null;
  const req = unit.states.filter((s) => s.requirement === "required" && s.key !== "default" && s.coverage !== "not_applicable");
  const hint = (s) => {
    const cat = state.catalog.get(s.key) ?? { mechanisms: [] };
    const aria = contractOf(state, unit, s.key).map((a) => `${attrText(a.attribute, a.value)} on ${a.part}${a.linked_part ? `, ${a.linked_attribute} → ${a.linked_part}` : ""}`);
    return { state: s.key, trigger: (cat.mechanisms ?? [])[0] ?? "content", ...(aria.length ? { aria } : {}) };
  };
  return {
    build: req.filter((s) => s.coverage !== "present").map(hint),
    drawn: req.filter((s) => s.coverage === "present").map((s) => s.key),
    note: "Build every state in build before commit (check reports a missing one); drawn states need only their trigger.",
  };
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

const byWorst = (a, b) =>
  SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || (a.location.line ?? 0) - (b.location.line ?? 0) || a.rule.localeCompare(b.rule);

/**
 * Check a draft without writing anything.
 * @param {{ html?: string, css?: string, name?: string }} draft markup, CSS or both; name labels locations (a file name)
 * @param {{ base?: string, sources?: ("riig"|"conformance"|"index"|"states"|"aria")[] }} [opts]
 */
export function checkDraft(draft = {}, { base = root, sources: only = SOURCES } = {}) {
  const html = String(draft.html ?? "");
  const css = String(draft.css ?? "");
  const name = String(draft.name ?? (html ? "draft.html" : "draft.css"));
  if (!html.trim() && !css.trim()) return { error: "Nothing to check: send html, css or both." };
  const { source: rulesSource, rules } = loadDraftRules(base);
  const cssSources = cssSourcesOf({ html, css, name });
  const findings = [];
  if (only.includes("riig") && cssSources.length) findings.push(...riigFindings(cssSources, rules, tokensOf(base), !html.trim()));
  if (only.includes("conformance") && html.trim()) findings.push(...conformanceFindings(html, name, base));
  if (only.includes("index") && html.trim()) findings.push(...indexFindings(html, name, base));
  if ((only.includes("states") || only.includes("aria")) && html.trim()) {
    findings.push(...stateFindings(parse(html, { comment: false }), html, cssSources, name, base).filter((f) => only.includes(f.source)));
  }
  // Every finding from a rule with examples shows what passing looks like, and the don't closest to the draft.
  const state = loadStateData(base, rules.map((r) => r.key));
  for (const f of findings) if (!f.examples && state.examples[f.rule]) f.examples = examplesFor(state, f.rule, f.location.text);
  findings.sort(byWorst);
  const count = (pred) => findings.filter(pred).length;
  const counts = { error: count((f) => f.severity === "error"), warn: count((f) => f.severity === "warn"), info: count((f) => f.severity === "info"), total: findings.length };
  return {
    ok: counts.error === 0,
    counts,
    by_source: Object.fromEntries(SOURCES.map((s) => [s, count((f) => f.source === s)])),
    findings,
    checked: { name, css_sources: cssSources.length, markup: !!html.trim(), rules_source: rulesSource, rules: rules.map((r) => r.key), sources: only },
    not_yet: NOT_YET,
  };
}

/** Compact by default: counts, then one line per finding worst first; full adds why and the replacement. */
export function formatCheck(result, { full = false, limit = 25 } = {}) {
  if (result.error) return result.error;
  const { counts, findings, checked } = result;
  const sections = checked.markup ? SOURCES : ["riig", "conformance"];
  const head = `${result.ok ? "ok" : "fix before commit"}: ${counts.error} error${counts.error === 1 ? "" : "s"}, ${counts.warn} warning${counts.warn === 1 ? "" : "s"}, ${counts.info} note${counts.info === 1 ? "" : "s"} · ${sections.map((s) => `${s} ${result.by_source[s] ?? 0}`).join(", ")} (${checked.rules.length} RIIG rules)`;
  const shown = full ? findings : findings.slice(0, limit);
  const lines = shown.map((f) => {
    const at = `${f.location.file}${f.location.line ? `:${f.location.line}` : ""}`;
    const one = `${f.severity.padEnd(5)} ${at}  ${f.rule}${f.rubric_id ? ` (${f.rubric_id})` : ""}${f.state ? ` [${f.unit} ${f.state}]` : ""}  ${f.fix.text}`;
    if (!full) return one;
    return [
      one, `      why: ${f.why}`, f.standard ? `      standard: ${f.standard}` : null,
      f.fix.replace ? `      replace: ${JSON.stringify(f.fix.replace.from)} → ${JSON.stringify(f.fix.replace.to)}` : null,
      f.fix.markup ? `      add: ${f.fix.markup}` : null, f.fix.also ? `      also: ${f.fix.also}` : null,
      f.examples?.do ? `      do: ${f.examples.do.markup.replace(/\s*\n\s*/g, " ")}` : null,
      f.examples?.dont ? `      don't: ${f.examples.dont.markup.replace(/\s*\n\s*/g, " ")}` : null,
    ].filter(Boolean).join("\n");
  });
  const more = findings.length > shown.length ? [`… ${findings.length - shown.length} more (full: true)`] : [];
  return [head, ...lines, ...more, `not checked yet: ${result.not_yet.map((n) => n.check).join(", ")}`].join("\n");
}
