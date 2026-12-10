// checkDraft (idea #228, CB1) and its doors, the MCP tool check and firehorse-check (CB2). Run: node tools/check/check.test.mjs
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDraft, formatCheck, loadDraftRules, loadStateData, stateHints } from "./check.mjs";
import { tools } from "../mcp/server.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };

// The fixture breaks one rule of each kind; every finding has a location, a why and a fix.
const draft = { html: readFileSync(join(here, "fixtures/draft.html"), "utf8"), name: "draft.html" };
const r = checkDraft(draft);
const find = (rule, line) => r.findings.find((f) => f.rule === rule && (line == null || f.location.line === line));
expect(!r.ok && r.counts.error >= 10, `fixture: expected at least 10 errors, got ${r.counts.error}`);
for (const f of r.findings) expect(f.location.file === "draft.html" && f.why && f.fix?.text && f.severity, `finding ${f.rule} lacks a location, why, fix or severity`);
expect(find("riig.expression.no_raw_hex", 7)?.standard, "raw hex on line 7 with its standard");
expect(find("riig.foundations.spacing_tokens_only", 7)?.fix.replace?.to === "var(--fh-inset-tile)", "padding: 12px → var(--fh-inset-tile)");
expect(find("riig.foundations.spacing_tokens_only", 16)?.fix.replace?.from === "8px", "the style attribute on line 16 is checked as CSS");
expect(find("riig.stewardship.no_important", 9), "!important on line 9");
expect(find("riig.stewardship.container_not_viewport", 9)?.fix.replace?.to === "@container", "viewport media query → @container");
expect(find("riig.stewardship.defined_vars", 10)?.fix.replace?.to === "--fh-color-ink", "--fh-colr-ink → did you mean --fh-color-ink");
expect(find("riig.stewardship.size_via_data_attr", 8)?.fix.replace?.to === '.fh-card[data-fh-size="sm"]', ".fh-card--sm → data-fh-size");
expect(find("riig.interaction.focus_ring", 8)?.severity === "warn", "outline: none is a warning");
expect(r.findings.some((f) => f.rule === "class-conformance" && f.fix.replace?.from === "site-table" && f.fix.replace.to === "fh-table"), "site-table → fh-table");
expect(find("class-conformance", 16)?.fix.text.includes("match_component"), "promo-box has no confident unit: ask match_component");
expect(find("audit.unknown", 18)?.fix.replace?.to === 'data-fh="BTN"', "unknown ZZZ-9 → BTN");
expect(find("audit.untagged", 15)?.fix.text.includes('data-fh="CRD"'), "untagged card → CRD");
expect(find("audit.declare"), "a whole page without the design-system declaration");
expect(!r.findings.some((f) => f.rule === "riig.stewardship.fh_class_prefix"), "with markup, class conformance reports classes, not the CSS prefix rule");
expect(r.findings.every((f, i, a) => i === 0 || ({ error: 0, warn: 1, info: 2 })[a[i - 1].severity] <= ({ error: 0, warn: 1, info: 2 })[f.severity]), "findings are worst first");
expect(r.not_yet.length === 2 && !r.not_yet.some((n) => n.check === "state coverage"), "the result says what it does not check yet (states are checked now)");
expect(find("riig.expression.no_raw_hex", 7)?.examples?.do?.markup && find("riig.expression.no_raw_hex", 7)?.examples?.dont, "a RIIG finding carries its rule's do example and the closest don't");

// CB1b: states and ARIA. An invalid Field with an unlinked, unannounced message breaks the contract; the fixed one passes.
const fixture = (f) => ({ html: readFileSync(join(here, "fixtures", f), "utf8"), name: f });
const unlinked = checkDraft(fixture("field-unlinked.html"));
const aria = unlinked.findings.filter((f) => f.source === "aria");
const link = aria.find((f) => f.fix.replace?.to.includes('aria-errormessage="email-error"'));
expect(aria.length === 2 && unlinked.by_source.states === 0, `field-unlinked: 2 aria findings and no state finding: ${formatCheck(unlinked)}`);
expect(link?.rule === "riig.interaction.aria_invalid_linked" && link.state === "invalid" && link.unit === "FLD-1.1" && link.location.line === 4 && link.standard === "wcag-error-identification", "the unlinked input: aria_invalid_linked on line 4, citing WCAG error identification");
// D1: a state recorded not applicable (pressed on text inputs) is never reported missing.
expect(!unlinked.findings.some((f) => f.unit === "FLD-1.1" && f.state === "pressed"), "field-unlinked: pressed is not applicable on a text input, so it is not reported");
expect(link?.fix.replace.to.includes('aria-describedby="email-error"') && link.fix.also === 'id="email-error" on the message', "the fix links by aria-errormessage and aria-describedby and gives the message its id");
expect(aria.some((f) => f.location.line === 5 && f.fix.replace?.to.includes('role="alert"')), "the message is announced: role=alert on line 5");
expect(aria.every((f) => f.severity === "warn" && f.examples?.do?.markup.includes("aria-errormessage")), "ARIA findings are warnings with the rule's do example");
const linked = checkDraft(fixture("field-linked.html"));
expect(linked.ok && linked.counts.error === 0, `field-linked passes: ${formatCheck(linked)}`);

// A table that builds loading and error in its CSS but not empty: one missing state, with the markup to add.
const table = checkDraft(fixture("table-no-empty.html"));
const empty = table.findings.find((f) => f.source === "states");
expect(table.ok && table.by_source.states === 1 && empty?.state === "empty", `table-no-empty: only the empty state is missing: ${formatCheck(table)}`);
expect(empty?.severity === "warn" && empty.rule === "riig.interaction.required_states" && empty.facet === "composites.kind.collection" && empty.standard === "wcag-status-messages", "missing empty: a warning from required_states, its facet and citation");
expect(empty?.fix.markup?.includes("data-empty") && empty.fix.markup.includes('role="status"'), "missing empty: the markup to add (data-empty and a status message)");
const noCss = checkDraft({ html: fixture("table-no-empty.html").html.replace(/<style>[\s\S]*<\/style>/, "") });
expect(["loading", "error", "empty"].every((s) => noCss.findings.some((f) => f.state === s)), "without its CSS the table misses loading, error and empty");

// ST2's markup of a Field in each of its states checks clean.
const { unitStates, stateMarkup } = await import("../states-section.mjs");
const fld = tools.get_component("FLD-1.1");
const fieldCss = readFileSync(join(root, "src/components/forms/field.css"), "utf8")
  + readFileSync(join(root, "src/components/forms/input.css"), "utf8")
  + readFileSync(join(root, "src/components/forms/field-frame.css"), "utf8");
for (const s of unitStates("FLD-1.1").filter((x) => ["default", "invalid", "disabled", "read-only", "required", "loading", "rtl"].includes(x.key))) {
  const c = checkDraft({ html: stateMarkup(fld.markup, s).html, css: fieldCss, name: `field-${s.key}.html` });
  expect(c.ok && c.counts.error === 0, `ST2's Field in ${s.key} should have no errors (field CSS draws the state): ${formatCheck(c)}`);
}

// Token budget: the compact output stays short (counts first, one line per finding); full adds the examples.
const budget = (s) => Math.ceil(s.length / 4);
for (const [label, d] of [["draft", draft], ["field", fixture("field-unlinked.html")], ["table", fixture("table-no-empty.html")]]) {
  const out = tools.check(d);
  expect(budget(out) <= 900 && out.split("\n").length <= 28, `${label}: compact output ${budget(out)} tokens, ${out.split("\n").length} lines (budget 900 tokens, 28 lines)`);
  expect(/· riig \d+, conformance \d+, index \d+, states \d+, aria \d+/.test(out.split("\n")[0]), `${label}: the head counts each section`);
}
expect(formatCheck(unlinked, { full: true }).includes("      do: "), "full output shows the do example");

// match_component: each match says which required states the agent must build.
const tbl = tools.match_component({ semantic_type: "entity_reference", many: true, limit: 40 }).matches.find((m) => m.id === "TBL");
expect(tbl?.check?.build.some((b) => b.state === "empty" && b.trigger === "[data-empty]" && b.aria?.some((x) => x.includes('role="status"'))), "match_component TBL: build empty, [data-empty], role=status");

// Firehorse's own markup and token-only CSS check clean.
const page = tools.compose_page({ ids: ["BTN", "CRD"] });
const clean = checkDraft({ html: page, name: "page.html" });
expect(clean.ok && clean.counts.total === 0, `a composed page of BTN and CRD should be clean: ${formatCheck(clean)}`);
const cssOnly = checkDraft({ css: ".app-note {\n  padding: var(--fh-inset-tile);\n  color: var(--fh-color-ink);\n}\n", name: "app.css" });
expect(cssOnly.findings.length === 1 && cssOnly.findings[0].rule === "riig.stewardship.fh_class_prefix", `token-only CSS: only the prefix rule, on .app-note: ${formatCheck(cssOnly)}`);
expect(checkDraft({}).error, "an empty draft is an error, not a pass");

// The doors: compact text from the MCP tool, JSON with full; the CLI exits 1 on errors.
const compact = tools.check(draft);
expect(typeof compact === "string" && compact.startsWith("fix before commit:") && compact.split("\n").length <= 28, "MCP check is compact by default");
expect(tools.check({ ...draft, full: true }).findings?.length === r.findings.length, "MCP check full returns every finding");
let exit = 0;
try { execFileSync(process.execPath, [join(here, "cli.mjs"), join(here, "fixtures/draft.html")], { stdio: "pipe" }); } catch (e) { exit = e.status; }
expect(exit === 1, `firehorse-check exits 1 on the fixture, got ${exit}`);
const cliTable = JSON.parse(execFileSync(process.execPath, [join(here, "cli.mjs"), join(here, "fixtures/table-no-empty.html"), "--json"], { encoding: "utf8" }));
expect(cliTable.by_source.states === 1 && cliTable.findings[0].state === "empty", "firehorse-check --json: the table's missing empty state (exit 0: a warning)");

// An npm install has no data/riig-rules.json: the shipped draft part is current and names no held family.
execFileSync(process.execPath, [join(here, "export-rules.mjs"), "--check"], { stdio: "pipe" });
const part = readFileSync(join(here, "rules.json"), "utf8");
if (existsSync(join(root, "data/gates.json"))) {
  const held = JSON.parse(readFileSync(join(root, "data/gates.json"), "utf8")).components.filter((c) => c.status !== "live");
  const named = held.filter((h) => new RegExp(`\\b${h.id}\\b`).test(part) || part.includes(`"${h.name}"`));
  expect(!named.length, `tools/check/rules.json names held families: ${named.map((h) => h.id).join(" ")}`);
}
const stage = mkdtempSync(join(tmpdir(), "fh-check-test-"));
try {
  mkdirSync(join(stage, "tools/check"), { recursive: true });
  copyFileSync(join(here, "rules.json"), join(stage, "tools/check/rules.json"));
  const pub = loadDraftRules(stage);
  expect(pub.source === "tools/check/rules.json" && pub.rules.length === loadDraftRules(root).rules.length, "without data/riig-rules.json the shipped draft rules load");
  // The state part ships too: units from data/match-data.json, the catalog, ARIA and examples from tools/check/rules.json.
  mkdirSync(join(stage, "data"));
  copyFileSync(join(root, "data/match-data.json"), join(stage, "data/match-data.json"));
  const st = loadStateData(stage);
  expect(st.catalog.get("empty")?.mechanisms.includes("[data-empty]") && st.aria["composites.kind.form"]?.length && st.rules.size === 4 && st.examples["riig.interaction.aria_invalid_linked"]?.length, "without the repo's exports the shipped state data loads (catalog, ARIA, rules, examples)");
  expect(stateHints("TBL", stage)?.build.some((b) => b.state === "empty"), "an npm install still hints TBL's empty state");
} finally { rmSync(stage, { recursive: true, force: true }); }

// firehorse ships the rules (data); firehorse-cli ships the checker and the firehorse-check command.
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
expect(pkg.files.includes("tools/check/rules.json"), "package.json files lacks tools/check/rules.json");
const cliPkg = JSON.parse(readFileSync(join(root, "../firehorse-cli/package.json"), "utf8"));
for (const f of ["tools/check/check.mjs", "tools/check/cli.mjs", "tools/conformance.mjs", "tools/linters/checks.mjs", "tools/linters/css-context.mjs"]) expect(cliPkg.files.includes(f), `firehorse-cli files lacks ${f}`);
expect(cliPkg.bin["firehorse-check"] === "tools/check/cli.mjs", "firehorse-cli bin firehorse-check");

if (errors.length) {
  console.error(`✗ check: ${errors.length} failed\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ check: fixture ${r.counts.error} errors and ${r.counts.warn} warnings with exact fixes (riig ${r.by_source.riig}, conformance ${r.by_source.conformance}, index ${r.by_source.index}); a composed page and token-only CSS are clean; states: the unlinked Field ${unlinked.by_source.aria} aria findings, fixed clean, the table misses empty, ST2's Field states clean; MCP check compact and full; firehorse-check exits 1; ${r.checked.rules.length} draft rules and the state part ship without held families`);
