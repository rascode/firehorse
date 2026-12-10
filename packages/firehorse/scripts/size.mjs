#!/usr/bin/env node
// The size budget: every built file's gzipped weight (gzip level 9, kB of 1,000 bytes) against size-budget.json,
// and the README's size line written from the measured build, so the README can't drift from the files npm ships.
// Run after the build:
//   node scripts/size.mjs          print every file's size and write the README size line (and the repo root copy)
//   node scripts/size.mjs --check  exit 1 when a file is over its budget or the README states another size (npm test)
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const budget = JSON.parse(readFileSync(join(root, "data/size-budget.json"), "utf8"));

/** Gzipped size of a built file, in kB (1,000 bytes), to one decimal. */
export const gzipKb = (rel) => Math.round(gzipSync(readFileSync(join(root, rel)), { level: 9 }).length / 100) / 10;
const glob = (pattern) => {
  const dir = dirname(pattern), [pre, post] = pattern.slice(dir.length + 1).split("*");
  return readdirSync(join(root, dir)).filter((n) => n.startsWith(pre) && n.endsWith(post)).map((n) => `${dir}/${n}`);
};
/** Every budgeted file with its limit: a file's own limit wins over its folder's "every" limit. */
export const limits = () => {
  const out = new Map();
  for (const [pattern, kb] of Object.entries(budget.every ?? {})) for (const f of glob(pattern)) out.set(f, kb);
  for (const [f, kb] of Object.entries(budget.files)) out.set(f, kb);
  return out;
};
const sizeLine = () => `- **Size:** \`firehorse.min.css\` is ${Math.round(gzipKb("dist/firehorse.min.css"))} kB gzipped with every public component; the themes add ${Math.round(gzipKb("dist/themes.css"))} kB.`;
const SIZE = /^- \*\*Size:\*\* .*$/m;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const errors = [];
  const rows = [];
  for (const [f, kb] of limits()) {
    if (!existsSync(join(root, f))) { errors.push(`${f} is in size-budget.json but not in the build`); continue; }
    const size = gzipKb(f);
    rows.push(`${f.padEnd(34)} ${String(size).padStart(6)} kB of ${kb}`);
    if (size > kb) errors.push(`${f} is ${size} kB gzipped, over its ${kb} kB budget (size-budget.json)`);
  }
  const readmes = [join(root, "README.md"), join(root, "../../README.md")].filter(existsSync);
  const want = sizeLine();
  if (process.argv.includes("--check")) {
    for (const f of readmes) if (readFileSync(f, "utf8").match(SIZE)?.[0] !== want) errors.push(`${f} does not say "${want}"; run node scripts/size.mjs`);
    if (errors.length) { console.error(`size:\n  ${errors.join("\n  ")}`); process.exit(1); }
    console.log(`size ok: ${rows.length} files within budget; firehorse.min.css ${gzipKb("dist/firehorse.min.css")} kB gzipped`);
  } else {
    console.log(rows.join("\n"));
    for (const f of readmes) writeFileSync(f, readFileSync(f, "utf8").replace(SIZE, want));
    if (errors.length) { console.error(`size:\n  ${errors.join("\n  ")}`); process.exit(1); }
  }
}
