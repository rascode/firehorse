#!/usr/bin/env node
// Outside builders (R3): The Stable and 404 compose through render() with templates on <main>.
//   node test/outside-pages.test.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { sitePages, assemble, render, pageTemplates } from "../scripts/pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
const ok = (cond, msg) => { if (cond) console.log(`  ✓ ${msg}`); else { failed++; console.log(`  ✗ ${msg}`); } };

const dist = join(root, "../../apps/site/dist");
if (!existsSync(join(dist, "index.html"))) {
  console.log("outside-pages: building ../../apps/site/dist (minimal)");
  const code = spawnSync("node", ["scripts/site.mjs"], { cwd: root, stdio: "inherit" }).status;
  if (code) process.exit(code);
}

const mainTag = (path) => {
  const rel = path.endsWith(".html") ? path.slice(1) : `${path.slice(1)}index.html`;
  const file = join(dist, rel);
  const html = readFileSync(file, "utf8");
  return html.slice(html.indexOf("<main"), html.indexOf("</main>") + 7);
};

const h1Count = (path) => {
  const rel = path.endsWith(".html") ? path.slice(1) : `${path.slice(1)}index.html`;
  const html = readFileSync(join(dist, rel), "utf8");
  return [...html.matchAll(/<h1\b/g)].length;
};

console.log("dist pages");
for (const path of ["/stable/", "/stable/announcing-firehorse/", "/stable/theme-vs-design-system/", "/404.html"]) {
  const tag = mainTag(path);
  ok(/data-fh-template=/.test(tag), `${path}: <main> has data-fh-template`);
  ok(h1Count(path) === 1, `${path}: one <h1>`);
}

console.log("render() without dist");
const posts = readdirSync(join(root, "../../apps/site/src/stable/posts")).filter((f) => f.endsWith(".md"));
const stablePaths = ["/stable/", ...posts.map((f) => {
  const fm = readFileSync(join(root, "../../apps/site/src/stable/posts", f), "utf8").match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  const slug = fm.match(/^slug:\s*(.*)$/m)?.[1]?.trim() ?? f.replace(/\.md$/, "");
  return `/stable/${slug}/`;
})];
const { readIndex } = await import("../scripts/specimen.mjs");
const { levels } = await import("../scripts/levels.mjs");
const list = sitePages();
const known = new Set(list.map((p) => p.path));
const categories = (readIndex()?.families ?? []).map((f) => f.page).filter((p) => known.has(p));
const roots = [...levels.map((l) => `/${l.key}/`), ...categories];
const phantom = [
  ...stablePaths.map((path) => ({ path, out: "x", file: "x", rel: "x", meta: { name: "x", title: "x", description: "x" }, main: '<h1 class="fh-display-2">Title</h1>', built: '<h1 class="fh-display-2">Title</h1>', jsonld: "", after: "", release: "live" })),
  { path: "/404.html", out: "404.html", file: "x", rel: "x", meta: { name: "x", title: "x", description: "x" }, main: '<h1 class="fh-display-2">Lost</h1>', built: '<h1 class="fh-display-2">Lost</h1>', jsonld: "", after: "", release: "live" },
];
const ctx = assemble(list);
for (const [path, tpl] of pageTemplates([...list, ...phantom], undefined, roots)) {
  if (path.startsWith("/stable/") || path === "/404.html") ctx.templates.set(path, tpl);
}
for (const p of phantom) {
  const html = render(p, ctx);
  const tag = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  ok(/data-fh-template=/.test(tag), `render ${p.path}: data-fh-template on <main>`);
  ok((html.match(/<h1\b/g) ?? []).length === 1, `render ${p.path}: one <h1>`);
  const key = ctx.templates.get(p.path)?.key;
  ok(key === (p.path === "/stable/" ? "index" : p.path === "/404.html" ? "system" : "article"), `render ${p.path}: template ${key}`);
}

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log("\noutside-pages: ok");