// Package lint: each of the seven tarballs, packed as npm publish packs it, passes publint (package.json fields,
// exports and files agree with what is in the tarball) at every level, suggestions included, and Are the Types
// Wrong? (every JavaScript entry point resolves to its code and its types in Node and in bundlers). Firehorse is
// ESM only, so only the ESM resolutions count (attw's esm-only profile: Node 16+ from ESM, and bundlers); CSS
// entry points are stylesheets, which TypeScript does not resolve. Run after the build: node test/package-lint.test.mjs
import { checkPackage, createPackageFromTarballData } from "@arethetypeswrong/core";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { publint } from "publint";
import { formatMessage } from "publint/utils";
import { packAll } from "./pack.mjs";

const COUNTED = new Set(["node16-esm", "bundler"]);
const errors = [];
const tmp = mkdtempSync(join(tmpdir(), "fh-package-lint-"));
try {
  const tarballs = packAll(tmp);
  if (Object.keys(tarballs).length !== 7) errors.push(`packed ${Object.keys(tarballs).length} tarballs, not 7`);
  for (const [name, file] of Object.entries(tarballs)) {
    const data = new Uint8Array(readFileSync(file));
    const lint = await publint({ pack: { tarball: data.buffer }, level: "suggestion", strict: true });
    for (const m of lint.messages) errors.push(`${name} (publint, ${m.type}): ${formatMessage(m, lint.pkg)}`);
    // Entry points that are stylesheets (".": dist/firehorse.css), which TypeScript does not resolve.
    const target = (v) => (typeof v === "string" ? v : v && (v.default ?? Object.values(v).map(target).find(Boolean)));
    const css = new Set(Object.entries(lint.pkg.exports ?? {}).filter(([, v]) => /\.css$/.test(target(v) ?? "")).map(([k]) => k));
    const types = await checkPackage(createPackageFromTarballData(data));
    if (!types.types) continue; // firehorse-cli and firehorse-mcp are commands, with no imports to type
    for (const p of types.problems) {
      if (p.resolutionKind && !COUNTED.has(p.resolutionKind)) continue;
      if (css.has(p.entrypoint)) continue;
      errors.push(`${name} (arethetypeswrong): ${p.kind}${p.entrypoint ? ` at ${p.entrypoint}` : ""}${p.resolutionKind ? ` (${p.resolutionKind})` : ""}`);
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
if (errors.length) { console.error(`✗ package lint: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`); process.exit(1); }
console.log("✓ package lint: all 7 packages pass publint (suggestions included) and Are the Types Wrong? for ESM in Node and bundlers");
