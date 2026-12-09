#!/usr/bin/env node
/**
 * Write site/unit-pages.json (ST3, idea #227): what Helm knows about every public unit that its page shows and that
 * site/riig-rules.json and site/unit-states.json do not already carry. Read through the join chain, never copied
 * onto a unit:
 *   units     identity (name, kind, layer, family, group, status, tier, semantic type), its chain (unit_chain), its
 *             effective facets with where each comes from (unit_effective_facets), which unit's tokens its CSS reads
 *             (tokens_from: its own or the nearest ancestor's), its parts (compositions, slots), what uses it, and
 *             its own version history (variant_versions);
 *   bindings  the levers bound on each unit (lever_bindings), once; a unit takes those on it and on its chain;
 *   tokens    the tokens each unit's CSS reads (component_tokens), once;
 *   levers    each bound lever once (firehorse.levers);
 *   examples  every RIIG rule's do and don't (firehorse.riig_rule_examples), joined to the rule, never to a unit.
 * The rules a unit gets are joined at build (unit-page.mjs) from riig-rules.json through these facets. Held units are
 * left out. Without a database the committed export is kept, so the site builds offline and in CI.
 * Run: node scripts/export-unit-pages.mjs   (by scripts/build.mjs after export-states)
 */
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helmJson, writeExport } from "./helm-read.mjs";
import { isPublic } from "./release.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "site/unit-pages.json");

const SQL = `select json_build_object(
  'examples', (select coalesce(json_object_agg(x.rule_key, x.rows),'{}') from (select e.rule_key, json_agg(json_build_object('kind',e.kind,'lang',e.lang,'markup',e.markup,'why',e.why) order by e.kind, e.sort_order) as rows from firehorse.riig_rule_examples e group by e.rule_key) x),
  'levers', (select coalesce(json_object_agg(l.key, json_strip_nulls(json_build_object('label',l.label,'description',nullif(l.description,''),'level',l.level_key,'family',l.family_slug,'lever',l.lever,'value_type',l.value_type,'control',l.control,'options',nullif(l.options,'[]'::jsonb),'range',l.range,'default',l.default_value,'css_var',l.css_var,'token',l.token_key,'status',l.status))),'{}')
    from firehorse.levers l where exists (select 1 from firehorse.lever_bindings b where b.lever_key = l.key)),
  'bindings', (select coalesce(json_object_agg(x.component_id, x.rows),'{}') from (select b.component_id, json_agg(json_build_array(b.lever_key, b.required) order by b.lever_key) as rows from firehorse.lever_bindings b group by b.component_id) x),
  'tokens', (select coalesce(json_object_agg(x.component_id, x.rows),'{}') from (select ct.component_id, json_agg(distinct jsonb_build_array(ct.element, ct.property, ct.token_key)) as rows from firehorse.component_tokens ct where ct.token_key is not null group by ct.component_id) x),
  'units', (select coalesce(json_object_agg(c.id, json_strip_nulls(json_build_object(
      'name', c.name, 'kind', c.kind, 'layer', c.layer, 'family', c.family_id, 'group', c.group_id, 'status', c.status, 'tier', c.tier,
      'semantic_type', c.semantic_type_key, 'summary', nullif(c.summary,''),
      'chain', (select json_agg(ch.ancestor_id order by ch.depth) from firehorse.unit_chain ch where ch.unit_id = c.id and ch.depth > 0),
      'facets', (select coalesce(json_agg(json_build_array(ef.facet_key, ef.from_unit_id, ef.source) order by ef.depth desc, ef.facet_key),'[]') from firehorse.unit_effective_facets ef where ef.unit_id = c.id),
      'tokens_from', (select ch.ancestor_id from firehorse.unit_chain ch where ch.unit_id = c.id and exists (select 1 from firehorse.component_tokens ct where ct.component_id = ch.ancestor_id and ct.token_key is not null) order by ch.depth limit 1),
      'parts', (select json_agg(json_build_array(p.child_id, p.slot_key) order by p.sort_order, p.slot_key, p.child_id) from (select distinct child_id, slot_key, sort_order from firehorse.compositions where parent_id = c.id) p),
      'slots', (select json_agg(json_build_array(s.slot_key, s.cardinality, s.required) order by s.sort_order, s.slot_key) from firehorse.slots s where s.component_id = c.id),
      'used_by', (select json_agg(distinct u.parent_id) from firehorse.compositions u where u.child_id = c.id and u.parent_id <> c.id),
      'versions', (select json_agg(json_build_array(v.version, v.change_kind, v.created_at::date, v.note) order by v.version desc) from firehorse.variant_versions v where v.variant_id = c.id)
    ))),'{}') from firehorse.components c where c.in_index)
)`;

const r = helmJson(SQL);
if (r.error) {
  console.log(`export-unit-pages: ${r.error}; ${existsSync(out) ? "kept the committed site/unit-pages.json" : "no site/unit-pages.json yet"}`);
  process.exit(0);
}
const units = Object.fromEntries(Object.entries(r.data.units).filter(([id]) => isPublic(id)).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })).map(([id, u]) => {
  // Only public parts and users: a held unit is not linked from a public page.
  for (const k of ["used_by"]) if (u[k]) u[k] = u[k].filter(isPublic).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  if (u.parts) u.parts = u.parts.filter(([child]) => isPublic(child));
  return [id, u];
}));
const ids = new Set(Object.keys(units));
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const data = {
  note: "Every public unit's page data from Helm (firehorse.components, unit_chain, unit_effective_facets, lever_bindings, levers, component_tokens, compositions, slots, variant_versions, riig_rule_examples), exported by scripts/export-unit-pages.mjs for the unit page template (scripts/unit-page.mjs). Each fact is stored once, on the unit that owns it: a unit's levers are the bindings on it and its chain, its tokens those of tokens_from. A facet is [key, from unit, source]; a binding [lever, required]; a token row [element, property, token]; a part [child, slot]; a version [version, change, date, note]. Do not edit; change it in Helm.",
  examples: sorted(r.data.examples),
  levers: sorted(r.data.levers),
  bindings: sorted(Object.fromEntries(Object.entries(r.data.bindings).filter(([id]) => ids.has(id)))),
  tokens: sorted(Object.fromEntries(Object.entries(r.data.tokens).filter(([id]) => ids.has(id)).map(([id, rows]) => [id, rows.sort((a, b) => a.join(" ").localeCompare(b.join(" ")))]))),
  units,
};
const wrote = writeExport(out, data, writeFileSync);
const list = Object.values(units);
console.log(`export-unit-pages: ${list.length} units, ${Object.keys(data.examples).length} rules with examples (${Object.values(data.examples).reduce((n, x) => n + x.length, 0)} examples), ${Object.keys(data.bindings).length} units binding levers, ${Object.keys(data.tokens).length} with tokens → site/unit-pages.json${wrote ? "" : " (unchanged)"}`);
