#!/usr/bin/env node
/**
 * Write site/gates.json from Helm (migrations 515, 516): the build gates, the page template catalog (one per
 * depth, one per page type), the page type rules, every page with its status and every family in the Index with
 * its semantic type. check-gates.mjs reads it and resolves each page's template.
 * When Helm can't be read (no psql, no database URL, database down) the committed export is kept.
 */
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helmJson, writeExport } from "./helm-read.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "site/gates.json");

const SQL = `select json_build_object(
  'gates', (select coalesce(json_agg(json_build_object('key',key,'label',label,'fails_build',fails_build) order by sort_order, key),'[]') from firehorse.build_gates),
  'templates', (select coalesce(json_agg(json_build_object('key',key,'label',label,'kind',kind,'depth',depth,'template_item_path',template_item_path,'status',status) order by sort_order, key),'[]') from firehorse.page_templates),
  'rules', (select coalesce(json_agg(json_build_object('glob',glob,'page_type',page_type,'sort_order',sort_order) order by sort_order, glob),'[]') from firehorse.page_type_rules),
  'pages', (select coalesce(json_agg(json_build_object('path',path,'status',status) order by sort_order, path),'[]') from firehorse.pages),
  'components', (select coalesce(json_agg(json_build_object('id',id,'name',name,'status',status,'layer',layer,'semantic_type_key',semantic_type_key,'facets',(select coalesce(json_agg(f.facet_key order by f.facet_key),'[]') from firehorse.rig_unit_facets f where f.unit_level_key = 'components' and f.unit_id = c.id)) order by sort_order, id),'[]') from firehorse.components c where kind = 'family' and in_index),
  'semantic_exempt_facets', (select coalesce(check_spec->'exempt_facets','[]'::jsonb) from firehorse.rig_rules where key = 'rig.stewardship.semantic_type' and status = 'active')
)`;

const helm = helmJson(SQL);
if (!helm.data) {
  if (existsSync(out)) {
    console.warn(`export-gates: Helm not read (${helm.error}); keeping site/gates.json as committed`);
    process.exit(0);
  }
  console.error(`export-gates: Helm not read (${helm.error}) and there is no site/gates.json to keep`);
  process.exit(1);
}
const data = {
  note: "Exported from Helm (firehorse.build_gates, page_templates, page_type_rules, pages, components) by scripts/export-gates.mjs. Do not edit; change it in Helm.",
  source: "helm",
  ...helm.data,
};
writeExport(out, data, writeFileSync);
console.log(`export-gates: ${data.pages.length} pages, ${data.templates.length} templates, ${data.rules.length} rules, ${data.components.length} families from helm → site/gates.json`);
