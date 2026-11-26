#!/usr/bin/env node
// Unit pages tell the whole story (ST3, idea #227): the Field page, in a real browser, on the built site.
//   - all ten sections of the unit page template, in order, each rendered or showing its gap;
//   - a do and a don't rendered side by side, the don't inert;
//   - a rule link resolving to its rule on the RIG page;
//   - the page's JSON (/segments/fields/FLD.json) matching what the page shows;
//   - a live lever reaching the preview;
//   - axe-core finds no violation in the story (the failing examples, inert by design, are left out).
// Serves site/dist itself (build it first: npm run build && node scripts/gen-index.mjs && node scripts/site.mjs).
//   node test/unit-pages-site.test.mjs [--shots <dir>]
//   --shots  write the Field page at 1440 and at 390 (mobile) into <dir>
import http from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { SECTIONS } from "../scripts/unit-page.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "site/dist");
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
const story = `[data-up-story][data-up-unit="${FIELD}"]`;

console.log(`unit-pages-site: ${FIELD_PAGE}`);
await open(FIELD_PAGE);

// Ten sections, in order, each rendered or a marked gap with its reason.
const secs = await page.$$eval(`${story} [data-up-section]`, (els) => els.map((e) => ({ key: e.dataset.upSection, filled: e.hasAttribute("data-up-filled"), gap: e.dataset.upGap ?? null, text: e.textContent.trim().length })));
ok(JSON.stringify(secs.map((s) => s.key)) === JSON.stringify(SECTIONS.map(([k]) => k)), `all ten sections in order (${secs.map((s) => s.key).join(", ")})`);
for (const s of secs) ok((s.filled || (s.gap && s.gap.trim())) && s.text > 0, `${s.key}: ${s.filled ? "rendered" : `gap, “${s.gap}”`}`);

// A do and a don't, side by side; the don't is inert.
const ex = await page.$eval(`${story} [data-up-section="examples"]`, (sec) => {
  const first = sec.querySelector("[data-up-example='do']");
  const rule = first.dataset.upRule;
  const cells = [...sec.querySelectorAll(`[data-up-example][data-up-rule="${rule}"]`)];
  const box = (el) => el?.getBoundingClientRect();
  const doCell = cells.find((c) => c.dataset.upExample === "do"), dont = cells.find((c) => c.dataset.upExample === "dont");
  return { rule, kinds: cells.map((c) => c.dataset.upExample), side: box(doCell) && box(dont) && Math.abs(box(doCell).top - box(dont).top) < 2 && box(doCell).left < box(dont).left, why: [doCell, dont].map((c) => c?.querySelector(".sx-p")?.textContent.trim() ?? ""), code: [doCell, dont].every((c) => c?.querySelector("pre code")?.textContent.trim()) };
});
ok(ex.kinds.includes("do") && ex.kinds.includes("dont") && ex.why.every(Boolean) && ex.code, `${ex.rule}: a do and a don't with why and code`);
ok(ex.side, "the do and the don't sit side by side at 1440");
const live = await page.$$eval(`${story} [data-up-example] .st-host`, (hosts) => hosts.map((h) => ({ dont: !!h.closest("[data-up-dont]"), inert: !!h.closest("[inert]"), drawn: h.firstElementChild && h.firstElementChild.getBoundingClientRect().height > 0 })));
ok(live.some((h) => !h.dont && h.drawn) && live.some((h) => h.dont && h.drawn), `HTML examples render live (${live.filter((h) => !h.dont).length} do, ${live.filter((h) => h.dont).length} don't)`);
ok(live.filter((h) => h.dont).every((h) => h.inert), "every failing example is inert");

// A rule link resolves to that rule on the RIG page.
const link = await page.$eval(`${story} [data-up-section="practices"] [data-up-rule-link]`, (a) => ({ href: a.getAttribute("href"), rule: a.closest("[data-up-rule]").dataset.upRule }));
await open(link.href);
const target = await page.$eval(`#${new URL(link.href, base).hash.slice(1)}`, (el) => el.dataset.rigKey).catch(() => null);
ok(target === link.rule, `the rule link ${link.href} lands on ${link.rule}`);
await open(FIELD_PAGE);

// The JSON matches the page.
const jsonHref = await page.$eval(`${story} [data-up-json]`, (a) => a.getAttribute("href"));
const j = await (await fetch(base + jsonHref)).json();
const shown = await page.$eval(story, (s) => ({
  facets: s.querySelectorAll("[data-up-section='facets'] .sx-tbl-r").length - 1,
  rules: [...s.querySelectorAll("[data-up-section='practices'] [data-up-rule]")].map((e) => e.dataset.upRule),
  examples: s.querySelectorAll("[data-up-section='examples'] [data-up-example]").length,
  states: s.querySelectorAll("[data-up-section='states'] .st-cell").length,
  levers: s.querySelectorAll("[data-up-section='levers'] [data-up-lever]").length,
  tokens: Math.max(0, s.querySelectorAll("[data-up-section='levers'] .sx-tbl-r").length - 1),
  used: s.querySelectorAll("[data-up-section='composition'] .fh-chip").length,
  variants: s.querySelectorAll("[data-up-section='identity'] .fh-chip").length,
}));
ok(j.id === FIELD && j.page === FIELD_PAGE && j.json === jsonHref, `${jsonHref} is Field's, for this page`);
ok(JSON.stringify(shown.rules) === JSON.stringify(j.rules.map((r) => r.key)), `the same ${j.rules.length} rules, in the same order`);
ok(shown.facets === j.facets.length, `the same facets (${shown.facets})`);
ok(shown.examples === j.rules.reduce((n, r) => n + r.examples.length, 0), `the same examples (${shown.examples})`);
ok(shown.states === j.states.length, `the same states (${shown.states})`);
ok(shown.levers === j.levers.length + j.universal_levers.filter((l) => l.attribute && !j.levers.some((b) => b.level === "settings" && `data-fh-${b.family}` === l.attribute)).length, `the same levers (${shown.levers})`);
ok(shown.tokens === j.tokens.list.length, `the same tokens (${shown.tokens}), each with its W3C name where it has one (${j.tokens.list.filter((t) => t.w3c).length})`);
ok(shown.used === j.used_by.length && shown.variants === j.variants.length, `the same users (${shown.used}) and variants (${shown.variants})`);
ok(j.rules.every((r) => r.standard && r.href && r.body), "every rule in the JSON has its standard (or house rule), link and body");
ok(Array.isArray(j.capabilities) && j.capabilities_note, "capabilities: none attached yet, said rather than hidden");

// No reference on the story is dead: every link resolves to a page or an anchor that exists.
const hrefs = await page.$$eval(`${story} a[href^="/"]`, (as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
const dead = [];
for (const h of hrefs) {
  const u = new URL(h, base);
  const file = join(dist, decodeURIComponent(u.pathname).slice(1), u.pathname.endsWith("/") ? "index.html" : "");
  if (!existsSync(file)) { dead.push(h); continue; }
  if (u.hash && file.endsWith(".html") && !readFileSync(file, "utf8").includes(`id="${u.hash.slice(1)}"`)) dead.push(h);
}
ok(!dead.length, `${hrefs.length} links on the story resolve${dead.length ? `; dead: ${dead.slice(0, 6).join(" ")}` : ""}`);

// A live lever: size and a colour reach the preview.
const lev = `${story} [data-up-section="levers"]`;
await page.click(`${lev} [data-up-attr="data-fh-size"][data-up-value="xl"]`);
const size = await page.$eval(`${lev} [data-up-host]`, (h) => h.getAttribute("data-fh-size"));
ok(size === "xl", "the size lever sets data-fh-size on the preview");
const colour = await page.$(`${lev} input[type=color][data-up-var]`);
if (colour) {
  const name = await colour.getAttribute("data-up-var");
  await colour.evaluate((i) => { i.value = "#ff0066"; i.dispatchEvent(new Event("input", { bubbles: true })); });
  const set = await page.$eval(`${lev} [data-up-host]`, (h, n) => h.style.getPropertyValue(n), name);
  ok(set === "#ff0066", `the colour lever sets ${name} on the preview`);
}

// axe-core over the story; the failing examples are inert on purpose and left out.
await page.addScriptTag({ content: axeSource });
const axe = await page.evaluate(async (sel) => {
  const r = await window.axe.run({ include: [sel], exclude: [`${sel} [data-up-dont]`] }, { resultTypes: ["violations"] });
  return r.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length}) ${v.help}: ${v.nodes.slice(0, 4).map((n) => `${n.target.join(" ")} ${(n.any[0]?.message ?? "").slice(0, 140)}`).join(" | ")}`);
}, story);
ok(!axe.length, `axe-core: no violations in the story${axe.length ? `\n      ${axe.join("\n      ")}` : ""}`);
const whole = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"], exclude: [["[data-up-dont]"]] })).violations.map((v) => `${v.id} ${v.nodes.length}`));
console.log(`  · axe-core on the whole page, outside the story too: ${whole.length ? whole.join(", ") : "no violations"}`);
ok(!errors.length, `no page errors${errors.length ? `: ${errors.join("; ")}` : ""}`);

if (shots) {
  for (const [w, name] of [[1440, "1440"], [390, "390"]]) {
    await page.setViewportSize({ width: w, height: 900 });
    await open(FIELD_PAGE);
    // The story in its own page context: the page's other sections are hidden (they render lazily as they scroll).
    await page.$eval(story, (s) => { for (const el of s.parentElement.children) if (el !== s && !el.matches("nav, header")) el.style.display = "none"; });
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(shots, `st3-field-story-${name}.png`), fullPage: true });
  }
  console.log(`  · screenshots in ${shots}`);
}

await browser.close();
server.close();
if (failed) { console.log(`✗ unit-pages-site: ${failed} failed`); process.exit(1); }
console.log("✓ unit-pages-site: the Field page tells the whole story, from data, linked, as JSON and accessible");
