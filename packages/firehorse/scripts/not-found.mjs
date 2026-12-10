// The 404 page: composed through render() with the System template (TPL-1.5).
// Run after site.mjs (part of `npm run site`, or at the end of site.mjs when run alone).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sitePages, assemble, render, pageTemplates, absolutize } from "./pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Same folder site.mjs built into: test/release.test.mjs builds with FH_SITE_OUT, and a clean checkout has no site/dist.
const out = process.env.FH_SITE_OUT ?? join(root, "../../apps/site/dist");
const BASE = "https://firehorse.design";

const horse = readFileSync(join(root, "../../apps/site/src/parts/horse.svg"), "utf8").trim();
const stamp = (f) => createHash("sha1").update(readFileSync(join(root, f))).digest("hex").slice(0, 8);

async function ctxFor(path) {
  const { readIndex } = await import("./specimen.mjs");
  const { levels } = await import("./levels.mjs");
  const list = sitePages();
  const paths = new Set(list.map((p) => p.path));
  const categories = (readIndex()?.families ?? []).map((f) => f.page).filter((p) => paths.has(p));
  const roots = [...levels.map((l) => `/${l.key}/`), ...categories];
  const phantom = {
    path,
    out: "404.html",
    file: "x",
    rel: "x",
    meta: { name: "Not found", title: "Not found · Firehorse", description: "This page isn't here. Firehorse docs, components and The Stable are one click away." },
    main: "",
    jsonld: "",
    after: "",
    release: "live",
  };
  const ctx = assemble(list);
  for (const [p, tpl] of pageTemplates([...list, phantom], undefined, roots)) {
    if (p === path) ctx.templates.set(p, tpl);
  }
  return ctx;
}

function finish(html) {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const siteJs = stamp("../../apps/site/src/site.js");
  return html
    .replaceAll("{{HORSE}}", horse)
    .replaceAll("{{DS_VERSION}}", pkg.version)
    .replaceAll('src="site.js"', `src="site.js?v=${siteJs}`)
    .replaceAll('src="/site.js"', `src="/site.js?v=${siteJs}`)
    .replace(/<link rel="canonical"[^>]*>\n?/, "")
  .replace("<meta name=\"description\"", '<meta name="robots" content="noindex">\n<meta name="description"');
}

const main = `
  <section class="fh-section site-not-found" aria-labelledby="nf-title">
    <div class="fh-vcluster fh-vcluster--lg" style="max-inline-size: 44rem">
      <p class="fh-eyebrow-pill" data-tone="accent"><span class="fh-badge fh-badge--dot"></span><span class="fh-eyebrow-pill__seg">404</span><span class="fh-eyebrow-pill__seg"><strong>Not found</strong></span></p>
      <h1 id="nf-title" class="fh-display-2">This page has wandered off.</h1>
      <p class="fh-subtitle-1">The link may be old, or the page moved when the docs split into sections. Everything is still here, one click away.</p>
      <div class="fh-hcluster" style="--fh-gap: var(--fh-space-5)">
        <a class="fh-button" href="/"><span class="fh-roll">Home</span></a>
        <a class="fh-button fh-button--etched" href="/composites/"><span class="fh-roll">Composites</span></a>
        <a class="fh-button fh-button--etched" href="/stable/"><span class="fh-roll">The Stable</span></a>
      </div>
      <p class="fh-muted">Looking for a component? Press <kbd class="fh-badge fh-badge--key">⌘K</kbd> and type its name or Index ID.</p>
    </div>
  </section>
`;

if (!existsSync(join(out, "firehorse.css"))) {
  console.error("✗ not-found: ../../apps/site/dist missing (run scripts/site.mjs first)");
  process.exit(1);
}

const page = {
  path: "/404.html",
  out: "404.html",
  file: null,
  rel: "",
  meta: {
    name: "Not found",
    title: "Not found · Firehorse",
    description: "This page isn't here. Firehorse docs, components and The Stable are one click away.",
  },
  main,
  built: main,
  jsonld: "",
  after: "",
  release: "live",
};

const ctx = await ctxFor("/404.html");
let html = finish(absolutize(render(page, ctx, BASE)));
writeFileSync(join(out, "404.html"), html);
console.log("404: ../../apps/site/dist/404.html");