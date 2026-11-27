#!/usr/bin/env node
/**
 * Write dist/areas.json (C6e, Helm #222): the component areas of the release, beside the Index. For every live unit of
 * the public Index (dist/index.json): its RIG rules (effective, assigned, overrides, by RIG unit; each rule row once),
 * states, composition (tokens, slots, made of, used by, platforms), tagged versions, facets and Pro gap. Public reads on
 * firehorse.design answer from it at the edge (worker/doors/release-reads.mjs), so no public read goes to the database.
 *
 * The rows are read from Helm by the same functions the signed-in reads use (buildFirehorseReleaseAreas in
 * @rascode/server, built: packages/server/dist). Without them (no server build, no database: CI, offline) the committed
 * export is kept, so the site builds anywhere. The file only changes when Helm does.
 * Run: node scripts/export-areas.mjs   (by scripts/build.mjs once the Index is written; needs dist/index.json)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist/areas.json");
const server = join(root, "../../../packages/server/dist/index.js");
const keep = (why) => {
  console.log(`export-areas: ${why}; ${existsSync(out) ? "kept the committed dist/areas.json" : "no dist/areas.json yet (public area reads will fail until it is written)"}`);
  process.exit(0);
};

if (!existsSync(join(root, "dist/index.json"))) keep("no dist/index.json (run gen-index --dist first)");
if (!existsSync(server)) keep("no @rascode/server build (packages/server/dist)");
let mod;
try {
  mod = await import(pathToFileURL(server).href);
} catch (err) {
  keep(`@rascode/server did not load (${err instanceof Error ? err.message.split("\n")[0] : "error"})`);
}
let data;
const sql = (() => {
  try {
    return mod.getSql();
  } catch (err) {
    keep(`no database (${err instanceof Error ? err.message.split("\n")[0] : "error"})`);
  }
})();
try {
  data = await mod.buildFirehorseReleaseAreas(sql);
} catch (err) {
  await sql.end({ timeout: 1 }).catch(() => {});
  keep(`Helm not read (${err instanceof Error ? err.message.split("\n")[0] : "error"})`);
}
await sql.end({ timeout: 5 });

const text = `${JSON.stringify(data)}\n`;
const same = existsSync(out) && readFileSync(out, "utf8") === text;
if (!same) writeFileSync(out, text);
const units = Object.keys(data.units).length;
console.log(`export-areas: ${units} units, ${Object.keys(data.rig).length} RIG units, ${Object.keys(data.rules).length} rules, ${(text.length / 1024).toFixed(0)} KB → dist/areas.json${same ? " (unchanged)" : ""}`);
