#!/usr/bin/env node
/**
 * Dependency gate. Fails (exit 1) when a Firehorse package declares a dependency that is not
 * approved in dependencies.json, when an approved package shows up in a package it isn't
 * approved for, or when src imports CSS or code from outside Firehorse (Firehorse's own
 * firehorse paths are fine; src/integrations bridges may import what dependencies.json
 * lists for them). Run by the build.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { approved, integrations = {} } = JSON.parse(readFileSync(join(root, "data/dependencies.json"), "utf8"));
const byName = new Map(approved.map((d) => [d.name, d]));
const packages = { core: join(root, "package.json"), react: join(root, "../firehorse-react/package.json"), cli: join(root, "../firehorse-cli/package.json"), mcp: join(root, "../firehorse-mcp/package.json"), site: join(root, "../../apps/site/package.json"), pro: join(root, "../pro/package.json") };
const problems = [];

for (const [pkg, file] of Object.entries(packages)) {
  if (!existsSync(file)) continue;
  const json = JSON.parse(readFileSync(file, "utf8"));
  for (const field of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
    for (const name of Object.keys(json[field] ?? {})) {
      const d = byName.get(name);
      if (!d) problems.push(`${pkg}: ${name} (${field}) is not approved; add it to dependencies.json with a reason, or remove it`);
      else if (!d.in.includes(pkg)) problems.push(`${pkg}: ${name} is approved only for ${d.in.join(", ")}`);
    }
  }
}

// src must stand on its own: only relative imports, in CSS and in the optional scripts.
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const file of walk(join(root, "src"))) {
  const text = readFileSync(file, "utf8");
  const rel = relative(root, file);
  const bridge = /^src\/integrations\/([^/]+)\//.exec(rel)?.[1];
  const outside = (spec) =>
    !/^\.{1,2}\//.test(spec) && !spec.startsWith("node:") && !/^firehorse(\/|$)/.test(spec) &&
    !(bridge && (integrations[bridge] ?? []).includes(spec));
  if (file.endsWith(".css")) {
    for (const m of text.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/g)) {
      if (outside(m[1])) problems.push(`${rel}: @import ${m[1]} comes from outside Firehorse`);
    }
  } else if (/\.(m?js|ts)$/.test(file)) {
    for (const m of text.matchAll(/(?:^|[\s;])(?:import\s[^"']*?from\s*|import\s*\(\s*|require\(\s*)["']([^"']+)["']/g)) {
      if (outside(m[1])) problems.push(`${rel}: imports ${m[1]} from outside Firehorse`);
    }
  }
}

if (problems.length) {
  console.error(`check-deps: ${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`check-deps: ${approved.length} approved dependencies; src imports nothing from outside Firehorse`);
