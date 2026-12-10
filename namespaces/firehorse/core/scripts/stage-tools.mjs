#!/usr/bin/env node
// Stages what a split package ships from core, before a test or a pack. Run: node stage-tools.mjs <package dir>
// Everything lives once, here in core, where the build, the site and the Worker use it; each package ships a copy.
// The copies are ignored by git.
//   - firehorse-cli and firehorse-mcp (command code): every .mjs file the package's "files" lists outside bin/ is
//     copied from core to the same path, and every file it imports (statically, from a relative path) must be listed
//     too, so a command never reaches for code that is not in its package.
//   - firehorse-tokens, firehorse-js and firehorse-data: the package's stage.json says what to copy and what to write.
//       "copy":  { "<path in the package>": "<path in core>" }, built files included (run the core build first)
//       "types": true writes a .d.ts beside every copied .js file that has none, from its code and JSDoc (TypeScript)
//       "dataTypes": "<file>" writes that .d.ts for firehorse-data from the JSON schemas and the data's own keys
//     Every .js file copied must have its relative imports copied too.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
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
  if (existsSync(join(dir, "stage.json"))) return stageFromConfig(dir, pkg, JSON.parse(readFileSync(join(dir, "stage.json"), "utf8")));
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

const require = createRequire(import.meta.url);
/** The tsc command of the installed TypeScript (TypeScript 7 exports no bin/ path, so it is found beside package.json). */
export const tscBin = () => join(dirname(require.resolve("typescript/package.json")), "bin/tsc");

/** firehorse-tokens, firehorse-js and firehorse-data: copy, check imports, write types (see the top of this file). */
const stageFromConfig = (dir, pkg, config) => {
  const copy = Object.entries(config.copy ?? {});
  const tops = new Set(copy.map(([to]) => to.split("/")[0]));
  if (config.dataTypes) tops.add(config.dataTypes.split("/")[0]);
  for (const top of tops) rmSync(join(dir, top), { recursive: true, force: true });
  for (const [to, from] of copy) {
    if (!existsSync(join(core, from))) throw new Error(`${pkg.name}: core has no ${from}${from.startsWith("dist/") ? " (run npm run build in core first)" : ""}`);
    mkdirSync(dirname(join(dir, to)), { recursive: true });
    cpSync(join(core, from), join(dir, to));
  }
  // A copied module that imports a file the package does not ship would break on install.
  const copiedFrom = new Map(copy.map(([to, from]) => [normalize(from), to]));
  for (const [to, from] of copy.filter(([to]) => to.endsWith(".js"))) {
    const src = readFileSync(join(core, from), "utf8");
    for (const m of src.matchAll(/^(?:import|export) [^;]*?from\s*["'](\.{1,2}\/[^"']+)["']/gms)) {
      const target = normalize(join(dirname(from), m[1]));
      if (copiedFrom.get(target) !== normalize(join(dirname(to), m[1]))) throw new Error(`${pkg.name}: ${to} imports ${m[1]}, so stage.json must copy ${target} beside it`);
    }
  }
  const written = [];
  if (config.types) {
    const untyped = copy.map(([to]) => to).filter((f) => f.endsWith(".js") && !existsSync(join(dir, f.replace(/\.js$/, ".d.ts"))));
    if (untyped.length) {
      const outDir = dirname(join(dir, untyped[0]));
      if (untyped.some((f) => dirname(join(dir, f)) !== outDir)) throw new Error(`${pkg.name}: "types" needs every module in one folder`);
      execFileSync(process.execPath, [tscBin(), "--allowJs", "--declaration", "--emitDeclarationOnly", "--skipLibCheck",
        "--target", "es2022", "--module", "nodenext", "--moduleResolution", "nodenext", "--outDir", outDir, ...untyped.map((f) => join(dir, f))], { stdio: ["ignore", "pipe", "inherit"] });
      for (const f of untyped) written.push(f.replace(/\.js$/, ".d.ts"));
    }
  }
  return { name: pkg.name, files: [...copy.map(([to]) => to), ...written], config };
};

/** firehorse-data's types: each JSON schema compiled to TypeScript, plus the keys the data holds as name unions. */
export const dataTypes = async (dir) => {
  if (!existsSync(join(dir, "stage.json"))) return null;
  const config = JSON.parse(readFileSync(join(dir, "stage.json"), "utf8"));
  if (!config.dataTypes) return null;
  const { compile } = await import("json-schema-to-typescript");
  const read = (f) => JSON.parse(readFileSync(join(core, f), "utf8"));
  const opts = { bannerComment: "", cwd: join(core, "schema"), additionalProperties: false, declareExternallyReferenced: true };
  const parts = [];
  // Names for the definitions inside each schema, so a type reads well where it is imported ("SemanticType", not "Type").
  const names = { SemanticTypes: { type: "SemanticType", display: "SemanticTypeDisplay" }, Entity: { fallback: "EntityFallback" } };
  for (const [file, name] of [["schema/semantic-types.schema.json", "SemanticTypes"], ["schema/option-sets.schema.json", "OptionSets"], ["schema/entity.schema.json", "Entity"]]) {
    const schema = { ...read(file), $id: undefined, title: name };
    for (const [def, title] of Object.entries(names[name] ?? {})) schema.$defs = { ...schema.$defs, [def]: { ...schema.$defs[def], title } };
    parts.push(await compile(schema, name, opts));
  }
  const union = (keys) => keys.map((k) => `  | ${JSON.stringify(k)}`).join("\n");
  const types = read("schema/semantic-types.json").types.map((t) => t.key);
  const sets = Object.keys(read("schema/option-sets.json").sets ?? {});
  const version = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).version;
  const body = [
    `/** firehorse-data ${version}. Generated from the JSON schemas and the data; do not edit. */`,
    // json-schema-to-typescript names the same definition once per file; keep the first of each.
    dedupe(parts.join("\n")),
    `/** Every semantic type's key (${types.length}). */\nexport type SemanticTypeKey =\n${union(types)};`,
    `/** Every option set's key (${sets.length}). */\nexport type OptionSetKey =\n${sets.length ? union(sets) : "  never"};`,
    `/** display-rules.json: the rule grid and the shapes, contexts, variants and tones it draws with. */\nexport interface DisplayRules {\n  version: number;\n  [section: string]: unknown;\n}`,
    `export declare const semanticTypes: SemanticTypes;\nexport declare const optionSets: OptionSets;\nexport declare const displayRules: DisplayRules;`,
    "",
  ].join("\n\n");
  writeFileSync(join(dir, config.dataTypes), body);
  return config.dataTypes;
};
/** Drops a repeated "export interface X" or "export type X" block (the same definition reached from two schemas). */
const dedupe = (ts) => {
  const seen = new Set(), out = [];
  for (const block of ts.split(/\n(?=(?:\/\*\*[\s\S]*?\*\/\n)?export )/)) {
    const name = /export (?:interface|type) (\w+)/.exec(block)?.[1];
    if (name && seen.has(name)) continue;
    if (name) seen.add(name);
    out.push(block);
  }
  return out.join("\n");
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] ?? ".");
  if (!existsSync(join(dir, "package.json"))) { console.error(`stage-tools: no package.json in ${dir}`); process.exit(2); }
  try {
    const { name, files, config } = stage(dir);
    const typed = await dataTypes(dir);
    console.log(`stage-tools: ${name} has ${files.length + (typed ? 1 : 0)} files ${config ? "staged" : "of command code"} from ${relative(dir, core) || "."}`);
  } catch (e) { console.error(`stage-tools: ${e.message}`); process.exit(1); }
}
