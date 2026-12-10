#!/usr/bin/env node
/**
 * State census (ST1, idea #227): every state the Firehorse CSS and markup express, mapped to the state catalog in
 * Helm, and the facet signals and ARIA findings in each unit's markup. Reads no database: the catalog and the
 * facet-signal rules come from data/riig-rules.json (scripts/export-riig.mjs), the markup from dist/full/index.json.
 * Writes data/state-census.json; Helm loads it (namespaces/rascode/helm/web/scripts/state-census.mts).
 *
 *   - A CSS selector's state goes on the family that owns the class it sits on (Index owners, then root classes,
 *     then a block exactly one family uses). A state a variant's markup renders goes on the variant, with its markup.
 *   - data-state values resolve through the catalog's synonyms (now → current, open → expanded); a value or class
 *     that resolves to nothing is flagged, never guessed. Nothing in the CSS is renamed (that is A4's job).
 *   - Facet signals: each riig.stewardship.facet_signal_* rule's check (an attribute, element, role, repeated
 *     children, a decorative root, text) matched on a unit's own markup, with the rule's confidence. A variant keeps
 *     only the signals its family does not already carry.
 *   - ARIA findings for rules 5.20 to 5.25, each with the unit and what was seen.
 *
 *   node scripts/state-census.mjs [--check]     (--check: fail if data/state-census.json is out of date)
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------------------------------------------
// Selectors and markup → catalog keys

/** Pseudo-classes that are states. :empty is left out: Firehorse uses it for layout far more than for empty states. */
export const PSEUDO = {
  ":hover": "hover",
  ":focus-visible": "focus-visible",
  ":focus-within": "focus-visible",
  ":active": "pressed",
  ":disabled": "disabled",
  ":checked": "checked",
  ":indeterminate": "indeterminate",
  ":user-invalid": "invalid",
  ":read-only": "read-only",
  ":required": "required",
  ":dir(rtl)": "rtl",
};

/** Attribute states. A value of "*" means any value (or none) switches it on. */
export const ATTRS = [
  { attr: "aria-pressed", value: "true", state: "pressed" },
  { attr: "aria-disabled", value: "true", state: "disabled" },
  { attr: "disabled", value: "*", state: "disabled" },
  { attr: "aria-selected", value: "true", state: "selected" },
  { attr: "aria-checked", value: "true", state: "checked" },
  { attr: "aria-checked", value: "mixed", state: "indeterminate" },
  { attr: "checked", value: "*", state: "checked" },
  { attr: "aria-current", value: "*", state: "current" },
  { attr: "aria-expanded", value: "true", state: "expanded" },
  { attr: "aria-expanded", value: "false", state: "closed" },
  { attr: "open", value: "*", state: "expanded" },
  { attr: "aria-busy", value: "true", state: "loading" },
  { attr: "readonly", value: "*", state: "read-only" },
  { attr: "aria-readonly", value: "true", state: "read-only" },
  { attr: "required", value: "*", state: "required" },
  { attr: "aria-required", value: "true", state: "required" },
  { attr: "aria-invalid", value: "true", state: "invalid" },
  { attr: "data-empty", value: "*", state: "empty" },
  { attr: "dir", value: "rtl", state: "rtl" },
];

/**
 * data-state values that mean different things in different families (A3c): `active` is the current item in captions
 * and render stages, and the shown panel in the profile picker and account menu. Keyed by CSS file.
 */
export const DATA_STATE_BY_FILE = {
  "audio/captions.css": { active: "current" },
  "audio/render-stages.css": { active: "current" },
  "navigation/profile-picker.css": { active: "expanded" },
  "overlays/menu.css": { active: "expanded" },
};

/** data-state values that are tones, not states (A3c: `warning` on a records row is the tone lever's). */
export const DATA_STATE_NOT_A_STATE = new Set(["warning"]);

/** synonym → state key, from the catalog (`now` → current, `failed` → error ...). `active` is per file only. */
export function stateAliasMap(states) {
  const m = new Map();
  for (const s of states) {
    m.set(s.key, s.key);
    for (const a of s.aliases ?? []) if (a !== "active") m.set(a, s.key);
  }
  return m;
}

/** Remove :not(...) groups (a negated state is not the state). */
function stripNegations(sel) {
  let out = "";
  for (let i = 0; i < sel.length; i++) {
    if (sel.startsWith(":not(", i)) {
      let depth = 0;
      for (; i < sel.length; i++) {
        if (sel[i] === "(") depth++;
        else if (sel[i] === ")" && --depth === 0) break;
      }
      continue;
    }
    out += sel[i];
  }
  return out;
}

/** Split a selector into compounds at its combinators, keeping brackets and parentheses whole. */
export function compounds(sel) {
  const out = [];
  let cur = "";
  let depth = 0;
  for (const ch of sel) {
    if (ch === "[" || ch === "(") depth++;
    if (ch === "]" || ch === ")") depth--;
    if (depth === 0 && /[\s>+~]/.test(ch)) {
      if (cur) out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

const firstClass = (s) => s.match(/\.(fh-[a-z0-9_-]+)/)?.[1] ?? null;

/** BEM block of a class: fh-tabs__tab--on → fh-tabs. */
export const bemBlock = (cls) => cls.replace(/(__|--).*$/, "");

/**
 * The states one selector (no commas) expresses, each with the class of the compound it sits on (or the selector's
 * first Firehorse class). An unknown data-state value comes back with a null key: flagged, not guessed.
 */
export function selectorStates(selector, aliases, file) {
  const sel = stripNegations(selector.replace(/::[a-z-]+(\([^)]*\))?/g, ""));
  const fallback = firstClass(sel);
  const out = [];
  const local = file ? DATA_STATE_BY_FILE[file] ?? {} : {};
  for (const c of compounds(sel)) {
    const cls = firstClass(c) ?? fallback;
    for (const [pseudo, state] of Object.entries(PSEUDO)) {
      const re = new RegExp(`${pseudo.replace(/[()]/g, "\\$&")}(?![a-z-])`);
      if (re.test(c)) out.push({ state_key: state, observed: pseudo, cls });
    }
    for (const m of c.matchAll(/\[([a-z-]+)(?:([~|^$*]?=)["']?([^"'\]]*)["']?)?\]/g)) {
      const attr = m[1];
      const value = m[3] ?? null;
      if (attr === "data-state") {
        if (!value || DATA_STATE_NOT_A_STATE.has(value)) continue;
        out.push({ state_key: local[value] ?? aliases.get(value) ?? null, observed: `data-state=${value}`, cls });
        continue;
      }
      const hit = ATTRS.find((a) => a.attr === attr && (a.value === "*" || a.value === value));
      if (hit) out.push({ state_key: hit.state, observed: value ? `${attr}=${value}` : attr, cls });
    }
  }
  return out;
}

/** Split a selector list at its top-level commas. */
function splitList(prelude) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of prelude) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * Every selector in a stylesheet, comma lists split and comments removed, with CSS nesting resolved: `&` stands for
 * the enclosing rule, a nested rule without `&` is a descendant, and at-rules pass their parent through.
 */
export function cssSelectors(css) {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [];
  const stack = [];
  let text = "";
  let quote = null;
  for (const ch of body) {
    if (quote) { if (ch === quote) quote = null; text += ch; continue; }
    if (ch === '"' || ch === "'") { quote = ch; text += ch; continue; }
    if (ch === ";") { text = ""; continue; }
    if (ch === "}") { stack.pop(); text = ""; continue; }
    if (ch !== "{") { text += ch; continue; }
    const prelude = text.trim();
    text = "";
    const parents = stack[stack.length - 1] ?? [];
    if (prelude.startsWith("@") || !prelude) { stack.push(parents); continue; }
    const parent = parents.length === 1 ? parents[0] : parents.length ? `:is(${parents.join(", ")})` : "";
    const resolved = splitList(prelude).map((s) =>
      !parent ? s.replace(/&/g, ":root") : s.includes("&") ? s.replace(/&/g, parent) : `${parent} ${s}`,
    );
    out.push(...resolved);
    stack.push(resolved);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Markup: a light element tree (enough for signals; the Index markup is well formed)

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const FOCUSABLE = new Set(["a", "button", "input", "select", "textarea", "summary"]);

/** Elements in document order: { tag, attrs, parent, depth, text } where text is the element's own direct text. */
export function parseMarkup(markup) {
  const els = [];
  const stack = [];
  const re = /<!--[\s\S]*?-->|<\/([a-z][a-z0-9-]*)\s*>|<([a-z][a-z0-9-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/gi;
  for (const m of markup.matchAll(re)) {
    if (m[1]) {
      const tag = m[1].toLowerCase();
      const at = stack.map((i) => els[i].tag).lastIndexOf(tag);
      if (at >= 0) stack.length = at;
      continue;
    }
    if (m[5] !== undefined) {
      const t = m[5].replace(/\s+/g, " ").trim();
      if (t && stack.length) els[stack[stack.length - 1]].text += (els[stack[stack.length - 1]].text ? " " : "") + t;
      continue;
    }
    if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    const attrs = {};
    for (const a of (m[3] ?? "").matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? "";
    }
    const parent = stack.length ? stack[stack.length - 1] : null;
    els.push({ tag, attrs, parent, depth: stack.length, text: "" });
    if (!VOID.has(tag) && !m[4]) stack.push(els.length - 1);
  }
  return els;
}

const classOf = (el) => (el.attrs.class ?? "").split(/\s+/).find((c) => c.startsWith("fh-")) ?? null;
const describe = (el) => `<${el.tag}${classOf(el) ? `.${classOf(el)}` : ""}>`;
const isField = (el) => (el.tag === "input" && !/^(hidden|button|submit|reset|image)$/i.test(el.attrs.type ?? "")) || el.tag === "select" || el.tag === "textarea";
const isFocusable = (el) => (FOCUSABLE.has(el.tag) && (el.tag !== "a" || "href" in el.attrs)) || ("tabindex" in el.attrs && el.attrs.tabindex !== "-1") || "contenteditable" in el.attrs;
const within = (els, i, j) => { for (let p = els[j].parent; p !== null; p = els[p].parent) if (p === i) return true; return false; };
const allText = (els) => els.map((e) => e.text).join(" ").trim();

/** The states a unit's markup renders (attributes on any of its elements); `file` is its family's CSS file. */
export function markupStates(markup, aliases, file) {
  const out = [];
  const local = file ? DATA_STATE_BY_FILE[file] ?? {} : {};
  for (const el of parseMarkup(markup)) {
    const cls = classOf(el);
    for (const [attr, value] of Object.entries(el.attrs)) {
      if (attr === "data-state") {
        if (!value || DATA_STATE_NOT_A_STATE.has(value)) continue;
        out.push({ state_key: local[value] ?? aliases.get(value) ?? null, observed: `data-state=${value}`, cls });
        continue;
      }
      const v = value === "" ? null : value;
      const hit = ATTRS.find((a) => a.attr === attr && (a.value === "*" || a.value === v));
      if (hit) out.push({ state_key: hit.state, observed: v !== null ? `${attr}=${v}` : attr, cls });
    }
  }
  return out;
}

/**
 * Facet signals in one unit's markup, from the facet_signal rules (check: { facet, any: [conditions], confidence,
 * inside? }). A condition may carry its own confidence, and exclude element tags it must not match on (a busy
 * button is not data-bound). Returns { facet_key, rule_key, confidence, evidence } per rule that matched, at the
 * best confidence of its matching conditions. `states` is the set of state keys the census found on the unit (for
 * { state } conditions).
 */
/**
 * The facet signal rules in the shape facetSignals reads, from the export's facet signals (Helm: firehorse.riig_facet_signals,
 * migration 730): one entry per facet under the one rule that reads them all (riig.stewardship.markup_signals_facet).
 */
export function signalRulesOf(exp) {
  const byFacet = new Map();
  for (const s of exp.facet_signals ?? []) {
    const c = { [s.signal_kind]: s.signal_kind === "repeat" ? Number(s.match) : ["empty", "text", "layout"].includes(s.signal_kind) ? true : s.match, confidence: s.confidence };
    if (s.value !== null && s.value !== undefined) c.value = s.value;
    if (s.root_only) c.root = true;
    if (s.except_tags?.length) c.exclude = s.except_tags;
    const r = byFacet.get(s.facet_key) ?? { key: "riig.stewardship.markup_signals_facet", status: "active", check: { kind: "facet_signal", facet: s.facet_key, any: [] } };
    r.check.any.push(c);
    if (s.inside_confidence !== null && s.inside_confidence !== undefined) r.check.inside = s.inside_confidence;
    byFacet.set(s.facet_key, r);
  }
  return [...byFacet.values()];
}

export function facetSignals(markup, rules, states = new Set()) {
  const els = parseMarkup(markup);
  if (!els.length) return [];
  const rootEl = els[0];
  const interactive = els.some((e) => isFocusable(e) || isField(e));
  const out = [];
  for (const rule of rules) {
    const spec = rule.check ?? {};
    let best = null;
    const evidence = [];
    const hit = (conf, why) => { evidence.push(why); best = Math.max(best ?? 0, conf); };
    for (const c of spec.any ?? []) {
      const pool = (c.root ? [rootEl] : els).filter((e) => !(c.exclude ?? []).includes(e.tag));
      const conf = c.confidence ?? spec.confidence;
      if (c.attribute) {
        for (const e of pool) if (c.attribute in e.attrs && (c.value === undefined || e.attrs[c.attribute] === c.value)) { hit(conf, `${c.attribute} on ${describe(e)}`); break; }
      } else if (c.element) {
        const match = (e) => e.tag === c.element && (c.element !== "input" || isField(e));
        if (pool.some(match)) hit(conf, `${c.root ? "root " : ""}<${c.element}>`);
        else if (c.root && spec.inside && els.some(match)) hit(spec.inside, `<${c.element}> inside`);
      } else if (c.role) {
        const e = pool.find((x) => x.attrs.role === c.role);
        if (e) hit(conf, `role=${c.role} on ${describe(e)}`);
      } else if (c.repeat) {
        const groups = new Map();
        els.forEach((e) => { const k = `${e.parent}\u0000${classOf(e) ?? e.tag}`; if (e.parent !== null) groups.set(k, (groups.get(k) ?? 0) + 1); });
        const [k, n] = [...groups].sort((a, b) => b[1] - a[1])[0] ?? [];
        if (n >= c.repeat) hit(conf, `${n} repeated ${k.split("\u0000")[1]}`);
      } else if (c.empty) {
        if (els.length === 1 && !rootEl.text && !interactive) hit(conf, `empty ${describe(rootEl)}`);
      } else if (c.text) {
        if (allText(els) && !interactive) hit(conf, "text, no control");
      } else if (c.layout) {
        const kids = els.filter((e) => e.parent === 0);
        if (kids.length >= 2 && !rootEl.text && !interactive && kids.every((k) => classOf(k) && bemBlock(classOf(k)) !== bemBlock(classOf(rootEl) ?? ""))) hit(conf, `${kids.length} child units, no text of its own`);
      } else if (c.state) {
        if (states.has(c.state)) hit(conf, `${c.state} state`);
      }
    }
    if (best !== null) out.push({ facet_key: spec.facet, rule_key: rule.key, confidence: best, evidence });
  }
  return out;
}

/** ARIA findings in one unit's markup (rules 5.20 to 5.25), and the counts the report needs. */
export function ariaFindings(markup) {
  const els = parseMarkup(markup);
  const findings = [];
  const add = (rule, why) => findings.push({ rule_key: `riig.interaction.${rule}`, evidence: why });
  const counts = { describedby: 0, errormessage: 0, live_regions: 0, menus: 0, menuitems: 0 };
  const help = els.filter((e) => /(__help|__hint|__error|__message|-help\b|-hint\b)/.test(e.attrs.class ?? ""));
  els.forEach((e, i) => {
    if ("aria-describedby" in e.attrs) counts.describedby++;
    if ("aria-errormessage" in e.attrs) counts.errormessage++;
    if ("aria-live" in e.attrs || e.attrs.role === "status" || e.attrs.role === "alert") counts.live_regions++;
    if (e.attrs.role === "menu") { counts.menus++; add("aria_menu_pattern", `role=menu on ${describe(e)}: needs the APG menu keyboard pattern, or drop the role`); }
    if (/^menuitem/.test(e.attrs.role ?? "")) counts.menuitems++;
    if (isField(e) && help.length && !("aria-describedby" in e.attrs) && !("aria-errormessage" in e.attrs)) {
      add("aria_field_described", `${describe(e)} has ${describe(help[0])} nearby but no aria-describedby`);
    }
    if (e.attrs["aria-invalid"] === "true" && !("aria-errormessage" in e.attrs) && !("aria-describedby" in e.attrs)) {
      add("aria_invalid_linked", `aria-invalid on ${describe(e)} links no message`);
    }
    if ((e.attrs["data-state"] === "error" || /__error\b/.test(e.attrs.class ?? "")) && !els.some((x, j) => (j === i || within(els, j, i) || within(els, i, j)) && ("aria-live" in x.attrs || x.attrs.role === "alert" || x.attrs.role === "status"))) {
      add("aria_announce_late", `${describe(e)} shows an error outside a live region`);
    }
    if (e.attrs["aria-hidden"] === "true") {
      const inner = els.find((x, j) => j !== i && within(els, i, j) && isFocusable(x));
      if (inner) add("aria_hidden_unfocusable", `${describe(inner)} is focusable inside aria-hidden ${describe(e)}`);
    }
    const role = e.attrs.role;
    const dup = (role === "button" && e.tag === "button") || (role === "link" && e.tag === "a") || (role === "checkbox" && e.tag === "input") || (role === "heading" && /^h[1-6]$/.test(e.tag));
    const patch = (role === "button" && e.tag !== "button" && e.tag !== "input") || (role === "link" && e.tag !== "a") || (role === "checkbox" && e.tag !== "input");
    if (dup) add("aria_native_first", `role=${role} repeats native <${e.tag}>`);
    else if (patch) add("aria_native_first", `role=${role} on <${e.tag}>: use the native element`);
  });
  return { findings, counts };
}

// ---------------------------------------------------------------------------------------------------------------
// The census

const walk = (d, ext) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p, ext) : f.endsWith(ext) ? [p] : [];
});

/**
 * The census over an Index ({ families, owners }), the component CSS ({ file: text }), the state catalog and the
 * facet-signal rules. Pure: the CLI and the tests feed it.
 */
export function stateCensus({ index, css, states, rules }) {
  const aliases = stateAliasMap(states);
  const owner = new Map(Object.entries(index.owners ?? {}));
  for (const f of index.families) {
    const r = f.classes?.[0];
    if (r && !owner.has(bemBlock(r))) owner.set(bemBlock(r), f.id);
  }
  const usedBy = new Map();
  for (const f of index.families) {
    for (const c of [...(f.classes ?? []), ...(f.variants ?? []).flatMap((v) => v.classes ?? [])]) {
      const b = bemBlock(c);
      usedBy.set(b, (usedBy.get(b) ?? new Set()).add(f.id));
    }
  }
  for (const [b, fams] of usedBy) if (!owner.has(b) && fams.size === 1) owner.set(b, [...fams][0]);

  const acc = new Map();
  const put = (id, key, o) => {
    const k = `${id}\u0000${key}`;
    const a = acc.get(k) ?? { selectors: new Set(), css_files: new Set(), observed: new Set(), markup: null };
    if (o.selector && a.selectors.size < 8) a.selectors.add(o.selector);
    if (o.file) a.css_files.add(o.file);
    a.observed.add(o.observed);
    if (o.markup && !a.markup) a.markup = o.markup;
    acc.set(k, a);
  };
  const unknown = new Map();
  const unplaced = new Map();
  const bump = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);

  let selectorHits = 0;
  const familyFile = new Map();
  for (const [file, text] of Object.entries(css)) {
    for (const sel of cssSelectors(text)) {
      for (const o of selectorStates(sel, aliases, file)) {
        selectorHits++;
        if (!o.state_key) { bump(unknown, `${o.observed} (${file})`); continue; }
        const fam = o.cls ? owner.get(bemBlock(o.cls)) : undefined;
        if (!fam) { bump(unplaced, `${o.cls ?? "(no class)"} (${file})`); continue; }
        put(fam, o.state_key, { selector: sel, file, observed: o.observed });
        if (!familyFile.has(fam) || DATA_STATE_BY_FILE[file]) familyFile.set(fam, file);
      }
    }
  }

  const signals = [];
  const aria = [];
  const ariaCounts = { describedby: 0, errormessage: 0, live_regions: 0, menus: 0, menuitems: 0 };
  const statesOf = (id) => new Set([...acc.keys()].filter((k) => k.startsWith(`${id}\u0000`)).map((k) => k.split("\u0000")[1]));
  for (const f of index.families) {
    // markup holds the id of the unit whose Index markup draws the state (Helm reads the markup from the Index).
    const first = f.markup ? f.id : f.variants?.find((v) => v.markup)?.id ?? null;
    put(f.id, "default", { observed: "index", markup: first });
    const famSignals = f.markup ? facetSignals(f.markup, rules, statesOf(f.id)) : [];
    for (const s of famSignals) signals.push({ unit_id: f.id, ...s });
    const famHas = new Map(famSignals.map((s) => [s.facet_key, s.confidence]));
    const seenAria = new Set();
    const scan = (id, markup) => {
      const r = ariaFindings(markup);
      for (const k of Object.keys(ariaCounts)) ariaCounts[k] += r.counts[k];
      for (const x of r.findings) {
        const k = `${x.rule_key}\u0000${x.evidence}`;
        if (seenAria.has(k)) continue;
        seenAria.add(k);
        aria.push({ unit_id: id, ...x });
      }
    };
    if (f.markup) scan(f.id, f.markup);
    for (const v of f.variants ?? []) {
      if (!v.markup) continue;
      for (const o of markupStates(v.markup, aliases, familyFile.get(f.id))) {
        if (!o.state_key) { bump(unknown, `${o.observed} (${v.id} markup)`); continue; }
        if (o.state_key !== "default") put(v.id, o.state_key, { observed: o.observed, markup: v.id });
      }
      put(v.id, "default", { observed: "index", markup: v.id });
      for (const s of facetSignals(v.markup, rules, new Set([...statesOf(f.id), ...statesOf(v.id)]))) {
        if ((famHas.get(s.facet_key) ?? -1) >= s.confidence) continue;
        signals.push({ unit_id: v.id, ...s });
      }
      scan(v.id, v.markup);
    }
  }

  const rows = [...acc].map(([k, a]) => {
    const [unit_id, state_key] = k.split("\u0000");
    return { unit_id, state_key, selectors: [...a.selectors], css_files: [...a.css_files].sort(), observed: [...a.observed].sort(), markup_from: a.markup };
  }).sort((a, b) => a.unit_id.localeCompare(b.unit_id) || a.state_key.localeCompare(b.state_key));
  const list = (m) => [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([what, count]) => ({ what, count }));
  const groupOf = new Map(states.map((s) => [s.key, s.group_key]));
  const byGroup = {};
  for (const r of rows) byGroup[groupOf.get(r.state_key) ?? "unknown"] = (byGroup[groupOf.get(r.state_key) ?? "unknown"] ?? 0) + 1;
  return {
    counts: { css_files: Object.keys(css).length, state_selectors: selectorHits, rows: rows.length, units: new Set(rows.map((r) => r.unit_id)).size, by_group: byGroup, aria: ariaCounts },
    rows, unknown: list(unknown), unplaced: list(unplaced), facet_signals: signals, aria_findings: aria,
  };
}

/** The census as text: one line per row, signal and finding, so a rerun's diff shows what changed. */
export function censusText(census) {
  const lines = ["{"];
  const keys = Object.keys(census);
  keys.forEach((k, i) => {
    const v = census[k];
    const end = i === keys.length - 1 ? "" : ",";
    if (Array.isArray(v)) lines.push(`${JSON.stringify(k)}: [`, v.map((x) => JSON.stringify(x)).join(",\n"), `]${end}`);
    else lines.push(`${JSON.stringify(k)}: ${JSON.stringify(v)}${end}`);
  });
  lines.push("}");
  return lines.join("\n") + "\n";
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const riig = JSON.parse(readFileSync(join(root, "data/riig-rules.json"), "utf8"));
  if (!riig.states?.length) {
    console.error("state-census: data/riig-rules.json has no states; run scripts/export-riig.mjs with Helm reachable");
    process.exit(1);
  }
  const index = JSON.parse(readFileSync(join(root, "dist/full/index.json"), "utf8"));
  const cssDir = join(root, "src/components");
  const css = Object.fromEntries(walk(cssDir, ".css").sort().map((p) => [relative(cssDir, p), readFileSync(p, "utf8")]));
  const rules = signalRulesOf(riig);
  const census = stateCensus({ index, css, states: riig.states, rules });
  const out = join(root, "data/state-census.json");
  const text = censusText({ note: "Every state the Firehorse CSS and Index markup express, mapped to the catalog in Helm, with each unit's facet signals and ARIA findings. A row's markup_from is the unit whose Index markup draws it. Written by scripts/state-census.mjs; Helm loads it (scripts/state-census.mts). Do not edit.", ...census });
  const same = existsSync(out) && readFileSync(out, "utf8") === text;
  if (process.argv.includes("--check")) {
    if (!same) { console.error("state-census: data/state-census.json is out of date; run node scripts/state-census.mjs"); process.exit(1); }
  } else if (!same) writeFileSync(out, text);
  const c = census.counts;
  console.log(`state-census: ${c.css_files} css files, ${c.state_selectors} state selectors, ${c.rows} rows on ${c.units} units; by group ${Object.entries(c.by_group).map(([g, n]) => `${g} ${n}`).join(", ")}`);
  console.log(`state-census: ${census.unknown.length} unknown values, ${census.unplaced.length} unplaced classes, ${census.facet_signals.length} facet signals, ${census.aria_findings.length} ARIA findings (menus ${c.aria.menus}, menu items ${c.aria.menuitems}, describedby ${c.aria.describedby}, errormessage ${c.aria.errormessage}, live regions ${c.aria.live_regions})`);
}
