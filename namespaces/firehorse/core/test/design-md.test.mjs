// DESIGN.md: both copies are what Helm's definition and Firehorse's data give (scripts/design-md.mjs --check: order,
// missing sections, references), and Google's own linter finds no error and no warning in either copy (bad token
// values, broken token or file references, a section out of order).
import { execFileSync } from "node:child_process";
import { fileURLToPath as toPath } from "node:url";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const cli = toPath(import.meta.resolve("@google/design.md"));
execFileSync(process.execPath, [join(root, "scripts/design-md.mjs"), "--check"], { stdio: "inherit" });
const errors = [];
for (const file of [join(root, "DESIGN.md"), join(root, "../../../DESIGN.md")]) {
  let out;
  try { out = execFileSync(process.execPath, [cli, "lint", "--format", "json", file], { encoding: "utf8", cwd: dirname(file) }); }
  catch (e) { out = e.stdout; }
  const { findings, summary } = JSON.parse(out);
  for (const f of findings.filter((f) => f.severity !== "info")) errors.push(`${file}: ${f.severity} ${f.rule}: ${f.message}`);
  if (summary.errors || summary.warnings) errors.push(`${file}: ${summary.errors} errors, ${summary.warnings} warnings from npx @google/design.md lint`);
}
if (errors.length) { console.error(`✗ DESIGN.md\n  ${errors.join("\n  ")}`); process.exit(1); }
console.log("✓ DESIGN.md: both copies match Helm's definition and pass Google's DESIGN.md linter");
