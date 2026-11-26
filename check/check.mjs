/**
 * Check before commit (idea #228, agent edge CB1): checkDraft runs every check Firehorse has that applies to a draft
 * (markup, CSS, or both) and returns each finding with its rule, standard, location, why and the exact fix. It
 * writes nothing; agents call it on their draft (MCP tool check, firehorse-check) before anything lands.
 *
 * Sources, each a check that already exists, run here on text instead of on a tree:
 *   rig          the RIG rules whose check reads CSS (scripts/linters/checks.mjs), on the draft's CSS: a css input,
 *                its <style> blocks and its style="" attributes, at their line in the draft. Rules come from Helm's
 *                export site/rig-rules.json, or in an npm install from its draft part check/rules.json
 *                (check/export-rules.mjs). Registry, package and render checks do not read a draft and are left out.
 *   conformance  class conformance (scripts/conformance.mjs): every class that is not a Firehorse class, with the
 *                nearest Firehorse unit as the fix; a class only the full CSS defines is a held family leaking.
 *   index        firehorse-audit (scripts/audit.mjs) on the markup: untagged roots, retired, unknown and mismatched
 *                data-fh IDs, and the design-system declaration of a whole page.
 *
 * Not yet: state coverage (joins with component states ST1, #227), the dependency gate on a package.json, and code
 * and operation rules (capabilities C4, #222). NOT_YET lists them so a clean result never reads as more than it is.
 *
 *   checkDraft({ html, css, name }) → { ok, counts, by_source, findings, checked, not_yet }
 *   formatCheck(result, { full, limit }) → counts, then findings worst first (one line each unless full)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { runCheck } from "../scripts/linters/checks.mjs";
import { auditPages, classGroups, firehorseClasses } from "../scripts/conformance.mjs";
import { loadMatchData } from "../scripts/match.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** RIG check kinds that read CSS text, so they apply to a draft. */
export const DRAFT_KINDS = [
  "css_forbid_var_prefix", "css_spacing_tokens", "css_container_tiers", "css_font_size_floor", "css_no_raw_color",
  "css_no_primitive_palette", "css_fh_prefix", "css_no_important", "css_defined_vars", "css_size_data_attr",
  "css_no_viewport_width_mq", "css_focus_ring", "css_reduced_motion_gate", "css_no_infinite_decorative",
];

export const NOT_YET = [
  { check: "state coverage", note: "every required state of each unit (component states ST1, idea #227)" },
  { check: "dependency gate", note: "a package.json against dependencies.json" },
  { check: "code rules", note: "code and operation rules (capabilities C4, idea #222)" },
];

const SEVERITY_ORDER = { error: 0, warn: 1, info: 2 };
// firehorse-audit's own default: state and script hooks are not styling classes.
const IGNORED_PREFIXES = ["js-", "is-", "has-"];

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

/** The draft rules of a RIG export: active standard rules whose check reads CSS, each with its standards. */
export function draftRulesOf(exp) {
  return (exp.rules ?? [])
    .filter((r) => r.status === "active" && DRAFT_KINDS.includes((r.check ?? r.check_spec)?.kind))
    .map((r) => ({
      key: r.key, rubric_id: r.rubric_id, tier_key: r.tier_key, title: r.title, ensures: r.ensures, agent_body: r.agent_body,
      severity: r.severity ?? "error", status: r.status, check: r.check ?? r.check_spec,
      standards: r.standards ?? (exp.rule_refs ?? []).filter((x) => x.rule_key === r.key).map(({ reference_key, cite_role }) => ({ reference_key, cite_role })),
    }))
    .sort((a, b) => a.key.localeCompare(b.key));
}

/** Draft rules from Helm's export when present (the repo), else the shipped draft part (an npm install). */
export function loadDraftRules(base = root) {
  const full = join(base, "site/rig-rules.json");
  if (existsSync(full)) return { source: "site/rig-rules.json", rules: draftRulesOf(JSON.parse(readFileSync(full, "utf8"))) };
  const part = join(base, "check/rules.json");
  return { source: "check/rules.json", rules: JSON.parse(readFileSync(part, "utf8")).rules };
}

// ---------------------------------------------------------------------------
// The draft's CSS, at its lines
// ---------------------------------------------------------------------------

const lineAt = (text, i) => text.slice(0, i).split("\n").length;
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));

/**
 * One CSS source of a draft, one declaration or rule head per line (the RIG checks read lines, as Firehorse's own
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

/** The exact fix for one RIG finding where the line says it; else the rule's own instruction. */
function rigFix(rule, line, detail, tokens) {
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

function rigFindings(sources, rules, tokens, cssOnly) {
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
        source: "rig", rule: rule.key, rubric_id: rule.rubric_id, title: rule.title, standard: primaryStandard(rule),
        severity: f.severity, location: { file: src?.file ?? rel, line: ln ? src?.map[Number(ln) - 1] ?? null : src?.map[0] ?? null, text },
        why: `${f.detail}. ${rule.ensures ?? ""}`.trim(), fix: rigFix(rule, text, f.detail, tokens),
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

const AUDIT_SEVERITY = { unknown: "error", mismatch: "error", retired: "error", untagged: "warn", "no-id": "info", "custom-inside": "info" };

function indexFindings(html, name, base) {
  const dir = mkdtempSync(join(tmpdir(), "fh-check-"));
  const file = join(dir, `${name.replace(/[^\w.-]+/g, "_").replace(/\.html?$/, "")}.html`);
  let report;
  try {
    writeFileSync(file, html);
    report = JSON.parse(execFileSync(process.execPath, [join(base, "scripts/audit.mjs"), file, "--json"], { encoding: "utf8", cwd: dir, maxBuffer: 32 << 20 }));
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
// Entry point
// ---------------------------------------------------------------------------

const byWorst = (a, b) =>
  SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || (a.location.line ?? 0) - (b.location.line ?? 0) || a.rule.localeCompare(b.rule);

/**
 * Check a draft without writing anything.
 * @param {{ html?: string, css?: string, name?: string }} draft markup, CSS or both; name labels locations (a file name)
 * @param {{ base?: string, sources?: ("rig"|"conformance"|"index")[] }} [opts]
 */
export function checkDraft(draft = {}, { base = root, sources: only = ["rig", "conformance", "index"] } = {}) {
  const html = String(draft.html ?? "");
  const css = String(draft.css ?? "");
  const name = String(draft.name ?? (html ? "draft.html" : "draft.css"));
  if (!html.trim() && !css.trim()) return { error: "Nothing to check: send html, css or both." };
  const { source: rulesSource, rules } = loadDraftRules(base);
  const cssSources = cssSourcesOf({ html, css, name });
  const findings = [];
  if (only.includes("rig") && cssSources.length) findings.push(...rigFindings(cssSources, rules, tokensOf(base), !html.trim()));
  if (only.includes("conformance") && html.trim()) findings.push(...conformanceFindings(html, name, base));
  if (only.includes("index") && html.trim()) findings.push(...indexFindings(html, name, base));
  findings.sort(byWorst);
  const count = (pred) => findings.filter(pred).length;
  const counts = { error: count((f) => f.severity === "error"), warn: count((f) => f.severity === "warn"), info: count((f) => f.severity === "info"), total: findings.length };
  return {
    ok: counts.error === 0,
    counts,
    by_source: Object.fromEntries(["rig", "conformance", "index"].map((s) => [s, count((f) => f.source === s)])),
    findings,
    checked: { name, css_sources: cssSources.length, markup: !!html.trim(), rules_source: rulesSource, rules: rules.map((r) => r.key), sources: only },
    not_yet: NOT_YET,
  };
}

/** Compact by default: counts, then one line per finding worst first; full adds why and the replacement. */
export function formatCheck(result, { full = false, limit = 25 } = {}) {
  if (result.error) return result.error;
  const { counts, findings, checked } = result;
  const head = `${result.ok ? "ok" : "fix before commit"}: ${counts.error} error${counts.error === 1 ? "" : "s"}, ${counts.warn} warning${counts.warn === 1 ? "" : "s"}, ${counts.info} note${counts.info === 1 ? "" : "s"} · ${checked.rules.length} RIG rules, class conformance${checked.markup ? ", Index audit" : ""}`;
  const shown = full ? findings : findings.slice(0, limit);
  const lines = shown.map((f) => {
    const at = `${f.location.file}${f.location.line ? `:${f.location.line}` : ""}`;
    const one = `${f.severity.padEnd(5)} ${at}  ${f.rule}${f.rubric_id ? ` (${f.rubric_id})` : ""}  ${f.fix.text}`;
    if (!full) return one;
    return [one, `      why: ${f.why}`, f.standard ? `      standard: ${f.standard}` : null, f.fix.replace ? `      replace: ${JSON.stringify(f.fix.replace.from)} → ${JSON.stringify(f.fix.replace.to)}` : null].filter(Boolean).join("\n");
  });
  const more = findings.length > shown.length ? [`… ${findings.length - shown.length} more (full: true)`] : [];
  return [head, ...lines, ...more, `not checked yet: ${result.not_yet.map((n) => n.check).join(", ")}`].join("\n");
}
