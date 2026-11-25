#!/usr/bin/env node
/**
 * Class conformance (idea #220, semantic facets T5): every public Firehorse page uses Firehorse classes only.
 *
 * The scan reads the built site (site/dist) and lists every class on a live page that is not a Firehorse class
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
 * The build gate class-conformance (firehorse.build_gates, migration 525) is a break per finding; it reports
 * until Helm sets it to fail. scripts/lint-site.mjs runs the scan on the built site; Helm › Firehorse ›
 * Conformance loads site/dist/conformance.json into firehorse.conformance_findings, where the queue is decided.
 *
 *   node scripts/conformance.mjs [dir] [--json] [--write]   (dir defaults to site/dist; --write saves site/dist/conformance.json)
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { COLLECTION_FACET, bandOf, hasFacet, levelOf, loadMatchData, matchComponents } from "./match.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export const GATE_KEY = "class-conformance";
export const STATUS_OF_BAND = { strong: "assigned", fair: "provisional", weak: "queued" };

const round = (n) => Math.round(n * 1000) / 1000;

// ---------------------------------------------------------------------------
// Firehorse classes
// ---------------------------------------------------------------------------

/** Every class a stylesheet's selectors name. */
export const classesOfCss = (css) =>
  new Set([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]).filter((c) => !/^\d/.test(c)));

/** The Firehorse class set of a build: the full CSS (held families too), icons and themes. */
export function firehorseClasses(base = root) {
  const files = ["dist/full/firehorse.css", "dist/firehorse.css", "dist/icons.css", "dist/themes.css"].map((f) => join(base, f)).filter(existsSync);
  const out = new Set();
  for (const f of files) for (const c of classesOfCss(readFileSync(f, "utf8"))) out.add(c);
  return out;
}

// ---------------------------------------------------------------------------
// Pages and elements
// ---------------------------------------------------------------------------

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const SKIP = new Set(["script", "style"]);
const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const attr = (s, name) => new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(s)?.slice(1).find((v) => v != null) ?? null;

/** Facets a tag or role says about its element (rig_facets keys). */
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
 * Every element with a class in one page's HTML: { tag, classes, selector, facets }. Script and style bodies
 * are skipped; the selector is the element (by the class asked for) under its two nearest ancestors.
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
      out.push({ tag, classes, path: stack.slice(-2).map(step), facets: [...new Set([...el.own, ...inherited])] });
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

/** The nearest unit for one class on one element: { unit, name, unit_class, confidence, band, status, explain }. */
export function propose(data, units, fhClasses, cls, facets, cache) {
  const parsed = parseClass(cls);
  let best = null;
  for (const u of units) {
    const n = nameScore(parsed, u, fhClasses);
    if (!n.score) continue;
    const c = contextScore(data, u, facets, cache);
    const confidence = round(n.score * c.score);
    if (!best || confidence > best.confidence || (confidence === best.confidence && (u.order ?? 0) < (best.order ?? 0))) {
      best = { unit: u.id, name: u.name, unit_class: n.unitClass, confidence, order: u.order ?? 0,
        explain: { name: n.why, name_score: n.score, context: facets, context_matched: c.matched, context_score: c.score, via: c.via } };
    }
  }
  if (!best) return { unit: null, name: null, unit_class: null, confidence: 0, band: "weak", status: "queued", explain: { name: "no Firehorse unit shares a word", name_score: 0, context: facets, context_matched: [], context_score: 0, via: "none" } };
  const { order, ...rest } = best;
  const band = bandOf(best.confidence);
  return { ...rest, band, status: STATUS_OF_BAND[band] };
}

// ---------------------------------------------------------------------------
// The scan
// ---------------------------------------------------------------------------

// Dot directories are other builds (test/release.test.mjs writes the --all site to site/dist/.release-all).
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

/**
 * Scan pages ([{ path, html }], in path order): one finding per non-Firehorse class across the site, since the
 * site chrome repeats a class on every page. page and selector are where its best proposal was found (the first
 * such page); pages counts the pages it is on, occurrences the elements.
 */
export function scanPages(pages, { data, index, fhClasses }) {
  const units = unitsOf(data, index, fhClasses);
  const cache = new Map();
  const memo = new Map();
  const byClass = new Map();
  for (const { path, html } of pages) {
    for (const e of elementsOf(html)) {
      for (const cls of e.classes) {
        if (fhClasses.has(cls)) continue;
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
  }
  return [...byClass.values()].map((f) => ({ ...f, pages: f.pages.size })).sort((a, b) => a.class.localeCompare(b.class));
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
export async function scanSite(dir = join(root, "site/dist"), { base = root } = {}) {
  const gates = JSON.parse(readFileSync(join(base, "site/gates.json"), "utf8"));
  const data = loadMatchData({ gates: join(base, "site/gates.json"), rig: join(base, "site/rig-rules.json") });
  const { readIndex } = await import("./specimen.mjs");
  const index = readIndex();
  const fhClasses = firehorseClasses(base);
  const pages = walk(dir).map((file) => ({ path: pathOfFile(dir, file), file })).filter((p) => isPublic(p.path, gates))
    .sort((a, b) => a.path.localeCompare(b.path)).map((p) => ({ path: p.path, html: readFileSync(p.file, "utf8") }));
  const findings = scanPages(pages, { data, index, fhClasses });
  const gate = (gates.gates ?? []).find((g) => g.key === GATE_KEY);
  return { gate: { key: GATE_KEY, fails_build: gate ? gate.fails_build === true : false, in_helm: !!gate }, scanned: pages.length, firehorse_classes: fhClasses.size, summary: summarize(findings), findings };
}

/** The report written next to the pages it describes (site/dist/conformance.json, build output, not committed). */
export const reportOf = (scan) => ({
  note: "Classes on the public Firehorse pages that are not Firehorse classes, each with the nearest Firehorse unit (scripts/conformance.mjs, the T2 matcher). Helm › Firehorse › Conformance loads it into firehorse.conformance_findings. Do not edit.",
  ...scan,
});

/** One line per band, as the build prints it. */
export function scanLines(scan) {
  const s = scan.summary;
  return [
    `${s.findings} non-Firehorse classes on ${scan.scanned} public pages (${s.occurrences} elements; the widest is on ${s.widest} pages)`,
    `assigned ${s.status.assigned} (90 and above), provisional ${s.status.provisional} (80 to 90), queued ${s.status.queued} (below 80)`,
  ];
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const dirArg = args.find((a) => !a.startsWith("--"));
  const dir = dirArg ? resolve(dirArg) : join(root, "site/dist");
  if (!existsSync(dir)) { console.error(`conformance: no ${relative(root, dir)} (run npm run site)`); process.exit(1); }
  const scan = await scanSite(dir);
  if (args.includes("--write")) writeFileSync(join(dir, "conformance.json"), JSON.stringify(reportOf(scan), null, 1) + "\n");
  if (args.includes("--json")) console.log(JSON.stringify(reportOf(scan), null, 2));
  else for (const l of scanLines(scan)) console.log(`conformance: ${l}`);
}
