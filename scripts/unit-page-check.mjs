#!/usr/bin/env node
/**
 * The unit page check (ST3, idea #227): every unit page on the built site tells the whole story, from data.
 *   - each page with a story has all ten sections (unit-page.mjs SECTIONS), in order, and each one either renders
 *     (data-up-filled) or shows its gap (data-up-gap with the reason); none is missing or empty;
 *   - no unit link is left unresolved ({{unit:…}}), and the page's JSON sits beside it, for the same unit, with the
 *     same counts the page shows;
 *   - nothing is written by hand: no source page under site/pages carries a story section.
 * Prints the counts: units with every section filled, rules with examples, gaps by section.
 * Run after the site build: node scripts/unit-page-check.mjs [--json]
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SECTIONS } from "./unit-page.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "site/dist");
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
  if (JSON.stringify(keys) !== JSON.stringify(SECTIONS.map(([k]) => k))) fail(path, `sections ${keys.join(", ")} (want all ten in order)`);
  for (const s of found) if (s.gap !== null && !s.gap.trim()) fail(path, `${s.key}: a gap with no reason`);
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

const pagesDir = join(root, "site/pages");
for (const f of walk(pagesDir).filter((x) => x.endsWith(".html"))) if (/data-up-(section|story)/.test(readFileSync(f, "utf8"))) fail(f.slice(root.length + 1), "a story section written by hand");

// Rules with examples: every rule that reaches at least one unit page.
const pages = JSON.parse(readFileSync(join(root, "site/unit-pages.json"), "utf8"));
const reached = new Set();
for (const u of units) { const j = JSON.parse(readFileSync(join(dist, u.path.slice(1), `${u.id}.json`), "utf8")); for (const r of j.rules) reached.add(r.key); }
const withEx = [...reached].filter((k) => pages.examples[k]?.length);
const counts = {
  unit_pages: units.length,
  every_section_filled: units.filter((u) => !u.gaps.length).length,
  // Capabilities are a gap on every page until the capabilities layer (#222) attaches them.
  every_section_but_capabilities: units.filter((u) => u.gaps.every((k) => k === "capabilities")).length,
  rules_reaching_a_page: reached.size,
  rules_with_examples: withEx.length,
  rules_without_examples: reached.size - withEx.length,
  gaps_by_section: gaps,
};
if (process.argv.includes("--json")) console.log(JSON.stringify(counts, null, 2));
else {
  console.log(`unit-page-check: ${counts.unit_pages} unit pages, ${counts.every_section_filled} with every section filled (${counts.every_section_but_capabilities} apart from capabilities, #222); rules with examples ${counts.rules_with_examples} of ${counts.rules_reaching_a_page}`);
  console.log(`  gaps by section: ${Object.entries(gaps).map(([k, n]) => `${k} ${n}`).join(", ")}`);
}
if (failures.length) { console.log(`✗ unit-page-check: ${failures.length} failed\n  ${failures.slice(0, 30).join("\n  ")}`); process.exit(1); }
console.log("✓ unit-page-check: every unit page has its ten sections, each filled or a marked gap, from data");
