// Build gates (migrations 515, 516): scripts/check-gates.mjs passes on today's data/gates.json, pages on disk and
// page census, and fails on a fixture with a live page that resolves to no template, a page on disk Helm does
// not list and a live family with no semantic type. Templates resolve by depth in the level tree, else by page
// type: the page's own source, else the first path rule, else Article.
//   node test/gates.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { censusOf, checkGates, diskPages, globMatch, resolvePages } from "../scripts/check-gates.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const today = JSON.parse(readFileSync(join(root, "data/gates.json"), "utf8"));
const onDisk = diskPages();
const census = JSON.parse(readFileSync(join(root, "data/page-census.json"), "utf8")).pages;
const failing = (gate, data, disk = onDisk, pages = census) => checkGates(data, disk, pages).failures.filter((f) => f.startsWith(`${gate}: `));
const allFail = (data) => ({ ...data, gates: data.gates.map((g) => ({ ...g, fails_build: true })) });
let n = 0;
const t = (name, fn) => { fn(); n++; };

t("today's export has the six gates, a template per depth and per page type, and the rules", () => {
  assert.deepEqual(today.gates.map((g) => g.key), ["page-template", "page-listed", "component-semantic-type", "class-conformance", "state-coverage", "facet-coverage"]);
  assert.equal(today.gates.find((g) => g.key === "class-conformance").fails_build, false, "class-conformance reports first (migration 525)");
  for (const key of ["state-coverage", "facet-coverage"]) assert.equal(today.gates.find((g) => g.key === key).fails_build, false, `${key} warns first (migration 536)`);
  assert.ok(Array.isArray(today.state_gaps) && Array.isArray(today.facet_gaps) && Array.isArray(today.facet_orphans), "ST1 exports the gaps");
  assert.deepEqual(today.templates.filter((x) => x.kind === "depth").map((x) => x.depth), [1, 2, 3, 4, 5, 6, 7]);
  for (const key of ["landing", "article", "legal", "form", "index", "system", "demo"]) {
    assert.ok(today.templates.some((x) => x.key === key && x.kind === "page_type"), `page type ${key} is seeded`);
  }
  assert.ok(today.rules.some((r) => r.glob === "/legal/**" && r.page_type === "legal"));
  assert.ok(today.pages.length >= 25 && today.pages.every((p) => !("template_key" in p)), "no page stores a template");
  assert.ok(today.components.length > 0);
});

// A small tree: a level landing, a category landing a hand page sits under, and pages the build drew below them.
const drawn = (path, parent) => ({ path, file: null, meta: { parent }, release: "live", main: "" });
const hand = (path, meta = {}, main = "") => ({ path, file: `../../apps/site/src/pages${path}index.html`, meta, release: "live", main });
const tree = censusOf([
  hand("/settings/"), drawn("/settings/density/", "/settings/"), drawn("/settings/density/spacers/", "/settings/density/"),
  drawn("/settings/density/spacers/sm/", "/settings/density/spacers/"),
  drawn("/composites/cube/", "/composites/"), drawn("/composites/cube/cube-cards/", "/composites/"), hand("/composites/"),
  hand("/pro/"), hand("/pro/keys/", { parent: "/pro/" }), drawn("/pro/keys/key-field/", "/pro/keys/"),
  hand("/guidelines/"), hand("/guidelines/other-systems/", { parent: "/guidelines/" }),
  hand("/about/"), hand("/legal/terms/"), hand("/legal/odd/", {}, '<div data-fh-page-type="form">'), hand("/x/", { pageType: "system" }),
], ["/settings/", "/composites/", "/pro/keys/"], [{ path: "/playground.html", status: "hold", source_type: null }]);
const at = (path, rows = resolvePages(today, tree)) => rows.find((p) => p.path === path);

t("resolution by depth: landings are 1, then one level per address segment below the landing", () => {
  const depth = (path) => tree.find((p) => p.path === path).depth;
  assert.deepEqual(["/settings/", "/settings/density/", "/settings/density/spacers/", "/settings/density/spacers/sm/"].map(depth), [1, 2, 3, 4]);
  assert.equal(depth("/composites/cube/cube-cards/"), 3, "a family filed in a directory sits below it");
  assert.deepEqual(["/pro/keys/", "/pro/keys/key-field/"].map(depth), [1, 2], "a category landing deeper in the site is still Level 1");
  assert.equal(depth("/guidelines/other-systems/"), null, "a hand page under a hand page is not in the tree");
  assert.equal(depth("/pro/"), null);
  assert.deepEqual(at("/settings/density/spacers/"), { path: "/settings/density/spacers/", status: "live", depth: 3, type: null, from: "depth", template: "level-3" });
});

t("resolution by type: source, then the first rule, then Article", () => {
  assert.deepEqual([at("/about/").type, at("/about/").from], ["article", "default"]);
  assert.deepEqual([at("/legal/terms/").type, at("/legal/terms/").from], ["legal", "rule"], "a path rule beats the default");
  assert.deepEqual([at("/legal/odd/").type, at("/legal/odd/").from], ["form", "source"], "a source type beats a rule");
  assert.deepEqual([at("/x/").type, at("/x/").from], ["system", "source"], "pageType in @meta is a source type");
  assert.deepEqual([at("/pro/").type, at("/playground.html").type, at("/guidelines/other-systems/").type], ["landing", "demo", "article"]);
  const first = { ...today, rules: [{ glob: "/legal/terms/", page_type: "index", sort_order: 1 }, ...today.rules] };
  assert.equal(at("/legal/terms/", resolvePages(first, tree)).type, "index", "the first rule by sort order wins");
  assert.ok(globMatch("/legal/**", "/legal/") && globMatch("/legal/**", "/legal/a/b/") && globMatch("/*.html", "/p.html"));
  assert.ok(!globMatch("/*.html", "/a/p.html") && !globMatch("/pro/", "/pro/keys/"));
});

t("page-template: passes on today's census; fails on a live page at a depth or of a type with no template", () => {
  assert.deepEqual(failing("page-template", today), []);
  const noL2 = { ...today, templates: today.templates.filter((x) => x.depth !== 2) };
  assert.deepEqual(failing("page-template", noL2, [], tree), [
    "page-template: /composites/cube/ (live) is at Level 2, which has no template; add it in Helm › Firehorse › Templates",
    "page-template: /pro/keys/key-field/ (live) is at Level 2, which has no template; add it in Helm › Firehorse › Templates",
    "page-template: /settings/density/ (live) is at Level 2, which has no template; add it in Helm › Firehorse › Templates",
  ]);
  assert.ok(failing("page-template", noL2).length > 0, "today's census has live Level 2 pages");
  const oddType = [...tree, { path: "/odd-held/", status: "hold", depth: null, source_type: "nope" }, { path: "/odd/", status: "live", depth: null, source_type: "nope" }];
  assert.deepEqual(failing("page-template", today, [], oddType), ["page-template: /odd/ (live) is page type nope (source), which has no template; add it in Helm › Firehorse › Templates"]);
  assert.ok(checkGates(today, [], oddType).reports.get("page-template").some((l) => l.startsWith("/odd-held/")), "a held page is reported");
  const noArticle = { ...today, templates: today.templates.filter((x) => x.key !== "article") };
  assert.ok(failing("page-template", noArticle, [], tree).some((f) => f.includes("/about/ (live) is page type article (default)")));
});

t("page-listed: passes on today's data; fails on a page on disk that Helm does not list", () => {
  assert.deepEqual(failing("page-listed", today), []);
  assert.deepEqual(failing("page-listed", today, [...onDisk, "/fixture-on-disk/"]), ["page-listed: /fixture-on-disk/ is on disk but not in firehorse.pages; add it in Helm"]);
});

t("component-semantic-type: passes on today's data; fails on a live family with no semantic type", () => {
  assert.deepEqual(failing("component-semantic-type", today), []);
  const typed = { ...today, components: today.components.filter((c) => c.semantic_type_key) };
  const fixture = allFail({ ...typed, components: [...typed.components, { id: "ZZZ", name: "Fixture", status: "live", layer: "component", semantic_type_key: null }, { id: "ZZY", name: "Held", status: "hold", layer: "component", semantic_type_key: null }] });
  assert.deepEqual(failing("component-semantic-type", fixture), ["component-semantic-type: ZZZ Fixture (live) has no semantic type; set it, or the segments.kind.layout facet, in Helm › Firehorse › Components"]);
  // A family faceted as layout needs no semantic type (riig.stewardship.semantic_type, migration 518).
  const layout = { ...fixture, semantic_exempt_facets: ["segments.kind.layout"], components: fixture.components.map((c) => (c.id === "ZZZ" ? { ...c, facets: ["segments.kind.layout"] } : c)) };
  assert.deepEqual(failing("component-semantic-type", layout), []);
  // A gate Helm set not to fail the build reports the same row instead.
  const off = { ...fixture, gates: fixture.gates.map((g) => (g.key === "component-semantic-type" ? { ...g, fails_build: false } : g)) };
  assert.deepEqual(failing("component-semantic-type", off), []);
  assert.ok(checkGates(off, onDisk).reports.get("component-semantic-type").some((l) => l.startsWith("ZZZ ") && l.endsWith("[live]")));
});

t("state-coverage and facet-coverage warn now: every gap is reported, none fails the build until Helm sets the gate to fail", () => {
  const gaps = {
    ...today,
    state_gaps: [{ id: "TBL-1", status: "live", states: ["empty", "error", "loading"] }, { id: "TBL-2", status: null, states: ["empty"] }],
    facet_gaps: [{ id: "DIV-1", kind: "family", status: "live", pending: 2 }],
    facet_orphans: [{ unit_level_key: "components", unit_id: "GONE", facet_key: "segments.kind.control" }],
  };
  assert.deepEqual(failing("state-coverage", gaps), []);
  assert.deepEqual(failing("facet-coverage", gaps), []);
  const r = checkGates(gaps, onDisk).reports;
  assert.deepEqual(r.get("state-coverage").map((l) => l.split(" ")[0]), ["TBL-1", "TBL-2"]);
  assert.ok(r.get("state-coverage")[0].includes("missing required states empty, error, loading") && r.get("state-coverage")[0].endsWith("[live]"));
  assert.ok(r.get("facet-coverage").some((l) => l.startsWith("DIV-1 ") && l.includes("2 proposals waiting for review")));
  assert.ok(r.get("facet-coverage").some((l) => l.startsWith("GONE ") && l.includes("names no unit")));
  const on = { ...gaps, gates: gaps.gates.map((g) => (["state-coverage", "facet-coverage"].includes(g.key) ? { ...g, fails_build: true } : g)) };
  assert.deepEqual(failing("state-coverage", on), [
    "state-coverage: TBL-1 (live) is missing required states empty, error, loading; draw them or mark them not applicable in Helm › Firehorse › Components › TBL-1 › States",
  ], "set to fail, a live unit's gap fails and a unit that follows its family is reported");
  assert.equal(failing("facet-coverage", on).length, 2, "a live unit with no facet and an orphan row fail once the gate fails");
});

t("the script exits 1 with one line per problem on the fixture, 0 on today's export", () => {
  const ok = spawnSync(process.execPath, [join(root, "scripts/check-gates.mjs")], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  const dir = join(root, "test/.gates-fixture");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "gates.json");
  const fixture = allFail({ ...today, templates: today.templates.filter((x) => x.depth !== 4),
    components: [...today.components.filter((c) => c.semantic_type_key), { id: "ZZZ", name: "Fixture", status: "live", layer: "component", semantic_type_key: null }] });
  writeFileSync(file, JSON.stringify(fixture));
  const bad = spawnSync(process.execPath, [join(root, "scripts/check-gates.mjs"), "--gates", file], { encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /check-gates: \d+ problem\(s\)\n  page-template: \/[^\n]* is at Level 4, which has no template[^]*\n  component-semantic-type: ZZZ /);
  assert.match(ok.stdout, /check-gates: Level 4 → level-4: \d+ pages/);
});

console.log(`gates: ${n} tests pass`);

// The class-conformance gate's own tests (scripts/conformance.mjs), run with the other gates.
await import("./conformance.test.mjs");
