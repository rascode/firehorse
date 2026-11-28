#!/usr/bin/env node
// Page templates (LP1, idea #218): pages.mjs composes a page from the TPL its depth or page type resolves to.
// Fixture pages, a fixture gates export and the real TPL markup (sections.json and the Index source):
//   - a landing page (TPL-1.1) and a Level 1 page (TPL-1.6) render through the compose step: <main> names the
//     template, the shell draws the template's regions with public families, and no site-anchor wrapper or fh-tpl
//     class appears;
//   - a Level 3 page, whose template has no item path, falls back to today's fh-section opener with a warning,
//     and check-gates reports it under page-template without failing.
//   node test/compose.test.mjs
import { assemble, render, composeShell, pageTemplates, loadTpls, tplOfItem } from "../scripts/pages.mjs";
import { checkGates, censusOf, regionGaps } from "../scripts/check-gates.mjs";
import { resolvePages } from "../scripts/page-resolve.mjs";
import { crumbNav } from "../scripts/levels.mjs";
import { emptyState } from "../scripts/unit-page.mjs";

let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };

const gates = {
  gates: [{ key: "page-template", fails_build: true }],
  templates: [
    { key: "level-1", kind: "depth", depth: 1, template_item_path: "item.templates.tpl.1.6", status: "live" },
    { key: "level-2", kind: "depth", depth: 2, template_item_path: "item.templates.tpl.1.9", status: "live" },
    { key: "level-3", kind: "depth", depth: 3, template_item_path: "item.templates.tpl.1.10", status: "live" },
    { key: "level-4", kind: "depth", depth: 4, template_item_path: "item.templates.tpl.1.8", status: "live" },
    { key: "landing", kind: "page_type", depth: null, template_item_path: "item.templates.tpl.1.1", status: "live" },
  ],
  pages: [{ path: "/", status: "live" }, { path: "/lvl/", status: "live" }, { path: "/lvl/dir/", status: "live" }, { path: "/lvl/a/", status: "live" }, { path: "/lvl/a/b/", status: "live" }, { path: "/lvl/a/b/c/", status: "live" }],
  rules: [
    { glob: "/lvl/a/b/c/", depth: 4, sort_order: 5 },
    { glob: "/lvl/a/b/", depth: 3, sort_order: 4 },
    { glob: "/lvl/a/", depth: 2, sort_order: 3 },
    { glob: "/lvl/", depth: 1, sort_order: 2 },
    { glob: "/", page_type: "landing", sort_order: 10 },
  ],
  components: [],
};
const page = (path, meta, main, file = `fixture${path}index.html`, parts) => ({ path, out: "x", file, rel: "x", meta: { name: path, title: path, description: "Fixture.", ...meta }, main, parts, jsonld: "", after: "", release: "live" });
const famParts = {
  header: `<div data-fh-region="header">${crumbNav([{ href: "/", label: "Firehorse" }, { href: "/lvl/", label: "Level" }, { label: "A" }])}<h1 class="sx-display" id="page-title">A<span>.</span></h1></div>`,
  pager: `<nav class="sx-pn" data-fh-region="pager" aria-label="Pager"><a href="/lvl/" rel="prev">Prev</a></nav>`,
  specimen: `<div class="fam-feature" data-fh-region="specimen"><p>Specimen.</p></div>`,
  anatomy: emptyState("anatomy", "No exploded view for this unit yet"),
  index: `<section data-fh-region="index"><p>Index.</p></section>`,
};
const dirParts = {
  header: `<section class="sx-hero sx-bp" data-fh-region="header"><h1 class="sx-display" id="page-title">Field<span>.</span></h1><p class="sx-lede">Directory shelf.</p></section>`,
  pager: `<nav class="sx-pn" data-fh-region="pager" aria-label="Previous and next directory"><a href="/lvl/" rel="prev">Prev</a><a href="/lvl/a/" rel="next">Next</a></nav>`,
  index: `<section class="sx-body" data-fh-region="index"><div class="sx-grid"><a class="sx-tile" href="/lvl/a/">Tile</a></div></section>`,
};
const grpParts = {
  header: `<div data-fh-region="header"><h1 class="sx-display" id="page-title">B<span>.</span></h1></div>`,
  pager: `<nav class="sx-pn" data-fh-region="pager" aria-label="Pager"></nav>`,
  index: `<section data-fh-region="index"><p>Index.</p></section>`,
};
const varParts = {
  header: `<div data-fh-region="header"><h1 class="sx-display" id="page-title">C<span>.</span></h1></div>`,
  pager: `<nav class="sx-pn" data-fh-region="pager" aria-label="Pager"></nav>`,
  specimen: `<figure data-fh-region="specimen"><p>Live.</p></figure>`,
  anatomy: `<section data-fh-region="anatomy"><p>Exploded.</p></section>`,
  markup: `<section data-fh-region="markup"><pre>markup</pre></section>`,
};
const list = [
  page("/", { tone: "sky", headline: "Fixture landing", lede: "A landing composed from its template.", summary: [{ value: "4", label: "Regions", blurb: "Header, nav, metrics and body." }] },
    `    <section id="intro" class="fh-section" data-tone="sky" aria-label="Intro"><p>Landing body.</p></section>`),
  page("/lvl/", { tone: "teal", headline: "Fixture level", lede: "A Level 1 page.", icon: "layers", chips: [["one", "One"], ["two", "Two"]] },
    `    <section id="one" class="fh-section" aria-label="One"><p>One.</p></section>\n    <section id="two" class="fh-section" aria-label="Two"><p>Two.</p></section>`),
  page("/lvl/dir/", { parent: "/lvl/", tone: "teal", headline: "Field directory" }, `    <section id="dir" class="fh-section" aria-label="Directory body"><p>Shelf body.</p></section>`, null, dirParts),
  page("/lvl/a/", { parent: "/lvl/", tone: "teal" }, `    <section id="a" class="fh-section" aria-label="A"><p>A.</p></section>`, null, famParts),
  page("/lvl/a/b/", { parent: "/lvl/a/", tone: "teal", headline: "Fixture group" }, `    <section id="b" class="fh-section" aria-label="B"><p>B.</p></section>`, null, grpParts),
  page("/lvl/a/b/c/", { parent: "/lvl/a/b/", tone: "teal" }, `    <section id="c" class="fh-section" aria-label="C"><p>C.</p></section>`, null, varParts),
];

console.log("TPL markup");
const shelf = loadTpls();
ok(tplOfItem("item.templates.tpl.1.6") === "TPL-1.6" && tplOfItem(null) === null, "an item path names its TPL (item.templates.tpl.1.6 → TPL-1.6)");
ok(shelf.get("TPL-1.1")?.regions.map((r) => r.name).join(" ") === "header nav metrics body", `TPL-1.1 regions from the Index source: ${shelf.get("TPL-1.1")?.regions.map((r) => r.name).join(" ")}`);
ok(shelf.get("TPL-1.1")?.regions.find((r) => r.name === "nav")?.optional === true, "sections.json marks the landing nav optional");
ok(shelf.get("TPL-1.6")?.regions.map((r) => r.name).join(" ") === "nav", "TPL-1.6 is the nav region alone");
// The docs site templates (idea #237): one per depth of the level tree and one per page type outside it.
for (const [id, regions] of [
  ["TPL-1.8", "header pager specimen anatomy markup body"], ["TPL-1.9", "header pager specimen anatomy index body"],
  ["TPL-1.10", "header pager index body"], ["TPL-1.11", "header nav facts filters index body"],
  ["TPL-1.12", "header nav body next"], ["TPL-1.13", "header specimen facts"], ["TPL-1.14", "header body"],
]) ok(shelf.get(id)?.regions.map((r) => r.name).join(" ") === regions, `${id} ${shelf.get(id)?.name ?? "(missing)"}: ${regions}`);
ok(tplOfItem("item.templates.tpl.1.10") === "TPL-1.10", "a two-digit variant names its TPL (tpl.1.10 → TPL-1.10)");
ok(shelf.get("TPL-1.11")?.regions.find((r) => r.name === "nav")?.optional === true, "the level landing's nav (TPL-1.6) is optional");

const roots = ["/lvl/"];
const templates = pageTemplates(list, gates, roots, shelf);
const ctx = assemble(list, templates);
const html = Object.fromEntries(list.map((p) => [p.path, render(p, ctx)]));
const mainOf = (h) => h.slice(h.indexOf("<main"), h.indexOf("</main>"));

console.log("landing (TPL-1.1)");
const land = mainOf(html["/"]);
ok(/<main [^>]*data-fh-template="landing" data-fh-tpl="TPL-1\.1" data-fh-regions="header metrics body"/.test(land), "<main> names landing, TPL-1.1 and the regions drawn");
ok(/<h1 class="fh-record__title" id="page-title">Fixture landing<\/h1>/.test(land), "the header region is an fh-record titled from @meta");
ok(/class="fh-metrics fh-metrics--four" data-fh-region="metrics"/.test(land) && land.includes("Header, nav, metrics and body."), "the metrics region carries @meta.summary");
ok(land.indexOf('data-fh-region="header"') < land.indexOf("Landing body."), "@main follows the shell (the body region)");

console.log("Level 1 (TPL-1.6)");
const lvl = mainOf(html["/lvl/"]);
ok(/<main [^>]*data-fh-template="level-1" data-fh-tpl="TPL-1\.6" data-fh-regions="nav body"/.test(lvl), "<main> names level-1, TPL-1.6 and the regions drawn");
ok(/<nav class="fh-tabs fh-tabs--sub" data-tone="teal" data-fh-region="nav"[^>]*>\s*<a href="#one">One<\/a>\s*<a href="#two">Two<\/a>/.test(lvl), "the nav region lists @meta.chips");
ok(!lvl.includes("site-page-hero") && !lvl.includes("site-dock"), "no hand-written head or dock");

for (const [path, m] of [["/", land], ["/lvl/", lvl]]) {
  ok(!/site-anchor/.test(m), `${path}: no site-anchor wrapper`);
  ok(!/class="[^"]*\bfh-tpl/.test(m), `${path}: no fh-tpl class (the family is held)`);
}

console.log("Level 2 (TPL-1.9), shell draws builder parts");
const fam = mainOf(html["/lvl/a/"]);
ok(/<main [^>]*data-fh-template="level-2" data-fh-tpl="TPL-1\.9" data-fh-regions="header pager specimen anatomy index body"/.test(fam), "<main> names level-2, TPL-1.9 and every drawn region");
ok((fam.match(/<h1\b/g) ?? []).length === 1, "one <h1> in the composed shell");
ok(!fam.includes("site-page-hero") && !fam.includes("site-dock"), "no hand-written head or dock");
ok(/data-fh-region="header"[\s\S]*<nav class="sx-crumb" aria-label="Breadcrumb" data-schema="breadcrumb">/.test(fam), "header region carries the breadcrumb nav");
ok(/data-fh-region="anatomy"[\s\S]*data-up-empty="anatomy"/.test(fam), "anatomy region draws the standard empty state when there is no exploded view");

console.log("directory shelf (TPL-1.9), header index pager");
const dir = mainOf(html["/lvl/dir/"]);
ok(/data-fh-region="header"[\s\S]*id="page-title"/.test(dir), "directory header region carries the page title");
ok(/data-fh-region="index"[\s\S]*sx-grid/.test(dir), "directory index region carries the tile grid");
ok(/class="sx-pn"/.test(dir) && /data-fh-region="pager"/.test(dir), "directory pager region matches the family shelf pager");

console.log("Level 3 (TPL-1.10), group parts");
const grp = mainOf(html["/lvl/a/b/"]);
ok(/<main [^>]*data-fh-template="level-3" data-fh-tpl="TPL-1\.10" data-fh-regions="header pager index body"/.test(grp), "<main> names level-3, TPL-1.10 and the regions drawn");

console.log("Level 4 (TPL-1.8), variant parts");
const vari = mainOf(html["/lvl/a/b/c/"]);
ok(/<main [^>]*data-fh-template="level-4" data-fh-tpl="TPL-1\.8" data-fh-regions="header pager specimen anatomy markup body"/.test(vari), "<main> names level-4, TPL-1.8 and the regions drawn");

console.log("Level 3 fixture depth without item (legacy)");
const legacyGates = {
  ...gates,
  templates: gates.templates.map((t) => (t.key === "level-3" ? { ...t, template_item_path: null } : t)),
  pages: gates.pages.filter((p) => p.path !== "/lvl/a/b/c/"),
};
const legacyList = list.filter((p) => p.path !== "/lvl/a/b/c/");
const legacyTemplates = pageTemplates(legacyList, legacyGates, roots, shelf);
const t3 = legacyTemplates.get("/lvl/a/b/");
ok(t3?.key === "level-3" && t3.tpl === null, "resolves to level-3, with no TPL when the row has no item");
ok(/^page-template: \/lvl\/a\/b\/ is at Level 3 \(level-3\), which has no template item/.test(t3?.warning ?? ""), `the compose step warns: ${t3?.warning}`);
const { failures, reports } = checkGates(legacyGates, [], censusOf(legacyList, roots));
ok(!failures.length, `check-gates passes${failures.length ? `: ${failures.join("; ")}` : ""}`);
ok((reports.get("page-template") ?? []).some((l) => l.startsWith("/lvl/a/b/ (live) resolves to level-3, which has no template item yet")), "check-gates reports it under page-template");

console.log("page-regions");
const resolved = resolvePages(gates, censusOf(list, roots));
const drawn = new Map([
  ["/", "header metrics body"],
  ["/lvl/", "nav body"],
  ["/lvl/dir/", "header pager index body"],
  ["/lvl/a/", "header pager specimen anatomy index body"],
  ["/lvl/a/b/", "header pager index body"],
  ["/lvl/a/b/c/", "header pager specimen anatomy markup body"],
]);
ok(!regionGaps(resolved.filter((p) => p.path === "/"), gates.templates, shelf, drawn).length, "all drawn required regions: no gap");
ok(!regionGaps(resolved.filter((p) => p.path === "/lvl/a/"), gates.templates, shelf, drawn).length, "TPL-1.9 fixture: every required region drawn");
ok(!regionGaps(resolved.filter((p) => p.path === "/lvl/a/b/"), gates.templates, shelf, drawn).length, "TPL-1.10 fixture: every required region drawn");
ok(!regionGaps(resolved.filter((p) => p.path === "/lvl/a/b/c/"), gates.templates, shelf, drawn).length, "TPL-1.8 fixture: every required region drawn");
const famGaps = regionGaps(resolved.filter((p) => p.path === "/lvl/a/"), gates.templates, shelf, new Map([["/lvl/a/", "body"]]));
ok(famGaps.length === 1 && famGaps[0].missing.join(" ") === "header pager specimen anatomy index", `body only on TPL-1.9: missing ${famGaps[0]?.missing.join(" ")}`);
const landPartial = regionGaps(resolved.filter((p) => p.path === "/"), gates.templates, shelf, new Map([["/", "header body"]]));
ok(landPartial[0]?.missing.includes("metrics") && !landPartial[0]?.missing.includes("nav"), "optional nav on TPL-1.1 is never required");
const noDraw = regionGaps(resolved.filter((p) => p.path === "/"), gates.templates, shelf, new Map([["/", null]]));
ok(noDraw.length === 1 && noDraw[0].missing.join(" ") === "header metrics body", "no regions drawn: every required one is missing");
const gapGates = { ...gates, gates: [...(gates.gates ?? []), { key: "page-regions", fails_build: false }] };
ok(!checkGates(gapGates, [], censusOf(list, roots)).failures.length, "checkGates still passes when pages have region gaps");

console.log("level landing (TPL-1.11)");
const lvl11Gates = {
  ...gates,
  templates: gates.templates.map((t) => (t.key === "level-1" ? { ...t, template_item_path: "item.templates.tpl.1.11" } : t)),
};
const specimenFam = {
  id: "BTN", name: "Button", summary: "A pressable control.", markup: '<button class="fh-button" data-fh="BTN">Label</button>', layer: "segment",
  groups: [{ id: "BTN-1", name: "Sizes", anchor: "c-button", variants: ["BTN-1.1"] }],
  variants: [{ id: "BTN-1.1", name: "Md", markup: '<button class="fh-button" data-fh="BTN">Md</button>' }],
};
const lvlSub = page("/lvl/cat/", { parent: "/lvl/", tone: "teal", headline: "Fixture category", summary: [{ value: "1", label: "Families", blurb: "Button only in this fixture." }] }, `    <section id="only" class="fh-section" aria-label="Only"><p>Body.</p></section>`);
lvlSub.specimenGrid = [{ path: "/lvl/cat/button/", specimen: specimenFam }];
lvlSub.specimenRedirects = new Map([["BTN", "/lvl/cat/button/"]]);
const lvl11List = [...list, lvlSub];
const lvl11Tpl = pageTemplates(lvl11List, lvl11Gates, ["/lvl/", "/lvl/cat/"], shelf).get("/lvl/cat/");
lvlSub.chips = [];
lvlSub.built = `    <section id="only" class="fh-section" aria-label="Only"><p>Body.</p></section>`;
const subLand = composeShell(lvlSub, lvl11Tpl, lvl11List).head + lvlSub.built;
ok(/^(header )?facts filters index body$/.test(composeShell(lvlSub, lvl11Tpl, lvl11List).regions.join(" ")), "TPL-1.11 draws facts, filters and index");
ok(/data-fh-region="facts"[\s\S]*Families/.test(subLand), "facts region carries summary counts");
ok(/data-fh-region="filters"[\s\S]*data-lv-filter/.test(subLand), "filters region carries the family filter row");
ok(/data-fh-region="index"[\s\S]*site-family/.test(subLand), "index region carries the family cards");
ok(!subLand.includes('id="families"'), "the category grid is not duplicated in the body");

console.log("article (TPL-1.12), next");
const articleGates = {
  ...gates,
  templates: [...gates.templates, { key: "article", kind: "page_type", depth: null, template_item_path: "item.templates.tpl.1.12", status: "live" }],
  pages: [...gates.pages, { path: "/read/a/", status: "live" }, { path: "/read/b/", status: "live" }],
};
const readA = page("/read/a/", { order: 1, headline: "Article A", lede: "First in the pair." }, `    <article class="fh-prose"><p>Article A body.</p></article>`);
const readB = page("/read/b/", { order: 2, headline: "Article B", lede: "Second in the pair." }, `    <article class="fh-prose"><p>Article B body.</p></article>`);
const articleList = [...list, readA, readB];
const readTpl = pageTemplates(articleList, articleGates, roots, shelf).get("/read/a/");
readA.built = readA.main;
const readShell = composeShell(readA, readTpl, articleList);
const readAHtml = readShell.head + readA.built + readShell.tail;
ok(readShell.regions.join(" ") === "header body next", `TPL-1.12 draws header, body, then next (${readShell.regions.join(" ")})`);
ok(readAHtml.indexOf("data-fh-region=\"next\"") > readAHtml.indexOf(readA.built.trim().slice(0, 40)), "next is drawn after the body, as TPL-1.12 orders it");
ok(/data-fh-region="next"[\s\S]*Article B/.test(readAHtml), "next region links to the next sibling by order");

if (failed) { console.error(`✗ compose: ${failed} check(s) failed`); process.exit(1); }
console.log("✓ compose: landing, Level 1 and unit pages draw every TPL region from the shell; a depth with no item falls back with a warning");
