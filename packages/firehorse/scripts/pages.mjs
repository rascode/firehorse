// Docs-site pages. Each ../../apps/site/src/pages/**/*.html file is one page:
//   <!--@meta {json}-->   path, order, name, tone, title, description, headline, lede, scripts[], styles[], heroCta (raw HTML under the lede), dockCta (raw HTML: replaces the dock's chips and Next button), dockBadge (raw HTML: replaces the dock pill's section count)
//                         panel: true → the offset panel from [data-fh-panel-start] down, with a tall footer
//                         optional: parent (hub path), hub, chips [[id, label]], labels {id: label}, aliases [old ids → this page]
//   <!--@jsonld-->        the page's JSON-LD <script> (optional)
//   <!--@main-->          everything inside <main>
//   <!--@after-->         page-only dialogs/popovers that live after the footer (optional)
// ../../apps/site/src/parts/layout.html wraps it; {{> name}} pulls in ../../apps/site/src/parts/name.html.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { expandGenerated, summaryCells } from "./developer.mjs";
import { releasePages, dropHeldLinks, chip, elements, cut, previewChip } from "./release.mjs";
import { withFamilies } from "./families.mjs";
import { withSpecimens, categoryGrid, categoryFilters, categoryIndex, redirectsFor, stageMode, readIndex } from "./specimen.mjs";
import { levelsList, LEVEL } from "./levels-keys.mjs";
import { censusOf, resolvePages, tplOfItem } from "./page-resolve.mjs";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pagesDir = join(root, "../../apps/site/src/pages");
const partsDir = join(root, "../../apps/site/src/parts");
// Firehorse Pro (private) sits beside Firehorse in the platform monorepo: packages/firehorse-pro. Its docs pages
// (../../apps/site/src/pages/pro/**) join the site when it is there; the public repo has no Pro, so they are simply left out.
export const proRoot = join(root, "..", "pro");
const proPagesDir = join(proRoot, "site/pages");

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : f.endsWith(".html") ? [p] : [];
});

const parse = (file) => {
  const base = file.startsWith(proPagesDir) ? proPagesDir : pagesDir;
  const src = readFileSync(file, "utf8");
  const block = (name) => {
    const m = src.match(new RegExp(`<!--@${name}-->\\n?([\\s\\S]*?)(?=\\n?<!--@|$)`));
    return m ? m[1].replace(/\n+$/, "") : "";
  };
  const meta = JSON.parse(src.match(/<!--@meta ([\s\S]*?)-->/)[1]);
  const rel = relative(base, file).replace(/\\/g, "/");
  const path = meta.path ?? "/" + rel.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "/");
  const out = path === "/" ? "index.html" : path.replace(/^\//, "") + "index.html";
  return { file, rel, out, path, meta, jsonld: block("jsonld"), main: expandGenerated(block("main")), after: block("after") };
};

/** Every page, in site order (meta.order, then path). */
export const pages = () => [...walk(pagesDir), ...(existsSync(proPagesDir) ? walk(proPagesDir) : [])].map(parse)
  .sort((a, b) => (a.meta.order ?? 0) - (b.meta.order ?? 0) || a.path.localeCompare(b.path));

/** The pages this build shows (release.json): public, held pages out and held demos removed; with --all
 *  (or FH_RELEASE=all) every page, held and draft demos marked. Each page carries .release (its status).
 *  Generated specimen pages (scripts/specimen.mjs) follow their category page; they are not in pages(), so the
 *  Index and the release checks never read them as sources. */
// Category sources (../../apps/site/src/index-sources/composites/**): composite category pages the Index still reads with
// data-fh-source so links to #c-markers land on the family page, not on a held stacks demo. Each public family on
// them gets a generated family page (scripts/families.mjs, withCategoryFamilies).
const sourcesDir = join(root, "../../apps/site/src/index-sources");
const COMPOSITE_CATEGORY_DIRS = new Set(["actions", "content", "navigation", "overlays", "avatars", "sections"]);
/** Composite category pages at their declared paths (e.g. /composites/actions/), published in the site build. */
export const categorySourcePages = () => (existsSync(sourcesDir) ? walk(sourcesDir) : [])
  .map(parse)
  .filter((p) => { const s = p.path.split("/").filter(Boolean); return s[0] === "composites" && COMPOSITE_CATEGORY_DIRS.has(s[1]); });
/** The same pages in allMain, marked data-fh-source so the Index treats in-page anchors as legacy until a family page exists. */
export const indexSources = () => categorySourcePages().map((p) => ({ ...p, source: true }));

export const sitePages = () => withFamilies(withSpecimens(releasePages([...pages(), ...categorySourcePages()])));

/** All pages' <main> content in one document, each wrapped in <div data-fh-page="/path/">, for the generators.
 *  Pass sitePages() for the public set (the agent files); the Index reads every page. */
export const allMain = (list = [...pages(), ...indexSources()]) => list.map((p) => `<div data-fh-page="${p.path}"${p.source ? " data-fh-source" : ""}>\n${p.main}\n</div>`).join("\n");

/** Is an element in an Index-only source (see indexSources)? */
export const inSource = (el) => { for (let e = el; e; e = e.parentNode) if (e.getAttribute?.("data-fh-page")) return e.hasAttribute("data-fh-source"); return false; };

/** The page an element sits on (walks up to its data-fh-page wrapper). */
export const pageOf = (el) => { for (let e = el; e; e = e.parentNode) if (e.getAttribute?.("data-fh-page")) return e.getAttribute("data-fh-page"); return "/"; };

/** A site part. Hand-written links marked data-fh-release-for="/page/" or ="ID" drop out when their target is held. */
export const part = (name) => dropHeldLinks(readFileSync(join(partsDir, `${name}.html`), "utf8").replace(/\n$/, ""));

const escHtml = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const stripTags = (h) => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
/** Text from markup, kept as HTML text (entities stay encoded), safe inside an attribute. */
const textOf = (h) => stripTags(h).replace(/"/g, "&quot;");
const slug = (t) => t.toLowerCase().replace(/&amp;|&/g, "and").replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pad = (n) => String(n).padStart(2, "0");
const idsIn = (h) => [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const counts = (h) => {
  const ids = [...h.matchAll(/data-fh-id="([A-Z]{3}(?:-\d+(?:\.\d+)?)?)"/g)].map((m) => m[1]);
  return { families: ids.filter((i) => !i.includes("-")), variants: ids.filter((i) => i.includes(".")).length };
};

/** Pages that keep the tall head. Home never uses this head. Posts are built by scripts/stable.mjs.
 *  Every other generated head is short, so the first card or demo sits higher. */
const TALL_HEAD = new Set(["/developer/", "/agents/"]);

/** Every demo stage uses the one frame. A source that already set data-stage keeps that value.
 *  stageMode is the specimen rule (inline when every root is an inline tag, otherwise fill). */
export const frameDemoStages = (main) => {
  const stages = elements(main, /class="[^"]*\bsite-demo__stage\b/);
  let out = main;
  for (let i = stages.length - 1; i >= 0; i--) {
    const s = stages[i];
    const cls = (s.open.match(/\sclass="([^"]*)"/) ?? [, ""])[1].split(/\s+/).filter(Boolean);
    const hasFrame = cls.includes("site-stage");
    const stated = s.open.match(/\sdata-stage="/);
    if (hasFrame && stated) continue;
    let open = s.open;
    if (!hasFrame) open = open.replace(/class="([^"]*)"/, (_, c) => `class="${c} site-stage"`);
    if (!stated) {
      const inner = main.slice(s.start + s.open.length, s.end).replace(new RegExp(`</${s.tag}>\\s*$`, "i"), "");
      open = open.replace(/>$/, ` data-stage="${stageMode(inner)}">`);
    }
    out = out.slice(0, s.start) + open + out.slice(s.start + s.open.length);
  }
  return out;
};

/** Give every .site-demo an anchor (id from its heading) so the dock can link to it. */
const anchorDemos = (main) => {
  const taken = new Set(idsIn(main));
  return main.replace(/<div class="site-demo\b([^"]*)"([^>]*)>([\s\S]{0,900}?<h3[^>]*>([\s\S]*?)<\/h3>)?/g, (m, cls, rest, tail, h3) => {
    if (/\sid="/.test(rest) || !h3) return m;
    let id = "c-" + slug(stripTags(h3)), i = 2;
    while (taken.has(id)) id = `c-${slug(stripTags(h3))}-${i++}`;
    taken.add(id);
    return `<div class="site-demo${/site-anchor/.test(cls) ? cls : cls +" site-anchor"}" id="${id}"${rest}>${tail ?? ""}`;
  });
};

/** The section dock's chips: every component family on the page (its Index unit), in order; a section with no
 *  families is one chip. Targets get an id if they lack one, plus page-local data-fh-label / data-fh-index for the
 *  rollover heading. A section that is split into family chips gives up its id/label (kept as data-fh-was) so the
 *  scroll spy follows its families. meta.chips [[id, label]] overrides all of this. */
const planChips = (p, main) => {
  const taken = new Set(idsIn(main));
  const uid = (base) => { let id = base, i = 2; while (taken.has(id)) id = `${base}-${i++}`; taken.add(id); return id; };
  const secRe = /<section id="([^"]+)" class="[^"]*site-anchor[^"]*"[^>]*>/g;
  const starts = [...main.matchAll(secRe)].map((m) => ({ at: m.index, tag: m[0], id: m[1] }));
  if (p.meta.chips) return { main, chips: p.meta.chips.map(([id, label]) => ({ id, label })) };
  const chips = [];
  let out = "", last = 0;
  starts.forEach((sec, k) => {
    const end = k + 1 < starts.length ? starts[k + 1].at : main.length;
    let body = main.slice(sec.at, end);
    const chipRe = /<([a-z][\w-]*)\s([^>]*?)data-fh-id="([A-Z]{3}(?:-\d+)?)"([^>]*)>/g;
    const isChip = (tag, attrs, fid) => tag !== "section" && /^[A-Z]{3}$/.test(fid);
    const fams = [...body.matchAll(chipRe)].filter((m) => isChip(m[1], m[2] + m[4], m[3]));
    if (!fams.length) {
      chips.push({ id: sec.id, label: (p.meta.labels ?? {})[sec.id] ?? sec.tag.match(/data-fh-label="([^"]*)"/)?.[1] ?? sec.id, tone: sec.tag.match(/data-tone="([^"]*)"/)?.[1], tag: sec.tag });
    } else {
      body = body.replace(sec.tag, `<section ${sec.tag.replace(/^<section id="[^"]+"\s*/, "").replace(/\s*data-fh-(label|index)="[^"]*"/g, "").replace(/>$/, "")} data-fh-was="${sec.id}">`);
      const src = body;
      body = body.replace(chipRe, (m, tag, a, fid, b, at) => {
        if (!isChip(tag, a + b, fid)) return m;
        const attrs = a + b, tail = src.slice(at + m.length, at + m.length + 700);
        const h3 = /class="site-demo\b/.test(attrs) ? tail.match(/<div class="site-demo__head"><h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] : null;
        const label = (p.meta.labels ?? {})[fid] ?? attrs.match(/data-fh-name="([^"]*)"/)?.[1] ?? (h3 && stripTags(h3)) ?? fid;
        let id = attrs.match(/\bid="([^"]+)"/)?.[1];
        let open = `<${tag} ${a}data-fh-id="${fid}"${b}>`;
        if (!id) { id = uid("c-" + slug(label)); open = `<${tag} id="${id}" ${a}data-fh-id="${fid}"${b}>`; }
        chips.push({ id, label, fid, tone: attrs.match(/data-tone="([^"]+)"/)?.[1], tag: open });
        return open;
      });
    }
    out += main.slice(last, sec.at) + body;
    last = end;
  });
  out += main.slice(last);
  // page-local labels and numbers on each target's opening tag
  chips.forEach((c, i) => {
    if (!c.tag) return;
    const labelled = c.tag.replace(/\s*data-fh-(label|index)="[^"]*"/g, "").replace(/>$/, ` data-fh-label="${textOf(c.label)}" data-fh-index="${pad(i + 1)}">`);
    out = out.replace(c.tag, labelled);
  });
  return { main: out, chips };
};

/** The hero's summary strip: what's in this category, in up to four cube cards. Groups, families and
 *  variants are counted from the pages; meta.summary adds hand-checked facts ({value, label, blurb, replaces?}). */
const summary = (p, chips, kids, all) => {
  const { cells, fill } = summaryFacts(p, chips, kids, all);
  if (!cells.length) return "";
  // "summaryStyle": "tiles": the home Explore tile, as is (open dashed grid, solid cube, heavy title).
  if (p.meta.summaryStyle === "tiles") {
    const walk = [0, 3, 1, 5, 6, 2];
    return `      <ul class="site-explore__grid site-page-tiles site-page-summary" aria-label="In this category">
${cells.slice(0, 4).map((x, i) => `        <li style="--_w: var(--site-walk-${walk[i % walk.length]})"><div class="site-tile"><span class="site-open__cube">${fill(x.value)}</span><small>${String(i + 1).padStart(2, "0")} · ${escHtml(p.meta.name)}</small><b>${x.label}</b><span>${fill(x.blurb)}</span></div></li>`).join("\n")}
      </ul>`;
  }
  return `      <ul class="site-stats site-stats--strip site-page-summary" data-tone="${p.meta.tone ?? "accent"}" aria-label="In this category">
${cells.slice(0, 4).map((x) => `        <li class="site-stat"><b class="fh-cube" data-fh-size="xl">${fill(x.value)}</b><div class="site-stat__text"><b>${x.label}</b><small>${fill(x.blurb)}</small></div></li>`).join("\n")}
      </ul>`;
};

/** The summary's facts ({value, label, blurb}) and the fill for their totals, for the strip and the metrics region. */
const summaryFacts = (p, chips, kids, all) => {
  const famsOf = (x) => counts(x.main);
  const totals = all.reduce((t, x) => { const c = famsOf(x); return { f: t.f + c.families.length, v: t.v + c.variants }; }, { f: 0, v: 0 });
  const c = kids.length ? kids.reduce((t, k) => { const kc = famsOf(k); return { families: [...t.families, ...kc.families], variants: t.variants + kc.variants }; }, { families: [], variants: 0 }) : famsOf(p);
  const names = (arr) => arr.length <= 3 ? arr.join(" · ") : `${arr.slice(0, 3).join(" · ")} and ${arr.length - 3} more`;
  const example = [...(kids.length ? kids.map((k) => k.main).join("") : p.main).matchAll(/data-fh-id="([A-Z]{3}-\d+\.\d+)"/g)].map((m) => m[1])[0];
  const cells = [];
  if (kids.length) cells.push({ value: kids.length, label: "Groups", blurb: names(kids.map((k) => k.meta.name)) + "." });
  if (c.families.length) cells.push({ value: c.families.length, label: "Families", blurb: kids.length ? "Each with an Index ID and its own section." : names(chips.filter((ch) => ch.fid).map((ch) => textOf(ch.label))) + "." });
  if (c.variants) cells.push({ value: c.variants, label: "Variants", blurb: `Each has its own ID${example ? `, like ${example}` : ""}. Copy it with its markup.` });
  // an authored fact can stand in for a counted one ({replaces: "Variants"}) when it says the same thing better
  for (const x of (p.meta.summaryFrom === "developer" ? summaryCells() : p.meta.summary ?? [])) { const i = cells.findIndex((y) => y.label === x.replaces); i >= 0 ? cells.splice(i, 1, x) : cells.push(x); }
  const fill = (v) => String(v).replace("{{FAMILIES_TOTAL}}", totals.f).replace("{{VARIANTS_TOTAL}}", totals.v);
  return { cells, fill };
};

/** The masthead every category page opens with: breadcrumb, title, lede, counts; then the section dock. */
const pageHead = (p, chips, all) => {
  const m = p.meta, tone = m.tone ?? "accent";
  const parent = m.parent ? all.find((x) => x.path === m.parent) : null;
  const crumbs = [`<li><a href="/">Firehorse</a></li>`, parent ? `<li><a href="${parent.path}">${escHtml(parent.meta.name)}</a></li>` : "", `<li><span aria-current="page">${escHtml(m.name)}</span></li>`].filter(Boolean).join("");
  const c = counts(p.main);
  const kids = all.filter((x) => x.meta.parent === p.path && !x.specimen);
  const order = all.filter((x) => x.path !== "/" && !x.specimen);
  const next = order[order.indexOf(p) + 1];
  const chipHtml = chips.map((ch, i) => `          <a class="site-jump__link" href="#${ch.id}"><span class="site-jump__id">${ch.fid ?? pad(i + 1)}</span> ${textOf(ch.label)}</a>`).join("\n");
  const heroClass = TALL_HEAD.has(p.path) ? "fh-section site-page-hero" : "fh-section site-page-hero site-page-hero--short";
  return `    <!-- Page head and section dock: generated by scripts/pages.mjs from this page's meta and sections. -->
    <section id="top" class="${heroClass}" data-tone="${tone}" aria-labelledby="page-title">
      <div class="fh-hero">
        <nav class="fh-breadcrumb" aria-label="Breadcrumb" data-tone="${tone}" data-schema="breadcrumb">
          <a class="fh-breadcrumb__back" href="${parent ? parent.path : "/"}" aria-label="Back to ${escHtml(parent ? parent.meta.name : "Firehorse")}"><span class="fh-badge fh-badge--dot fh-badge--live"></span></a>
          <ol>${crumbs}</ol>
        </nav>
        <h1 class="fh-display-2" id="page-title">${m.headline ?? escHtml(m.name)}</h1>${m.stage === "preview" ? `\n        <p class="site-page-stage">${previewChip("preview")}</p>` : ""}
        ${m.lede ? `<p class="fh-subtitle-1">${m.lede}</p>` : ""}
        ${m.heroCta ?? ""}
      </div>
${summary(p, chips, kids, all)}
    </section>

    <div class="site-dock fh-frame site-page-dock" data-tone="${tone}" data-follow data-engage="#top">
      <div class="site-dock__bar">
        <a class="site-mark site-dock-home" href="/" aria-label="Firehorse home"><span class="site-mark__word" aria-hidden="true"><span class="site-mark__bar">_</span>f<span class="site-dock-fold site-dock-fold--ire">ire</span>h<span class="site-dock-fold site-dock-fold--orse">orse</span></span></a>
        <div class="site-dock__identity">
          <p class="fh-eyebrow-pill site-dock__heading" data-tone="${tone}"><span class="fh-badge fh-badge--dot fh-badge--live"></span><span class="fh-eyebrow-pill__seg"><span class="site-rollover" data-site-rollover="sections" data-site-default="${escHtml(m.name)}" aria-live="polite"><span class="site-rollover__item">${escHtml(m.name)}</span></span></span><span class="fh-eyebrow-pill__seg">${m.dockBadge ?? `<strong><span class="site-rollover" data-site-rollover="sections" data-site-part="index" data-site-default="${pad(chips.length)}" aria-hidden="true"><span class="site-rollover__item">${pad(chips.length)}</span></span></strong>`}</span></p>
        </div>
${m.dockCta ? "" : `        <nav class="site-jump" data-spy aria-label="On this page">
${chipHtml}
        </nav>
`}${m.dockCta ? `        <div class="site-dock__actions">${m.dockCta}</div>` : next ? `        <div class="site-dock__actions">
          <a class="fh-button fh-button--etched" href="${next.path}"><span class="fh-roll">Next · ${escHtml(next.meta.name)}</span></a>
        </div>` : ""}
        <button class="site-header__toggle site-dock-menu" type="button" popovertarget="site-drawer" aria-label="Open menu"></button>
      </div>
      <span class="site-dock__progress" aria-hidden="true"></span>
    </div>
`;
};

// —— Page templates (LP1, idea #218) ——
// A page is composed from the template its depth or page type resolves to (scripts/check-gates.mjs resolves it,
// from data/gates.json, the Helm export). A template row's template_item_path names a TPL variant
// (item.templates.tpl.1.6 → TPL-1.6): its regions come from sections.json and, in order, from its markup in the
// Index source (../../apps/site/src/index-sources/composites/sections). The TPL family is held, so the shell never wears an
// fh-tpl class: each region is drawn with public families (fh-section, fh-record, fh-tabs, fh-metrics) and named
// in data-fh-region. A row with no path keeps today's head (the fh-section opener) and the gate reports it.
const TPL_SOURCE = join(root, "../../apps/site/src/index-sources/composites/sections/index.html");

/** The four main level landings stay on today's in-body grid until R5b. */
const MAIN_LEVEL_LANDINGS = new Set(["/settings/", "/segments/", "/composites/", "/components/"]);

/** Pages that skip the reading next region (legal waits on a decision). */
const SKIP_READING_NEXT = new Set(["/legal/", "/licensing/"]);
const skipReadingNext = (path) => [...SKIP_READING_NEXT].some((p) => path.startsWith(p));

/** The TPL ID an item path names: item.templates.tpl.1.6 → TPL-1.6. */
export { tplOfItem };

/** Every TPL variant: { id, name, regions: [{ name, hint, optional }] }, regions in markup order. */
export const loadTpls = (sections = JSON.parse(readFileSync(join(root, "data/sections.json"), "utf8")), markup = readFileSync(TPL_SOURCE, "utf8")) => {
  const info = new Map(Object.values(sections.templates ?? {}).filter((t) => t?.id).map((t) => [t.id, t]));
  const out = new Map();
  for (const el of elements(markup, /\sdata-fh-id="TPL-\d+\.\d+"/)) {
    const id = el.open.match(/data-fh-id="(TPL-\d+\.\d+)"/)[1];
    if (!/class="fh-tpl[\s"]/.test(el.open)) continue;
    const body = markup.slice(el.start + el.open.length, el.end);
    const kids = elements(body, /class="fh-tpl__/);
    const top = kids.filter((k) => !kids.some((o) => o !== k && o.start < k.start && o.end >= k.end));
    const said = new Map((info.get(id)?.regions ?? []).map((r) => { const m = /^(\w+)\s*(?:\(([^)]*)\))?/.exec(r); return [m[1], { hint: m[2] ?? "", optional: /optional/.test(r) }]; }));
    const regions = top.map((k) => k.open.match(/class="fh-tpl__(\w+)/)[1]).map((name) => ({ name, hint: said.get(name)?.hint ?? "", optional: said.get(name)?.optional ?? false }));
    out.set(id, { id, name: el.open.match(/data-fh-name="([^"]*)"/)?.[1] ?? id, regions });
  }
  return out;
};

let tplCache;
/** The TPL variants of this build, read once. */
export const tpls = () => (tplCache ??= loadTpls());

/** The level tree's landings: each level's page and each category page the Index files families under. */
const treeRoots = (list) => {
  const paths = new Set(list.map((p) => p.path));
  return [...levelsList.map((l) => `/${l.key}/`), ...(readIndex()?.families ?? []).map((f) => f.page).filter((p) => paths.has(p))];
};

/** Each page's template: path → { key, item, tpl, warning }. tpl is the TPL variant the shell is composed from,
 *  null when the template has no item path (the page keeps today's head; warning says so). */
export const pageTemplates = (list, gates = JSON.parse(readFileSync(join(root, "data/gates.json"), "utf8")), roots = treeRoots(list), shelf = tpls()) => {
  const rows = new Map((gates.templates ?? []).map((t) => [t.key, t]));
  const out = new Map();
  for (const r of resolvePages(gates, censusOf(list, roots))) {
    if (!r.template) continue;
    const item = rows.get(r.template)?.template_item_path ?? null;
    const tpl = shelf.get(tplOfItem(item)) ?? null;
    const at = r.depth ? `Level ${r.depth}` : `page type ${r.type}`;
    const warning = tpl ? null : `page-template: ${r.path} is at ${at} (${r.template}), which has ${item ? `item ${item} with no TPL markup` : "no template item"}; built with the fh-section opener`;
    out.set(r.path, { key: r.template, item, tpl, warning });
  }
  return out;
};

/** Indent a block for the composed shell section (six spaces inside fh-section). */
const shellBlock = (html) => html.trim().split("\n").map((line) => (line ? `      ${line}` : "")).join("\n") + "\n";

/** One TPL region from builder HTML; keeps an existing data-fh-region on the root element. */
const shellRegion = (name, html) => {
  const t = html.trim();
  if (!t) return "";
  if (new RegExp(`data-fh-region="${name}"`).test(t)) return shellBlock(t);
  return shellBlock(`<div data-fh-region="${name}">\n${t.split("\n").join("\n")}\n</div>`);
};

/** The shell a template composes around @main: every region the TPL names, in markup order, from @meta or p.parts.
 *  The body region is @main itself. A region with nothing to show is left out.
 *  Returns { head, regions } (regions: the names drawn, body last). */
export const composeShell = (p, t, all = []) => {
  const m = p.meta, tone = m.tone ?? "accent";
  const parts = p.parts ?? {};
  const regions = [];
  let inner = "";
  let tail = "", afterBody = false;
  const push = (name, chunk) => {
    if (!chunk?.trim()) return;
    if (afterBody) tail += chunk; else inner += chunk;
    if (!regions.includes(name)) regions.push(name);
  };
  const drawHeader = () => {
    if (parts.header || /<h1\b/.test(p.built ?? p.main)) return;
    const chips = [m.stage === "preview" ? previewChip("preview") : ""].filter(Boolean).join("");
    const actions = [m.heroCta, m.dockCta].filter(Boolean).join("");
    push("header", `      <div class="fh-record" data-tone="${tone}" data-fh-region="header">
        <div class="fh-record__mark"><i class="fh-icon fh-icon--${m.icon ?? "file-text"}" aria-hidden="true"></i></div>
        <div class="fh-record__id">
          <h1 class="fh-record__title" id="page-title">${m.headline ?? escHtml(m.name)}</h1>
${m.lede ? `          <p class="fh-record__sub">${m.lede}</p>\n` : ""}${chips ? `          <p class="fh-record__chips">${chips}</p>\n` : ""}        </div>
${actions ? `        <div class="fh-record__actions">${actions}</div>\n` : ""}      </div>
`);
  };
  const chips = m.dockCta ? [] : p.chips ?? [];
  const drawNav = () => {
    if (!t.tpl.regions.some((r) => r.name === "nav") || !chips.length) return;
    push("nav", `      <nav class="fh-tabs fh-tabs--sub" data-tone="${tone}" data-fh-region="nav" data-spy aria-label="On this page">
${chips.map((ch) => `        <a href="#${ch.id}">${textOf(ch.label)}</a>`).join("\n")}
      </nav>
`);
  };
  const drawMetrics = () => {
    if (!t.tpl.regions.some((r) => r.name === "metrics")) return;
    const { cells, fill } = summaryFacts(p, p.chips ?? [], all.filter((x) => x.meta.parent === p.path && !x.specimen), all);
    if (!cells.length) return;
    push("metrics", `      <div class="fh-metrics fh-metrics--four" data-fh-region="metrics">
${cells.slice(0, 4).map((x) => `        <article class="fh-metric" data-tone="${tone}"><p class="fh-metric__label">${x.label}</p><p class="fh-metric__value">${fill(x.value)}</p><p class="fh-metric__sub">${fill(x.blurb)}</p></article>`).join("\n")}
      </div>
`);
  };
  const metricCells = () => summaryFacts(p, p.chips ?? [], all.filter((x) => x.meta.parent === p.path && !x.specimen), all);
  const drawFacts = () => {
    if (!t.tpl.regions.some((r) => r.name === "facts")) return;
    const { cells, fill } = metricCells();
    if (!cells.length) return;
    push("facts", `      <div class="fh-metrics fh-metrics--four" data-fh-region="facts">
${cells.slice(0, 4).map((x) => `        <article class="fh-metric" data-tone="${tone}"><p class="fh-metric__label">${x.label}</p><p class="fh-metric__value">${fill(x.value)}</p><p class="fh-metric__sub">${fill(x.blurb)}</p></article>`).join("\n")}
      </div>
`);
  };
  const drawFilters = () => {
    if (!t.tpl.regions.some((r) => r.name === "filters")) return;
    if (parts.filters) { push("filters", shellRegion("filters", parts.filters)); return; }
    if (t.tpl.id !== "TPL-1.11") return;
    push("filters", categoryFilters(p));
  };
  const drawIndex = () => {
    if (!t.tpl.regions.some((r) => r.name === "index")) return;
    if (parts.index) { push("index", shellRegion("index", parts.index)); return; }
    // The shelf fallback is for level landings (TPL-1.11); a unit page draws its own index in its body (R5).
    if (t.tpl.id !== "TPL-1.11") return;
    const chunk = categoryIndex(p, p.specimenRedirects ?? redirectsFor(p));
    if (chunk.trim()) {
      push("index", chunk);
      return;
    }
    push("index", `      <p class="fh-body-sm fh-muted" data-fh-region="index">No families on this shelf yet.</p>
`);
  };
  const readingNext = () => {
    if (p.meta.nextRead) return p.meta.nextRead;
    if (skipReadingNext(p.path)) return null;
    const parent = p.meta.parent;
    const peers = all.filter((x) => !x.specimen && x.path !== "/" && !x.meta.unlisted && (parent ? x.meta.parent === parent : !x.meta.parent));
    let order = [...peers].sort((a, b) => (a.meta.order ?? 0) - (b.meta.order ?? 0) || a.path.localeCompare(b.path));
    let i = order.findIndex((x) => x.path === p.path);
    let nxt = i >= 0 ? order[i + 1] : null;
    if (!nxt) {
      const site = all.filter((x) => x.path !== "/" && !x.specimen && !x.meta.unlisted);
      order = [...site].sort((a, b) => (a.meta.order ?? 0) - (b.meta.order ?? 0) || a.path.localeCompare(b.path));
      i = order.findIndex((x) => x.path === p.path);
      nxt = i >= 0 ? order[i + 1] : null;
    }
    return nxt ? { path: nxt.path, title: nxt.meta.headline ?? nxt.meta.name, lede: nxt.meta.lede ?? nxt.meta.description ?? "", eyebrow: nxt.meta.parent ? all.find((x) => x.path === nxt.meta.parent)?.meta.name ?? "Firehorse" : "Firehorse" } : null;
  };
  const drawNext = () => {
    if (!t.tpl.regions.some((r) => r.name === "next")) return;
    if (parts.next) { push("next", shellRegion("next", parts.next)); return; }
    const nxt = readingNext();
    if (!nxt) return;
    push("next", `      <section class="fh-section-card" data-tone="${tone}" data-fh-region="next" aria-labelledby="read-next-title">
        <header class="fh-head" data-fh-size="sm">
          <div class="fh-head__text"><h3 class="fh-head__title" id="read-next-title"><i class="fh-icon fh-icon--link" aria-hidden="true"></i>Read next</h3></div>
        </header>
        <a class="fh-link" href="${nxt.path}"><i class="fh-icon fh-icon--file-text" aria-hidden="true"></i><span>${escHtml(nxt.title)}</span></a>
        ${nxt.lede ? `<p class="fh-body-sm fh-muted">${escHtml(nxt.lede)}</p>` : ""}
      </section>
`);
  };
  // Regions after body in the TPL (next on TPL-1.12) are drawn after @main, not in the head (#237).
  for (const { name } of t.tpl.regions) {
    if (name === "body") { regions.push("body"); afterBody = true; continue; }
    if (name === "header") {
      if (parts.header) push("header", shellRegion("header", parts.header));
      else drawHeader();
    } else if (name === "nav") {
      if (parts.nav) push("nav", shellRegion("nav", parts.nav));
      else drawNav();
    } else if (name === "metrics") {
      if (parts.metrics) push("metrics", shellRegion("metrics", parts.metrics));
      else drawMetrics();
    } else if (name === "facts") {
      if (parts.facts) push("facts", shellRegion("facts", parts.facts));
      else drawFacts();
    } else if (name === "filters") {
      drawFilters();
    } else if (name === "index") {
      drawIndex();
    } else if (name === "next") {
      drawNext();
    } else if (parts[name]) push(name, shellRegion(name, parts[name]));
  }
  // Regions a template draws inside the body (the canvas unit template, #237: specimen in the hero, markup in
  // section 02, index in section 03) are named by the builder and counted as drawn.
  for (const name of p.bodyRegions ?? []) if (t.tpl.regions.some((r) => r.name === name) && !regions.includes(name)) regions.splice(regions.indexOf("body") >= 0 ? regions.indexOf("body") : regions.length, 0, name);
  if (!regions.includes("body")) regions.push("body");
  const from = `<!-- Page shell: composed by scripts/pages.mjs from ${t.tpl.id} (${t.item}), the ${t.key} template; @main is the body region. -->`;
  const labelled = regions.includes("header") && (!parts.header || /id="page-title"/.test(parts.header));
  const head = inner ? `    ${from}\n    <section id="top" class="fh-section" data-tone="${tone}"${labelled ? ' aria-labelledby="page-title"' : ""}>\n${inner}    </section>\n` : `    ${from}\n`;
  const after = tail ? `    <section class="fh-section" data-tone="${tone}" aria-label="After the page">\n${tail}    </section>\n` : "";
  return { head, tail: after, regions };
};

/** Cards for a set of pages: name, lede, family IDs. Fills {{GROUP_CARDS}} (hub children) and {{CATEGORY_CARDS}} (top level). */
const cards = (list) => `      <div class="fh-grid fh-grid--ruled fh-grid--etched site-page-cards" data-cols="3">
${list.map((x) => {
    const c = counts(x.main);
    const ids = c.families.slice(0, 10).map((id) => `<li><b class="fh-cube">${id}</b></li>`).join("");
    const meta = [c.families.length ? `${c.families.length} families` : "", c.variants ? `${c.variants} variants` : ""].filter(Boolean).join(" · ") || "Guide";
    const held = x.release && x.release !== "live" ? ` data-fh-release="${x.release}"` : "";
    return `        <article class="fh-card" data-tone="${x.meta.tone ?? "accent"}"${held}>
          <p class="fh-card__meta">${meta}${held ? chip(x.release) : ""}</p>
          <h3 class="fh-card__title"><a href="${x.path}">${escHtml(x.meta.name)}</a></h3>
          <p class="fh-card__body">${escHtml(x.meta.description)}</p>
          ${ids ? `<footer class="fh-card__footer"><ul class="fh-cubes">${ids}</ul></footer>` : ""}
        </article>`;
  }).join("\n")}
      </div>`;


/** Home · Explore: every top-level category as an open tile on one dashed grid (no card boxes).
 *  Each tile takes a step of the root's hue walk for its cube and hover. */
const exploreTiles = (list) => {
  const walk = [0, 3, 1, 5, 6, 2];
  const short = (d) => { const t = d.replace(/^(The )?Firehorse [^:]{1,40}:\s*/, ""); const s = t.charAt(0).toUpperCase() + t.slice(1); return s.split(/(?<=\.)\s/)[0]; };
  const tiles = list.map((x, i) => {
    const c = counts(x.main);
    const meta = c.families.length ? `${c.families.length} families` : "Guide";
    const held = x.release && x.release !== "live";
    // Firehorse index tiles (TIL-1.1), each in a step of the site's colour walk.
    return `        <li style="--fh-tile-tone: var(--site-walk-${walk[i % walk.length]})"${held ? ` data-fh-release="${x.release}"` : ""}><a class="fh-tile" href="${x.path}"><span class="fh-tile__cube" aria-hidden="true"><i class="fh-icon fh-icon--${x.meta.icon ??"file-text"}"></i></span><small class="fh-tile__eyebrow">${String(i + 1).padStart(2, "0")} · ${meta}${held ? ` ${chip(x.release)}` : ""}</small><b class="fh-tile__title">${escHtml(x.meta.name)}</b><span class="fh-tile__note">${escHtml(short(x.meta.description ?? ""))}</span><i class="fh-icon fh-icon--arrow-right fh-tile__go" aria-hidden="true"></i></a></li>`;
  }).join("\n");
  return `    <section id="explore" class="fh-section site-anchor site-open site-explore" data-tone="accent" aria-labelledby="explore-title" data-fh-label="Explore" data-fh-index="02">
      <hr class="site-open__rule" aria-hidden="true">
      <header class="site-adapt__head">
        <p class="site-chapter" data-tone="accent"><b>02</b> Explore</p>
        <h2 id="explore-title" class="site-open__display">Every part.<br><em>One click to copy.</em></h2>
        <p class="site-open__lede">Each category opens on live stacks. Every one copies its markup, with its Index ID, in a click; or <code>git clone</code> the whole system and make it yours.</p>
      </header>
      <ul class="fh-tiles">
${tiles}
      </ul>
    </section>`;
};

/** Site navigation, generated from the pages so it can't drift: the Docs mega, the drawer list,
 *  the footer Docs column, ⌘K pages and the home dock's category chips. */
const MEGA = [
  { title: "System", tone: "teal", paths: ["/foundations/", "/layout/", "/theming/", "/agents/", "/developer/"] },
  { title: "Levels", tone: "amber", paths: levelsList.map((l) => `/${l.key}/`) },
  { title: "Product UI", tone: "orange", paths: ["/forms/", "/data/", "/finance/", "/commerce/", "/audio/"] },
  // Links can point into a page: { path, name } (the target id must exist; site.mjs --check fails on a dead #link).
  { title: "Media", tone: "fuchsia", paths: [{ path: "/media/", name: "Social & print", icon: "image", description: "Posts, stories and print sizes" }, { path: "/media/#slide-layouts", name: "Slides", icon: "panels-top-left", description: "Slide layouts for decks" }] },
];
const navParts = (all) => {
  // Unlisted pages ("unlisted": true, e.g. prototypes) build and link fine but stay out of the menus. Specimen
  // pages stay out of the menus too (their category's grid lists them); ⌘K finds them.
  const list = all.filter((x) => !x.meta.unlisted && !x.specimen);
  const by = (path) => list.find((x) => x.path === path);
  const top = list.filter((x) => x.path !== "/" && !x.meta.parent);
  const li = (x, pre = "") => `${pre}<li><a href="${x.path}"><span class="fh-roll">${escHtml(x.meta.name)}</span></a></li>`;
  // Each column's icons take one step of the root's hue walk (site.css --site-walk-*), so the menu re-tints with the root.
  const walk = [0, 3, 1, 5, 6, 2]; // root, a split complement, warm, the other complement, cool, warm-far
  // "Firehorse forms: fields and…" reads as "Fields and…" under the title that already says Forms.
  const blurb = (d) => { const t = d.replace(/^(The )?Firehorse [^:]{1,40}:\s*/, ""); return t.charAt(0).toUpperCase() + t.slice(1); };
  const item = (x, pre) => `${pre}<li><a class="fh-menu__item" href="${x.path}"><span class="fh-menu__tile"><i class="fh-icon fh-icon--${x.meta.icon ??"file-text"}" aria-hidden="true"></i></span><span class="fh-roll">${escHtml(x.meta.name)}</span>${previewChip(x.meta.stage, { sm: true })}${x.meta.description ? `<small>${escHtml(blurb(x.meta.description))}</small>` : ""}</a></li>`;
  const mega = `    <div class="fh-mega__grid">
${MEGA.map((col, i) => {
    const items = (col.parent ? [by(col.parent), ...list.filter((x) => x.meta.parent === col.parent)] : col.paths.map((p) => (typeof p === "string" ? by(p) : by(p.path.split("#")[0]) && { path: p.path, meta: { name: p.name, icon: p.icon, description: p.description } }))).filter(Boolean);
    // A column whose pages are all held (release.json) is left out.
    if (!items.length) return "";
    return `      <section data-tone="${col.tone}" style="--_w: var(--site-walk-${walk[i % walk.length]})">
        <h3>${col.title}</h3>
        <ul>
${items.map((x) => item(x, "          ")).join("\n")}
        </ul>
      </section>`;
  }).filter(Boolean).join("\n")}
    </div>`;
  const docsList = top.flatMap((x) => [x, ...list.filter((k) => k.meta.parent === x.path)]).map((x) => li(x, x.meta.parent ? "        " : "        ").replace("<li>", x.meta.parent ? '<li class="site-drawer__sub">' : "<li>")).join("\n");
  const footer = top.map((x) => `<li><a href="${x.path}">${escHtml(x.meta.name)}</a></li>`).join("");
  const cmdk = [...all.filter((x) => x.path !== "/" && !x.meta.unlisted), ...MEGA.flatMap((c) => (c.paths ?? []).filter((p) => typeof p !== "string" && p.path.includes("#") && by(p.path.split("#")[0])).map((p) => ({ path: p.path, meta: { name: p.name, tone: by(p.path.split("#")[0])?.meta.tone, icon: "monitor", parent: p.path.split("#")[0] } })))].map((x) => `    <a href="${x.path}" data-tone="${x.meta.tone ?? "accent"}"><span class="fh-icon-tile"><i class="fh-icon fh-icon--${x.meta.icon ??"file-text"}" aria-hidden="true"></i></span>${escHtml(x.meta.parent ? `${by(x.meta.parent).meta.name} › ${x.meta.name}` : x.meta.name)}</a>`).join("\n");
  const chips = top.map((x, i) => `          <a class="fh-chip fh-chip--indexed" data-tone="${x.meta.tone ?? "accent"}" href="${x.path}"><b class="fh-chip__index">${pad(i + 1)}</b><span class="fh-roll">${escHtml(x.meta.name)}</span></a>`).join("\n");
  return { "{{DOCS_MEGA}}": mega, "{{DOCS_LIST}}": docsList, "{{FOOTER_DOCS}}": footer, "{{CMDK_PAGES}}": cmdk, "{{CATEGORY_CHIPS}}": chips };
};

/** Drop every family demo (site-demo or fh-vcluster root) whose data-fh-id is in ids. */
const cutFamilyDemos = (main, ids) => {
  const demos = elements(main, /\sdata-fh-id="[A-Z]{3}(?![-.\w])/);
  const hits = demos.filter((e) => ids.has((e.open.match(/data-fh-id="([A-Z]{3})/) ?? [, ""])[1]));
  return cut(main, hits);
};

/** A category grid page's <main>: the top-level sections that show families give way to the grid (in place of
 *  the first one); sections with no family (Foundations' icons and tokens) stay as they are. A demo no specimen
 *  shows (CAL-3 on Forms while Pro has none, or a demo with no ID like Theming's harmony) keeps its section, with
 *  the demos that have a specimen cut from it. A dropped section's anchor (#menus, or its data-fh-was) opens the
 *  category page, so links to it land. specOf: family ID → its specimen path in this build. */
const gridMain = (p, main, redirects, moved, specOf, omitGrid = false) => {
  const secs = elements(main, /^<section\b/);
  const top = secs.filter((s) => !secs.some((o) => o !== s && o.start < s.start && o.end >= s.end));
  const fams = top.filter((s) => /\sdata-fh-id="[A-Z]{3}"/.test(main.slice(s.start, s.end)));
  if (!fams.length) {
    const tail = p.specimenGrid?.length ? cutFamilyDemos(main, new Set(p.specimenGrid.map((s) => s.specimen.id))) : main;
    const grid = omitGrid ? "" : categoryGrid(p, redirects);
    return "{{PAGE_HEAD}}\n" + grid + (grid && tail.trim() ? "\n\n" : "") + (tail.trim() ? tail.trim() : "");
  }
  const left = (s) => {
    const html = main.slice(s.start, s.end);
    const demos = elements(html, /\sdata-fh-id="[A-Z]{3}(?:-\d+(?:\.\d+)?)?"/).map((e) => ({ ...e, fam: e.open.match(/data-fh-id="([A-Z]{3})/)[1] }));
    const moves = demos.filter((e) => specOf.has(e.fam));
    const untagged = elements(html, /class="site-demo\b/).filter((d) => !/\sdata-fh-id=/.test(d.open) && !demos.some((e) => e.start <= d.start && e.end >= d.end));
 // A layout wrapper (fh-split, fh-grid) the cut left empty goes too.
 return moves.length < demos.length || untagged.length ? cut(html, moves).replace(/\n[ \t]*<div class="fh-[\w-]+(?: [\w-]+)*">\s*<\/div>/g, "") : "";
  };
  let out = "", last = 0, grid = false;
  for (const s of fams) {
    const kept = left(s);
    if (!kept) for (const id of [s.open.match(/\sid="([^"]+)"/)?.[1], s.open.match(/\sdata-fh-was="([^"]+)"/)?.[1]]) if (id && !moved.has(id)) moved.set(id, p.path);
    out += main.slice(last, s.start) + (grid || omitGrid ? "" : categoryGrid(p, redirects)) + (kept ? "\n\n" + kept : "");
    grid = true; last = s.end;
  }
  out += main.slice(last);
  return out.includes("{{PAGE_HEAD}}") ? out : "{{PAGE_HEAD}}\n" + out.replace(/^\s*\n/, "");
};

/** Build every page's <main> (head, anchors, labels, cards) once, so links can resolve across pages. */
export const assemble = (list = sitePages(), templates = pageTemplates(list)) => {
  // Old addresses on a category grid page (#c-button, #BTN-1.2) that now live on a specimen page.
  const moved = new Map();
  const specOf = new Map(list.filter((x) => x.specimen).map((x) => [x.specimen.id, x.path]));
  for (const pg of list) for (const s of pg.specimenGrid ?? []) specOf.set(s.specimen.id, s.path);
  for (const p of list) {
    let main = p.main;
    // A specimen page brings its own head (scripts/specimen.mjs); it gets no category masthead or dock.
    if (p.path !== "/" && !p.specimen) {
      main = frameDemoStages(anchorDemos(main));
      const plan = planChips(p, main);
      main = plan.main;
      const chips = plan.chips;
      // A category with specimen pages: its demos give way to a grid of cards (the source page keeps them, for
      // the Index). The dock keeps one chip per family; their #anchors resolve to the specimens below.
      if (p.specimenGrid) {
        const redirects = redirectsFor(p);
        p.specimenRedirects = redirects;
        const shellLanding = templates.get(p.path)?.tpl?.id === "TPL-1.11" && !MAIN_LEVEL_LANDINGS.has(p.path);
        if (shellLanding && !p.meta.scripts?.includes("/levels.js")) {
          p.meta = { ...p.meta, scripts: [...(p.meta.scripts ?? []), "/levels.js"] };
        }
        // A demo of another family's group (STP-2 on Forms) opens that family's specimen, when it has one.
        for (const c of chips) {
          const own = c.fid && specOf.get(c.fid.slice(0, 3));
          if (c.fid && !redirects.has(c.fid) && own) redirects.set(c.fid, c.fid.includes("-") ? `${own}#${c.fid}` : own);
          const to = c.fid && redirects.get(c.fid);
          if (to && !redirects.has(c.id)) redirects.set(c.id, to.split("#")[0]);
        }
        for (const [id, to] of redirects) moved.set(id, to);
        // keepSections (Motion): the page keeps its live demos; the specimen cards go under its head.
        main = p.meta.keepSections
          ? "{{PAGE_HEAD}}\n" + (shellLanding ? "" : categoryGrid(p, redirects) + "\n") + main.replace("{{PAGE_HEAD}}", "")
          : gridMain(p, main, redirects, moved, specOf, shellLanding);
      }
      // A page whose template has a TPL gets its shell in render() (composeShell); the rest keep today's head.
      p.chips = chips;
      const composed = templates.get(p.path)?.tpl;
      main = (main.includes("{{PAGE_HEAD}}") ? main : "{{PAGE_HEAD}}\n" + main).replace(composed ? /\{\{PAGE_HEAD\}\}\n?/ : "{{PAGE_HEAD}}", () => (composed ? "" : pageHead(p, chips, list)));
    }
    main = main.replace("{{GROUP_CARDS}}", () => cards(list.filter((x) => x.meta.parent === p.path)))
      .replace("{{CATEGORY_CARDS}}", () => exploreTiles(list.filter((x) => x.path !== "/" && !x.meta.parent && !x.meta.unlisted)));
    p.built = main;
  }
  // where every id lives, for cross-page links and old /#hash links
  const where = new Map();
  for (const p of list) for (const id of idsIn(p.built)) if (!where.has(id)) where.set(id, p.path);
  // A moved demo anchor (#c-button) opens its specimen page; a moved ID with its own id there (#BTN-1.2) is above.
  for (const [id, to] of moved) if (!where.has(id)) where.set(id, to.split("#")[0] + "#");
  for (const p of list) for (const m of p.built.matchAll(/data-fh-was="([^"]+)"/g)) if (!where.has(m[1])) where.set(m[1], p.path + "#");
  for (const p of list) for (const id of p.meta.aliases ?? []) if (!where.has(id)) where.set(id, p.path + "#");
  for (const p of list) for (const m of p.built.matchAll(/data-fh-id="([A-Z]{3}(?:-\d+(?:\.\d+)?)?)"/g)) if (!where.has(m[1])) where.set(m[1], p.path);
  // Groups named on their family (CAT-2) live where their variants do; retired IDs live where their replacement does.
  for (const [id, path] of [...where]) { const g = /^([A-Z]{3}-\d+)\.\d+$/.exec(id)?.[1]; if (g && !where.has(g)) where.set(g, path); }
  try {
    const moved = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../data/index-ledger.json"), "utf8")).moved ?? {};
    for (const [old, to] of Object.entries(moved)) if (!where.has(old) && where.has(to)) where.set(old, where.get(to));
  } catch {}
  return { list, where, nav: navParts(list), templates };
};

/** Assemble a full page from the layout (before the build's fill/cache-bust). Same-page #links stay; others point at their page. */
export const render = (p, ctx, base = "https://firehorse.design") => {
  const m = p.meta;
  // Compose: the page's template (ctx.templates, from assemble) draws the shell around @main; no TPL, no compose.
  const t = ctx?.templates?.get(p.path) ?? null;
  p.template = t;
  const shell = t?.tpl ? composeShell(p, t, ctx.list) : null;
  let mainContent = p.built ?? p.main;
  if (shell?.regions.includes("index")) {
    mainContent = mainContent.replace(/\s*<section id="families"[\s\S]*?<\/section>\s*/m, "");
  }
  const body = shell ? shell.head + mainContent + (shell.tail ?? "") : mainContent;
  const scripts = (m.scripts ?? []).map((s) => `<script type="module" src="${s}"></script>`).join("\n");
  // meta.styles: page-only stylesheets (e.g. Firehorse Pro), loaded after Firehorse and before site.css.
  // A composed page also loads the canvas styles (../../apps/site/src/templates-canvas.css, cv-): a template rule there reaches
  // every page of that template until R8 lifts it into Firehorse (relay plan, "Canvas styles").
  const styles = [...(m.styles ?? []), ...(shell ? ["/templates-canvas.css"] : [])].map((s) => `<link rel="stylesheet" href="${s}">`).join("\n");
  const jsonld = p.jsonld || (p.path === "/" ? "" : `<script type="application/ld+json">
${JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", "@id": base + p.path, name: m.title, description: m.description, url: base + p.path, isPartOf: { "@id": base + "/#website" } }, null, 2)}
</script>`);
  let html = part("layout")
    .replace(/^<!-- Firehorse docs page layout[^\n]*\n/, "")
    .replace(/\{\{> ([\w-]+)\}\}/g, (_, n) => part(n))
    // meta.panel: the offset panel (src/patterns/panel.css) runs from [data-fh-panel-start] to the page bottom,
    // and the footer runs tall under it.
    // Every other page gets the same footer: tall, with the panel starting at the footer itself.
    .replace("{{PANEL}}", () => `  <div class="fh-panel" aria-hidden="true"></div>\n`)
    // The footer part (../../apps/site/src/parts/footer.html) is the home page footer; the panel starts at it unless meta.panel.
    .replace(/<footer class="(ft[^"]*site-footer[^"]*)"/, (_, cls) => (m.panel ? `<footer class="${cls}"` : `<footer class="${cls}" data-fh-panel-start`))
    .replaceAll("{{TITLE}}", m.title)
    .replaceAll("{{DESCRIPTION}}", escHtml(m.description))
    .replaceAll("{{OG_TITLE}}", m.ogTitle ?? m.title)
    .replaceAll("{{OG_DESCRIPTION}}", escHtml(m.ogDescription ?? m.description))
    .replaceAll("{{URL}}", base + p.path)
    .replace("{{JSONLD}}", () => jsonld)
    .replace("{{MAIN}}", () => body)
    .replace('<main id="main" class="fh-main">', (tag) => (shell ? `<main id="main" class="fh-main" data-fh-template="${t.key}" data-fh-tpl="${t.tpl.id}" data-fh-regions="${shell.regions.join(" ")}">` : tag))
    .replace("{{AFTER}}", () => p.after)
    .replace("{{SCRIPTS}}", () => scripts)
    .replace("{{STYLES}}", () => styles)
    // Site header (wave 6): the section this page is in wears the current nav item; Docs is every page but Pro and The Stable.
    .replace(/(<a href="([^"]+)") data-site-nav="(\w+)"/g, (_, a, to, k) => (k === (p.path.startsWith("/pro/") ? "pro" : p.path.startsWith("/stable/") ? "stable" : "docs") ? `${a} aria-current="${to === p.path ? "page" : "true"}"` : a));
  if (ctx) {
    for (const [k, v] of Object.entries(ctx.nav)) html = html.replaceAll(k, () => v);
    // mark where we are in the nav lists
    html = html.replace(new RegExp(`(<li(?: class="[^"]*")?><a) (href="${p.path.replace(/\//g, "\\/")}")`, "g"), '$1 aria-current="page" $2');
    const here = new Set(idsIn(html));
    html = html.replace(/href="#([^"]+)"/g, (t, id) => {
      if (here.has(id) || !ctx.where.has(id)) return t;
      const to = ctx.where.get(id);
      return to.endsWith("#") ? `href="${to.slice(0, -1)}"` : `href="${to}#${id}"`;
    });
    p.missing = [...html.matchAll(/href="#([^"]+)"/g)].map((x) => x[1]).filter((id) => !here.has(id) && !ctx.where.has(id) && !/^work/.test(id));
  }
  return html;
};

/** Root-absolute local URLs so pages work at any depth (/segments/button/). */
export const absolutize = (html) =>
  html.replace(/\b(href|src|poster|action)="(?![a-z][\w+.-]*:|\/|#|\{|\?)([^"]*)"/gi, '$1="/$2"');

// `node scripts/pages.mjs --dist` prints each built page's path (for the schema step): the pages this build
// writes (release.json; FH_RELEASE=all for every page).
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--dist"))
  console.log(sitePages().map((p) => "../../apps/site/dist/" + p.out).join(" "));
