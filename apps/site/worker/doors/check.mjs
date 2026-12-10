#!/usr/bin/env node
// The doors from the manifest, before deploy (C5b): `node worker/doors/check.mjs [manifest.json]`. The Worker builds both
// doors from worker/doors/manifest.json when it loads; this fails the publish job when that manifest asks for doors
// the Worker cannot serve. Exit 1 on any problem.
//   - every operation: a path, a method, a tool named, runtime edge or core, access public or signed_in (never held);
//   - routes and tool names unique; every read operation has an example (the smoke check runs them);
//   - an edge operation is public and has its handler in edge-handlers.mjs; signed-in callers run on core (C6e);
//   - core calls (core operations, and signed-in callers of edge ones) need the CORE service binding in wrangler.jsonc,
//     and DOORS_CORE_DEV_URL is never a deployed var.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hasEdgeHandler } from "./edge-handlers.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const file = resolve(process.argv[2] || join(root, "worker/doors/manifest.json"));
const manifest = JSON.parse(readFileSync(file, "utf8"));
const wrangler = readFileSync(join(root, "wrangler.jsonc"), "utf8");
const problems = [];
const routes = new Set();
const tools = new Set();

if (!manifest.application) problems.push("the manifest names no application");
if (!manifest.api_base?.startsWith("/")) problems.push("the manifest has no api_base");
if (!manifest.openapi?.paths) problems.push("the manifest has no OpenAPI document");
for (const op of manifest.operations || []) {
  const at = `${op.slug || "(no slug)"}`;
  if (!op.path?.startsWith("/") || !op.method) problems.push(`${at}: no path or method`);
  if (!op.tool?.name || !op.tool?.inputSchema) problems.push(`${at}: no MCP tool`);
  if (op.runtime !== "edge" && op.runtime !== "core") problems.push(`${at}: runtime ${op.runtime}, not edge or core`);
  if (op.access !== "public" && op.access !== "signed_in") problems.push(`${at}: access ${op.access} (a held operation is never in the manifest)`);
  const route = `${op.method} ${op.path}`;
  if (routes.has(route)) problems.push(`${at}: route ${route} taken twice`);
  routes.add(route);
  if (tools.has(op.tool?.name)) problems.push(`${at}: tool ${op.tool?.name} named twice`);
  tools.add(op.tool?.name);
  if (op.kind === "read" && !op.examples?.length) problems.push(`${at}: a read operation with no example`);
  if (op.runtime === "edge" && op.access !== "public") problems.push(`${at}: an edge operation must be public (the core guard does not see it)`);
  if (op.runtime === "edge" && !hasEdgeHandler(op.slug)) problems.push(`${at}: edge, but edge-handlers.mjs has no handler`);
  if ((op.signed_in_runtime ?? "core") !== "core") problems.push(`${at}: signed_in_runtime ${op.signed_in_runtime}, not core (a signed-in caller always runs on core)`);
}
const core = (manifest.operations || []).filter((o) => o.runtime === "core").length;
// Signed-in callers of an edge operation go to core too (C6e), so any served operation needs the binding.
const forwarded = (manifest.operations || []).length;
if (forwarded && !/"binding"\s*:\s*"CORE"/.test(wrangler)) problems.push(`${forwarded} operation(s) forward signed-in callers to core, but wrangler.jsonc binds no CORE service`);
if (/"DOORS_CORE_DEV_URL"\s*:/.test(wrangler)) problems.push("wrangler.jsonc sets DOORS_CORE_DEV_URL: it is for wrangler dev --var only");

if (problems.length) {
  console.error(`doors check FAILED for ${file}:\n  - ${problems.join("\n  - ")}`);
  process.exit(1);
}
const ops = manifest.operations || [];
console.log(`doors check ok: ${manifest.application}, ${ops.length} operations (${ops.length - core} edge, ${core} core; ${ops.filter((o) => o.access === "public").length} public), ${tools.size} MCP tools`);
