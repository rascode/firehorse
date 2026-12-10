#!/usr/bin/env node
/**
 * firehorse-check — check a draft before you commit it (idea #228, agent edge CB2).
 *
 *   npx firehorse-check <file.html | file.css> …  [--full] [--json] [--limit n]
 *   cat draft.html | npx firehorse-check -        (stdin; --css when it is CSS)
 *
 * Runs tools/check/check.mjs (the RIIG rules that read CSS, class conformance, the Index audit, required states and their
 * ARIA contract) on each file and prints the counts by section, then every finding worst first with its fix (--full:
 * why, standard, replacement, the markup to add and the rule's do and don't). Writes nothing. Exit 1 when any file
 * has an error; a missing state or an ARIA break is a warning for now.
 */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { checkDraft, formatCheck } from "./check.mjs";

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const full = args.includes("--full");
const json = args.includes("--json");
const limit = Number(opt("--limit") ?? 25);
const inputs = args.filter((a, i) => (a === "-" || !a.startsWith("--")) && args[i - 1] !== "--limit");

if (!inputs.length) {
  console.error("Usage: firehorse-check <file.html | file.css | -> … [--full] [--json] [--limit n] [--css]");
  process.exit(2);
}

const drafts = inputs.map((input) => {
  const text = readFileSync(input === "-" ? 0 : input, "utf8");
  const isCss = input === "-" ? args.includes("--css") : /\.css$/i.test(input);
  const name = input === "-" ? (isCss ? "stdin.css" : "stdin.html") : basename(input);
  return isCss ? { css: text, name } : { html: text, name };
});

const results = drafts.map((d) => checkDraft(d));
if (json) console.log(JSON.stringify(results.length === 1 ? results[0] : results, null, 2));
else console.log(results.map((r) => formatCheck(r, { full, limit })).join("\n\n"));
process.exit(results.some((r) => r.error || !r.ok) ? 1 : 0);
