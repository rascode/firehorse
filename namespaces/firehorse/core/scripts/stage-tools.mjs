#!/usr/bin/env node
// Stages the command code into firehorse-cli or firehorse-mcp before a test or a pack. Run: node stage-tools.mjs <package dir>
// The code lives once, here in core, where the build, the site and the Worker use it. The firehorse package ships no
// command code; each command package ships a copy. Every .mjs file the package's "files" lists outside bin/ is
// copied from core to the same path, and every file it imports (statically, from a relative path) must be listed too,
// so a command never reaches for code that is not in its package. The copies are ignored by git.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, normalize, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const core = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The .mjs files a command package copies from core: its "files" entries outside bin/. */
export const copiedFiles = (pkg) => pkg.files.filter((f) => f.endsWith(".mjs") && !f.startsWith("bin/"));

/** Every core file the given core files import statically from a relative path, the given files included. */
export const importClosure = (files) => {
  const seen = new Set(), todo = [...files];
  while (todo.length) {
    const f = normalize(todo.pop());
    if (seen.has(f)) continue;
    seen.add(f);
    const src = readFileSync(join(core, f), "utf8");
    for (const m of src.matchAll(/^import [^;]*?from\s*["'](\.{1,2}\/[^"']+)["']/gms)) todo.push(join(dirname(f), m[1]));
  }
  return [...seen].sort();
};

export const stage = (dir) => {
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const files = copiedFiles(pkg);
  const missing = importClosure([...files, ...Object.values(pkg.bin ?? {}).filter((b) => !b.startsWith("bin/"))]).filter((f) => !files.includes(f));
  if (missing.length) throw new Error(`${pkg.name}: "files" must list ${missing.join(", ")} (imported by its commands)`);
  for (const top of new Set(files.map((f) => f.split("/")[0]))) rmSync(join(dir, top), { recursive: true, force: true });
  for (const f of files) {
    mkdirSync(dirname(join(dir, f)), { recursive: true });
    cpSync(join(core, f), join(dir, f));
  }
  return { name: pkg.name, files };
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] ?? ".");
  if (!existsSync(join(dir, "package.json"))) { console.error(`stage-tools: no package.json in ${dir}`); process.exit(2); }
  try {
    const { name, files } = stage(dir);
    console.log(`stage-tools: ${name} has ${files.length} files of command code from ${relative(dir, core) || "."}`);
  } catch (e) { console.error(`stage-tools: ${e.message}`); process.exit(1); }
}
