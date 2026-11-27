#!/usr/bin/env node
// Smoke check of the live doors (C5b): `node worker/doors/smoke.mjs <base-url> [manifest.json]`. Exit 1 on any mismatch.
//   1. MCP tools/list equals the manifest's tools (names, and each tool's input schema);
//   2. every read operation's examples through REST and MCP: 200, a JSON object, the same output both ways;
//   3. every signed-in operation refuses a signed-out REST call with 401 Problem Details (nothing runs: the site
//      Worker refuses before forwarding), and a signed-out MCP call with an isError result;
//   4. an unknown path is a 404 Problem Details.
// Signed-in calls use DOORS_SMOKE_API_KEY (a Rascode API key; never printed). Without it, a manifest with signed-in
// reads fails: their examples cannot run.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = (process.argv[2] || "").replace(/\/$/, "");
if (!base) {
  console.error("usage: node worker/doors/smoke.mjs <base-url> [manifest.json]");
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(resolve(process.argv[3] || "worker/doors/manifest.json"), "utf8"));
const key = process.env.DOORS_SMOKE_API_KEY?.trim() || null;
const ops = (manifest.operations || []).filter((o) => o.access !== "held");
const reads = ops.filter((o) => o.kind === "read");
const signedIn = ops.filter((o) => o.access === "signed_in");
const failures = [];
const lines = [];
const check = (ok, line) => {
  lines.push(`${ok ? "ok  " : "FAIL"} ${line}`);
  if (!ok) failures.push(line);
};
const fill = (op, input) => op.path.replace(/\{([^}]+)\}/g, (_m, f) => encodeURIComponent(String(input?.[f] ?? "")));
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

if (reads.some((o) => o.access === "signed_in") && !key) failures.push("signed-in read operations need DOORS_SMOKE_API_KEY to run their examples");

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
  if (op.access === "signed_in" && !key) continue;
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
    const ok = res.status === 200 && body && typeof body === "object" && mcpOut !== null && same(body, mcpOut);
    const why = res.status !== 200 ? `REST ${res.status} ${body?.code ?? ""}: ${body?.detail ?? ""}` : viaMcp?.isError ? `MCP ${textOf(viaMcp).slice(0, 200)}` : mcpOut && !same(body, mcpOut) ? "REST and MCP outputs differ" : "";
    check(ok, `${op.method} ${manifest.api_base}${op.path} [${ex.name}]: REST ${res.status}, MCP ${viaMcp?.isError ? "error" : "ok"}${why ? ` (${why})` : ""}`);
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
if (failures.length) {
  console.error(`doors smoke FAILED (${failures.length})`);
  process.exit(1);
}
console.log(`doors smoke ok: ${ops.length} tools, ${reads.length} read operations, ${signedIn.length} signed-in refusals`);
