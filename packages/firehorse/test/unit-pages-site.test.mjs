#!/usr/bin/env node
// Unit pages tell the whole story (ST3, idea #227), drawn from the canvas unit template (#237, R5: the live canvas
// Chip boards, scripts/unit-canvas.mjs): the Field page, in a real browser, on the built site.
//   - the hero (header region) and the seven sections, most used first (Variants, Code, Customize, States, Rules,
//     Where it's used, About; Rascode, 2026-11-28);
//   - the interface pair inside Code, API then MCP, and the code panel's API and MCP tabs;
//   - a do and a don't side by side, the don't inert;
//   - a rule link resolving to its rule on the RIIG page;
//   - the page's JSON (/segments/fields/FLD.json) matching what the page shows;
//   - the levers reaching the live specimens;
//   - axe-core finds no violation in the template (the failing examples, inert by design, are left out).
// Serves ../../apps/site/dist itself (build it first: npm run build && node scripts/gen-index.mjs && node scripts/site.mjs).
//   node test/unit-pages-site.test.mjs [--shots <dir>]
//   --shots  write the Field page at 1440 and at 390 (mobile) into <dir>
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
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const FIELD = "FLD";
const FIELD_PAGE = "/segments/fields/";

if (!existsSync(join(dist, FIELD_PAGE.slice(1), "index.html"))) {
  console.error(`✗ unit-pages-site: no ${FIELD_PAGE} in site/dist; build the site first`);
  process.exit(1);
}

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };
const server = http.createServer((req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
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
const open = (path) => page.goto(base + path, { waitUntil: "load" });
const story = `[data-cv-unit-body="${FIELD}"]`;
const hero = `[data-cv-unit="${FIELD}"]`;
// Seven sections, most used first (Rascode, 2026-11-28), then the closing band.
const ORDER = ["Variants", "Code", "Customize", "States", "Rules", "Where it's used", "About", "Build with Firehorse"];

console.log(`unit-pages-site: ${FIELD_PAGE}`);
await open(FIELD_PAGE);

// The hero is the shell's header region: one h1, the lever tree, six facts and their two actions.
const h = await page.$eval(hero, (el) => ({ region: el.dataset.fhRegion, h1: document.querySelectorAll("h1").length, title: el.querySelector("h1")?.textContent.trim(), pills: el.querySelectorAll(".cv-cpw [data-cv-lever]").length, facts: el.querySelectorAll(".cv-ffs > .cv-ff:not(.cv-ff--acts)").length }));
ok(h.region === "header" && h.h1 === 1, `the hero is the header region, with the page's one h1 (${h.title})`);
ok(h.pills > 0 && h.facts === 6, `the lever tree (${h.pills} pills) and six facts`);

// Every section of the boards, in order.
const secs = await page.$$eval(`${story} > section`, (els) => els.map((e) => ({ label: e.getAttribute("aria-label"), text: e.textContent.trim().length })));
ok(JSON.stringify(secs.map((x) => x.label)) === JSON.stringify(ORDER), `all ${ORDER.length} sections in order (${secs.map((x) => x.label).join(", ")})`);
for (const x of secs) ok(x.text > 0, `${x.label}: drawn`);

// The interface pair, inside Code: API on the left, MCP on the right, each with its cube and its operations; the
// code panel carries an API tab and an MCP tab beside the markup.
const pair = await page.$$eval(`${story} section[aria-label="Code"] .cv-ifc`, (cols) => cols.map((c) => ({ title: c.querySelector(".cv-ifc__t")?.textContent.replace(/\s+/g, " ").trim(), cube: !!c.querySelector(".cv-ifc__hd svg"), rows: c.querySelectorAll(".cv-ifc__row").length })));
ok(pair.length === 2 && pair.every((c) => c.cube && c.rows > 0), `the pair: ${pair.map((c) => `${c.title} (${c.rows} operations)`).join(" | ")}`);
const tabs = await page.$$eval(`${story} section[aria-label="Code"] [data-fh-region="markup"] .cv-cb__tabs label`, (ls) => ls.map((l) => l.textContent.trim()));
ok(tabs.includes("API") && tabs.includes("MCP"), `the code panel has the API and MCP tabs (${tabs.join(", ")})`);
ok(/Personal/.test(pair[0]?.title) && /Agentic/.test(pair[1]?.title), "API for people first, MCP for agents second");

// A do and a don't, side by side; the don't is inert.
const ex = await page.$eval(`${story} .cv-ddr`, (row) => {
  const [d, x] = [row.querySelector("[data-cv-example='do']"), row.querySelector("[data-cv-example='dont']")];
  const box = (el) => el.getBoundingClientRect();
  return { rule: d?.dataset.cvRule, side: Math.abs(box(d).top - box(x).top) < 2 && box(d).left < box(x).left, why: [d, x].every((c) => c.querySelector("p")?.textContent.trim()), code: [d, x].every((c) => c.querySelector("pre")?.textContent.trim()), inert: x.hasAttribute("inert"), drawn: [d, x].every((c) => c.querySelector(".cv-an__c > *")?.getBoundingClientRect().height > 0) };
});
ok(ex.why && ex.code && ex.drawn, `${ex.rule}: a do and a don't, each drawn live with why and code`);
ok(ex.side, "the do and the don't sit side by side at 1440");
ok(ex.inert, "the failing example is inert");

// A rule link resolves to that rule on the RIIG page.
const link = await page.$eval(`${story} [data-cv-rule-link]`, (a) => ({ href: a.getAttribute("href"), rule: a.closest("[data-cv-rule]").dataset.cvRule }));
await open(link.href);
const target = await page.$eval(`#${new URL(link.href, base).hash.slice(1)}`, (el) => el.dataset.riigKey).catch(() => null);
ok(target === link.rule, `the rule link ${link.href} lands on ${link.rule}`);
await open(FIELD_PAGE);

// The JSON matches the page.
const j = await (await fetch(`${base}${FIELD_PAGE}${FIELD}.json`)).json();
const shown = await page.$eval(story, (s) => ({
  rules: [...s.querySelectorAll("section[aria-label='Rules'] tr[data-cv-rule]")].map((e) => e.dataset.cvRule),
  more: Number(s.querySelector("[data-cv-more]")?.dataset.cvMore ?? 0),
  states: s.querySelectorAll("section[aria-label='States'] .cv-kc[data-st-state]").length,
  tokens: s.querySelectorAll("section[aria-label='Customize'] .cv-tkl tbody tr").length,
  used: s.querySelectorAll(`section[aria-label="Where it's used"] .cv-ix__c[href]`).length,
  versions: Number(s.querySelector("section[aria-label='About'] .cv-fp-h2 .cv-nc")?.textContent ?? -1),
}));
ok(j.id === FIELD && j.page === FIELD_PAGE, `${FIELD_PAGE}${FIELD}.json is Field's, for this page`);
ok(JSON.stringify(shown.rules) === JSON.stringify(j.rules.slice(0, shown.rules.length).map((r) => r.key)) && shown.rules.length + shown.more === j.rules.length, `the same ${j.rules.length} rules, in the same order (${shown.rules.length} shown, ${shown.more} more)`);
ok(shown.states === j.states.length, `the same states (${shown.states})`);
ok(shown.tokens === j.tokens.list.length, `the same tokens (${shown.tokens}), each with its W3C name where it has one (${j.tokens.list.filter((t) => t.w3c).length})`);
ok(shown.used === j.used_by.length, `the same users (${shown.used})`);
ok(shown.versions === j.versions.count, `the same version count (${shown.versions})`);
ok(j.rules.every((r) => r.standard && r.href && r.body), "every rule in the JSON has its standard (or house rule), link and body");
ok(j.capabilities.includes("firehorse.components") && j.operations.length && j.operations.every((o) => o.url.includes(`/${FIELD}`) && o.mcp_tool), `the operations that read it (${j.operations.length}), each with its address and MCP tool`);

// No reference on the page is dead: every link resolves to a page or an anchor that exists.
const hrefs = await page.$$eval(`${story} a[href^="/"], ${hero} a[href^="/"]`, (as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
const dead = [];
for (const h of hrefs) {
  const u = new URL(h, base);
  const file = join(dist, decodeURIComponent(u.pathname).slice(1), u.pathname.endsWith("/") ? "index.html" : "");
  if (!existsSync(file)) { dead.push(h); continue; }
  if (u.hash && file.endsWith(".html") && !readFileSync(file, "utf8").includes(`id="${u.hash.slice(1)}"`)) dead.push(h);
}
ok(!dead.length, `${hrefs.length} links on the page resolve${dead.length ? `; dead: ${dead.slice(0, 6).join(" ")}` : ""}`);

// The levers reach every live specimen (the hero's unit and section 01's stage).
await page.click(`${story} .cv-spc__row[data-cv-lever="size"] [data-cv-set="sm"]`);
const sizes = await page.$$eval("[data-cv-specimen]", (els) => els.map((e) => e.getAttribute("data-fh-size")));
ok(sizes.length >= 2 && sizes.every((x) => x === "sm"), `the size lever sets data-fh-size on every specimen (${sizes.join(", ")})`);
const now = await page.$eval(`${hero} .cv-sgc[data-cv-lever="size"] [data-cv-now]`, (e) => e.textContent.trim());
ok(now === "S", "the hero's size pill follows");

// axe-core over the template; the failing examples are inert on purpose and left out.
await page.addScriptTag({ content: axeSource });
const axe = await page.evaluate(async ([sel, lead]) => {
  const r = await window.axe.run({ include: [[sel], [lead]], exclude: [[`${sel} [data-cv-example="dont"]`]] }, { resultTypes: ["violations"] });
  return r.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length}) ${v.help}: ${v.nodes.slice(0, 4).map((n) => `${n.target.join(" ")} ${(n.any[0]?.message ?? "").slice(0, 140)}`).join(" | ")}`);
}, [story, hero]);
ok(!axe.length, `axe-core: no violations in the template${axe.length ? `\n      ${axe.join("\n      ")}` : ""}`);
const whole = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"], exclude: [["[data-cv-example='dont']"]] })).violations.map((v) => `${v.id} ${v.nodes.length}`));
console.log(`  · axe-core on the whole page: ${whole.length ? whole.join(", ") : "no violations"}`);
ok(!errors.length, `no page errors${errors.length ? `: ${errors.join("; ")}` : ""}`);

if (shots) {
  for (const [w, name] of [[1440, "1440"], [390, "390"]]) {
    await page.setViewportSize({ width: w, height: 900 });
    await open(FIELD_PAGE);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: join(shots, `r5-field-${name}.png`), fullPage: true });
  }
  console.log(`  · screenshots in ${shots}`);
}

await browser.close();
server.close();
if (failed) { console.log(`✗ unit-pages-site: ${failed} failed`); process.exit(1); }
console.log("✓ unit-pages-site: the Field page, drawn from the canvas template, tells the whole story, from data, linked, as JSON and accessible");
