#!/usr/bin/env node
/**
 * Write site/gates.json from Helm (migrations 515, 516): the build gates, the page template catalog (one per
 * depth, one per page type), the page type rules, every page with its status and every family in the Index with
 * its semantic type and states, and (ST1) the units with a missing required state, the units with no effective facet
 * and the facet rows that name no unit. check-gates.mjs reads it and resolves each page's template.
 * When Helm can't be read (no psql, no database URL, database down) the committed export is kept.
 */
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helmJson, writeExport } from "./helm-read.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "site/gates.json");

// unit_states: each unit's states (ST1), resolved in one pass over the coverage view (slow per unit, cheap at once).
const SQL = `with unit_states as materialized (select v.unit_id, json_agg(json_build_object('key',v.state_key,'requirement',v.requirement,'coverage',v.coverage,'markup',case when v.state_key = 'default' then null else s.markup end) order by st.sort_order, v.state_key) as states from firehorse.unit_state_coverage v join firehorse.states st on st.key = v.state_key left join firehorse.component_states s on s.component_id = v.row_unit_id and s.state_key = v.state_key group by v.unit_id)
select json_build_object(
  'gates', (select coalesce(json_agg(json_build_object('key',key,'label',label,'fails_build',fails_build) order by sort_order, key),'[]') from firehorse.build_gates),
  'templates', (select coalesce(json_agg(json_build_object('key',key,'label',label,'kind',kind,'depth',depth,'template_item_path',template_item_path,'status',status) order by sort_order, key),'[]') from firehorse.page_templates),
  'rules', (select coalesce(json_agg(json_build_object('glob',glob,'page_type',page_type,'sort_order',sort_order) order by sort_order, glob),'[]') from firehorse.page_type_rules),
  'pages', (select coalesce(json_agg(json_build_object('path',path,'status',status) order by sort_order, path),'[]') from firehorse.pages),
  'components', (select coalesce(json_agg(json_build_object('id',id,'name',name,'status',status,'layer',layer,'semantic_type_key',semantic_type_key,'facets',(select coalesce(json_agg(f.facet_key order by f.facet_key),'[]') from firehorse.riig_unit_facets f where f.unit_level_key = 'components' and f.unit_id = c.id),'states',coalesce((select us.states from unit_states us where us.unit_id = c.id),'[]')) order by sort_order, id),'[]') from firehorse.components c where kind = 'family' and in_index),
  'state_gaps', (select coalesce(json_agg(json_build_object('id',g.unit_id,'status',c.status,'states',g.states) order by c.sort_order, g.unit_id),'[]') from (select unit_id, array_agg(state_key order by state_key) as states from firehorse.unit_state_coverage where coverage = 'missing' and requirement = 'required' group by unit_id) g join firehorse.components c on c.id = g.unit_id),
  'facet_gaps', (select coalesce(json_agg(json_build_object('id',u.unit_id,'kind',u.kind,'status',u.status,'pending',u.pending_proposals) order by u.unit_id),'[]') from firehorse.unit_facet_coverage u where u.facet_count = 0),
  'facet_orphans', (select coalesce(json_agg(json_build_object('unit_level_key',o.unit_level_key,'unit_id',o.unit_id,'facet_key',o.facet_key) order by o.unit_id, o.facet_key),'[]') from firehorse.riig_unit_facet_orphans o),
  'semantic_exempt_facets', coalesce((select c.settings->'exempt_facets' from firehorse.riig_rule_checks c join firehorse.riig_rules r on r.key = c.rule_key where r.key = 'riig.stewardship.semantic_type' and r.status = 'active' and c.settings ? 'exempt_facets' limit 1),'[]'::jsonb)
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
  note: "Exported from Helm (firehorse.build_gates, page_templates, page_type_rules, pages, components, and the state and facet coverage views) by scripts/export-gates.mjs. Do not edit; change it in Helm.",
  source: "helm",
  ...helm.data,
};
writeExport(out, data, writeFileSync);
console.log(`export-gates: ${data.pages.length} pages, ${data.templates.length} templates, ${data.rules.length} rules, ${data.components.length} families, ${data.state_gaps.length} units missing a required state, ${data.facet_gaps.length} units with no facet from helm → site/gates.json`);
