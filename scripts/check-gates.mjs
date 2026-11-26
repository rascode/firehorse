#!/usr/bin/env node
/**
 * Build gates (migrations 515, 516; Helm › Firehorse holds them, site/gates.json is the export). Fails (exit 1,
 * one line per problem) when a live page resolves to no template, a page on disk is missing from firehorse.pages,
 * or a live family has no semantic type; it reports (ST1) a unit missing a required state (state-coverage) and a unit
 * with no effective facet or a facet row naming no unit (facet-coverage) until Helm sets those to fail. Held pages and held families are reported, not failed; a gate Helm has
 * set not to fail the build (firehorse.build_gates.fails_build) is reported too. Run by the build after the
 * Index is written (the family pages come from it), and as `pnpm check:gates`. `--gates <file>` reads another
 * export (the tests).
 *
 * A page's template is resolved, never stored. A page in the level tree (a level or category landing, and the
 * family, group and variant pages the build draws under it) is built in the template of its depth. Any other page
 * is built in the template of its page type: the type set in its own source (data-fh-page-type, or "pageType" in
 * its @meta), else the first path rule in Helm that matches (firehorse.page_type_rules), else Article.
 *
 * Every page the build draws, with its depth or source type, is written to site/page-census.json (only when it
 * changes), so Helm › Firehorse › Templates can count pages per depth and type without building the site.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DEFAULT_PAGE_TYPE, sourceType, globMatch, censusOf, resolvePages } from "./page-resolve.mjs";

// The resolver lives in page-resolve.mjs (pages.mjs composes from it too); the gate's callers import it from here.
export { DEFAULT_PAGE_TYPE, sourceType, globMatch, censusOf, resolvePages };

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
  return [...new Set([...docs, ...staticPages(base).map((s) => s.path)])].sort();
}

/** The static site/*.html pages (not index.html), with the page type their markup sets. */
function staticPages(base = root) {
  return readdirSync(join(base, "site")).filter((f) => f.endsWith(".html") && f !== "index.html")
    .map((f) => ({ path: "/" + f, source_type: sourceType({}, readFileSync(join(base, "site", f), "utf8")) }));
}

/** Every break, by gate: { failures: string[], reports: Map<gateKey, string[]>, resolved }. */
export function checkGates(gates, onDisk, census = []) {
  const failsBuild = new Map((gates.gates ?? []).map((g) => [g.key, g.fails_build !== false]));
  const listed = new Set((gates.pages ?? []).map((p) => p.path));
  const failures = [];
  const reports = new Map();
  const add = (gate, live, line) => {
    if (live && (failsBuild.get(gate) ?? true)) failures.push(`${gate}: ${line}`);
    else reports.set(gate, [...(reports.get(gate) ?? []), live ? `${line} [live]` : line]);
  };
  const resolved = resolvePages(gates, census);
  // LP1: a template with no item path composes nothing (scripts/pages.mjs keeps the page's fh-section opener).
  // That is reported, never failed: the page still resolves to a template.
  const item = new Map((gates.templates ?? []).map((t) => [t.key, t.template_item_path ?? null]));
  for (const p of resolved) {
    if (p.template && !item.get(p.template)) {
      reports.set("page-template", [...(reports.get("page-template") ?? []), `${p.path} (${p.status}) resolves to ${p.template}, which has no template item yet; built with the fh-section opener`]);
    }
    if (p.template) continue;
    const what = p.depth ? `is at Level ${p.depth}, which has no template` : `is page type ${p.type} (${p.from}), which has no template`;
    add("page-template", p.status === "live", `${p.path} (${p.status}) ${what}; add it in Helm › Firehorse › Templates`);
  }
  for (const path of onDisk) {
    if (!listed.has(path)) add("page-listed", true, `${path} is on disk but not in firehorse.pages; add it in Helm`);
  }
  // rig.stewardship.semantic_type (migration 518): a family faceted as layout needs no semantic type.
  const exempt = new Set(gates.semantic_exempt_facets ?? []);
  for (const c of gates.components ?? []) {
    if ((c.facets ?? []).some((f) => exempt.has(f))) continue;
    if (!c.semantic_type_key) add("component-semantic-type", c.status === "live", `${c.id} ${c.name} (${c.status}) has no semantic type; set it, or the segments.kind.layout facet, in Helm › Firehorse › Components`);
  }
  // ST1 (migration 536): every required state drawn (rig.interaction.required_states), every unit faceted
  // (rig.stewardship.facet_coverage), no facet row naming an unknown unit. Both report until Helm sets them to fail.
  for (const g of gates.state_gaps ?? []) {
    add("state-coverage", g.status === "live", `${g.id} (${g.status ?? "follows family"}) is missing required states ${g.states.join(", ")}; draw them or mark them not applicable in Helm › Firehorse › Components › ${g.id} › States`);
  }
  for (const g of gates.facet_gaps ?? []) {
    add("facet-coverage", g.status === "live", `${g.id} (${g.kind}, ${g.status ?? "follows family"}) has no effective facet${g.pending ? ` (${g.pending} proposals waiting for review)` : ""}; assign one in Helm › Firehorse › Components › ${g.id}`);
  }
  for (const o of gates.facet_orphans ?? []) {
    add("facet-coverage", true, `${o.unit_id} (${o.unit_level_key}) carries ${o.facet_key} but names no unit; remove the row in Helm › Firehorse › RIG`);
  }
  return { failures, reports, resolved };
}

/** One line per depth and per page type: how many pages, and for a type, each page and where its type came from. */
export function resolutionLines(resolved) {
  const lines = [];
  const depths = [...new Set(resolved.filter((p) => p.depth).map((p) => p.depth))].sort((a, b) => a - b);
  for (const d of depths) {
    const at = resolved.filter((p) => p.depth === d);
    lines.push(`Level ${d} → ${at[0].template ?? "none"}: ${at.length} pages (${at.filter((p) => p.status === "live").length} live)`);
  }
  const types = [...new Set(resolved.filter((p) => !p.depth).map((p) => p.type))].sort();
  for (const t of types) {
    const of = resolved.filter((p) => !p.depth && p.type === t);
    lines.push(`${t} → ${of[0].template ?? "none"}: ${of.length} pages: ${of.map((p) => `${p.path} (${p.from}${p.status === "live" ? "" : `, ${p.status}`})`).join(", ")}`);
  }
  return lines;
}

/** The Stable (scripts/stable.mjs): its front page and one page per Markdown post, typed by front matter. */
function stablePages(base = root) {
  const dir = join(base, "site/stable/posts");
  if (!existsSync(dir)) return [];
  const posts = readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => {
    const fm = readFileSync(join(dir, f), "utf8").match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    const meta = Object.fromEntries(fm.split("\n").map((l) => l.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map(([, k, v]) => [k, v.trim()]));
    return { path: `/stable/${meta.slug ?? f.replace(/\.md$/, "")}/`, status: "live", source_type: sourceType({ pageType: meta.pageType ?? meta.page_type }) };
  });
  return [{ path: "/stable/", status: "live", source_type: null }, ...posts];
}

/** The census of today's build: every page in the page list the site build uses, held pages included. */
async function buildCensus(gates) {
  process.env.FH_RELEASE = "all";
  const { sitePages } = await import("./pages.mjs");
  const { levels } = await import("./levels.mjs");
  const { readIndex } = await import("./specimen.mjs");
  const list = sitePages();
  const paths = new Set(list.map((p) => p.path));
  const categories = (readIndex()?.families ?? []).map((f) => f.page).filter((p) => paths.has(p));
  const status = new Map((gates.pages ?? []).map((p) => [p.path, p.status]));
  const others = [...staticPages(), ...stablePages()].map((s) => ({ ...s, status: status.get(s.path) ?? s.status ?? "hold" }));
  return censusOf(list, [...levels.map((l) => `/${l.key}/`), ...categories], others);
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
  const census = await buildCensus(gates);
  if (i < 0) {
    const out = join(root, "site/page-census.json");
    const text = JSON.stringify({ note: "Every page the Firehorse build draws, with its depth in the level tree or the page type its source sets. Written by scripts/check-gates.mjs; Helm › Firehorse › Templates reads it. Do not edit.", pages: census }, null, 1) + "\n";
    if (!existsSync(out) || readFileSync(out, "utf8") !== text) writeFileSync(out, text);
  }
  const { failures, reports, resolved } = checkGates(gates, onDisk, census);
  for (const line of resolutionLines(resolved)) console.log(`check-gates: ${line}`);
  for (const [gate, lines] of reports) {
    const live = lines.filter((l) => l.endsWith(" [live]")).length;
    const note = live ? `, ${live} live (Helm has this gate report, not fail)` : "";
    const ids = lines.map((l) => l.split(" ")[0]);
    console.warn(`check-gates: report ${gate}, ${lines.length}${note}: ${ids.slice(0, 40).join(", ")}${ids.length > 40 ? `, and ${ids.length - 40} more` : ""}`);
  }
  if (failures.length) {
    console.error(`check-gates: ${failures.length} problem(s)\n  ${failures.join("\n  ")}`);
    process.exit(1);
  }
  const reported = [...reports.values()].reduce((n, l) => n + l.length, 0);
  console.log(`check-gates: ${census.length} pages resolved, ${onDisk.length} on disk, ${gates.components.length} families; no live page or family breaks a gate that fails the build (${reported} reported)`);
}
