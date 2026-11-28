#!/usr/bin/env node
// Page templates (LP1, idea #218): pages.mjs composes a page from the TPL its depth or page type resolves to.
// Fixture pages, a fixture gates export and the real TPL markup (sections.json and the Index source):
//   - a landing page (TPL-1.1) and a Level 1 page (TPL-1.6) render through the compose step: <main> names the
//     template, the shell draws the template's regions with public families, and no site-anchor wrapper or fh-tpl
//     class appears;
//   - a Level 3 page, whose template has no item path, falls back to today's fh-section opener with a warning,
//     and check-gates reports it under page-template without failing.
//   node test/compose.test.mjs
import { assemble, render, pageTemplates, loadTpls, tplOfItem } from "../scripts/pages.mjs";
import { checkGates, censusOf, regionGaps } from "../scripts/check-gates.mjs";
import { resolvePages } from "../scripts/page-resolve.mjs";
import { crumbNav } from "../scripts/levels.mjs";

let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };

const gates = {
  gates: [{ key: "page-template", fails_build: true }],
  templates: [
    { key: "level-1", kind: "depth", depth: 1, template_item_path: "item.templates.tpl.1.6", status: "live" },
    { key: "level-2", kind: "depth", depth: 2, template_item_path: "item.templates.tpl.1.9", status: "live" },
    { key: "level-3", kind: "depth", depth: 3, template_item_path: null, status: "live" },
    { key: "landing", kind: "page_type", depth: null, template_item_path: "item.templates.tpl.1.1", status: "live" },
  ],
  rules: [{ glob: "/", page_type: "landing", sort_order: 10 }],
  pages: [{ path: "/", status: "live" }, { path: "/lvl/", status: "live" }, { path: "/lvl/a/", status: "live" }, { path: "/lvl/a/b/", status: "live" }],
  components: [],
};
const page = (path, meta, main, file = `fixture${path}index.html`) => ({ path, out: "x", file, rel: "x", meta: { name: path, title: path, description: "Fixture.", ...meta }, main, jsonld: "", after: "", release: "live" });
const list = [
  page("/", { tone: "sky", headline: "Fixture landing", lede: "A landing composed from its template.", summary: [{ value: "4", label: "Regions", blurb: "Header, nav, metrics and body." }] },
    `    <section id="intro" class="fh-section" data-tone="sky" aria-label="Intro"><p>Landing body.</p></section>`),
  page("/lvl/", { tone: "teal", headline: "Fixture level", lede: "A Level 1 page.", icon: "layers", chips: [["one", "One"], ["two", "Two"]] },
    `    <section id="one" class="fh-section" aria-label="One"><p>One.</p></section>\n    <section id="two" class="fh-section" aria-label="Two"><p>Two.</p></section>`),
  // A generated unit page brings its own hero (catalog-family, catalog-group, catalog-item): its <h1> and crumb.
  page("/lvl/a/", { parent: "/lvl/", tone: "teal" }, `<div class="sx lv lv--fam">${crumbNav([{ href: "/", label: "Firehorse" }, { href: "/lvl/", label: "Level" }, { label: "A" }])}<h1 class="sx-display">A<span>.</span></h1></div>\n    <section id="a" class="fh-section" aria-label="A"><p>A.</p></section>`, null),
  page("/lvl/a/b/", { parent: "/lvl/a/", tone: "teal", headline: "Fixture group" }, `    <section id="b" class="fh-section" aria-label="B"><p>B.</p></section>`, null),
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
ok(/<main [^>]*data-fh-template="level-1" data-fh-tpl="TPL-1\.6" data-fh-regions="header nav body"/.test(lvl), "<main> names level-1, TPL-1.6 and the regions drawn");
ok(/<nav class="fh-tabs fh-tabs--sub" data-tone="teal" data-fh-region="nav"[^>]*>\s*<a href="#one">One<\/a>\s*<a href="#two">Two<\/a>/.test(lvl), "the nav region lists @meta.chips");
ok(!lvl.includes("site-page-hero") && !lvl.includes("site-dock"), "no hand-written head or dock");

for (const [path, m] of [["/", land], ["/lvl/", lvl]]) {
  ok(!/site-anchor/.test(m), `${path}: no site-anchor wrapper`);
  ok(!/class="[^"]*\bfh-tpl/.test(m), `${path}: no fh-tpl class (the family is held)`);
}

console.log("Level 2 (TPL-1.9), a page that brings its own hero");
const fam = mainOf(html["/lvl/a/"]);
ok(/<main [^>]*data-fh-template="level-2" data-fh-tpl="TPL-1\.9" data-fh-regions="body"/.test(fam), "<main> names level-2, TPL-1.9 and the body region alone");
ok((fam.match(/<h1\b/g) ?? []).length === 1, "one <h1>: the page's own, with no page hero over it");
ok(!fam.includes("site-page-hero") && !fam.includes("site-dock"), "no hand-written head or dock");
ok(/<nav class="sx-crumb" aria-label="Breadcrumb" data-schema="breadcrumb">[\s\S]*<ol><li><a href="\/">Firehorse<\/a><\/li>[\s\S]*<b aria-current="page">A<\/b><\/li><\/ol><\/nav>/.test(fam), "its breadcrumb is a list in a nav with data-schema, the last one the page");

console.log("Level 3, no template item");
const deep = mainOf(html["/lvl/a/b/"]);
const t3 = templates.get("/lvl/a/b/");
ok(t3?.key === "level-3" && t3.tpl === null, "resolves to level-3, with no TPL");
ok(/^page-template: \/lvl\/a\/b\/ is at Level 3 \(level-3\), which has no template item/.test(t3?.warning ?? ""), `the compose step warns: ${t3?.warning}`);
ok(/<main id="main" class="fh-main">/.test(deep) && /class="fh-section site-page-hero/.test(deep), "keeps today's fh-section opener and an uncomposed <main>");
const { failures, reports } = checkGates(gates, [], censusOf(list, roots));
ok(!failures.length, `check-gates passes${failures.length ? `: ${failures.join("; ")}` : ""}`);
ok((reports.get("page-template") ?? []).some((l) => l.startsWith("/lvl/a/b/ (live) resolves to level-3, which has no template item yet")), "check-gates reports it under page-template");

console.log("page-regions");
const resolved = resolvePages(gates, censusOf(list, roots));
const drawn = new Map([
  ["/", "header metrics body"],
  ["/lvl/", "header nav body"],
  ["/lvl/a/", "body"],
  ["/lvl/a/b/", null],
]);
ok(!regionGaps(resolved.filter((p) => p.path === "/"), gates.templates, shelf, drawn).length, "all drawn required regions: no gap");
const famGaps = regionGaps(resolved.filter((p) => p.path === "/lvl/a/"), gates.templates, shelf, drawn);
ok(famGaps.length === 1 && famGaps[0].missing.join(" ") === "header pager specimen anatomy index", `body only on TPL-1.9: missing ${famGaps[0]?.missing.join(" ")}`);
const landPartial = regionGaps(resolved.filter((p) => p.path === "/"), gates.templates, shelf, new Map([["/", "header body"]]));
ok(landPartial[0]?.missing.includes("metrics") && !landPartial[0]?.missing.includes("nav"), "optional nav on TPL-1.1 is never required");
const noDraw = regionGaps(resolved.filter((p) => p.path === "/"), gates.templates, shelf, new Map([["/", null]]));
ok(noDraw.length === 1 && noDraw[0].missing.join(" ") === "header metrics body", "no regions drawn: every required one is missing");
const gapGates = { ...gates, gates: [...(gates.gates ?? []), { key: "page-regions", fails_build: false }] };
ok(!checkGates(gapGates, [], censusOf(list, roots)).failures.length, "checkGates still passes when pages have region gaps");

if (failed) { console.error(`✗ compose: ${failed} check(s) failed`); process.exit(1); }
console.log("✓ compose: landing, Level 1 and Level 2 pages are composed from their TPL; a depth with no item falls back with a warning");
