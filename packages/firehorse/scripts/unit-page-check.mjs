#!/usr/bin/env node
/**
 * The unit page check (ST3, idea #227): every unit page on the built site tells the whole story, from data.
 *   - each page with a story has every section (unit-page.mjs SECTIONS: the interface pair first), in order, and each
 *     one either renders (data-up-filled) or shows its gap (data-up-gap with the reason, drawn as its empty state,
 *     data-up-empty); none is missing or hidden;
 *   - every section after the pair carries its code: the operation that reads it, by API and MCP (data-up-api, #237);
 *   - no unit link is left unresolved ({{unit:…}}), and the page's JSON sits beside it, for the same unit, with the
 *     same counts the page shows;
 *   - nothing is written by hand: no source page under ../../apps/site/src/pages carries a story section.
 * Prints the counts: units with every section filled, rules with examples, gaps by section.
 * Run after the site build: node scripts/unit-page-check.mjs [--json]
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SECTIONS } from "./unit-page.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "../../apps/site/dist");
if (!existsSync(dist)) { console.error("✗ unit-page-check: no site/dist; build the site first"); process.exit(1); }

const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const failures = [];
const fail = (path, msg) => failures.push(`${path}: ${msg}`);
const gaps = Object.fromEntries(SECTIONS.map(([k]) => [k, 0]));
const units = [];

for (const file of walk(dist).filter((f) => f.endsWith("index.html"))) {
  const html = readFileSync(file, "utf8");
  if (!html.includes("data-up-story")) continue;
  const path = file.slice(dist.length).replace(/index\.html$/, "");
  const id = /data-up-story data-up-unit="([^"]+)"/.exec(html)?.[1];
  const found = [...html.matchAll(/data-up-section="([a-z]+)" (data-up-filled|data-up-gap="([^"]*)")/g)].map((m) => ({ key: m[1], gap: m[2] !== "data-up-filled" ? m[3] : null }));
  const keys = found.map((s) => s.key);
  if (JSON.stringify(keys) !== JSON.stringify(SECTIONS.map(([k]) => k))) fail(path, `sections ${keys.join(", ")} (want all ${SECTIONS.length} in order)`);
  const coded = (html.match(/<div class="up-api"[^>]* data-up-api=/g) ?? []).length;
  if (coded < SECTIONS.length - 1) fail(path, `${coded} sections carry their code (want ${SECTIONS.length - 1}, every one after the pair)`);
  for (const s of found) if (s.gap !== null && !s.gap.trim()) fail(path, `${s.key}: a gap with no reason`);
  // A gap is drawn as its empty state (Notice EMP-2.1 with the section's cube and what's coming), never a bare line (#237).
  const drawn = new Set([...html.matchAll(/data-up-empty="([a-z]+)"/g)].map((m) => m[1]));
  for (const s of found) if (s.gap && !drawn.has(s.key)) fail(path, `${s.key}: a gap without its empty state`);
  for (const s of found) if (s.gap) gaps[s.key]++;
  if (html.includes("{{unit:")) fail(path, "an unresolved unit link");
  const jsonFile = join(dist, path.slice(1), `${id}.json`);
  if (!existsSync(jsonFile)) fail(path, `no ${id}.json beside the page`);
  else {
    const j = JSON.parse(readFileSync(jsonFile, "utf8"));
    if (j.id !== id || j.page !== path) fail(path, `${id}.json is for ${j.id} at ${j.page}`);
    const shownRules = (html.match(/<article class="vp-cell st-cell" id="practice-/g) ?? []).length;
    if (shownRules !== j.rules.length) fail(path, `${shownRules} rules on the page, ${j.rules.length} in the JSON`);
  }
  units.push({ id, path, gaps: found.filter((s) => s.gap).map((s) => s.key) });
}

const pagesDir = join(root, "../../apps/site/src/pages");
for (const f of walk(pagesDir).filter((x) => x.endsWith(".html"))) if (/data-up-(section|story)/.test(readFileSync(f, "utf8"))) fail(f.slice(root.length + 1), "a story section written by hand");

// Rules with examples: every rule that reaches at least one unit page.
const pages = JSON.parse(readFileSync(join(root, "data/unit-pages.json"), "utf8"));
const reached = new Set();
for (const u of units) { const j = JSON.parse(readFileSync(join(dist, u.path.slice(1), `${u.id}.json`), "utf8")); for (const r of j.rules) reached.add(r.key); }
const withEx = [...reached].filter((k) => pages.examples[k]?.length);
const counts = {
  unit_pages: units.length,
  every_section_filled: units.filter((u) => !u.gaps.length).length,
  rules_reaching_a_page: reached.size,
  rules_with_examples: withEx.length,
  rules_without_examples: reached.size - withEx.length,
  gaps_by_section: gaps,
};
if (process.argv.includes("--json")) console.log(JSON.stringify(counts, null, 2));
else {
  console.log(`unit-page-check: ${counts.unit_pages} unit pages, ${counts.every_section_filled} with every section filled; rules with examples ${counts.rules_with_examples} of ${counts.rules_reaching_a_page}`);
  console.log(`  gaps by section: ${Object.entries(gaps).map(([k, n]) => `${k} ${n}`).join(", ")}`);
}
if (failures.length) { console.log(`✗ unit-page-check: ${failures.length} failed\n  ${failures.slice(0, 30).join("\n  ")}`); process.exit(1); }
console.log("✓ unit-page-check: every unit page has the interface pair and its sections, each filled or a marked gap, each with its code, from data");
