#!/usr/bin/env node
/**
 * Class conformance (idea #220, semantic facets T5): every public Firehorse page uses Firehorse classes only.
 *
 * The scan reads the built site (../../apps/site/dist) and lists every class on a live page that is not a Firehorse class
 * (one the Firehorse CSS defines: dist/full/firehorse.css, dist/icons.css, dist/themes.css). For each it proposes
 * the nearest Firehorse unit (a live family) with a confidence, using the T2 matcher (scripts/match.mjs) on the
 * element's context facets:
 *
 *   name        how close the class is to a family by name, 0 to 1:
 *                 1     its Firehorse counterpart exists (site-table → fh-table, site-table__row → fh-table__row)
 *                 else  jaccard of the class's block words (prefix dropped) with the family's block or name words,
 *                       × 0.9 when the class names an element or modifier the family does not have
 *   context     the T2 matcher asked for the family's own semantic type with the element's facets as optional
 *               context (so it is the matcher's 0.85 + 0.15 × matched / asked, 1 when the element says nothing).
 *               A family the matcher never ranks (layout, settings, templates) gets the same formula on its facets.
 *   confidence  = round(name × context, 3), banded as T2 bands it:
 *                 strong 0.90 and above → assigned (automatically)
 *                 fair   0.80 to 0.90   → provisional (assigned, for review)
 *                 weak   below 0.80     → queued (for a human)
 *
 * Context facets come from the element's tag and role and from its nearest nav, form, dialog and collection
 * ancestors (CONTEXT_OF_TAG, CONTEXT_OF_ROLE). One finding per page and class: the first selector, how often it
 * occurs and the best proposal across its occurrences.
 *
 * The inventory (site audit A1, idea #221) puts every class on a public page in one group: firehorse (the public
 * CSS defines it), held (only the full CSS does: a held family leaking onto a public page) or other (a finding).
 * Findings are grouped into blocks (blocksOf: a short prefix, or a BEM block and the blocks that extend it on the
 * same elements; a plural joins its singular), each with the top three proposals of its classes; and every page has its counts per group.
 *
 * The build gate class-conformance (firehorse.build_gates, migration 525) is a break per finding; it reports
 * until Helm sets it to fail. scripts/lint-site.mjs runs the scan on the built site; Helm › Firehorse ›
 * Conformance loads ../../apps/site/dist/conformance.json into firehorse.conformance_findings, where the queue is decided.
 *
 *   node scripts/conformance.mjs [dir] [--json] [--write]   (dir defaults to site/dist; --write saves ../../apps/site/dist/conformance.json)
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { COLLECTION_FACET, bandOf, hasFacet, levelOf, loadMatchData, matchComponents } from "./match.mjs";

import { root } from "./package-root.mjs";

export const GATE_KEY = "class-conformance";
export const STATUS_OF_BAND = { strong: "assigned", fair: "provisional", weak: "queued" };

const round = (n) => Math.round(n * 1000) / 1000;

// ---------------------------------------------------------------------------
// Firehorse classes
// ---------------------------------------------------------------------------

/** Every class a stylesheet's selectors name. */
export const classesOfCss = (css) =>
  new Set([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]).filter((c) => !/^\d/.test(c)));

const cssClasses = (base, files) => {
  const out = new Set();
  for (const f of files.map((f) => join(base, f)).filter(existsSync)) for (const c of classesOfCss(readFileSync(f, "utf8"))) out.add(c);
  return out;
};

/** The Firehorse class set of a build: the full CSS (held families too), icons and themes. */
export const firehorseClasses = (base = root) => cssClasses(base, ["dist/full/firehorse.css", "dist/firehorse.css", "dist/icons.css", "dist/themes.css"]);

/**
 * The class groups of a build (site audit A1, idea #221): public, the classes the public CSS defines (dist/firehorse.css,
 * icons, themes); held, the classes only the full CSS defines (a held family's, so one on a public page is a leak).
 */
export function classGroups(base = root) {
  const pub = cssClasses(base, ["dist/firehorse.css", "dist/icons.css", "dist/themes.css"]);
  const held = new Set([...cssClasses(base, ["dist/full/firehorse.css"])].filter((c) => !pub.has(c)));
  return { public: pub, held };
}

/** The three groups a class on a public page falls in. */
export const GROUPS = ["firehorse", "held", "other"];
export const groupOf = (cls, groups) => (groups.public.has(cls) ? "firehorse" : groups.held.has(cls) ? "held" : "other");

// ---------------------------------------------------------------------------
// Pages and elements
// ---------------------------------------------------------------------------

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const SKIP = new Set(["script", "style"]);
const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const attr = (s, name) => new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(s)?.slice(1).find((v) => v != null) ?? null;

/** Facets a tag or role says about its element (riig_facets keys). */
export const CONTEXT_OF_TAG = {
  table: ["composites.kind.collection"], ul: ["composites.kind.collection"], ol: ["composites.kind.collection"], dl: ["composites.kind.collection"],
  form: ["composites.kind.form"], fieldset: ["composites.kind.form"], label: ["composites.a11y.label", "composites.kind.form"],
  input: ["segments.kind.control", "segments.surface.interactive"], select: ["segments.kind.control", "segments.surface.interactive"],
  textarea: ["segments.kind.control", "segments.surface.interactive"], button: ["segments.kind.control", "segments.surface.interactive"],
  a: ["segments.surface.interactive"], summary: ["segments.surface.interactive"],
  nav: ["structures.kind.nav"], dialog: ["components.kind.overlay"],
  output: ["components.kind.feedback", "components.a11y.status"], progress: ["components.kind.feedback"], meter: ["components.kind.feedback"],
  header: ["templates.kind.chrome", "templates.a11y.landmark"], footer: ["templates.kind.chrome", "templates.a11y.landmark"],
  main: ["templates.a11y.landmark"], aside: ["templates.kind.chrome", "templates.a11y.landmark"],
  article: ["composites.kind.content", "structures.surface.reading"], section: ["composites.kind.content"],
  p: ["composites.kind.content", "structures.surface.reading"], blockquote: ["composites.kind.content", "structures.surface.reading"],
  h1: ["composites.kind.content"], h2: ["composites.kind.content"], h3: ["composites.kind.content"], h4: ["composites.kind.content"],
  img: ["components.value.media"], picture: ["components.value.media"], video: ["components.value.media"], audio: ["components.value.media"],
  svg: ["components.value.media"], figure: ["components.value.media"], canvas: ["components.value.media"],
  time: ["components.value.temporal"], code: ["components.value.identifier"], kbd: ["components.value.identifier"], address: ["components.value.address"],
};
export const CONTEXT_OF_ROLE = {
  list: ["composites.kind.collection"], listbox: ["composites.kind.collection", "segments.kind.control"], grid: ["composites.kind.collection"],
  table: ["composites.kind.collection"], tablist: ["composites.kind.collection", "segments.kind.control"], tree: ["composites.kind.collection"],
  menu: ["components.kind.overlay", "composites.kind.collection"], button: ["segments.kind.control", "segments.surface.interactive"],
  checkbox: ["segments.kind.control", "segments.surface.interactive"], switch: ["segments.kind.control", "segments.surface.interactive"],
  tab: ["segments.kind.control", "segments.surface.interactive"], slider: ["segments.kind.control", "segments.surface.interactive"],
  dialog: ["components.kind.overlay"], alertdialog: ["components.kind.overlay"], tooltip: ["components.kind.overlay"],
  status: ["components.kind.feedback", "components.a11y.status"], alert: ["components.kind.feedback", "components.a11y.status"],
  progressbar: ["components.kind.feedback"], navigation: ["structures.kind.nav"], img: ["components.value.media"],
  banner: ["templates.kind.chrome", "templates.a11y.landmark"], contentinfo: ["templates.kind.chrome", "templates.a11y.landmark"],
};
// What an element inherits from its ancestors: the kind of the nearest nav, form, overlay and collection around it.
const INHERITED = ["structures.kind.nav", "composites.kind.form", "components.kind.overlay", "composites.kind.collection"];

const ownFacets = (tag, role) => [...(CONTEXT_OF_TAG[tag] ?? []), ...(CONTEXT_OF_ROLE[role] ?? [])];
const step = (e) => (e.id ? `${e.tag}#${e.id}` : e.classes.length ? `${e.tag}.${e.classes[0]}` : e.tag);

/**
 * Every element with a class in one page's HTML: { tag, classes, path, facets, ancestry }. Script and style bodies
 * are skipped; path is the element's two nearest ancestors (for the selector), ancestry every ancestor's classes.
 */
export function elementsOf(html) {
  const out = [];
  const stack = [];
  TAG.lastIndex = 0;
  for (let m; (m = TAG.exec(html)); ) {
    if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const at = stack.map((e) => e.tag).lastIndexOf(tag);
      if (at >= 0) stack.length = at;
      continue;
    }
    const classes = (attr(m[3], "class") ?? "").split(/\s+/).filter(Boolean);
    const role = (attr(m[3], "role") ?? "").toLowerCase();
    const el = { tag, id: attr(m[3], "id"), classes, own: ownFacets(tag, role) };
    if (classes.length) {
      const inherited = INHERITED.filter((f) => stack.some((a) => a.own.includes(f)));
      out.push({ tag, classes, path: stack.slice(-2).map(step), facets: [...new Set([...el.own, ...inherited])], ancestry: stack.flatMap((a) => a.classes) });
    }
    if (SKIP.has(tag)) {
      const close = html.toLowerCase().indexOf(`</${tag}`, TAG.lastIndex);
      TAG.lastIndex = close < 0 ? html.length : close;
      continue;
    }
    if (!VOID.has(tag) && !m[3].trimEnd().endsWith("/")) stack.push(el);
  }
  return out;
}

const selectorOf = (e, cls) => [...e.path, `${e.tag}.${cls}`].join(" > ");

// ---------------------------------------------------------------------------
// Proposals
// ---------------------------------------------------------------------------

const SYNONYMS = { btn: "button", img: "image", pic: "image", col: "column", cols: "column", hdr: "header", msg: "message", nav: "nav", navigation: "nav", tbl: "table" };
const word = (w) => {
  const s = w.toLowerCase();
  const syn = SYNONYMS[s] ?? s;
  return syn.length > 3 && syn.endsWith("s") && !syn.endsWith("ss") ? syn.slice(0, -1) : syn;
};
const STOP = new Set(["a", "an", "and", "the", "in", "of", "on", "to", "for", "by", "with", "or"]);
const words = (s) => s.split(/[^a-zA-Z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w.toLowerCase())).map(word);

/** A class as block words (its prefix dropped), its element and its modifier: site-hero__cta--big. */
export function parseClass(cls) {
  const [blockAndElement, modifier = null] = cls.split("--");
  const [block, element = null] = blockAndElement.split("__");
  const parts = block.split("-").filter(Boolean);
  const prefix = parts.length > 1 ? parts[0] : null;
  return { prefix, block, blockWords: (prefix ? parts.slice(1) : parts).map(word), element, modifier, rest: cls.slice(prefix ? prefix.length + 1 : 0) };
}

const jaccard = (a, b) => {
  const A = new Set(a);
  const B = new Set(b);
  const shared = [...A].filter((x) => B.has(x)).length;
  return shared ? shared / new Set([...A, ...B]).size : 0;
};

/**
 * The units a class can be proposed as: each live family with its Firehorse block classes (Index owners, and the
 * fh-* blocks its demo uses first) and its name.
 */
export function unitsOf(data, index, fhClasses) {
  const blocks = new Map(Object.entries(index?.owners ?? {}));
  // A block the Index does not own belongs to the owned block it extends (fh-account-card to fh-account's family).
  const owned = [...blocks.keys()].sort((a, b) => b.length - a.length);
  for (const c of fhClasses) {
    if (!c.startsWith("fh-") || c.includes("__") || c.includes("--") || blocks.has(c)) continue;
    const parent = owned.find((o) => c.startsWith(`${o}-`));
    if (parent) blocks.set(c, blocks.get(parent));
  }
  const byId = new Map();
  for (const c of data.components) {
    if (c.kind && c.kind !== "family") continue;
    if (c.status && c.status !== "live") continue;
    byId.set(c.id, { ...c, blocks: [], nameWords: words(c.name) });
  }
  for (const [block, id] of blocks) byId.get(id)?.blocks.push({ block, words: block.replace(/^fh-/, "").split("-").map(word) });
  return [...byId.values()];
}

/** How close a class is to a unit by name: { score, unitClass, why }. */
export function nameScore(parsed, unit, fhClasses) {
  const counterpart = `fh-${parsed.rest}`;
  const own = unit.blocks.find((b) => counterpart === b.block || counterpart.startsWith(`${b.block}__`) || counterpart.startsWith(`${b.block}--`));
  if (own && fhClasses.has(counterpart)) return { score: 1, unitClass: counterpart, why: `${counterpart} exists` };
  let best = { score: 0, unitClass: unit.blocks[0]?.block ?? null, why: "no shared words" };
  for (const b of unit.blocks) {
    const s = jaccard(parsed.blockWords, b.words);
    if (s > best.score) best = { score: s, unitClass: b.block, why: `block words ${parsed.blockWords.join("-")} ~ ${b.block}` };
  }
  const byName = jaccard(parsed.blockWords, unit.nameWords);
  if (byName > best.score) best = { score: byName, unitClass: unit.blocks[0]?.block ?? null, why: `block words ${parsed.blockWords.join("-")} ~ name ${unit.name}` };
  if (best.score && (parsed.element || parsed.modifier)) {
    const tail = `${parsed.element ? `__${parsed.element}` : ""}${parsed.modifier ? `--${parsed.modifier}` : ""}`;
    if (best.unitClass && fhClasses.has(`${best.unitClass}${tail}`)) best = { ...best, unitClass: `${best.unitClass}${tail}` };
    else best = { ...best, score: best.score * 0.9, why: `${best.why}; ${tail} is not a Firehorse part` };
  }
  return { ...best, score: round(best.score) };
}

/** The element's context, scored for a unit by the T2 matcher (cached per unit and context). */
export function contextScore(data, unit, facets, cache = new Map()) {
  const key = `${unit.id}|${facets.join(",")}`;
  if (cache.has(key)) return cache.get(key);
  const own = [...new Set([...(unit.facets ?? []), ...(data.layerDefaults[levelOf(unit.layer)] ?? [])])];
  let out = null;
  if (unit.semantic_type_key) {
    const many = hasFacet(own, COLLECTION_FACET);
    const r = matchComponents(data, { semanticType: unit.semantic_type_key, context: { facets }, many });
    const m = r.matches.find((x) => x.id === unit.id);
    if (m) out = { score: m.confidence, matched: m.explain.optional_matched, via: "matcher" };
  }
  if (!out) {
    const hit = facets.filter((f) => hasFacet(own, f));
    out = { score: round(facets.length ? 0.85 + (0.15 * hit.length) / facets.length : 1), matched: hit, via: "facets" };
  }
  cache.set(key, out);
  return out;
}

/**
 * The nearest unit for one class on one element: { unit, name, unit_class, confidence, band, status, explain,
 * candidates }. candidates are the three best units, best first (a block's proposals are drawn from them).
 */
export function propose(data, units, fhClasses, cls, facets, cache) {
  const parsed = parseClass(cls);
  const scored = [];
  for (const u of units) {
    const n = nameScore(parsed, u, fhClasses);
    if (!n.score) continue;
    const c = contextScore(data, u, facets, cache);
    scored.push({ unit: u.id, name: u.name, unit_class: n.unitClass, confidence: round(n.score * c.score), order: u.order ?? 0,
      explain: { name: n.why, name_score: n.score, context: facets, context_matched: c.matched, context_score: c.score, via: c.via } });
  }
  scored.sort((a, b) => b.confidence - a.confidence || a.order - b.order);
  const candidates = scored.slice(0, 3).map(({ unit, name, unit_class, confidence }) => ({ unit, name, unit_class, confidence }));
  const best = scored[0];
  if (!best) return { unit: null, name: null, unit_class: null, confidence: 0, band: "weak", status: "queued", explain: { name: "no Firehorse unit shares a word", name_score: 0, context: facets, context_matched: [], context_score: 0, via: "none" }, candidates };
  const { order, ...rest } = best;
  const band = bandOf(best.confidence);
  return { ...rest, band, status: STATUS_OF_BAND[band], candidates };
}

// ---------------------------------------------------------------------------
// The scan
// ---------------------------------------------------------------------------

// Dot directories are other builds (test/release.test.mjs writes the --all site to ../../apps/site/dist/.release-all).
const walk = (d) => readdirSync(d).filter((f) => !f.startsWith(".")).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : f.endsWith(".html") ? [p] : [];
});

/** A built file's site path: index.html → /, data/index.html → /data/, artifact.html → /artifact.html. */
export const pathOfFile = (dir, file) => "/" + relative(dir, file).split(sep).join("/").replace(/(^|\/)index\.html$/, "$1");

/** Whether a page is public: not held or draft in Helm (gates.json pages), and not its 404 page. */
export function isPublic(path, gates) {
  const status = new Map((gates?.pages ?? []).map((p) => [p.path, p.status]));
  const own = status.get(path) ?? [...status.keys()].filter((p) => p.endsWith("/") && path.startsWith(p)).sort((a, b) => b.length - a.length).map((p) => status.get(p))[0];
  return (own ?? "live") === "live" && path !== "/404.html";
}

// ---------------------------------------------------------------------------
// Blocks (site audit A1, idea #221): non-Firehorse classes that belong together, so they are decided together
// ---------------------------------------------------------------------------

/** A class's BEM block, its last word singular: site-steps__item--on → site-step. */
export const bemOf = (cls) => cls.split("--")[0].split("__")[0].replace(/([^-]{3,}[^s-])s$/, "$1");
const prefixOf = (block) => (block.includes("-") ? block.slice(0, block.indexOf("-")) : block);
/** A short prefix (three letters or fewer, not fh) is a page's own namespace: wr-head, wr-step and wr-steps are block wr. */
export const isShortPrefix = (prefix) => prefix.length <= 3 && prefix !== "fh";

/**
 * The block of every non-Firehorse class: [[class, block key]]. A class with a short prefix belongs to its prefix
 * (wr-head → wr). Any other class belongs to its BEM block (site-table__row → site-table), and a block joins the
 * block its name extends when the two sit on the same element or the longer one sits inside the shorter one
 * (site-drawer-rich on or inside site-drawer → site-drawer). A block's key is its shortest member.
 */
export function blocksOf(pages, isOther) {
  const parent = new Map();
  const find = (b) => { while (parent.get(b) !== b) b = parent.get(b); return b; };
  const add = (b) => { if (!parent.has(b)) parent.set(b, b); };
  const union = (a, b) => {
    const [x, y] = [find(a), find(b)];
    if (x === y) return;
    const [root, child] = x.length < y.length || (x.length === y.length && x < y) ? [x, y] : [y, x];
    parent.set(child, root);
  };
  const keyOf = (cls) => { const b = bemOf(cls); const p = prefixOf(b); return isShortPrefix(p) ? p : b; };
  const classes = new Set();
  for (const els of pages) {
    for (const e of els) {
      const own = e.classes.filter(isOther);
      if (!own.length) continue;
      const near = new Set([...e.classes, ...e.ancestry].filter(isOther).map(keyOf));
      for (const cls of own) {
        classes.add(cls);
        const key = keyOf(cls);
        add(key);
        if (isShortPrefix(prefixOf(key))) continue;
        const parts = key.split("-");
        for (let i = 2; i < parts.length; i++) {
          const shorter = parts.slice(0, i).join("-");
          if (near.has(shorter)) { add(shorter); union(key, shorter); }
        }
      }
    }
  }
  // The key a person reads: the prefix, else the shortest block name the classes really use (site-tabs, not site-tab).
  const name = new Map();
  for (const c of classes) {
    const root = find(keyOf(c));
    const raw = isShortPrefix(prefixOf(root)) ? root : c.split("--")[0].split("__")[0];
    const cur = name.get(root);
    if (!cur || raw.length < cur.length || (raw.length === cur.length && raw < cur)) name.set(root, raw);
  }
  return [...classes].sort().map((c) => [c, name.get(find(keyOf(c)))]);
}

/** A block's proposals: the units its classes' candidates name, by best confidence then by how many classes name it. */
export function blockProposals(findings, n = 3) {
  const by = new Map();
  for (const f of findings) {
    for (const c of f.candidates ?? []) {
      const p = by.get(c.unit) ?? { unit: c.unit, name: c.name, unit_class: c.unit_class, confidence: 0, classes: 0 };
      p.classes++;
      if (c.confidence > p.confidence) Object.assign(p, { confidence: c.confidence, unit_class: c.unit_class });
      by.set(c.unit, p);
    }
  }
  return [...by.values()].sort((a, b) => b.confidence - a.confidence || b.classes - a.classes || a.unit.localeCompare(b.unit)).slice(0, n)
    .map((p) => ({ ...p, band: bandOf(p.confidence) }));
}

// ---------------------------------------------------------------------------
// The audit of a set of pages
// ---------------------------------------------------------------------------

/**
 * Audit pages ([{ path, html }], in path order), every class on them:
 *   findings  one per non-Firehorse class across the site, since the site chrome repeats a class on every page.
 *             page and selector are where its best proposal was found (the first such page); pages counts the
 *             pages it is on, occurrences the elements; block is its block key.
 *   classes   one per class in any group (firehorse, held, other) with its block, pages and elements
 *   pages     one per page: elements and distinct classes in each group
 *   blocks    one per block of non-Firehorse classes: its classes, pages, elements and the top three proposals
 * groups.public and groups.held split the Firehorse classes (classGroups); with no groups every Firehorse class is public.
 */
export function auditPages(pages, { data, index, fhClasses, groups = { public: fhClasses, held: new Set() } }) {
  const units = unitsOf(data, index, fhClasses);
  const cache = new Map();
  const memo = new Map();
  const byClass = new Map();
  const inventory = new Map();
  const perPage = [];
  const parsed = [];
  for (const { path, html } of pages) {
    const els = elementsOf(html);
    parsed.push(els);
    const counts = Object.fromEntries(GROUPS.map((g) => [g, { elements: 0, classes: new Set() }]));
    for (const e of els) {
      const seen = new Set();
      for (const cls of e.classes) {
        // A class of the full CSS that the public CSS lacks is held, whatever groups says.
        const group = groups.public.has(cls) ? "firehorse" : fhClasses.has(cls) || groups.held.has(cls) ? "held" : "other";
        if (!seen.has(group)) { seen.add(group); counts[group].elements++; }
        counts[group].classes.add(cls);
        const inv = inventory.get(cls) ?? { class: cls, group, page: path, pages: new Set(), occurrences: 0 };
        inv.pages.add(path);
        inv.occurrences++;
        inventory.set(cls, inv);
        if (group !== "other") continue;
        const key = `${cls}|${e.facets.join(",")}`;
        if (!memo.has(key)) memo.set(key, propose(data, units, fhClasses, cls, e.facets, cache));
        const p = memo.get(key);
        const f = byClass.get(cls);
        if (!f) byClass.set(cls, { page: path, selector: selectorOf(e, cls), class: cls, pages: new Set([path]), occurrences: 1, ...p });
        else {
          f.occurrences++;
          f.pages.add(path);
          if (p.confidence > f.confidence) Object.assign(f, p, { page: path, selector: selectorOf(e, cls) });
        }
      }
    }
    perPage.push({ path, ...Object.fromEntries(GROUPS.flatMap((g) => [[`${g}_elements`, counts[g].elements], [`${g}_classes`, counts[g].classes.size]])) });
  }
  const blockOfClass = new Map(blocksOf(parsed, (c) => byClass.has(c)));
  const findings = [...byClass.values()].map((f) => ({ ...f, group: "other", block: blockOfClass.get(f.class), pages: f.pages.size })).sort((a, b) => a.class.localeCompare(b.class));
  const blocks = new Map();
  for (const f of findings) {
    const b = blocks.get(f.block) ?? { key: f.block, classes: [], pages: new Set(), occurrences: 0, findings: [] };
    b.classes.push(f.class);
    b.occurrences += f.occurrences;
    b.findings.push(f);
    for (const p of byClass.get(f.class).pages) b.pages.add(p);
    blocks.set(f.block, b);
  }
  const classes = [...inventory.values()].map((c) => ({ ...c, block: c.group === "other" ? blockOfClass.get(c.class) : bemOf(c.class), pages: c.pages.size }))
    .sort((a, b) => a.class.localeCompare(b.class));
  return {
    findings,
    classes,
    pages: perPage,
    blocks: [...blocks.values()].map(({ findings: fs, ...b }) => ({ ...b, pages: b.pages.size, proposals: blockProposals(fs) }))
      .sort((a, b) => b.classes.length - a.classes.length || b.occurrences - a.occurrences || a.key.localeCompare(b.key)),
  };
}

/** The findings of auditPages alone. */
export const scanPages = (pages, opts) => auditPages(pages, opts).findings;

/** Counts per group: classes, elements and the pages that carry one. */
export function groupSummary(audit) {
  return Object.fromEntries(GROUPS.map((g) => {
    const cs = audit.classes.filter((c) => c.group === g);
    return [g, { classes: cs.length, occurrences: cs.reduce((n, c) => n + c.occurrences, 0), pages: audit.pages.filter((p) => p[`${g}_classes`] > 0).length }];
  }));
}

/** Counts by band and status. */
export function summarize(findings) {
  return {
    findings: findings.length,
    occurrences: findings.reduce((n, f) => n + f.occurrences, 0),
    widest: Math.max(0, ...findings.map((f) => f.pages)),
    bands: Object.fromEntries(["strong", "fair", "weak"].map((b) => [b, findings.filter((f) => f.band === b).length])),
    status: Object.fromEntries(Object.values(STATUS_OF_BAND).map((s) => [s, findings.filter((f) => f.status === s).length])),
  };
}

/** Scan a built site directory with the build's exports. */
export async function scanSite(dir = join(root, "../../apps/site/dist"), { base = root } = {}) {
  const gates = JSON.parse(readFileSync(join(base, "data/gates.json"), "utf8"));
  const data = loadMatchData({ gates: join(base, "data/gates.json"), riig: join(base, "data/riig-rules.json") });
  const { readIndex } = await import("./read-index.mjs");
  const index = readIndex();
  const fhClasses = firehorseClasses(base);
  const groups = classGroups(base);
  const pages = walk(dir).map((file) => ({ path: pathOfFile(dir, file), file })).filter((p) => isPublic(p.path, gates))
    .sort((a, b) => a.path.localeCompare(b.path)).map((p) => ({ path: p.path, html: readFileSync(p.file, "utf8") }));
  const audit = auditPages(pages, { data, index, fhClasses, groups });
  const gate = (gates.gates ?? []).find((g) => g.key === GATE_KEY);
  return {
    gate: { key: GATE_KEY, fails_build: gate ? gate.fails_build === true : false, in_helm: !!gate }, scanned: pages.length, firehorse_classes: fhClasses.size,
    summary: summarize(audit.findings), groups: groupSummary(audit), findings: audit.findings,
    inventory: { classes: audit.classes, pages: audit.pages, blocks: audit.blocks },
  };
}

/** The report written next to the pages it describes (../../apps/site/dist/conformance.json, build output, not committed). */
export const reportOf = (scan) => ({
  note: "Classes on the public Firehorse pages that are not Firehorse classes, each with the nearest Firehorse unit (scripts/conformance.mjs, the T2 matcher), and the inventory of every class by group, page and block. Helm › Firehorse › Conformance loads it into firehorse.conformance_findings, conformance_classes, conformance_pages and conformance_blocks. Do not edit.",
  ...scan,
});

/** One line per band, as the build prints it. */
export function scanLines(scan) {
  const s = scan.summary;
  const g = scan.groups;
  return [
    `${s.findings} non-Firehorse classes on ${scan.scanned} public pages (${s.occurrences} elements; the widest is on ${s.widest} pages)`,
    `assigned ${s.status.assigned} (90 and above), provisional ${s.status.provisional} (80 to 90), queued ${s.status.queued} (below 80)`,
    ...(g ? [`inventory: Firehorse ${g.firehorse.classes} classes, held Firehorse ${g.held.classes} (a leak, on ${g.held.pages} pages), non-Firehorse ${g.other.classes} in ${scan.inventory.blocks.length} blocks`] : []),
  ];
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const dirArg = args.find((a) => !a.startsWith("--"));
  const dir = dirArg ? resolve(dirArg) : join(root, "../../apps/site/dist");
  if (!existsSync(dir)) { console.error(`conformance: no ${relative(root, dir)} (run npm run site)`); process.exit(1); }
  const scan = await scanSite(dir);
  if (args.includes("--write")) writeFileSync(join(dir, "conformance.json"), JSON.stringify(reportOf(scan), null, 1) + "\n");
  if (args.includes("--json")) console.log(JSON.stringify(reportOf(scan), null, 2));
  else for (const l of scanLines(scan)) console.log(`conformance: ${l}`);
}
