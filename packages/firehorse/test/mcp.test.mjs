// Starts firehorse-mcp over stdio and calls every phase-1 tool. Run: node test/mcp.test.mjs [installed firehorse-mcp folder]
// With a folder (packages.test.mjs passes the firehorse-mcp it installed from tarballs) the server runs from there, as in an npm
// install, where match_component has only the public data/match-data.json.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { dirname, join, resolve } from "node:path";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const installed = process.argv[2] ? resolve(process.argv[2]) : null;
// The firehorse data the server reads: this repo's core, or the firehorse package installed beside firehorse-mcp.
const root = installed ? realpathSync(join(installed, "../firehorse")) : join(dirname(fileURLToPath(import.meta.url)), "..");
const publicOnly = !existsSync(join(root, "data/gates.json"));
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };
const parse = (result) => {
  const t = result?.content?.find((c) => c.type === "text")?.text;
  expect(!!t, "tool returned text");
  try { return JSON.parse(t); } catch { return t; }
};

const transport = new StdioClientTransport({
  command: process.execPath,
  // Installed: through the npm link in node_modules/.bin, the way npx starts it.
  args: [installed ? join(installed, "../.bin/firehorse-mcp") : join(root, "tools/mcp/server.mjs")],
  cwd: installed ?? root,
  stderr: "pipe",
});
const client = new Client({ name: "firehorse-mcp-test", version: "0.0.0" });
await client.connect(transport);

const tools = await client.listTools();
const names = new Set(tools.tools.map((t) => t.name));
for (const n of [
  "list_families", "get_component", "search_components", "get_tokens",
  "get_theme", "list_themes", "get_rules", "compose_page", "match_component",
]) expect(names.has(n), `missing tool ${n}`);

const families = parse(await client.callTool({ name: "list_families", arguments: {} }));
expect(Array.isArray(families) && families.length > 50, `list_families got ${families?.length}`);
// dist/index.json is the public Index (release.json): only public families, so the checks use live ones.
expect(families.some((f) => f.id === "BTN"), "list_families includes BTN");
// A held family stays out: the first one release.json holds (CUB was the example until it went live).
const heldFamily = JSON.parse(readFileSync(new URL("../data/release.json", import.meta.url), "utf8")).components.find((c) => c.status === "hold")?.id;
expect(heldFamily && !families.some((f) => f.id === heldFamily), `list_families leaves out ${heldFamily} (held in release.json)`);

const button = parse(await client.callTool({ name: "get_component", arguments: { id: "BTN-01" } }));
expect(button.id === "BTN-1.1", `BTN-01 resolves to BTN-1.1 (got ${button.id})`);
expect(button.retired === true, "BTN-01 marked retired");
expect(/fh-button/.test(button.markup || ""), "BTN-1.1 markup has a button");

const search = parse(await client.callTool({ name: "search_components", arguments: { query: "outline" } }));
expect(Array.isArray(search) && search.some((h) => h.id === "BTN-2.1" || (h.classes || []).includes("fh-button--etched")), "search finds the outline button");

const tokens = parse(await client.callTool({ name: "get_tokens", arguments: { prefix: "--fh-color-text" } }));
expect(Array.isArray(tokens) && tokens.length > 0, "get_tokens returns colour text tokens");

const themes = parse(await client.callTool({ name: "list_themes", arguments: {} }));
expect(Array.isArray(themes) && themes.some((t) => t.name === "lipizzaner"), "list_themes includes lipizzaner");

const theme = parse(await client.callTool({ name: "get_theme", arguments: { name: "lipizzaner" } }));
expect(theme.name === "lipizzaner", "get_theme lipizzaner");

const rules = parse(await client.callTool({ name: "get_rules", arguments: {} }));
expect(typeof rules === "string" && /agent contract/i.test(rules), "get_rules returns system.md");

const page = parse(await client.callTool({ name: "compose_page", arguments: { ids: ["CHP-1.1", "BTN-1.1"] } }));
expect(typeof page === "string" && page.includes("firehorse.css") && page.includes('name="design-system"') && page.includes("fh-chip") && page.includes("fh-button"), "compose_page stacks snippets");

const match = parse(await client.callTool({ name: "match_component", arguments: { semantic_type: "entity_reference", many: true } }));
expect(JSON.stringify(match.matches?.slice(0, 3).map((m) => m.id)) === '["DTB","TBL","LST"]', `match_component entity_reference many lists DTB, TBL, LST first (got ${match.matches?.map((m) => m.id)})`);
expect(match.matches?.every((m) => m.confidence >= 0 && m.confidence <= 1 && m.band && m.explain), "match_component explains each score");
// ST3: in the repo the best match carries its whole unit page as data.
if (existsSync(join(root, "data/unit-pages.json"))) {
  const field = parse(await client.callTool({ name: "match_component", arguments: { semantic_type: "short_text", limit: 3 } }));
  const p = field.matches?.[0]?.page;
  expect(p && p.id === field.matches[0].id && ["facets", "states", "rules", "levers", "tokens", "parts", "capabilities"].every((k) => k in p) && p.rules.every((r) => r.standard && r.href), `match_component short_text returns the best match's page data (got ${p ? Object.keys(p).length + " keys" : "none"})`);
}

await client.close();
await transport.close();

if (errors.length) {
  console.error("✗ mcp:\n  " + errors.join("\n  "));
  process.exit(1);
}
console.log(`✓ mcp: ${names.size} tools, BTN-01 → BTN-1.1, public Index only, match_component ranks DTB first${publicOnly ? " from the public match data alone" : ""}, all calls returned data`);
