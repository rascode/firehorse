#!/usr/bin/env node
/**
 * Smoke check for generated doors: `node worker/doors/smoke.mjs <base-url> <manifest.json>`
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = (process.argv[2] || "").replace(/\/$/, "");
const manifestPath = resolve(process.argv[3] || "worker/doors/manifest.sample.json");
if (!base) {
  console.error("usage: node worker/doors/smoke.mjs <base-url> <manifest>");
  process.exit(2);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const errors = [];
const expect = (ok, msg) => {
  if (!ok) errors.push(msg);
};

const publicOps = (manifest.operations || []).filter((o) => o.access === "public");
const signedOps = (manifest.operations || []).filter((o) => o.access === "signed_in");
const servedTools = (manifest.operations || []).filter((o) => o.access !== "held" && o.mcp?.name);

const mcpUrl = `${base}/mcp`;
const transport = new StreamableHTTPClientTransport(new URL(mcpUrl));
const client = new Client({ name: "firehorse-doors-smoke", version: "0.0.0" });
try {
  await client.connect(transport);
  const tools = await client.listTools();
  const names = new Set(tools.tools.map((t) => t.name));
  for (const op of servedTools) {
    expect(names.has(op.mcp.name), `MCP missing tool ${op.mcp.name}`);
  }
  for (const name of names) {
    expect(servedTools.some((o) => o.mcp.name === name), `unexpected MCP tool ${name}`);
  }
  for (const op of publicOps) {
    for (const ex of op.examples || []) {
      const result = await client.callTool({ name: op.mcp.name, arguments: ex.input || {} });
      const text = result?.content?.find((c) => c.type === "text")?.text || "";
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        body = null;
      }
      expect(body && typeof body === "object", `${op.slug} MCP example returned JSON`);
      if (ex.output && body) {
        for (const [k, v] of Object.entries(ex.output)) {
          expect(body[k] === v, `${op.slug} example field ${k}: expected ${JSON.stringify(v)} got ${JSON.stringify(body[k])}`);
        }
      }
    }
  }
} catch (e) {
  errors.push(`MCP connect failed: ${e instanceof Error ? e.message : String(e)}`);
} finally {
  await client.close().catch(() => {});
  await transport.close?.().catch(() => {});
}

for (const op of publicOps) {
  for (const ex of op.examples || []) {
    const path = `/api/v1/${(op.segments || []).join("/")}`;
    const res = await fetch(`${base}${path}`, { method: op.method || "GET" });
    const body = await res.json().catch(() => ({}));
    expect(res.ok, `REST ${op.method} ${path} -> ${res.status}`);
    for (const [k, v] of Object.entries(ex.output || {})) {
      expect(body[k] === v, `REST ${op.slug} field ${k}`);
    }
  }
}

for (const op of signedOps) {
  const path = `/api/v1/${(op.segments || []).join("/")}`;
  const res = await fetch(`${base}${path}`, { method: op.method || "GET" });
  expect(res.status === 401, `unsigned ${op.slug} should 401, got ${res.status}`);
  const ct = res.headers.get("content-type") || "";
  expect(ct.includes("problem+json"), `unsigned ${op.slug} should return Problem Details`);
  const body = await res.json().catch(() => ({}));
  expect(body.status === 401, `Problem Details status for ${op.slug}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`doors smoke ok (${servedTools.length} tools, ${publicOps.length} public REST ops)`);