#!/usr/bin/env node
/**
 * Write data/riig-rules.json from Helm (firehorse.riig_* tables), the source of truth.
 * Falls back to the in-repo seed when Helm can't be read (no psql, no database URL,
 * database down): then the committed export is kept, and the seed is written only when
 * there is no export yet or with --seed. The output shape is the same either way.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helmJson, writeExport } from "./helm-read.mjs";
import { buildExport } from "./linters/seed-data.mjs";
// Platform names are tokens in Helm text ({name.riig.short}), filled here like the bindings (plan 68.1).
import { fillNamesDeep } from "@rascode/names";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "data/riig-rules.json");
// This package's design system, matched by package name in Helm (devops.design_systems.package_name).
const PACKAGE = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).name;

// RIIG rules are agnostic (migration 638): agent text and lint checks hold placeholders such as {class_prefix},
// filled here with this design system's bindings (devops.design_system_bindings). Unknown names are left as written.
function fillBindings(value, bindings) {
  if (typeof value === "string") return value.replace(/\{([a-z][a-z0-9_]*)\}/g, (m, k) => (Object.hasOwn(bindings, k) ? bindings[k] : m));
  if (Array.isArray(value)) return value.map((v) => fillBindings(v, bindings));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillBindings(v, bindings)]));
  return value;
}

const SQL = `select json_build_object(
  'tiers', (select coalesce(json_agg(json_build_object('key',key,'rubric',rubric,'label',label,'sort_order',sort_order,'ensurer',ensurer) order by sort_order, key),'[]') from firehorse.riig_tiers),
  'bindings', (select coalesce(json_object_agg(b.binding_key, b.value), '{}') from devops.design_system_bindings b join devops.design_systems s on s.key = b.design_system_key where s.package_name = '${PACKAGE}'),
  'rules', (select coalesce(json_agg(json_build_object('key',key,'rubric_id',rubric_id,'tier_key',tier_key,'title',title,'description',description,'ensures',ensures,'human_body',human_body,'agent_body',agent_body,'checks',(select coalesce(json_agg(json_build_object('slug',c.slug,'kind',c.check_kind_key,'settings',c.settings) order by c.sort_order, c.slug),'[]') from firehorse.riig_rule_checks c where c.rule_key = riig_rules.key),'folded_into_key',folded_into_key,'severity',(select s.strength from firehorse.riig_rule_strengths s where s.unit_level_key = 'riig_rules' and s.unit_id = riig_rules.key),'status',status,'owner_level_key',owner_level_key,'linter_pack',linter_pack,'enforcer_ref',enforcer_ref,'sort_order',sort_order) order by sort_order, key),'[]') from firehorse.riig_rules),
  'facet_signals', (select coalesce(json_agg(json_build_object('facet_key',facet_key,'slug',slug,'signal_kind',signal_kind,'match',match,'value',value,'root_only',root_only,'except_tags',except_tags,'confidence',confidence,'inside_confidence',inside_confidence) order by facet_key, sort_order, slug),'[]') from firehorse.riig_facet_signals),
  'overrides', (select coalesce(json_agg(json_build_object('unit_level_key',unit_level_key,'unit_id',unit_id,'base_rule_key',base_rule_key,'override_key',override_key,'title',title,'ensures',ensures,'human_body',human_body,'agent_body',agent_body,'severity',(select s.strength from firehorse.riig_rule_strengths s where s.unit_level_key = 'riig_overrides' and s.unit_id = riig_overrides.override_key),'status',status,'check',check_spec,'sort_order',sort_order) order by sort_order, override_key),'[]') from firehorse.riig_overrides),
  'rule_refs', (select coalesce(json_agg(json_build_object('rule_key',rr.rule_key,'reference_key',rr.reference_key,'cite_role',rr.cite_role,'sort_order',rr.sort_order,'note',rr.note,'title',e.title,'source_url',e.source_url,'page_url',case when e.library_book is not null then '/references/books/' || e.key || '/' end) order by rr.rule_key, rr.sort_order, rr.reference_key),'[]') from firehorse.riig_rule_refs rr left join reference.entries e on e.key = rr.reference_key),
  'facets', (select coalesce(json_agg(json_build_object('key',key,'namespace',namespace,'label',label,'description',description,'recording_level_key',recording_level_key,'sort_order',sort_order) order by sort_order, key),'[]') from firehorse.riig_facets),
  'rule_facets', (select coalesce(json_agg(json_build_object('rule_key',rule_key,'facet_key',facet_key,'requirement',requirement,'match',match,'sort_order',sort_order) order by rule_key, sort_order, facet_key),'[]') from firehorse.riig_rule_facets),
  'layer_default_facets', (select coalesce(json_agg(json_build_object('level_key',level_key,'key',facet_key) order by level_key, sort_order),'[]') from firehorse.riig_layer_default_facets),
  'layer_default_rules', (select coalesce(json_agg(json_build_object('level_key',level_key,'key',rule_key) order by level_key, sort_order),'[]') from firehorse.riig_layer_default_rules),
  'semantic_type_facets', (select coalesce(json_agg(json_build_object('semantic_type_key',unit_id,'key',facet_key,'source',source) order by unit_id, facet_key),'[]') from firehorse.riig_unit_facets where unit_level_key = 'semantic_types'),
  'states', (select coalesce(json_agg(json_build_object('key',key,'label',label,'group_key',group_key,'kind',kind,'scope',scope,'mechanisms',mechanisms,'aliases',aliases,'expressed_by',expressed_by,'standard_key',standard_key,'description',description,'sort_order',sort_order) order by sort_order, key),'[]') from firehorse.states),
  'facet_states', (select coalesce(json_agg(json_build_object('facet_key',facet_key,'state_key',state_key,'requirement',requirement,'citation_key',citation_key,'sort_order',sort_order) order by facet_key, sort_order, state_key),'[]') from firehorse.state_facet_requirements),
  'facet_state_aria', (select coalesce(json_agg(json_build_object('facet_key',facet_key,'state_key',state_key,'attribute',attribute,'value',value,'part',part,'linked_part',linked_part,'linked_attribute',linked_attribute,'announced',announced,'citation_key',citation_key,'note',note) order by facet_key, state_key, sort_order, attribute),'[]') from firehorse.facet_state_aria)
)`;

function group(rows) {
  const out = {};
  for (const { level_key, key } of rows) (out[level_key] ??= []).push(key);
  return out;
}

const seed = buildExport();
const helm = process.argv.includes("--seed") ? { error: "--seed" } : helmJson(SQL);
let data = seed;
if (helm.data) {
  const d = helm.data;
  // Keep the seed's order where rows match, so the export only changes when Helm does.
  const order = (rows, seedRows, id) => {
    const at = new Map(seedRows.map((r, i) => [id(r), i]));
    return [...rows].sort((x, y) => (at.get(id(x)) ?? 1e9) - (at.get(id(y)) ?? 1e9));
  };
  d.rules = order(d.rules, seed.rules, (r) => r.key);
  d.rule_refs = order(d.rule_refs, seed.rule_refs, (r) => `${r.rule_key} ${r.reference_key} ${r.cite_role}`);
  d.rule_facets = order(d.rule_facets, seed.rule_facets, (r) => `${r.rule_key} ${r.facet_key}`);
  const by = (rows) => rows.reduce((m, r) => m.set(r.rule_key, [...(m.get(r.rule_key) ?? []), r]), new Map());
  const refs = by(d.rule_refs), facets = by(d.rule_facets);
  data = {
    ...seed,
    note: seed.note,
    source: "helm",
    tiers: d.tiers,
    rules: d.rules.map((r) => ({ ...r, standards: refs.get(r.key) ?? [], facets: facets.get(r.key) ?? [] })),
    overrides: d.overrides,
    rule_refs: d.rule_refs,
    facets: d.facets,
    rule_facets: d.rule_facets,
    layer_default_facets: group(d.layer_default_facets),
    layer_default_rules: group(d.layer_default_rules),
    // A semantic type's value facets (unit_level_key = 'semantic_types', migration 519).
    semantic_type_facets: d.semantic_type_facets.reduce((m, { semantic_type_key, key, source }) => {
      (m[semantic_type_key] ??= []).push({ key, source });
      return m;
    }, {}),
    // Component states (ST1, migration 536): the catalog, the states each facet requires, and the ARIA contract.
    states: d.states,
    facet_states: d.facet_states,
    facet_state_aria: d.facet_state_aria,
    // Facet signals (migration 730): what in markup points to each facet, read by one rule (Markup signals its facet).
    facet_signals: d.facet_signals,
  };
  data.design_system = { package: PACKAGE, bindings: d.bindings };
  data.rules = fillBindings(data.rules, d.bindings);
  data.overrides = fillBindings(data.overrides, d.bindings);
} else if (helm.error !== "--seed" && existsSync(out)) {
  // No Helm here (CI, offline): keep the committed export rather than overwrite Helm's rules with the seed.
  console.warn(`export-riig: Helm not read (${helm.error}); keeping data/riig-rules.json as committed`);
  process.exit(0);
} else {
  data = { ...seed, source: "seed" };
  console.warn(`export-riig: Helm not read (${helm.error}); writing from the in-repo seed`);
}
data = fillNamesDeep(data);
writeExport(out, data, writeFileSync);
console.log(`export-riig: ${data.rules.length} rules from ${data.source} → data/riig-rules.json`);
