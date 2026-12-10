// Matcher (idea #220, semantic facets T2): scripts/match.mjs ranks the components that can present a semantic
// type. Fixtures for a value, a collection, a container and a layout (layout never matches a value), the
// required/optional policy, stable order, the confidence bands T5 reads, today's exports and the CLI.
//   node test/match.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { BANDS, bandOf, hasFacet, loadMatchData, matchComponents, resolveFacet } from "../scripts/match.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let n = 0;
const t = (name, fn) => { try { fn(); n++; } catch (e) { e.message = `${name}: ${e.message}`; throw e; } };
const ids = (r) => r.matches.map((m) => m.id);

const fixture = {
  policy: "required_facets_all_match; optional_boost_only",
  facets: [
    { key: "segments.kind.layout", namespace: "kind" },
    { key: "composites.kind.collection", namespace: "kind" },
    { key: "composites.kind.container", namespace: "kind" },
    { key: "segments.surface.interactive", namespace: "surface" },
    { key: "components.value.reference", namespace: "value" },
    { key: "components.value.contact", namespace: "value" },
  ],
  layerDefaults: { segments: ["segments", "segments.surface.interactive"], composites: ["composites"] },
  typeFacets: {
    entity_reference: ["components.value.reference"],
    person_ref: ["components.value.reference", "components.value.contact"],
    email: ["components.value.contact"],
  },
  exemptFacets: ["segments.kind.layout"],
  components: [
    { id: "VAL", name: "Value", status: "live", layer: "segment", semantic_type_key: "email", facets: [] },
    { id: "COL", name: "Collection", status: "live", layer: "composite", semantic_type_key: "entity_reference", facets: ["composites.kind.collection"] },
    { id: "CON", name: "Container", status: "live", layer: "composite", semantic_type_key: "entity_reference", facets: ["composites.kind.container"] },
    { id: "LAY", name: "Layout", status: "live", layer: "segment", semantic_type_key: "entity_reference", facets: ["segments.kind.layout"] },
    { id: "SET", name: "Setting", status: "live", layer: "setting", semantic_type_key: "entity_reference", facets: [] },
    { id: "HLD", name: "Held", status: "hold", layer: "composite", semantic_type_key: "entity_reference", facets: ["composites.kind.collection"] },
    { id: "NBR", name: "Neighbour", status: "live", layer: "composite", semantic_type_key: "person_ref", facets: ["composites.kind.collection"] },
  ].map((c, i) => ({ ...c, kind: "family", family: null, order: i })),
};

t("facets satisfy their ancestors; slugs resolve within a namespace", () => {
  assert.ok(hasFacet(["composites.kind.collection"], "composites.kind"));
  assert.ok(!hasFacet(["composites.kind.collection"], "composites.kind.container"));
  assert.equal(resolveFacet(fixture.facets, "collection", "kind"), "composites.kind.collection");
  assert.equal(resolveFacet(fixture.facets, "interactive", "surface"), "segments.surface.interactive");
});

t("collection: many requires composites.kind.collection; the type outranks a value neighbour", () => {
  const r = matchComponents(fixture, { semanticType: "entity_reference", many: true });
  assert.deepEqual(ids(r), ["COL", "NBR"]);
  assert.equal(r.matches[0].confidence, 1);
  assert.equal(r.matches[1].confidence, 0.65);
  assert.deepEqual(r.matches[1].explain.shared_value_facets, ["components.value.reference"]);
  assert.deepEqual(r.left_out, { candidates: 6, level: 1, exempt: 1, cardinality: 0, required: 1, unrelated: 1, held: 1 });
});

t("container: one value leaves collections out", () => {
  assert.deepEqual(ids(matchComponents(fixture, { semanticType: "entity_reference" })), ["CON"]);
  assert.deepEqual(ids(matchComponents(fixture, { semanticType: "entity_reference", context: { kind: "container" } })), ["CON"]);
});

t("value: an optional surface boosts, a missed one only lowers to fair", () => {
  const hit = matchComponents(fixture, { semanticType: "email", context: { surface: "interactive" } });
  assert.equal(hit.matches[0].id, "VAL");
  assert.equal(hit.matches[0].confidence, 1);
  const miss = matchComponents(fixture, { semanticType: "entity_reference", context: { surface: "interactive" } });
  assert.equal(miss.matches[0].confidence, 0.85);
  assert.equal(miss.matches[0].band, "fair");
});

t("layout never matches a value, whatever the context", () => {
  for (const many of [true, false]) {
    for (const context of [{}, { kind: "layout" }, { surface: "interactive" }]) {
      assert.ok(!ids(matchComponents(fixture, { semanticType: "entity_reference", many, context })).includes("LAY"));
    }
  }
});

t("stable order: same result twice, and catalog order (not input position) breaks ties", () => {
  const q = { semanticType: "person_ref", many: true };
  assert.deepEqual(matchComponents(fixture, q), matchComponents(fixture, q));
  const shuffled = { ...fixture, components: [...fixture.components].reverse() };
  assert.deepEqual(ids(matchComponents(shuffled, { semanticType: "entity_reference", many: true })), ["COL", "NBR"]);
});

t("bands T5 reads: strong 0.90 and above, fair 0.80 to 0.90, weak below 0.80", () => {
  assert.deepEqual(BANDS.map((b) => b.key), ["strong", "fair", "weak"]);
  assert.deepEqual([1, 0.9, 0.899, 0.8, 0.799, 0].map(bandOf), ["strong", "strong", "fair", "fair", "weak", "weak"]);
});

t("today's exports: entity_reference many lists DTB, TBL, LST first; every confidence is 0 to 1", () => {
  const data = loadMatchData();
  assert.deepEqual(ids(matchComponents(data, { semanticType: "entity_reference", many: true })).slice(0, 3), ["DTB", "TBL", "LST"]);
  for (const type of Object.keys(data.typeFacets)) {
    for (const many of [true, false]) {
      for (const m of matchComponents(data, { semanticType: type, many }).matches) {
        assert.ok(m.confidence >= 0 && m.confidence <= 1, `${type} ${m.id} ${m.confidence}`);
        assert.ok(["segments", "composites", "components", "structures"].includes(m.level), `${type} ${m.id} at ${m.level}`);
      }
    }
  }
});

t("CLI: firehorse-match entity_reference --many", () => {
  const run = spawnSync(process.execPath, [join(root, "scripts/match.mjs"), "entity_reference", "--many", "--json"], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(run.stdout).matches.slice(0, 3).map((m) => m.id), ["DTB", "TBL", "LST"]);
  assert.equal(spawnSync(process.execPath, [join(root, "scripts/match.mjs")], { encoding: "utf8" }).status, 1, "no type is a usage error");
});

t("public data/match-data.json (T7) ranks exactly as the full exports, and names no held family", () => {
  const full = loadMatchData();
  const pub = loadMatchData({ data: join(root, "data/match-data.json") });
  const types = new Set([...Object.keys(full.typeFacets), ...full.components.map((c) => c.semantic_type_key).filter(Boolean)]);
  for (const type of types) {
    for (const many of [true, false]) {
      const a = matchComponents(full, { semanticType: type, many });
      const b = matchComponents(pub, { semanticType: type, many });
      assert.deepEqual(b.matches, a.matches, `${type}${many ? " many" : ""}`);
      assert.deepEqual(b.query, a.query, `${type}${many ? " many" : ""} query`);
    }
  }
  const gates = JSON.parse(readFileSync(join(root, "data/gates.json"), "utf8"));
  const text = readFileSync(join(root, "data/match-data.json"), "utf8");
  const ids = new Set(JSON.parse(text).components.map((c) => c.id));
  for (const h of gates.components.filter((c) => c.status !== "live")) {
    assert.ok(!ids.has(h.id) && !new RegExp(`\\b${h.id}\\b`).test(text), `held ${h.id} is in match-data.json`);
    assert.ok(!text.includes(`"${h.name}"`), `held name ${h.name} is in match-data.json`);
  }
});

t("no export at all: loadMatchData says the data is not in this install", () => {
  assert.throws(() => loadMatchData({ base: join(root, "test/no-such-install") }), /match data is not in this install/);
});

console.log(`✓ match: ${n} checks (value, collection, container, layout; bands; stable order; today's exports; CLI; public data)`);
