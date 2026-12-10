#!/usr/bin/env node
// States on the site (ST2, idea #227): the Field page's States section (the canvas template, #237 R5), in a real browser, on the built site.
//   - every state of Field (FLD) in data/unit-states.json has its stage, anchor and sub-ID; drawn ones render the
//     unit, missing ones are marked gaps;
//   - each stage follows the section's levers, checked at two settings (size sm, then size xl with density compress);
//   - the invalid stage shows its error message, visible, and linked from the input by aria-describedby and
//     aria-errormessage, with aria-invalid="true";
//   - a forced pseudo-class state draws (the hover stage's label differs from the default stage's);
//   - axe-core finds no violation on any Field state stage.
// Serves ../../apps/site/dist itself (build it first: npm run build && node scripts/gen-index.mjs && node scripts/site.mjs).
//   node test/states-site.test.mjs [--shots <dir>] [--all]
//   --shots  write the Field page at 1440 and at 390 (mobile) into <dir>
//   --all    run axe on every unit page with a States section and print the violation count per unit
import http from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "../../apps/site/dist");
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const shots = arg("--shots");
const all = process.argv.includes("--all");
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const data = JSON.parse(readFileSync(join(root, "data/unit-states.json"), "utf8"));
const FIELD = "FLD";
const FIELD_PAGE = "/segments/fields/";

if (!existsSync(join(dist, FIELD_PAGE.slice(1), "index.html"))) {
  console.error(`✗ states-site: no ${FIELD_PAGE} in site/dist; build the site first`);
  process.exit(1);
}

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };
const server = http.createServer((req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  let file = join(dist, p);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

async function open(path) {
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForSelector("html[data-st-forced]", { timeout: 15000 });
}

/** axe on each drawn stage of the section; returns { [state]: violations[] }. */
async function axeStages(unit) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: axeSource });
  return page.evaluate(async (u) => {
    const out = {};
    for (const cell of document.querySelectorAll(`[data-st-unit="${u}"] [data-st-cell]`)) {
      const host = cell.querySelector("[data-st-host]");
      if (!host) continue;
      const r = await window.axe.run(host, { resultTypes: ["violations"] });
      out[cell.dataset.stState] = r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, first: v.nodes[0]?.html.slice(0, 240), why: (v.nodes[0]?.failureSummary ?? "").split("\n").slice(1, 2).join("").trim() }));
    }
    return out;
  }, unit);
}

console.log(`states-site: ${FIELD_PAGE}`);
await open(FIELD_PAGE);
const want = data.units[FIELD].states;
const cells = await page.$$eval(`[data-st-unit="${FIELD}"] [data-st-cell]`, (els) => els.map((e) => ({ key: e.dataset.stState, id: e.id, sub: e.dataset.indexId, coverage: e.dataset.stCoverage, drawn: !!e.querySelector("[data-st-host] > *"), gap: !!e.querySelector(".cv-an--gap") })));
ok(cells.length === want.length, `${cells.length} state stages for ${want.length} states in Helm (${want.map(([k]) => k).join(", ")})`);
for (const [key, , coverage] of want) {
  const c = cells.find((x) => x.key === key);
  ok(c && c.id === `state-${key}` && c.sub === `${FIELD}.${key}` && (coverage === "missing" ? c.gap : c.drawn), `${key}: #state-${key}, ${FIELD}.${key}, ${coverage === "missing" ? "marked gap" : "rendered"}`);
}

// Two lever settings: every drawn stage takes the setting, and the control grows from sm to xl.
const height = () => page.$eval(`[data-st-unit="${FIELD}"] #state-default [data-st-host] input`, (el) => el.getBoundingClientRect().height);
const hosts = (attr) => page.$$eval(`[data-st-unit="${FIELD}"] [data-st-host]`, (els, a) => [...new Set(els.map((e) => e.getAttribute(a)))], attr);
await page.click(`[data-cv-levers] [data-cv-lever="size"] [data-cv-set="sm"]`);
const small = await height();
ok(JSON.stringify(await hosts("data-fh-size")) === '["sm"]', "size sm reaches every stage");
await page.click(`[data-cv-levers] [data-cv-lever="size"] [data-cv-set="xl"]`);
await page.click(`[data-cv-levers] [data-cv-lever="density"] [data-cv-set="compress"]`);
const large = await height();
ok(JSON.stringify(await hosts("data-fh-size")) === '["xl"]' && JSON.stringify(await hosts("data-fh-density")) === '["compress"]', "size xl and density compress reach every stage");
ok(large > small, `the control is taller at xl (${large.toFixed(1)}px) than at sm (${small.toFixed(1)}px)`);
ok(new URL(page.url()).searchParams.get("size") === "xl", "the setting is in the address (?size=xl&density=compress)");
await open(`${FIELD_PAGE}?size=sm`);
ok(JSON.stringify(await hosts("data-fh-size")) === '["sm"]', "an address with ?size=sm opens at sm");
await open(FIELD_PAGE);

// Invalid: aria-invalid, and the message visible and linked by aria-describedby and aria-errormessage.
const inv = await page.$eval(`[data-st-unit="${FIELD}"] #state-invalid [data-st-host]`, (h) => {
  const input = h.querySelector("input, textarea, select");
  const ids = (input.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  const msg = ids.map((id) => document.getElementById(id)).find((el) => el && el.matches(".fh-field__error"));
  return { invalid: input.getAttribute("aria-invalid"), err: input.getAttribute("aria-errormessage"), msgId: msg?.id ?? null, shown: !!msg && getComputedStyle(msg).display !== "none", text: msg?.textContent ?? "", role: msg?.getAttribute("role") };
});
ok(inv.invalid === "true", 'invalid: the input has aria-invalid="true"');
ok(inv.msgId && inv.shown && inv.text.trim(), `invalid: the error message shows (“${inv.text.trim()}”) and aria-describedby links it`);
ok(inv.err === inv.msgId && inv.role === "alert", "invalid: aria-errormessage names the same message, which is announced (role=alert)");

// A forced pseudo-class draws: the label changes on hover and focus-visible.
const ink = (k) => page.$eval(`[data-st-unit="${FIELD}"] #state-${k} [data-st-host] label`, (el) => getComputedStyle(el).color).catch(() => null);
const rest = await ink("default");
for (const k of ["hover", "focus-visible", "pressed", "disabled", "invalid"]) {
  if (!want.some(([key, , cov]) => key === k && cov !== "missing")) continue;
  const c = await ink(k);
  ok(c && c !== rest, `${k}: the label draws the state (${rest} → ${c})`);
}

const fieldAxe = await axeStages(FIELD);
const fieldViolations = Object.entries(fieldAxe).flatMap(([s, vs]) => vs.map((v) => `${s}: ${v.id} (${v.impact}, ${v.nodes}) ${v.help}`));
ok(Object.keys(fieldAxe).length > 0 && !fieldViolations.length, `axe-core: no violations on ${Object.keys(fieldAxe).length} Field state stages${fieldViolations.length ? `\n      ${fieldViolations.join("\n      ")}` : ""}`);
ok(!errors.length, `no page errors${errors.length ? `: ${errors.join("; ")}` : ""}`);

if (shots) {
  // An element shot clips the wrong place on these pages (their sections render lazily as they scroll), so the
  // page's other sections are hidden and the whole page is shot: the States section in its own page context.
  for (const [w, name] of [[1440, "1440"], [390, "390"]]) {
    await page.setViewportSize({ width: w, height: 900 });
    await open(FIELD_PAGE);
    await page.$eval(`[data-st-unit="${FIELD}"]`, (sec) => {
      for (const el of sec.parentElement.children) if (el !== sec && !el.matches("nav, header")) el.style.display = "none";
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(shots, `st2-field-states-${name}.png`), fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  console.log(`  · screenshots in ${shots}`);
}

if (arg("--page")) {
  // One page's violations, node by node: node test/states-site.test.mjs --page /segments/chip/kinds/filter/
  await open(arg("--page"));
  for (const unit of await page.$$eval("[data-st-section]", (els) => els.map((e) => e.dataset.stUnit))) {
    for (const [state, vs] of Object.entries(await axeStages(unit))) for (const v of vs) console.log(`  · ${unit} ${state} ${v.id}: ${v.first}\n      ${v.why}`);
  }
}

if (all) {
  // Every unit page with a States section: axe on each drawn stage, a count per unit.
  const { execFileSync } = await import("node:child_process");
  const files = execFileSync("grep", ["-rl", "--include=index.html", "data-st-section", dist], { encoding: "utf8", maxBuffer: 1 << 26 }).trim().split("\n").filter(Boolean);
  const rows = [];
  for (const f of files) {
    const path = f.slice(dist.length).replace(/index\.html$/, "");
    await open(path);
    for (const unit of await page.$$eval("[data-st-section]", (els) => els.map((e) => e.dataset.stUnit))) {
      const r = await axeStages(unit);
      const n = Object.values(r).reduce((a, vs) => a + vs.reduce((b, v) => b + v.nodes, 0), 0);
      const ids = [...new Set(Object.values(r).flatMap((vs) => vs.map((v) => v.id)))];
      rows.push({ unit, path, stages: Object.keys(r).length, violations: n, rules: ids });
    }
  }
  const bad = rows.filter((r) => r.violations);
  const byRule = {};
  for (const r of bad) for (const id of r.rules) byRule[id] = (byRule[id] ?? 0) + 1;
  console.log(`  · axe over ${rows.length} units, ${rows.reduce((a, r) => a + r.stages, 0)} stages: ${bad.length} units with violations; by rule ${JSON.stringify(byRule)}`);
  for (const r of bad) console.log(`    ${r.unit} ${r.violations} (${r.rules.join(", ")}) ${r.path}`);
}

await browser.close();
server.close();
if (failed) { console.log(`✗ states-site: ${failed} failed`); process.exit(1); }
console.log("✓ states-site: the Field page shows every state, at two lever settings, linked and accessible");
