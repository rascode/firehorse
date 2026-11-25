// Class conformance (idea #220, semantic facets T5): scripts/conformance.mjs on a fixture page with one
// non-Firehorse class in each band (strong 0.90 and above assigned, fair 0.80 to 0.90 provisional, weak below
// 0.80 queued), over fixture match data so the bands do not move with Helm. Then today's report, when the site
// has been built: every finding carries the status its band gives it.
//   node test/conformance.test.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  STATUS_OF_BAND, classesOfCss, elementsOf, isPublic, nameScore, parseClass, pathOfFile, scanPages, summarize, unitsOf,
} from "../scripts/conformance.mjs";
import { matchDataFromExports } from "../scripts/match.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let n = 0;
const t = (name, fn) => { fn(); n++; };

const fhClasses = classesOfCss(".fh-page{} .fh-table{} .fh-table__cell{} .fh-tabs{} .fh-tabs__tab{} .fh-tabs-bar{} /* .fh-commented{} */");
const facet = (key) => ({ key, namespace: key.split(".")[1] ?? "level" });
const data = matchDataFromExports(
  {
    components: [
      { id: "TBL", name: "Table", status: "live", layer: "composite", semantic_type_key: "entity_reference", facets: ["composites.kind.collection"] },
      { id: "TAB", name: "Tabs", status: "live", layer: "segment", semantic_type_key: "short_text", facets: ["segments.kind.control"] },
      { id: "OLD", name: "Hero", status: "hold", layer: "composite", semantic_type_key: "title", facets: [] },
    ],
  },
  {
    facets: ["composites", "segments", "composites.kind.collection", "segments.kind.control", "segments.surface.interactive", "structures.kind.nav", "components.value.reference", "components.value.short_text"].map(facet),
    layer_default_facets: { composites: ["composites"], segments: ["segments", "segments.surface.interactive"] },
    semantic_type_facets: { entity_reference: ["components.value.reference"], short_text: ["components.value.short_text"], title: ["components.value.short_text"] },
  },
);
const index = { owners: { "fh-table": "TBL", "fh-tabs": "TAB", "fh-hero": "OLD" } };
const html = readFileSync(join(root, "test/conformance.fixture.html"), "utf8");
const findings = scanPages([{ path: "/fixture/", html }], { data, index, fhClasses });
const of = (cls) => findings.find((f) => f.class === cls);

t("Firehorse classes come from the CSS, comments left out", () => {
  assert.ok(fhClasses.has("fh-tabs__tab") && !fhClasses.has("fh-commented"));
});

t("elements: class lists, the selector under two ancestors, context from tag, role and ancestors; script and style skipped", () => {
  const els = elementsOf(html);
  assert.ok(!els.some((e) => e.classes.some((c) => c.startsWith("ignored"))), "no class from a script or style body");
  const td = els.find((e) => e.classes.includes("fh-table__cell"));
  assert.deepEqual(td.facets, ["composites.kind.collection"], "a cell inherits its table's collection");
  const tab = els.find((e) => e.tag === "a");
  assert.ok(tab.facets.includes("structures.kind.nav") && tab.facets.includes("segments.surface.interactive"));
  assert.deepEqual(td.path, ["table.site-table", "tr"]);
});

t("only non-Firehorse classes are findings, one per class", () => {
  assert.deepEqual(findings.map((f) => f.class), ["site-hero", "site-table", "site-tabs"]);
  assert.equal(of("site-table").selector, "body > main.fh-page > table.site-table");
});

t("strong: the counterpart exists and the context agrees, assigned automatically", () => {
  const f = of("site-table");
  assert.equal(f.unit, "TBL");
  assert.equal(f.unit_class, "fh-table");
  assert.equal(f.confidence, 1);
  assert.equal(f.band, "strong");
  assert.equal(f.status, "assigned");
  assert.equal(f.explain.via, "matcher");
  // A collection family is asked for many, so the matcher requires the collection facet rather than boosting it.
  assert.deepEqual(f.explain.context, ["composites.kind.collection"]);
  assert.equal(f.explain.context_score, 1);
});

t("fair: the counterpart exists but the family lacks the nav context, assigned provisionally", () => {
  const f = of("site-tabs");
  assert.equal(f.unit, "TAB");
  assert.equal(f.confidence, 0.85);
  assert.equal(f.band, "fair");
  assert.equal(f.status, "provisional");
  assert.deepEqual(f.explain.context, ["structures.kind.nav"]);
});

t("weak: no live unit shares a word (the held Hero does not count), queued for a human", () => {
  const f = of("site-hero");
  assert.equal(f.unit, null);
  assert.equal(f.confidence, 0);
  assert.equal(f.band, "weak");
  assert.equal(f.status, "queued");
});

t("the bands' edges: 0.90 is strong, a partial name is weak but still proposed", () => {
  const units = unitsOf(data, index, fhClasses);
  const [table] = scanPages([{ path: "/e/", html: '<table><tr><td class="site-table__odd">x</td></tr></table>' }], { data, index, fhClasses });
  assert.equal(table.confidence, 0.9);
  assert.equal(table.status, "assigned");
  const [tools] = scanPages([{ path: "/e/", html: '<div class="site-table-tools">x</div>' }], { data, index, fhClasses });
  assert.equal(tools.unit, "TBL");
  assert.equal(tools.confidence, 0.5);
  assert.equal(tools.status, "queued");
  assert.equal(nameScore(parseClass("sx-tbl"), units.find((u) => u.id === "TBL"), fhClasses).score, 1, "tbl reads as table");
});

t("a block the Index does not own goes to the owned block it extends", () => {
  const tab = unitsOf(data, index, fhClasses).find((u) => u.id === "TAB");
  assert.deepEqual(tab.blocks.map((b) => b.block).sort(), ["fh-tabs", "fh-tabs-bar"]);
});

t("pages: site paths, and held pages are not public", () => {
  assert.equal(pathOfFile("/d", "/d/data/index.html"), "/data/");
  assert.equal(pathOfFile("/d", "/d/artifact.html"), "/artifact.html");
  const gates = { pages: [{ path: "/admin/", status: "hold" }, { path: "/data/", status: "live" }] };
  assert.ok(isPublic("/data/table/", gates));
  assert.ok(!isPublic("/admin/", gates) && !isPublic("/admin/keys/", gates));
});

t("summary counts by band and status", () => {
  const s = summarize(findings);
  assert.deepEqual(s.bands, { strong: 1, fair: 1, weak: 1 });
  assert.deepEqual(s.status, { assigned: 1, provisional: 1, queued: 1 });
});

const report = join(root, "site/dist/conformance.json");
if (existsSync(report)) {
  t("today's report: one finding per class, each with the status of its band", () => {
    const r = JSON.parse(readFileSync(report, "utf8"));
    assert.equal(r.gate.key, "class-conformance");
    assert.equal(new Set(r.findings.map((f) => f.class)).size, r.findings.length);
    for (const f of r.findings) assert.equal(f.status, STATUS_OF_BAND[f.band], f.class);
    assert.equal(r.summary.findings, r.findings.length);
  });
}

console.log(`conformance: ${n} tests pass`);
