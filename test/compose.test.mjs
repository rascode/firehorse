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
import { checkGates, censusOf } from "../scripts/check-gates.mjs";

let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };

const gates = {
  gates: [{ key: "page-template", fails_build: true }],
  templates: [
    { key: "level-1", kind: "depth", depth: 1, template_item_path: "item.templates.tpl.1.6", status: "live" },
    { key: "level-2", kind: "depth", depth: 2, template_item_path: null, status: "live" },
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
  page("/lvl/a/", { parent: "/lvl/", tone: "teal" }, `    <section id="a" class="fh-section" aria-label="A"><p>A.</p></section>`, null),
  page("/lvl/a/b/", { parent: "/lvl/a/", tone: "teal", headline: "Fixture group" }, `    <section id="b" class="fh-section" aria-label="B"><p>B.</p></section>`, null),
];

console.log("TPL markup");
const shelf = loadTpls();
ok(tplOfItem("item.templates.tpl.1.6") === "TPL-1.6" && tplOfItem(null) === null, "an item path names its TPL (item.templates.tpl.1.6 → TPL-1.6)");
ok(shelf.get("TPL-1.1")?.regions.map((r) => r.name).join(" ") === "header nav metrics body", `TPL-1.1 regions from the Index source: ${shelf.get("TPL-1.1")?.regions.map((r) => r.name).join(" ")}`);
ok(shelf.get("TPL-1.1")?.regions.find((r) => r.name === "nav")?.optional === true, "sections.json marks the landing nav optional");
ok(shelf.get("TPL-1.6")?.regions.map((r) => r.name).join(" ") === "nav", "TPL-1.6 is the nav region alone");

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

console.log("Level 3, no template item");
const deep = mainOf(html["/lvl/a/b/"]);
const t3 = templates.get("/lvl/a/b/");
ok(t3?.key === "level-3" && t3.tpl === null, "resolves to level-3, with no TPL");
ok(/^page-template: \/lvl\/a\/b\/ is at Level 3 \(level-3\), which has no template item/.test(t3?.warning ?? ""), `the compose step warns: ${t3?.warning}`);
ok(/<main id="main" class="fh-main">/.test(deep) && /class="fh-section site-page-hero/.test(deep), "keeps today's fh-section opener and an uncomposed <main>");
const { failures, reports } = checkGates(gates, [], censusOf(list, roots));
ok(!failures.length, `check-gates passes${failures.length ? `: ${failures.join("; ")}` : ""}`);
ok((reports.get("page-template") ?? []).some((l) => l.startsWith("/lvl/a/b/ (live) resolves to level-3, which has no template item yet")), "check-gates reports it under page-template");

if (failed) { console.error(`✗ compose: ${failed} check(s) failed`); process.exit(1); }
console.log("✓ compose: landing and Level 1 pages are composed from their TPL; a depth with no item falls back with a warning");
