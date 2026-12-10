#!/usr/bin/env node
/**
 * Write tools/check/rules.json (idea #228, CB1): the draft part of Helm's RIIG export data/riig-rules.json, the active rules
 * whose check reads CSS, with their standards, so checkDraft and the MCP tool check work in an npm install.
 * Helm is the source; this is an export of an export. Do not edit tools/check/rules.json.
 *
 *   node tools/check/export-rules.mjs [--check]   (--check: exit 1 when tools/check/rules.json is out of date)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { draftRulesOf, examplesOf, stateDataOf, STATE_RULES } from "./check.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const exp = JSON.parse(readFileSync(join(root, "data/riig-rules.json"), "utf8"));
const rules = draftRulesOf(exp);
// CB1b: the state catalog, the facet-state chain, each facet's ARIA contract, the rules the states and aria
// sections cite, and the do and don't examples of every rule checkDraft cites (from data/unit-pages.json).
const pages = JSON.parse(readFileSync(join(root, "data/unit-pages.json"), "utf8"));
const out = `${JSON.stringify({
  note: "What checkDraft reads in an npm install: the active rules of data/riig-rules.json (Helm's export) whose check reads CSS, and the state part (catalog, facet states, ARIA contract, state rules) with the rules' examples. Written by tools/check/export-rules.mjs; do not edit.",
  rules,
  ...stateDataOf(exp),
  examples: examplesOf(pages.examples, [...rules.map((r) => r.key), ...Object.values(STATE_RULES)]),
}, null, 1)}\n`;
const file = join(root, "tools/check/rules.json");

if (process.argv.includes("--check")) {
  let current = "";
  try { current = readFileSync(file, "utf8"); } catch {}
  if (current !== out) {
    console.error("tools/check/rules.json is out of date: run node tools/check/export-rules.mjs");
    process.exit(1);
  }
  console.log("tools/check/rules.json is current");
} else {
  writeFileSync(file, out);
  console.log(`tools/check/rules.json: ${JSON.parse(out).rules.length} rules`);
}
