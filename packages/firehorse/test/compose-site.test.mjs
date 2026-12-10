#!/usr/bin/env node
// Page templates on the site (LP1, idea #218): a smoke of the composed pages, in a real browser, on the built site.
//   - / (landing, TPL-1.1) and /foundations/ (Level 1, TPL-1.6) load with no page error, one <h1>, and <main>
//     naming the template it was composed from (data-fh-template, data-fh-tpl);
//   - no element outside a stage wears a TPL class (the family is held);
//   - the first body section starts one section gap below the composed shell (no doubled gap under the nav).
// Serves ../../apps/site/dist itself (build it first: npm run build && node scripts/site.mjs).
//   node test/compose-site.test.mjs [--shots <dir>] [--label <name>]
//   --shots  write each page at 1440 and 390 into <dir> as <slug>-<label>.png and <slug>-<label>-390.png
//            (label defaults to "after")
import http from "node:http";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "../../apps/site/dist");
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const shots = arg("--shots") && resolve(arg("--shots"));
const label = arg("--label") ?? "after";
const PAGES = [
  { path: "/", slug: "home", template: "landing", tpl: "TPL-1.1" },
  { path: "/foundations/", slug: "foundations", template: "level-1", tpl: "TPL-1.11" },
  { path: "/guidelines/", slug: "guidelines", template: "article", tpl: "TPL-1.12" },
];
const WIDTHS = [1440, 390];

if (!existsSync(join(dist, "index.html"))) {
  console.error("✗ compose-site: no ../../apps/site/dist/index.html; build the site first");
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
if (shots) mkdirSync(shots, { recursive: true });

for (const width of WIDTHS) for (const want of PAGES) {
  errors.length = 0;
  await page.setViewportSize({ width, height: 1000 });
  const res = await page.goto(base + want.path, { waitUntil: "load" });
  await page.waitForTimeout(400);
  console.log(`${want.path} at ${width}`);
  ok(res.status() === 200, `${want.path} answers 200`);
  ok(!errors.length, `no page error${errors.length ? ` (${errors.join("; ")})` : ""}`);
  ok((await page.locator("h1").count()) === 1, "one <h1>");
  const main = await page.evaluate(() => { const m = document.querySelector("main"); return { template: m?.dataset.fhTemplate, tpl: m?.dataset.fhTpl, regions: m?.dataset.fhRegions }; });
  ok(main.template === want.template && main.tpl === want.tpl, `<main> is composed from ${want.template} (${want.tpl}); got ${main.template ?? "none"} (${main.tpl ?? "none"}), regions ${main.regions ?? "none"}`);
  const leaks = await page.evaluate(() => [...document.querySelectorAll('[class*="fh-tpl"]')].filter((e) => !e.closest(".site-stage, [data-specimen-stage], [data-demo]")).map((e) => e.className));
  ok(!leaks.length, `no TPL class outside a stage${leaks.length ? ` (${leaks.slice(0, 3).join("; ")})` : ""}`);
  // The space between the shell's last region and the first body content is the section's own leading
  // padding (one section gap): no margin or rule stacked on top of it.
  const gap = await page.evaluate(() => {
    const shell = [...document.querySelectorAll("main > .fh-section")].find((s) => s.querySelector(":scope > [data-fh-region]"));
    let next = shell?.nextElementSibling;
    while (next && !next.matches(".fh-section")) next = next.nextElementSibling;
    if (!next?.firstElementChild) return null;
    const space = parseFloat(getComputedStyle(next).paddingBlockStart);
    return { space, gap: next.firstElementChild.getBoundingClientRect().top - shell.getBoundingClientRect().bottom };
  });
  if (want.template !== "landing") ok(gap && Math.abs(gap.gap - gap.space) <= 1, `first body section starts one section gap below the shell${gap ? ` (${Math.round(gap.gap)}px, gap ${Math.round(gap.space)}px)` : " (no shell)"}`);
  if (shots) {
    const name = `${want.slug}-${label}${width === 1440 ? "" : `-${width}`}.png`;
    await page.screenshot({ path: join(shots, name) });
    console.log(`  · ${name}`);
  }
}

await browser.close();
server.close();
if (failed) { console.error(`✗ compose-site: ${failed} check(s) failed`); process.exit(1); }
console.log("✓ compose-site: /, /foundations/ and /guidelines/ are composed from their templates at 1440 and 390");
