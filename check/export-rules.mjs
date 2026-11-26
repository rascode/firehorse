#!/usr/bin/env node
/**
 * Write check/rules.json (idea #228, CB1): the draft part of Helm's RIG export site/rig-rules.json, the active rules
 * whose check reads CSS, with their standards, so checkDraft and the MCP tool check work in an npm install.
 * Helm is the source; this is an export of an export. Do not edit check/rules.json.
 *
 *   node check/export-rules.mjs [--check]   (--check: exit 1 when check/rules.json is out of date)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { draftRulesOf } from "./check.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const exp = JSON.parse(readFileSync(join(root, "site/rig-rules.json"), "utf8"));
const out = `${JSON.stringify({
  note: "The RIG rules checkDraft runs on a draft: the active rules of site/rig-rules.json (Helm's export) whose check reads CSS. Written by check/export-rules.mjs; do not edit.",
  rules: draftRulesOf(exp),
}, null, 1)}\n`;
const file = join(root, "check/rules.json");

if (process.argv.includes("--check")) {
  let current = "";
  try { current = readFileSync(file, "utf8"); } catch {}
  if (current !== out) {
    console.error("check/rules.json is out of date: run node check/export-rules.mjs");
    process.exit(1);
  }
  console.log("check/rules.json is current");
} else {
  writeFileSync(file, out);
  console.log(`check/rules.json: ${JSON.parse(out).rules.length} rules`);
}
