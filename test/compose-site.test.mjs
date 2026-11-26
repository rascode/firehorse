#!/usr/bin/env node
// Page templates on the site (LP1, idea #218): a smoke of the composed pages, in a real browser, on the built site.
//   - / (landing, TPL-1.1) and /foundations/ (Level 1, TPL-1.6) load with no page error, one <h1>, and <main>
//     naming the template it was composed from (data-fh-template, data-fh-tpl);
//   - no element outside a stage wears a TPL class (the family is held).
// Serves site/dist itself (build it first: npm run build && node scripts/site.mjs).
//   node test/compose-site.test.mjs [--shots <dir>] [--label <name>]
//   --shots  write each page at 1440 into <dir> as <slug>-<label>.png (label defaults to "after")
import http from "node:http";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "site/dist");
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const shots = arg("--shots") && resolve(arg("--shots"));
const label = arg("--label") ?? "after";
const PAGES = [
  { path: "/", slug: "home", template: "landing", tpl: "TPL-1.1" },
  { path: "/foundations/", slug: "foundations", template: "level-1", tpl: "TPL-1.6" },
];

if (!existsSync(join(dist, "index.html"))) {
  console.error("✗ compose-site: no site/dist/index.html; build the site first");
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

for (const want of PAGES) {
  errors.length = 0;
  const res = await page.goto(base + want.path, { waitUntil: "load" });
  await page.waitForTimeout(400);
  console.log(want.path);
  ok(res.status() === 200, `${want.path} answers 200`);
  ok(!errors.length, `no page error${errors.length ? ` (${errors.join("; ")})` : ""}`);
  ok((await page.locator("h1").count()) === 1, "one <h1>");
  const main = await page.evaluate(() => { const m = document.querySelector("main"); return { template: m?.dataset.fhTemplate, tpl: m?.dataset.fhTpl, regions: m?.dataset.fhRegions }; });
  ok(main.template === want.template && main.tpl === want.tpl, `<main> is composed from ${want.template} (${want.tpl}); got ${main.template ?? "none"} (${main.tpl ?? "none"}), regions ${main.regions ?? "none"}`);
  const leaks = await page.evaluate(() => [...document.querySelectorAll('[class*="fh-tpl"]')].filter((e) => !e.closest(".site-stage, [data-specimen-stage], [data-demo]")).map((e) => e.className));
  ok(!leaks.length, `no TPL class outside a stage${leaks.length ? ` (${leaks.slice(0, 3).join("; ")})` : ""}`);
  if (shots) {
    await page.screenshot({ path: join(shots, `${want.slug}-${label}.png`) });
    console.log(`  · ${want.slug}-${label}.png`);
  }
}

await browser.close();
server.close();
if (failed) { console.error(`✗ compose-site: ${failed} check(s) failed`); process.exit(1); }
console.log("✓ compose-site: / and /foundations/ are composed from their templates");
