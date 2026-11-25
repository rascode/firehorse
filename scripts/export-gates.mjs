#!/usr/bin/env node
/**
 * Write site/gates.json from Helm (migration 515): the build gates, the page template catalog, every page
 * with its template and every family in the Index with its semantic type. check-gates.mjs reads it.
 * When Helm can't be read (no psql, no database URL, database down) the committed export is kept.
 */
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helmJson } from "./helm-read.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "site/gates.json");

const SQL = `select json_build_object(
  'gates', (select coalesce(json_agg(json_build_object('key',key,'label',label,'fails_build',fails_build) order by sort_order, key),'[]') from firehorse.build_gates),
  'templates', (select coalesce(json_agg(json_build_object('key',key,'label',label,'level_key',level_key,'template_item_path',template_item_path,'status',status) order by sort_order, key),'[]') from firehorse.page_templates),
  'pages', (select coalesce(json_agg(json_build_object('path',path,'status',status,'template_key',template_key) order by sort_order, path),'[]') from firehorse.pages),
  'components', (select coalesce(json_agg(json_build_object('id',id,'name',name,'status',status,'layer',layer,'semantic_type_key',semantic_type_key) order by sort_order, id),'[]') from firehorse.components where kind = 'family' and in_index)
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
  note: "Exported from Helm (firehorse.build_gates, page_templates, pages, components) by scripts/export-gates.mjs. Do not edit; change it in Helm.",
  source: "helm",
  ...helm.data,
};
writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
console.log(`export-gates: ${data.pages.length} pages, ${data.templates.length} templates, ${data.components.length} families from helm → site/gates.json`);
