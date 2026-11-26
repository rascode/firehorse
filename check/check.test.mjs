// checkDraft (idea #228, CB1) and its doors, the MCP tool check and firehorse-check (CB2). Run: node check/check.test.mjs
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDraft, formatCheck, loadDraftRules } from "./check.mjs";
import { tools } from "../mcp/server.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };

// The fixture breaks one rule of each kind; every finding has a location, a why and a fix.
const draft = { html: readFileSync(join(here, "fixtures/draft.html"), "utf8"), name: "draft.html" };
const r = checkDraft(draft);
const find = (rule, line) => r.findings.find((f) => f.rule === rule && (line == null || f.location.line === line));
expect(!r.ok && r.counts.error >= 10, `fixture: expected at least 10 errors, got ${r.counts.error}`);
for (const f of r.findings) expect(f.location.file === "draft.html" && f.why && f.fix?.text && f.severity, `finding ${f.rule} lacks a location, why, fix or severity`);
expect(find("rig.expression.no_raw_hex", 7)?.standard, "raw hex on line 7 with its standard");
expect(find("rig.foundations.spacing_tokens_only", 7)?.fix.replace?.to === "var(--fh-inset-tile)", "padding: 12px → var(--fh-inset-tile)");
expect(find("rig.foundations.spacing_tokens_only", 16)?.fix.replace?.from === "8px", "the style attribute on line 16 is checked as CSS");
expect(find("rig.stewardship.no_important", 9), "!important on line 9");
expect(find("rig.stewardship.container_not_viewport", 9)?.fix.replace?.to === "@container", "viewport media query → @container");
expect(find("rig.stewardship.defined_vars", 10)?.fix.replace?.to === "--fh-color-ink", "--fh-colr-ink → did you mean --fh-color-ink");
expect(find("rig.stewardship.size_via_data_attr", 8)?.fix.replace?.to === '.fh-card[data-fh-size="sm"]', ".fh-card--sm → data-fh-size");
expect(find("rig.interaction.focus_ring", 8)?.severity === "warn", "outline: none is a warning");
expect(r.findings.some((f) => f.rule === "class-conformance" && f.fix.replace?.from === "site-table" && f.fix.replace.to === "fh-table"), "site-table → fh-table");
expect(find("class-conformance", 16)?.fix.text.includes("match_component"), "promo-box has no confident unit: ask match_component");
expect(find("audit.unknown", 18)?.fix.replace?.to === 'data-fh="BTN"', "unknown ZZZ-9 → BTN");
expect(find("audit.untagged", 15)?.fix.text.includes('data-fh="CRD"'), "untagged card → CRD");
expect(find("audit.declare"), "a whole page without the design-system declaration");
expect(!r.findings.some((f) => f.rule === "rig.stewardship.fh_class_prefix"), "with markup, class conformance reports classes, not the CSS prefix rule");
expect(r.findings.every((f, i, a) => i === 0 || ({ error: 0, warn: 1, info: 2 })[a[i - 1].severity] <= ({ error: 0, warn: 1, info: 2 })[f.severity]), "findings are worst first");
expect(r.not_yet.length === 3, "the result says what it does not check yet");

// Firehorse's own markup and token-only CSS check clean.
const page = tools.compose_page({ ids: ["BTN", "CRD"] });
const clean = checkDraft({ html: page, name: "page.html" });
expect(clean.ok && clean.counts.total === 0, `a composed page of BTN and CRD should be clean: ${formatCheck(clean)}`);
const cssOnly = checkDraft({ css: ".app-note {\n  padding: var(--fh-inset-tile);\n  color: var(--fh-color-ink);\n}\n", name: "app.css" });
expect(cssOnly.findings.length === 1 && cssOnly.findings[0].rule === "rig.stewardship.fh_class_prefix", `token-only CSS: only the prefix rule, on .app-note: ${formatCheck(cssOnly)}`);
expect(checkDraft({}).error, "an empty draft is an error, not a pass");

// The doors: compact text from the MCP tool, JSON with full; the CLI exits 1 on errors.
const compact = tools.check(draft);
expect(typeof compact === "string" && compact.startsWith("fix before commit:") && compact.split("\n").length <= 28, "MCP check is compact by default");
expect(tools.check({ ...draft, full: true }).findings?.length === r.findings.length, "MCP check full returns every finding");
let exit = 0;
try { execFileSync(process.execPath, [join(here, "cli.mjs"), join(here, "fixtures/draft.html")], { stdio: "pipe" }); } catch (e) { exit = e.status; }
expect(exit === 1, `firehorse-check exits 1 on the fixture, got ${exit}`);

// An npm install has no site/rig-rules.json: the shipped draft part is current and names no held family.
execFileSync(process.execPath, [join(here, "export-rules.mjs"), "--check"], { stdio: "pipe" });
const part = readFileSync(join(here, "rules.json"), "utf8");
if (existsSync(join(root, "site/gates.json"))) {
  const held = JSON.parse(readFileSync(join(root, "site/gates.json"), "utf8")).components.filter((c) => c.status !== "live");
  const named = held.filter((h) => new RegExp(`\\b${h.id}\\b`).test(part) || part.includes(`"${h.name}"`));
  expect(!named.length, `check/rules.json names held families: ${named.map((h) => h.id).join(" ")}`);
}
const stage = mkdtempSync(join(tmpdir(), "fh-check-test-"));
try {
  mkdirSync(join(stage, "check"));
  copyFileSync(join(here, "rules.json"), join(stage, "check/rules.json"));
  const pub = loadDraftRules(stage);
  expect(pub.source === "check/rules.json" && pub.rules.length === loadDraftRules(root).rules.length, "without site/rig-rules.json the shipped draft rules load");
} finally { rmSync(stage, { recursive: true, force: true }); }

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
for (const f of ["check/check.mjs", "check/cli.mjs", "check/rules.json", "scripts/conformance.mjs", "scripts/linters/checks.mjs", "scripts/linters/css-context.mjs"]) expect(pkg.files.includes(f), `package.json files lacks ${f}`);
expect(pkg.bin["firehorse-check"] === "check/cli.mjs", "bin firehorse-check");

if (errors.length) {
  console.error(`✗ check: ${errors.length} failed\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ check: fixture ${r.counts.error} errors and ${r.counts.warn} warnings with exact fixes (rig ${r.by_source.rig}, conformance ${r.by_source.conformance}, index ${r.by_source.index}); a composed page and token-only CSS are clean; MCP check compact and full; firehorse-check exits 1; ${r.checked.rules.length} draft rules ship without held families`);
