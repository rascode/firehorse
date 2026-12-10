#!/usr/bin/env node
/**
 * Write site/unit-states.json (ST2, idea #227): every public unit's states from Helm, for the States section of the
 * unit pages (states-section.mjs, called by the family, group and item templates), the agent docs and match data.
 * Read through the ST1 chain, never copied onto a unit:
 *   units  each unit's states (firehorse.unit_state_coverage: required or optional by its facets, drawn ones
 *          inherited from its group and family) and its effective facets (unit_effective_facets);
 *   rows   the component_states row that draws a state (switch_on, changes, selectors), once per drawing unit;
 *   aria   each facet's ARIA contract per state (facet_state_aria), once per facet.
 * Held units are left out. Without a database the committed export is kept, so the site builds offline and in CI.
 * Run: node scripts/export-states.mjs   (by scripts/build.mjs after export-gates)
 */
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helmJson, writeExport } from "./helm-read.mjs";
import { isPublic } from "./release.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "site/unit-states.json");

const SQL = `select json_build_object(
  'catalog', (select coalesce(json_agg(json_build_object('key',s.key,'label',s.label,'group',s.group_key,'expressed_by',s.expressed_by,'mechanisms',s.mechanisms,'standard',s.standard_key,'description',s.description) order by s.sort_order, s.key),'[]') from firehorse.states s),
  'aria', (select coalesce(json_object_agg(x.facet_key, x.rows),'{}') from (select a.facet_key, json_agg(json_build_object('state',a.state_key,'attribute',a.attribute,'value',a.value,'part',a.part,'linked_part',a.linked_part,'linked_attribute',a.linked_attribute,'announced',a.announced,'citation',a.citation_key,'note',a.note) order by a.state_key, a.sort_order, a.part, a.attribute) as rows from firehorse.facet_state_aria a group by a.facet_key) x),
  'rows', (select coalesce(json_object_agg(r.index_id, json_strip_nulls(json_build_object('switch_on',r.switch_on,'changes',r.changes,'selectors',(select coalesce(json_agg(x),'[]') from (select unnest(r.selectors) x limit 3) q),'reason',r.coverage_reason,'lever_overrides',nullif(r.lever_overrides,'{}'::jsonb),'aria_overrides',nullif(r.aria_overrides,'[]'::jsonb),'part_roles',nullif(r.part_roles,'{}'::jsonb)))),'{}') from firehorse.component_states r where r.state_key <> 'default'),
  'units', (select coalesce(json_object_agg(c.id, json_build_object(
      'facets', (select coalesce(json_agg(json_build_array(ef.facet_key, ef.from_unit_id) order by ef.depth desc, ef.facet_key),'[]') from firehorse.unit_effective_facets ef where ef.unit_id = c.id and ef.namespace <> 'layer'),
      'states', (select coalesce(json_agg(json_build_array(v.state_key, v.requirement, v.coverage, v.row_unit_id, v.facets) order by st.sort_order, v.state_key),'[]')
        from firehorse.unit_state_coverage v join firehorse.states st on st.key = v.state_key where v.unit_id = c.id))),'{}')
    from firehorse.components c where c.in_index)
)`;

const r = helmJson(SQL);
if (r.error) {
  console.log(`export-states: ${r.error}; ${existsSync(out) ? "kept the committed site/unit-states.json" : "no site/unit-states.json yet"}`);
  process.exit(0);
}
const units = Object.fromEntries(Object.entries(r.data.units).filter(([id]) => isPublic(id)).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })));
const drawn = new Set(Object.values(units).flatMap((u) => u.states.map(([key, , , from]) => from && `${from}.${key}`)));
const rows = Object.fromEntries(Object.entries(r.data.rows).filter(([k]) => drawn.has(k)).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })));
const data = {
  note: "Every public unit's states, exported from Helm (firehorse.unit_state_coverage, unit_effective_facets, component_states, facet_state_aria) by scripts/export-states.mjs. A unit's state is [key, requirement, coverage, drawn by, facets asking]. Do not edit; change it in Helm.",
  catalog: r.data.catalog,
  aria: r.data.aria,
  rows,
  units,
};
const wrote = writeExport(out, data, writeFileSync);
const list = Object.values(units);
console.log(`export-states: ${data.catalog.length} states, ${list.length} units (${list.filter((u) => u.states.length > 1).length} with more than one state), ${list.reduce((n, u) => n + u.states.length, 0)} unit states → site/unit-states.json${wrote ? "" : " (unchanged)"}`);
