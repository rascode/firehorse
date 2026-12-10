#!/usr/bin/env node
// Pageless families (relay fh-family-pages): every one has a generated category family page, drawn from the canvas
// unit template (scripts/unit-canvas.mjs, #237), whose live examples and lever preview pass axe (state drawables are
// covered by test/states-site.test.mjs --all).
import http from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { PAGELESS_FAMILY_IDS } from "../scripts/pageless-families.mjs";
import { categoryFamilyPath } from "../scripts/families.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "../../apps/site/dist");
const index = JSON.parse(readFileSync(join(root, "dist/full/index.json"), "utf8"));
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json" };

const pages = [...PAGELESS_FAMILY_IDS].map((id) => {
  const f = index.families.find((x) => x.id === id);
  if (!f) throw new Error(`Index has no ${id}`);
  const cat = f.page.replace(/^\/index-only/, "");
  return { id, path: categoryFamilyPath(cat, f) };
});

for (const { id, path } of pages) {
  if (!existsSync(join(dist, path.slice(1), "index.html"))) throw new Error(`${id}: no page at ${path}`);
}

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\//, "");
  let file = join(dist, p);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const page = await browser.newPage();
let failed = 0;
for (const { id, path } of pages) {
  await page.goto(base + path, { waitUntil: "load" });
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: axeSource });
  const story = await page.$(`[data-cv-unit-body="${id}"]`);
  if (!story) { failed++; console.log(`  ✗ ${path}: no story for ${id}`); continue; }
  const axe = await page.evaluate(async (unit) => {
    const story = document.querySelector(`[data-cv-unit-body="${unit}"]`);
    const hosts = [
      ...story.querySelectorAll("[data-cv-example='do'] .cv-an__c"),
      ...story.querySelectorAll("[data-cv-specimen] [data-cv-target]"),
    ];
    const ids = new Set();
    for (const host of hosts) {
      if (host.closest("[data-cv-example='dont']")) continue;
      const drawn = host.firstElementChild?.getBoundingClientRect().height > 0;
      if (!drawn) continue;
      const r = await window.axe.run(host, { resultTypes: ["violations"] });
      for (const v of r.violations) ids.add(v.id);
    }
    return [...ids];
  }, id);
  if (axe.length) { failed++; console.log(`  ✗ ${path}: axe ${axe.join(", ")}`); }
  else console.log(`  ✓ ${path}: story and axe`);
}
await browser.close();
server.close();
if (failed) { console.log(`✗ category-family-pages: ${failed} failed`); process.exit(1); }
console.log(`✓ category-family-pages: ${pages.length} pageless families have a story with no axe violations`);