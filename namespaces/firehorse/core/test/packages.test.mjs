// The npm packages, installed together from their tarballs the way a user installs them: firehorse (the staged public
// package), firehorse-cli and firehorse-mcp (staged with their command code), and firehorse-tokens, firehorse-js and
// firehorse-data (staged from core's build, source and schemas). Each command runs through its link in
// node_modules/.bin; each add-on is imported by its public names and type-checked from a TypeScript file.
// Dependencies come from the npm cache that npm ci filled. Run after the build: node test/packages.test.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { stage } from "../scripts/pack-site.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };
const tmp = mkdtempSync(join(tmpdir(), "fh-packages-"));
const npm = (args, cwd) => execFileSync("npm", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

try {
  // Pack: firehorse from its staged public copy, the command packages from their folders (prepack stages their code).
  const tarballs = join(tmp, "tarballs");
  mkdirSync(tarballs);
  const staged = join(tmp, "firehorse");
  stage(staged);
  const ADDONS = ["tokens", "js", "data"];
  for (const dir of [staged, ...["cli", "mcp", ...ADDONS].map((p) => join(root, "..", p))]) npm(["pack", "--pack-destination", tarballs, "--silent"], dir);
  const tgz = readdirSync(tarballs).map((f) => join(tarballs, f));
  expect(tgz.length === 6, `packed ${tgz.length} tarballs, not 6`);

  // Install them into an empty project.
  const app = join(tmp, "app");
  mkdirSync(app);
  writeFileSync(join(app, "package.json"), JSON.stringify({ name: "fh-packages-test", private: true }));
  npm(["install", "--prefer-offline", "--no-audit", "--no-fund", "--ignore-scripts", ...tgz], app);
  const bin = (name) => join(app, "node_modules/.bin", name);
  const run = (name, args) => execFileSync(bin(name), args, { cwd: app, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

  // firehorse ships no commands; firehorse-cli and firehorse-mcp ship them all.
  const fh = JSON.parse(readFileSync(join(app, "node_modules/firehorse/package.json"), "utf8"));
  expect(!fh.bin && !fh.dependencies, "the installed firehorse has commands or dependencies");
  const cli = JSON.parse(readFileSync(join(app, "node_modules/firehorse-cli/package.json"), "utf8"));
  expect(Object.keys(cli.bin).sort().join(" ") === "firehorse-audit firehorse-check firehorse-cli firehorse-export firehorse-match firehorse-schema firehorse-theme", `firehorse-cli commands: ${Object.keys(cli.bin).join(" ")}`);

  // firehorse-cli lists its commands and runs one by its short name.
  let help = "";
  try { run("firehorse-cli", ["--help"]); } catch (e) { help = e.stdout; }
  help ||= run("firehorse-cli", ["--help"]);
  for (const c of ["check", "audit", "match", "theme", "export", "schema"]) expect(new RegExp(`^  ${c}\\b`, "m").test(help), `firehorse-cli --help does not list ${c}`);
  const viaCli = JSON.parse(run("firehorse-cli", ["match", "entity_reference", "--many", "--json"]));
  expect(viaCli.matches[0]?.id === "DTB", `firehorse-cli match entity_reference --many ranks ${viaCli.matches[0]?.id} first, not DTB`);

  // Each command by its own name, on the public data in the installed firehorse.
  const matched = JSON.parse(run("firehorse-match", ["entity_reference", "--many", "--json"]));
  expect(matched.matches[0]?.id === "DTB", `firehorse-match entity_reference --many ranks ${matched.matches[0]?.id} first, not DTB`);
  writeFileSync(join(app, "draft.html"), '<button class="fh-btn" style="padding: 13px">Save</button>\n');
  let checked;
  try { run("firehorse-check", ["draft.html", "--json"]); } catch (e) { checked = JSON.parse(e.stdout); }
  expect(checked && !checked.ok && checked.findings?.some((f) => /spacing_tokens_only/.test(f.rule)), "firehorse-check draft.html did not flag the raw padding");
  writeFileSync(join(app, "page.html"), '<!doctype html><html><head><title>Hi</title></head><body><main><h1 class="fh-h1">Hi</h1></main></body></html>\n');
  const audit = JSON.parse(run("firehorse-audit", ["page.html", "--json"]));
  expect(audit && typeof audit === "object", "firehorse-audit page.html --json returned no report");
  run("firehorse-schema", ["page.html", "--quiet"]);
  writeFileSync(join(app, "pony.json"), readFileSync(join(root, "src/themes/friesian.json"), "utf8").replace(/"name":\s*"friesian"/, '"name": "pony"'));
  run("firehorse-theme", ["pony.json"]);
  expect(/--fh-/.test(readFileSync(join(app, "pony.css"), "utf8")), "firehorse-theme pony.json wrote no theme CSS");

  // The MCP server, started through its link the way npx starts it, answers every tool on the public data.
  const mcp = execFileSync(process.execPath, [join(root, "test/mcp.test.mjs"), join(app, "node_modules/firehorse-mcp")], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  expect(/from the public match data alone/.test(mcp), "mcp.test.mjs on the installed firehorse-mcp did not run on the public match data");

  // firehorse-tokens, firehorse-js and firehorse-data: no dependencies, and every public name resolves to a file
  // that is in the tarball, with its types.
  const installed = (name) => join(app, "node_modules", name);
  for (const name of ADDONS.map((p) => `firehorse-${p}`)) {
    const pkg = JSON.parse(readFileSync(join(installed(name), "package.json"), "utf8"));
    expect(!pkg.dependencies && !pkg.bin, `${name} has dependencies or commands`);
    for (const [key, target] of Object.entries(pkg.exports)) {
      const targets = typeof target === "string" ? [target] : Object.values(target);
      for (const t of targets) expect(existsSync(join(installed(name), t)), `${name}: "${key}" points at ${t}, which is not in the package`);
      if (typeof target !== "string") expect(target.types, `${name}: "${key}" has no types`);
    }
  }
  // Each add-on works from its public names, in Node (an ES module app, the way a script or a build tool reads them).
  writeFileSync(join(app, "addons.mjs"), `
    import tokens from "firehorse-tokens/tokens.json" with { type: "json" };
    import resolver from "firehorse-tokens/tokens.resolver.json" with { type: "json" };
    import { tokens as flat } from "firehorse-tokens";
    import { resolveTokens, flattenTokens, modifiersOf } from "firehorse-tokens/resolve";
    import { textOf, resolveValue } from "firehorse-js/values";
    import { formatMinor } from "firehorse-js/money";
    import { semanticTypes, optionSets, displayRules } from "firehorse-data";
    const dark = flattenTokens(resolveTokens(tokens, resolver)), light = flattenTokens(resolveTokens(tokens, resolver, { scheme: "light" }));
    let unknown = ""; try { resolveTokens(tokens, resolver, { scheme: "sepia" }); } catch (e) { unknown = e.message; }
    console.log(JSON.stringify({
      flat: Object.keys(flat).length, dark: Object.keys(dark).length, schemes: modifiersOf(resolver).scheme.contexts,
      lightDiffers: Object.keys(light).some((k) => JSON.stringify(light[k].$value) !== JSON.stringify(dark[k]?.$value)), unknown,
      status: textOf({ key: "s", semanticType: "status" }, "active"), shape: resolveValue({ key: "p", semanticType: "price_amount" }, "cell").shape,
      cents: formatMinor(123456), types: semanticTypes.types.length, sets: Object.keys(optionSets.sets).length, rules: displayRules.version,
    }));
  `.replace(/^    /gm, ""));
  writeFileSync(join(app, "package.json"), JSON.stringify({ name: "fh-packages-test", private: true, type: "module" }));
  const got = JSON.parse(execFileSync(process.execPath, ["addons.mjs"], { cwd: app, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
  expect(got.flat === got.dark && got.flat > 300, `firehorse-tokens: the map has ${got.flat} tokens, the resolved default ${got.dark}`);
  expect(got.schemes.join() === "dark,light" && got.lightDiffers, "firehorse-tokens/resolve: the light scheme changes no token");
  expect(/has no context "sepia"\. Contexts: dark, light/.test(got.unknown), `firehorse-tokens/resolve: an unknown scheme said "${got.unknown}"`);
  expect(got.status === "Active" && got.shape === "money", `firehorse-js/values: status reads ${got.status}, a price is ${got.shape}`);
  expect(/1,234\.56/.test(got.cents), `firehorse-js/money: 123456 cents reads ${got.cents}`);
  const sourceTypes = JSON.parse(readFileSync(join(root, "schema/semantic-types.json"), "utf8")).types.length;
  expect(got.types === sourceTypes && got.sets > 0 && got.rules > 0, `firehorse-data: ${got.types} semantic types (source has ${sourceTypes}), ${got.sets} option sets`);
  // The types, the way a TypeScript app reads them: a typo in a token name must fail, the rest must pass.
  writeFileSync(join(app, "addons.ts"), `
    import "firehorse-js";
    import type { FirehorseToken } from "firehorse-tokens";
    import { resolveTokens, flattenTokens } from "firehorse-tokens/resolve";
    import { renderValue } from "firehorse-js/values";
    import { initFold } from "firehorse-js/fold";
    import { TableSurface } from "firehorse-js/table-surface";
    import { FirehorsePlayer } from "firehorse-js/audio";
    import { semanticTypes, type SemanticTypeKey, type Entity } from "firehorse-data";
    const ok: FirehorseToken = "--fh-color-accent";
    // @ts-expect-error not a Firehorse token
    const typo: FirehorseToken = "--fh-colour-accent";
    const key: SemanticTypeKey = "price_amount";
    const who: Entity = { id: 1, label: "Ada" };
    const flat = flattenTokens(resolveTokens({}, { modifiers: {} }, {}));
    export const used = [ok, typo, key, who, flat, renderValue, initFold, TableSurface, FirehorsePlayer, semanticTypes.types[0].key];
  `.replace(/^    /gm, ""));
  writeFileSync(join(app, "tsconfig.json"), JSON.stringify({ compilerOptions: { module: "nodenext", moduleResolution: "nodenext", target: "es2022", strict: true, noEmit: true, lib: ["es2022", "dom"], types: [] }, files: ["addons.ts"] }));
  const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");
  try { execFileSync(process.execPath, [tsc, "-p", app], { cwd: app, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
  catch (e) { errors.push(`TypeScript on firehorse-tokens, firehorse-js and firehorse-data:\n${e.stdout}`); }
} catch (e) {
  errors.push(`${e.message}\n${e.stderr ?? ""}`.trim());
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (errors.length) { console.error(`✗ packages: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`); process.exit(1); }
console.log("✓ packages: firehorse ships no commands; firehorse-cli's 7 commands and firehorse-mcp run from a clean install; firehorse-tokens, firehorse-js and firehorse-data import and type-check by their public names");
