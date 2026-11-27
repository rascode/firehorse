#!/usr/bin/env node
// Smoke check of the live doors (C5b): `node worker/doors/smoke.mjs <base-url> [manifest.json]`. Exit 1 on any mismatch.
//   1. MCP tools/list equals the manifest's tools (names, and each tool's input schema);
//   2. every read operation's examples through REST and MCP: 200, a JSON object, the same output both ways;
//   3. every signed-in operation refuses a signed-out REST call with 401 Problem Details (nothing runs: the site
//      Worker refuses before forwarding), and a signed-out MCP call with an isError result;
//   4. an unknown path is a 404 Problem Details.
// Signed-in calls use DOORS_SMOKE_API_KEY (a Rascode API key; never printed). Without it, a manifest with signed-in
// reads fails: their examples cannot run. --signed-out runs without a key on purpose: signed-in reads are skipped and
// named, every other check runs.
// A signed-in read both doors refuse with 403 Problem Details is an expected refusal (C6g): the key's person lacks the
// grant (an admin operation). It passes and is named, so the output says what was not exercised. A 401 with a key is a
// failure: the key was not accepted, or the operation did not receive the person.
// Before the checks, the smoke waits (up to 120 s) until the site answers every generated path: right after a deploy
// some locations still serve the previous Worker, whose manifest lacks the new paths.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const signedOutOnly = process.argv.includes("--signed-out");
const base = (args[0] || "").replace(/\/$/, "");
if (!base) {
  console.error("usage: node worker/doors/smoke.mjs <base-url> [manifest.json] [--signed-out]");
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(resolve(args[1] || "worker/doors/manifest.json"), "utf8"));
const key = signedOutOnly ? null : process.env.DOORS_SMOKE_API_KEY?.trim() || null;
const ops = (manifest.operations || []).filter((o) => o.access !== "held");
const reads = ops.filter((o) => o.kind === "read");
const signedIn = ops.filter((o) => o.access === "signed_in");
const failures = [];
const lines = [];
const expected = [];
const skipped = [];
const absent = [];
const check = (ok, line) => {
  lines.push(`${ok ? "ok  " : "FAIL"} ${line}`);
  if (!ok) failures.push(line);
};
// A path field the input does not give (a write has no example) gets a placeholder, so the call reaches the
// operation's own route: an empty segment is another route or none, and the refusal under test never happens.
const fill = (op, input) => op.path.replace(/\{([^}]+)\}/g, (_m, f) => encodeURIComponent(String(input?.[f] ?? `smoke-${f}`)));
const restUrl = (op, input) => `${base}${manifest.api_base}${fill(op, input)}${op.method === "GET" ? `?input=${encodeURIComponent(JSON.stringify(input))}` : ""}`;
const rest = (op, input, auth) =>
  fetch(restUrl(op, input), {
    method: op.method,
    headers: { ...(auth && key ? { authorization: `Bearer ${key}` } : {}), ...(op.method === "GET" ? {} : { "content-type": "application/json" }) },
    ...(op.method === "GET" ? {} : { body: JSON.stringify(input) }),
  });

async function mcpClient(auth) {
  const transport = new StreamableHTTPClientTransport(new URL(`${base}/mcp`), auth && key ? { requestInit: { headers: { authorization: `Bearer ${key}` } } } : undefined);
  const client = new Client({ name: "firehorse-doors-smoke", version: "1.0.0" });
  await client.connect(transport);
  return client;
}
const textOf = (r) => r?.content?.find((c) => c.type === "text")?.text ?? "";
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

if (reads.some((o) => o.access === "signed_in") && !key && !signedOutOnly) failures.push("signed-in read operations need DOORS_SMOKE_API_KEY to run their examples");

// Wait for the Worker that serves this manifest: OPTIONS on a generated path is answered by the site's own router
// (204 with the methods, or 405), never forwarded; 404 means the Worker answering does not have the path yet.
const paths = [...new Set(ops.map((o) => fill(o, o.examples?.[0]?.input)))];
const unserved = async () => {
  const out = [];
  for (const p of paths) {
    const res = await fetch(`${base}${manifest.api_base}${p}`, { method: "OPTIONS" }).catch(() => null);
    if (!res || res.status === 404) out.push(p);
  }
  return out;
};
let missingPaths = await unserved();
for (let waited = 0; missingPaths.length && waited < 120; waited += 10) {
  console.log(`waiting for the site to serve ${missingPaths.length} generated paths (${missingPaths[0]}, ...)`);
  await new Promise((r) => setTimeout(r, 10_000));
  missingPaths = await unserved();
}
check(!missingPaths.length, `the site serves all ${paths.length} generated paths${missingPaths.length ? ` (not: ${missingPaths.slice(0, 5).join(", ")})` : ""}`);

let mcp = null;
try {
  mcp = await mcpClient(true);
  const listed = (await mcp.listTools()).tools;
  const want = new Map(ops.map((o) => [o.tool.name, o.tool]));
  check(listed.length === want.size && listed.every((t) => want.has(t.name)), `MCP tools/list: ${listed.length} tools, manifest ${want.size}`);
  for (const t of listed) {
    if (!want.has(t.name)) continue;
    const w = want.get(t.name).inputSchema;
    const diff = [...new Set([...Object.keys(w), ...Object.keys(t.inputSchema ?? {})])].filter((k) => !same(w[k], t.inputSchema?.[k]));
    check(!diff.length, `MCP ${t.name}: input schema as generated${diff.length ? ` (differs at ${diff.join(", ")})` : ""}`);
  }
} catch (err) {
  check(false, `MCP connect and tools/list (${err instanceof Error ? err.message : err})`);
}

for (const op of reads) {
  if (op.access === "signed_in" && !key) {
    skipped.push(`${op.method} ${manifest.api_base}${op.path}`);
    continue;
  }
  for (const ex of op.examples || []) {
    const res = await rest(op, ex.input, true);
    const body = await res.json().catch(() => null);
    let viaMcp = null;
    try {
      viaMcp = mcp ? await mcp.callTool({ name: op.tool.name, arguments: ex.input }) : null;
    } catch (err) {
      viaMcp = { isError: true, content: [{ type: "text", text: String(err) }] };
    }
    const mcpOut = viaMcp && !viaMcp.isError ? JSON.parse(textOf(viaMcp) || "null") : null;
    const name = `${op.method} ${manifest.api_base}${op.path} [${ex.name}]`;
    if (op.access === "signed_in" && res.status === 403 && body?.status === 403 && viaMcp?.isError && viaMcp?._meta?.["rascode/problem"]?.status === 403) {
      expected.push(`${name}: 403 ${body.code ?? ""} (${body.detail ?? ""})`);
      lines.push(`ok   ${name}: refused as expected, 403 on REST and MCP (the key's person lacks the grant)`);
      continue;
    }
    // A signed-in example names one person's row (an import, a board). Where this database does not have it, both doors
    // answering 404 not_found the same way shows the operation works; the row is data, not the door (C6g, 2026-11-27).
    if (op.access === "signed_in" && res.status === 404 && body?.code === "not_found" && viaMcp?.isError && viaMcp?._meta?.["rascode/problem"]?.status === 404) {
      absent.push(`${name}: the example's row is not in this database (404 not_found on REST and MCP)`);
      lines.push(`ok   ${name}: example row absent here, 404 not_found on REST and MCP`);
      continue;
    }
    const ok = res.status === 200 && body && typeof body === "object" && mcpOut !== null && same(body, mcpOut);
    const why = res.status !== 200 ? `REST ${res.status} ${body?.code ?? ""}: ${body?.detail ?? ""}` : viaMcp?.isError ? `MCP ${textOf(viaMcp).slice(0, 200)}` : mcpOut && !same(body, mcpOut) ? "REST and MCP outputs differ" : "";
    check(ok, `${name}: REST ${res.status}, MCP ${viaMcp?.isError ? "error" : "ok"}${why ? ` (${why})` : ""}`);
  }
}
await mcp?.close().catch(() => {});

let anon = null;
try {
  anon = await mcpClient(false);
} catch {
  anon = null; // OAuth is on and nothing is public: the provider answers 401, which is the refusal.
}
for (const op of signedIn) {
  const res = await rest(op, op.examples?.[0]?.input ?? {}, false);
  const ct = res.headers.get("content-type") || "";
  const body = await res.json().catch(() => ({}));
  check(res.status === 401 && ct.includes("application/problem+json") && body.status === 401, `signed out ${op.method} ${manifest.api_base}${op.path}: ${res.status} ${ct.split(";")[0]}`);
  if (anon) {
    const r = await anon.callTool({ name: op.tool.name, arguments: op.examples?.[0]?.input ?? {} }).catch((e) => ({ isError: true, content: [{ type: "text", text: String(e) }] }));
    const p = r?._meta?.["rascode/problem"];
    check(r?.isError === true && (p?.status === 401 || /401|unauthenticated/.test(textOf(r))), `signed out MCP ${op.tool.name}: refused`);
  }
}
await anon?.close().catch(() => {});

const missing = await fetch(`${base}${manifest.api_base}/no/such/operation`);
check(missing.status === 404 && (missing.headers.get("content-type") || "").includes("problem+json"), `unknown path: ${missing.status}`);

console.log(lines.join("\n"));
if (expected.length) console.log(`\nrefused as expected (${expected.length}), not exercised past the guard:\n  ${expected.join("\n  ")}`);
if (absent.length) console.log(`\nexample rows absent from this database (${absent.length}), doors answered 404 on both:\n  ${absent.join("\n  ")}`);
if (skipped.length) console.log(`\nskipped signed out (${skipped.length} signed-in reads): ${skipped.join(", ")}`);
if (failures.length) {
  console.error(`doors smoke FAILED (${failures.length})`);
  process.exit(1);
}
console.log(`doors smoke ok: ${ops.length} tools, ${reads.length - skipped.length} read operations run (${expected.length} refused as expected, ${skipped.length} skipped signed out), ${signedIn.length} signed-in refusals`);
