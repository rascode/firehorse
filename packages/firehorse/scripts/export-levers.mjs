// Export firehorse.levers (+ bindings) into data/levers.json for level landings.
//   RASCODE__SUPABASE_DATABASE_URL=… node scripts/export-levers.mjs
// Helm remains SSOT; landings consume this snapshot. Roll-up / override cascade
// is computed in levels.mjs from level sort order + overrides_lever_key.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "data/levers.json");
const url = process.env.RASCODE__SUPABASE_DATABASE_URL || process.env.DATABASE_URL;
if (!url) {
  console.error("export-levers: set RASCODE__SUPABASE_DATABASE_URL (or DATABASE_URL)");
  process.exit(1);
}

const sql = `
SELECT json_build_object(
  'note', 'Exported from firehorse.levers. Edit in Helm; landings roll up and higher overrides cascade.',
  'exported_at', to_jsonb(now()),
  'levels', (SELECT json_agg(json_build_object('key', key, 'name', name, 'sort_order', sort_order) ORDER BY sort_order) FROM firehorse.levels),
  'levers', (SELECT coalesce(json_agg(json_build_object(
    'key', key, 'level_key', level_key, 'family_slug', family_slug, 'lever', lever,
    'label', label, 'description', description, 'value_type', value_type, 'control', control,
    'options', options, 'range', range, 'default_value', default_value, 'css_var', css_var,
    'scope', scope, 'status', status, 'sort_order', sort_order, 'overrides_lever_key', overrides_lever_key
  ) ORDER BY sort_order, key), '[]'::json) FROM firehorse.levers WHERE status = 'live'),
  'bindings', (SELECT coalesce(json_agg(json_build_object(
    'lever_key', lever_key, 'component_id', component_id, 'required', required
  ) ORDER BY lever_key, component_id), '[]'::json) FROM firehorse.lever_bindings)
);
`;

const r = spawnSync("psql", [url, "-At", "-v", "ON_ERROR_STOP=1", "-c", sql], {
  encoding: "utf8",
  maxBuffer: 16 * 1024 * 1024,
});
if (r.status !== 0) {
  console.error(r.stderr || r.stdout || "psql failed");
  process.exit(r.status || 1);
}
const snap = JSON.parse(r.stdout.trim());
writeFileSync(out, `${JSON.stringify(snap, null, 2)}\n`);
console.log(`wrote data/levers.json · ${snap.levers.length} levers · ${snap.bindings.length} bindings`);
