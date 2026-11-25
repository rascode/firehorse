#!/usr/bin/env node
/**
 * Build gates (migration 515; Helm › Firehorse holds them, site/gates.json is the export). Fails (exit 1,
 * one line per problem) when a live page has no template, a page on disk is missing from firehorse.pages,
 * or a live family has no semantic type. Held pages and held families are reported, not failed; a gate
 * Helm has set not to fail the build (firehorse.build_gates.fails_build) is reported too. Run by the build
 * after check-deps.mjs, and as `pnpm check:gates`. `--gates <file>` reads another export (the tests).
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : f.endsWith(".html") ? [p] : [];
});

/** Site paths of every page on disk: site/pages/** (and Pro's, when it is there), as pages.mjs names them,
 *  and the static site/*.html pages. */
export function diskPages(base = root) {
  const dirs = [join(base, "site/pages"), join(base, "../pro/site/pages")].filter(existsSync);
  const docs = dirs.flatMap((dir) => walk(dir).map((file) => {
    const meta = JSON.parse(readFileSync(file, "utf8").match(/<!--@meta ([\s\S]*?)-->/)?.[1] ?? "{}");
    const rel = relative(dir, file).replace(/\\/g, "/");
    return meta.path ?? "/" + rel.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "/");
  }));
  const statics = readdirSync(join(base, "site")).filter((f) => f.endsWith(".html") && f !== "index.html").map((f) => "/" + f);
  return [...new Set([...docs, ...statics])].sort();
}

/** Every break, by gate: { failures: string[], reports: Map<gateKey, string[]> }. */
export function checkGates(gates, onDisk) {
  const failsBuild = new Map((gates.gates ?? []).map((g) => [g.key, g.fails_build !== false]));
  const templates = new Set((gates.templates ?? []).map((t) => t.key));
  const listed = new Set((gates.pages ?? []).map((p) => p.path));
  const failures = [];
  const reports = new Map();
  const add = (gate, live, line) => {
    if (live && (failsBuild.get(gate) ?? true)) failures.push(`${gate}: ${line}`);
    else reports.set(gate, [...(reports.get(gate) ?? []), live ? `${line} [live]` : line]);
  };
  for (const p of gates.pages ?? []) {
    if (!p.template_key) add("page-template", p.status === "live", `${p.path} (${p.status}) has no template; set it in Helm › Firehorse › Templates`);
    else if (!templates.has(p.template_key)) add("page-template", p.status === "live", `${p.path} names template ${p.template_key}, which is not in the catalog`);
  }
  for (const path of onDisk) {
    if (!listed.has(path)) add("page-listed", true, `${path} is on disk but not in firehorse.pages; add it in Helm`);
  }
  for (const c of gates.components ?? []) {
    if (!c.semantic_type_key) add("component-semantic-type", c.status === "live", `${c.id} ${c.name} (${c.status}) has no semantic type; set it in Helm › Firehorse › Components`);
  }
  return { failures, reports };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const i = process.argv.indexOf("--gates");
  const file = i >= 0 ? resolve(process.argv[i + 1]) : join(root, "site/gates.json");
  if (!existsSync(file)) {
    console.error(`check-gates: ${relative(root, file)} not found; run scripts/export-gates.mjs with Helm reachable`);
    process.exit(1);
  }
  const gates = JSON.parse(readFileSync(file, "utf8"));
  const onDisk = diskPages();
  const { failures, reports } = checkGates(gates, onDisk);
  for (const [gate, lines] of reports) {
    const live = lines.filter((l) => l.endsWith(" [live]")).length;
    const note = live ? `, ${live} live (Helm has this gate report, not fail)` : "";
    console.warn(`check-gates: report ${gate}, ${lines.length}${note}: ${lines.map((l) => l.split(" ")[0]).join(", ")}`);
  }
  if (failures.length) {
    console.error(`check-gates: ${failures.length} problem(s)\n  ${failures.join("\n  ")}`);
    process.exit(1);
  }
  const reported = [...reports.values()].reduce((n, l) => n + l.length, 0);
  console.log(`check-gates: ${gates.pages.length} pages, ${onDisk.length} on disk, ${gates.components.length} families; no live page or family breaks a gate that fails the build (${reported} reported)`);
}
