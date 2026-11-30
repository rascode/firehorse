#!/usr/bin/env node
/**
 * Edge check: CSS that some bundlers can't parse yet lives in src/edge/ only.
 * Turbopack (Next.js) rejects scroll-state() container queries, ::scroll-marker / ::scroll-button and :stuck.
 * The source entries (firehorse.css, admin/admin.css) are read straight from src/ by Helm in development, so any
 * of these outside src/edge/ breaks `next dev --turbopack`. The build appends src/edge/ to the built sheets.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const src = join(root, "src");
const EDGE = [
  [/scroll-state\s*\(/, "scroll-state() query"],
  [/::scroll-(marker|button)/, "::scroll-marker / ::scroll-button"],
  [/:stuck\b/, ":stuck"],
];

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (p !== join(src, "edge")) walk(p); }
    else if (name.endsWith(".css")) files.push(p);
  }
})(src);

const problems = [];
for (const file of files) {
  // Comments may name the syntax; only code counts. Keep line numbers by blanking comment text.
  const code = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  code.split("\n").forEach((line, i) => {
    for (const [re, what] of EDGE) if (re.test(line)) problems.push(`${relative(root, file)}:${i + 1}  ${what}: move this rule to src/edge/ (see src/edge/edge.css)`);
  });
}
if (problems.length) {
  console.error(`check-edge: ${problems.length} rule(s) use syntax Turbopack can't parse outside src/edge/:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`check-edge: ${files.length} source sheets parse in Turbopack (edge syntax only in src/edge/)`);
