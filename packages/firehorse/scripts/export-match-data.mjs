#!/usr/bin/env node
/**
 * Write data/match-data.json (idea #220, semantic facets T7): the public part of data/gates.json and
 * data/riig-rules.json that firehorse-match and the MCP tool match_component need, so they work in an npm install.
 * Only what matching reads: live families with a semantic type (id, name, layer, type, own facets, states with their
 * requirement, coverage and markup, ST1), the facet
 * catalog (key and namespace), the layer default facets, the value facets of each type, the exempt facets and the
 * match policy. Nothing held: no held family, group, variant or page, and no label or description that could name one.
 * It reads the committed exports, so it runs offline and in CI. Run by scripts/build.mjs after export-gates.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeExport } from "./helm-read.mjs";
import { statesShown } from "./states-section.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "data/match-data.json");
const gates = JSON.parse(readFileSync(join(root, "data/gates.json"), "utf8"));
const riig = JSON.parse(readFileSync(join(root, "data/riig-rules.json"), "utf8"));

const keyOf = (f) => (typeof f === "string" ? f : f.key);
const valueFacets = Object.fromEntries(
  Object.entries(riig.semantic_type_facets ?? {})
    .map(([t, fs]) => [t, fs.map(keyOf).filter((k) => k.startsWith("components.value.")).sort()])
    .filter(([, fs]) => fs.length)
    .sort(([a], [b]) => a.localeCompare(b)),
);
const components = (gates.components ?? [])
  .filter((c) => c.status === "live" && c.semantic_type_key)
  .map((c) => ({ id: c.id, name: c.name, layer: c.layer, semantic_type_key: c.semantic_type_key, facets: c.facets ?? [], states: c.states ?? [] }));
// ST2: the states each family page shows in its States section, with the sub-ID and the anchor on that page. Its own
// key, so a match from this file and one from the full exports stay the same.
const statesShownOn = Object.fromEntries(components.map((c) => [c.id, statesShown(c.id).map(({ key, index_id, anchor, coverage }) => ({ key, index_id, anchor, coverage }))]).filter(([, s]) => s.length));

const data = {
  note: "Public match data for firehorse-match and match_component, written from data/gates.json and data/riig-rules.json by scripts/export-match-data.mjs. Live families only. Do not edit; change it in Helm.",
  policy: riig.match_policy,
  exempt_facets: gates.semantic_exempt_facets ?? [],
  facets: (riig.facets ?? []).map((f) => ({ key: f.key, namespace: f.namespace })),
  layer_default_facets: riig.layer_default_facets ?? {},
  semantic_type_facets: valueFacets,
  components,
  states_shown: statesShownOn,
};
const wrote = writeExport(out, data, writeFileSync);
console.log(`export-match-data: ${components.length} live families, ${Object.keys(valueFacets).length} types with value facets → data/match-data.json${wrote ? "" : " (unchanged)"}`);
