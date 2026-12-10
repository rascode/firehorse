// The three npm packages, installed together from their tarballs the way a user installs them: firehorse (the staged
// public package), firehorse-cli and firehorse-mcp (staged with their command code). Each command runs through its
// link in node_modules/.bin. Dependencies come from the npm cache that npm ci filled. Run: node test/packages.test.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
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
  for (const dir of [staged, join(root, "../cli"), join(root, "../mcp")]) npm(["pack", "--pack-destination", tarballs, "--silent"], dir);
  const tgz = readdirSync(tarballs).map((f) => join(tarballs, f));
  expect(tgz.length === 3, `packed ${tgz.length} tarballs, not 3`);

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
} catch (e) {
  errors.push(`${e.message}\n${e.stderr ?? ""}`.trim());
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (errors.length) { console.error(`✗ packages: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`); process.exit(1); }
console.log("✓ packages: firehorse ships no commands; firehorse-cli's 7 commands and firehorse-mcp run from a clean install");
