#!/usr/bin/env node
/**
 * Write site/rig-rules.json from Helm (firehorse.rig_* tables), the source of truth.
 * Falls back to the in-repo seed when Helm can't be read (no psql, no database URL,
 * database down): then the committed export is kept, and the seed is written only when
 * there is no export yet or with --seed. The output shape is the same either way.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildExport } from "./linters/seed-data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "site/rig-rules.json");
const repo = join(root, "../../..");

function databaseUrl() {
  if (process.env.RASCODE__SUPABASE_DATABASE_URL) return process.env.RASCODE__SUPABASE_DATABASE_URL;
  for (const name of [".env.local", ".env"]) {
    const file = join(repo, name);
    if (!existsSync(file)) continue;
    const m = /^RASCODE__SUPABASE_DATABASE_URL=(.*)$/m.exec(readFileSync(file, "utf8"));
    if (m) return m[1].trim().replace(/^(['"])(.*)\1$/, "$2");
  }
  return null;
}

const SQL = `select json_build_object(
  'tiers', (select coalesce(json_agg(json_build_object('key',key,'rubric',rubric,'label',label,'sort_order',sort_order,'ensurer',ensurer) order by sort_order, key),'[]') from firehorse.rig_tiers),
  'rules', (select coalesce(json_agg(json_build_object('key',key,'rubric_id',rubric_id,'tier_key',tier_key,'title',title,'description',description,'ensures',ensures,'human_body',human_body,'agent_body',agent_body,'check',check_spec,'severity',severity,'status',status,'owner_level_key',owner_level_key,'linter_pack',linter_pack,'enforcer_ref',enforcer_ref,'sort_order',sort_order) order by sort_order, key),'[]') from firehorse.rig_rules),
  'overrides', (select coalesce(json_agg(json_build_object('unit_level_key',unit_level_key,'unit_id',unit_id,'base_rule_key',base_rule_key,'override_key',override_key,'title',title,'ensures',ensures,'human_body',human_body,'agent_body',agent_body,'severity',severity,'status',status,'check',check_spec,'sort_order',sort_order) order by sort_order, override_key),'[]') from firehorse.rig_overrides),
  'rule_refs', (select coalesce(json_agg(json_build_object('rule_key',rule_key,'reference_key',reference_key,'cite_role',cite_role,'sort_order',sort_order,'note',note) order by rule_key, sort_order, reference_key),'[]') from firehorse.rig_rule_refs),
  'facets', (select coalesce(json_agg(json_build_object('key',key,'namespace',namespace,'label',label,'description',description,'recording_level_key',recording_level_key,'sort_order',sort_order) order by sort_order, key),'[]') from firehorse.rig_facets),
  'rule_facets', (select coalesce(json_agg(json_build_object('rule_key',rule_key,'facet_key',facet_key,'requirement',requirement,'sort_order',sort_order) order by rule_key, sort_order, facet_key),'[]') from firehorse.rig_rule_facets),
  'layer_default_facets', (select coalesce(json_agg(json_build_object('level_key',level_key,'key',facet_key) order by level_key, sort_order),'[]') from firehorse.rig_layer_default_facets),
  'layer_default_rules', (select coalesce(json_agg(json_build_object('level_key',level_key,'key',rule_key) order by level_key, sort_order),'[]') from firehorse.rig_layer_default_rules)
)`;

function fromHelm() {
  const url = databaseUrl();
  if (!url) return { error: "no RASCODE__SUPABASE_DATABASE_URL" };
  const r = spawnSync("psql", [url, "-At", "-v", "ON_ERROR_STOP=1", "-c", SQL], {
    encoding: "utf8",
    env: { ...process.env, PGOPTIONS: "-c default_transaction_read_only=on", PGCONNECT_TIMEOUT: "5" },
  });
  if (r.error) return { error: `psql: ${r.error.code ?? r.error.message}` };
  if (r.status !== 0) return { error: (r.stderr || "psql failed").trim().split("\n")[0] };
  return { data: JSON.parse(r.stdout) };
}

function group(rows) {
  const out = {};
  for (const { level_key, key } of rows) (out[level_key] ??= []).push(key);
  return out;
}

const seed = buildExport();
const helm = process.argv.includes("--seed") ? { error: "--seed" } : fromHelm();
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
  };
} else if (helm.error !== "--seed" && existsSync(out)) {
  // No Helm here (CI, offline): keep the committed export rather than overwrite Helm's rules with the seed.
  console.warn(`export-rig: Helm not read (${helm.error}); keeping site/rig-rules.json as committed`);
  process.exit(0);
} else {
  data = { ...seed, source: "seed" };
  console.warn(`export-rig: Helm not read (${helm.error}); writing from the in-repo seed`);
}
writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
console.log(`export-rig: ${data.rules.length} rules from ${data.source} → site/rig-rules.json`);
