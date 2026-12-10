#!/usr/bin/env node
/**
 * Write every family's level into data/schema/composition.json from Helm (firehorse.components), the source of each
 * piece's level since thread 11 (Helm idea 354). Only level fields change: a family's layer and transparent flag, and
 * "layers" for each group or variant whose level differs from the one it inherits (its group's, else its family's).
 * Slots, pieces and layer exceptions stay as written. A family Helm has in the Index and the file lacks is added.
 * When Helm can't be read the committed file is kept.
 *
 *   node scripts/export-composition.mjs           write the file when a level changed
 *   node scripts/export-composition.mjs --check   change nothing; exit 1 when the file and Helm differ
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helmJson } from "./helm-read.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(root, "data/schema/composition.json");

const SQL = `select coalesce(json_agg(json_build_object('id', id, 'kind', kind,
  'family', case when kind = 'family' then id else family_id end, 'group', group_id,
  'layer', layer, 'transparent', transparent, 'in_index', in_index) order by id), '[]')
  from firehorse.components where kind in ('family', 'group', 'variant') and id not like 'local:%'`;

const byId = (a, b) => a.localeCompare(b, "en", { numeric: true });

/** The composition with Helm's levels applied; `changed` names each family whose level fields moved. */
export function applyLevels(comp, rows) {
  const of = new Map();
  for (const r of rows) (of.get(r.family) ?? of.set(r.family, []).get(r.family)).push(r);
  const families = { ...comp.families };
  for (const r of rows) if (r.kind === "family" && r.in_index && !families[r.id]) families[r.id] = {};
  const changed = [], unknown = [];
  for (const id of Object.keys(families)) {
    const all = of.get(id) ?? [];
    const fam = all.find((r) => r.kind === "family");
    if (!fam) { unknown.push(id); continue; }
    const groupLayer = new Map(all.filter((r) => r.kind === "group").map((g) => [g.id, g.layer]));
    const layers = {};
    for (const r of all.filter((r) => r.kind !== "family").sort((a, b) => byId(a.id, b.id))) {
      const inherited = r.kind === "group" ? fam.layer : (groupLayer.get(r.group ?? r.id.split(".")[0]) ?? fam.layer);
      if (r.layer !== inherited) layers[r.id] = r.layer;
    }
    const old = families[id];
    const next = { ...old, layer: fam.layer, transparent: Boolean(fam.transparent) };
    if (Object.keys(layers).length) next.layers = layers; else delete next.layers;
    if (JSON.stringify(old) !== JSON.stringify(next)) changed.push(id);
    families[id] = next;
  }
  return { comp: { ...comp, families }, changed, unknown };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const check = process.argv.includes("--check");
  const helm = helmJson(SQL);
  if (!helm.data) {
    console.log(`export-composition: Helm not read (${helm.error}); kept data/schema/composition.json`);
    process.exit(0);
  }
  const text = readFileSync(file, "utf8");
  const { comp, changed, unknown } = applyLevels(JSON.parse(text), helm.data);
  const families = Object.keys(comp.families).length;
  const note = unknown.length ? `; not in Helm, kept as written: ${unknown.join(" ")}` : "";
  if (check) {
    if (changed.length) {
      console.error(`✗ export-composition: ${changed.length} famil${changed.length === 1 ? "y differs" : "ies differ"} from Helm: ${changed.slice(0, 20).join(" ")}. Run npm run build to write Helm's levels.`);
      process.exit(1);
    }
    console.log(`✓ export-composition: levels of ${families} families match Helm${note}`);
  } else {
    if (changed.length) writeFileSync(file, JSON.stringify(comp, null, 2) + "\n");
    console.log(`export-composition: levels of ${families} families from helm → data/schema/composition.json${changed.length ? ` (${changed.length} changed: ${changed.slice(0, 20).join(" ")})` : ""}${note}`);
  }
}
