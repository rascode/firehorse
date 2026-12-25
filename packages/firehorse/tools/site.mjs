import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
// Builds the firehorse.design static site into site/dist.
// Run after `npm run build`. Deploy ../../apps/site/dist to any static host.
import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { sitePages, assemble, render, absolutize, frameDemoStages, proRoot } from "./pages.mjs";
import { sourceFiles } from "./developer.mjs";
// release.json decides what is built: the public build (default) leaves held pages, demos, links and field types
// out; --all (or FH_RELEASE=all) builds everything with a Held / Draft / Pro chip, for a local preview.
import { showAll, fieldGroups, fieldTypeStatus, chip, isLivePage, heldLinks, isPublic } from "./release.mjs";
import { LEVEL, levelByKey } from "./levels-keys.mjs";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.env.FH_SITE_OUT ?? join(root, "../../apps/site/dist"); // FH_SITE_OUT: build elsewhere (e.g. where ../../apps/site/dist can't be cleared)
rmSync(out, { recursive: true, force: true });
for (const d of ["", "themes", "agent"]) mkdirSync(join(out, d), { recursive: true });

const cp = (from, to = from) => copyFileSync(join(root, from), join(out, to));
const { flattenDtcg } = await import("./tokens-dtcg.mjs");
const tokenCount = Object.keys(flattenDtcg(JSON.parse(readFileSync(join(root, "dist/tokens.json"), "utf8")))).length;
const gzipKb = (gzipSync(readFileSync(join(root, "dist/firehorse.min.css"))).length / 1024).toFixed(1);
const schemaMap = JSON.parse(readFileSync(join(root, "data/schema/mappings.json"), "utf8"));
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const schemaRows = schemaMap.components.map((c) =>
  `            <tr><td data-label="Component"><code>${esc(c.component)}</code></td><td data-label="Attribute"><code>${esc(c.attribute)}</code></td><td data-label="Schema.org type">${esc(c.type)}</td><td data-label="Built from">${esc(c.from)}</td></tr>`).join("\n");
// Semantic types (data/schema/semantic-types.json, published from the platform's devops.semantic_types): every
// type rendered as the field it becomes. Standard types go on the Forms page; vault-reference types are
// Firehorse Pro key fields and go on the Pro Keys page.
const semanticTypes = JSON.parse(readFileSync(join(root, "data/schema/semantic-types.json"), "utf8")).types;
const isKeyType = (t) => t.htmlInputType === "password" || /^vault:/.test(t.example ?? "");
const at = (k, v) => (v == null || v === "" ? "" : ` ${k}="${esc(v)}"`);
const slug = (k) => `st-${k.replace(/[^a-z0-9]+/gi, "-").replace(/-+$/, "")}`;
const fieldOf = (t) => {
  const id = slug(t.key);
  // A held type (--all preview only) is marked and gets no Generate panel.
  const status = fieldTypeStatus(t.key);
  const gen = status === "live" ? ` <button type="button" class="fh-action fh-field__sample" data-fh-sample data-type="${esc(t.key)}" data-label="${esc(t.label)}">Generate</button>` : "";
  const hint = `<p class="fh-field__hint">${esc(t.help ?? "")} <code>${esc(t.key)}</code>${gen}</p>`;
  const opts = t.options?.options;
  const field = `<div class="fh-field" data-fh-sample-type="${esc(t.key)}"${status === "live" ? "" : ` data-fh-release="${status}"`}>`;
  if (t.htmlInputType === "checkbox") {
    return `${field}<label class="fh-check"><input type="checkbox" id="${id}"${t.example === "true" ? " checked" : ""}> ${esc(t.label)}</label>${hint}</div>`;
  }
  let control;
  if (Array.isArray(opts) && opts.length) {
    control = `<div class="fh-select-wrap"><select class="fh-select" id="${id}"><option value="">Choose…</option>${opts.map((o) => `<option${o === t.example ? " selected" : ""}>${esc(o)}</option>`).join("")}</select></div>`;
  } else if (t.htmlInputType === "textarea") {
    control = `<textarea class="fh-textarea" id="${id}" rows="2"${at("placeholder", t.placeholder ?? t.example)}${at("autocomplete", t.autocomplete)}></textarea>`;
  } else if (t.htmlInputType == null) {
    control = `<input class="fh-input" id="${id}" readonly${at("value", t.example)}>`;
  } else {
    control = `<input class="fh-input" id="${id}" type="${esc(t.htmlInputType)}"${at("inputmode", t.inputMode)}${at("autocomplete", t.autocomplete)}${at("placeholder", t.placeholder ?? (["number", "checkbox", "date", "time", "datetime-local"].includes(t.htmlInputType) ? null : t.example))}${["number", "date", "time", "datetime-local"].includes(t.htmlInputType) ? at("value", t.example) : ""}>`;
  }
  return `${field}<label for="${id}">${esc(t.label)}</label>${control}${hint}</div>`;
};
const standardTypes = semanticTypes.filter((t) => !isKeyType(t));
const keyTypes = semanticTypes.filter(isKeyType);
// Field groups come from release.json (fieldGroups, in order; each type names its group). The public build shows
// live groups and live types only; --all shows every group, held ones marked. Types keep their schema order.
const groupsOf = fieldGroups().map((g) => ({ ...g, list: standardTypes.filter((t) => g.types.includes(t.key)) })).filter((g) => g.list.length);
const shownTypes = groupsOf.reduce((n, g) => n + g.list.length, 0);
// The groups the text names: the ones shown (live only in the public build), from release.json.
const groupNames = groupsOf.map((g) => esc(g.name)).reduce((s, n, i, a) => (i === 0 ? n : `${s}${i === a.length - 1 ? " and " : ", "}${n}`), "");
const semanticFields = `        <div class="site-demo site-anchor" id="c-field-types">
          <div class="site-demo__head"><h3>Field types</h3><p>Every semantic type the Rascode platform publishes, ${shownTypes} in all, as the field it renders: label, input type, input mode, autocomplete, placeholder and example from <code>schema/semantic-types.json</code>, in ${groupsOf.length} groups: ${groupNames}. Each type's <strong>Generate</strong> opens a Firehorse Pro panel (count, copy, CSV) against the platform API. The ${keyTypes.length} credential types are <a href="/pro/keys/">Pro key fields</a>.</p></div>
          <div class="site-demo__stage" data-demo>
<form class="fh-vcluster fh-vcluster--lg" novalidate onsubmit="event.preventDefault()">
${groupsOf.map((g) => {
    const held = g.status !== "live" ? ` data-fh-release="${g.status}"` : "";
    return `  <fieldset class="fh-vcluster"${held} style="border:0;padding:0;margin:0"><legend class="fh-h5" style="margin-block-end: var(--fh-space-6)">${esc(g.name)} <span class="fh-muted">${g.list.length}</span>${held ? ` ${chip(g.status)}` : ""}</legend>
  <div class="fh-grid" style="--fh-grid-min: 15rem; --fh-grid-max-cols: 3; --fh-gap: var(--fh-space-7)">
${g.list.map((t) => `    ${fieldOf(t)}`).join("\n")}
  </div></fieldset>`;
  }).join("\n")}
</form>
          </div>
        </div>
`;
const semanticKeyFields = `        <div class="site-demo" id="key-types">
          <div class="site-demo__head"><h3>Credential types</h3><p>The semantic types that hold secrets. Each one stores a vault reference, never the value, so there is no example to show: the field starts not set. From <code>schema/semantic-types.json</code>.</p></div>
          <div class="fh-vcluster" style="padding: var(--fh-inset-card)">
${keyTypes.map((t, i) => `<div class="fh-keyfield" data-fh-keyfield data-kind="credential" data-state="empty">
  <div class="fh-keyfield__head"><span class="fh-keyfield__label" id="kt-${i + 1}">${esc(t.label)}</span><span class="fh-keyfield__type" data-kind="credential">Vault reference</span></div>
  <code class="fh-keyfield__name">${esc(t.key)}</code>
  <div class="fh-keyfield__value">
    <output class="fh-keyfield__mask" aria-labelledby="kt-${i + 1}">Not set</output>
    <button class="fh-keyfield__action" type="button" aria-label="Set ${esc(t.label.toLowerCase())}" title="Set"><i class="fh-icon fh-icon--pencil" aria-hidden="true"></i></button>
  </div>
  <form class="fh-keyfield__editor" hidden>
    <input class="fh-input" type="${esc(t.htmlInputType ?? "password")}" autocomplete="${esc(t.autocomplete ?? "off")}" spellcheck="false" aria-label="${esc(t.label)}">
    <button class="fh-button" type="submit">Save</button>
    <p class="fh-keyfield__hint">${esc(t.help ?? "")}</p>
  </form>
</div>`).join("\n")}
          </div>
        </div>
`;
const horse = readFileSync(join(root, "../../apps/site/src/parts/horse.svg"), "utf8").trim();
// Cache-bust local stylesheets and site.js (CSS is served with max-age=3600) so edits show on the next load.
const stamp = (f) => createHash("sha1").update(readFileSync(join(root, f))).digest("hex").slice(0, 8);
// The stylesheet the site loads: the public build, or (--all) the full one. In the public build the site's own
// chrome (header, dock, search, command menu) needs a few held families; it gets them from site-chrome.css,
// cut from the full build (tools/builds.mjs), never from the package.
const cssDir = showAll ? "dist/full" : "dist";
const { siteChrome, plan } = await import("./builds.mjs");
const { resolveUnitLinks } = await import("./unit-page.mjs");
const buildPlan = plan();
const chromeCss = showAll ? "/* --all build: firehorse.css is the full build, nothing to add. */\n" : (await siteChrome({}, buildPlan)).code;
// Every ../../apps/site/src/*.css a page links (levels.css, home.css, …) is stamped too, or a page stylesheet stays cached for an hour.
const busted = {
  ...Object.fromEntries(readdirSync(join(root, "../../apps/site/src")).filter((f) => f.endsWith(".css")).map((f) => [f, stamp(`../../apps/site/src/${f}`)])),
  "firehorse.css": stamp(`${cssDir}/firehorse.css`), "site-chrome.css": createHash("sha1").update(chromeCss).digest("hex").slice(0, 8), "themes.css": stamp("dist/themes.css"), "icons.css": stamp("dist/icons.css"),
  "themes/rascode.css": stamp("dist/themes/rascode.css"), "site.css": stamp("../../apps/site/src/site.css"), "playground.css": stamp("../../apps/site/src/playground.css"),
};
const siteJs = stamp("../../apps/site/src/site.js");
// The library modules the site serves at its root (dist/*.js): the demos import them by name.
const SITE_MODULES = ["firehorse.js", "audio.js", "datatable.js", "sidecar.js", "records.js", "money.js", "tabs-nav.js", "fold.js", "account-menu.js", "crumb-menu.js", "image-field.js", "calendar.js", "image-stack.js", "exploded-view.js", "activity-log.js", "values.js", "value-rules.js", "value-render.js", "column-menu.js", "table.js", "record-table.js", "table-surface.js", "metrics.js"];
const bust = (s) => Object.entries(busted).reduce((acc, [f, v]) => acc.replaceAll(`href="${f}"`, `href="${f}?v=${v}"`).replaceAll(`href="/${f}"`, `href="/${f}?v=${v}"`), s);
// Every local script gets a content stamp too (module scripts are cached hard by browsers).
const jsStamp = Object.fromEntries([...readdirSync(join(root, "../../apps/site/src")).filter((f) => f.endsWith(".js")).map((f) => [f, stamp(`../../apps/site/src/${f}`)]),
  ...SITE_MODULES.map((f) => [f, stamp(`dist/${f}`)])]);
const bustJs = (s) => s.replace(/src="(\/?)([\w-]+\.js)"/g, (m, slash, f) => (jsStamp[f] ? `src="${slash}${f}?v=${jsStamp[f]}"` : m));
const fill = (s) => bustJs(bust(s)).replaceAll('src="site.js"', `src="site.js?v=${siteJs}"`).replaceAll('src="/site.js"', `src="/site.js?v=${siteJs}"`).replaceAll("{{HORSE}}", horse).replaceAll("{{TOKENS}}", String(tokenCount)).replaceAll("{{GZIP}}", gzipKb).replaceAll("{{SCHEMA_ROWS}}", schemaRows).replaceAll("{{SEMANTIC_FIELDS}}", semanticFields).replaceAll("{{SEMANTIC_KEY_FIELDS}}", semanticKeyFields).replaceAll("{{DS_VERSION}}", JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version);
// Docs pages: ../../apps/site/src/pages/**/*.html wrapped in ../../apps/site/src/parts/layout.html (see tools/pages.mjs).
await import("./gen-guidelines.mjs");
await import("./gen-references.mjs");
await import("./gen-books.mjs");
const docPages = sitePages();
const ctx = assemble(docPages);
// Unit links the family pages could not place (a unit shown on a docs page, /forms/): the page that shows its Index
// ID, else plain text (ST3, unit-page.mjs).
const shownAt = new Map([...ctx.where].filter(([, path]) => path !== "/").map(([id, path]) => [id, path.replace(/#$/, "")]));
for (const p of docPages) {
  for (const k of ["main", "built"]) if (p[k]?.includes("{{unit:")) p[k] = resolveUnitLinks(p[k], shownAt);
  if (p.json?.text?.includes("{{unit:")) p.json.text = resolveUnitLinks(p.json.text, shownAt);
}
for (const p of docPages) {
  mkdirSync(dirname(join(out, p.out)), { recursive: true });
  writeFileSync(join(out, p.out), frameDemoStages(fill(absolutize(render(p, ctx)))));
  // A unit page's story as data, beside the page (ST3): /segments/fields/FLD.json.
  if (p.json?.text) writeFileSync(join(out, p.json.out), p.json.text);
  for (const id of new Set(p.missing)) console.warn(`  ! ${p.path}: link to #${id} has no target on any page`);
}
if (process.argv.includes("--check") && docPages.some((p) => p.missing?.length)) { console.error("✗ site: dead links (above)"); process.exit(1); }
// Old single-page links (/#c-button) land on the right page: site.js looks the hash up here. A retired ID that moved
// (index-ledger.json) lands on its replacement: the value carries the new ID as its own hash (KVL-1.1 → /data/table/#TBL-3.1).
const ledgerMoved = JSON.parse(readFileSync(join(root, "data/index-ledger.json"), "utf8")).moved ?? {};
// Every unit page and its JSON by Index ID (ST3): match_component reads it to link a match to its page.
writeFileSync(join(out, "unit-pages.json"), JSON.stringify(Object.fromEntries(docPages.filter((p) => p.json?.text).map((p) => [p.json.id, { page: p.path, json: `/${p.json.out}` }]))));
writeFileSync(join(out, "anchors.json"),JSON.stringify(Object.fromEntries([...ctx.where].filter(([, path]) => path !== "/").map(([id, path]) => [id, ledgerMoved[id] && ctx.where.has(ledgerMoved[id]) ? `${ctx.where.get(ledgerMoved[id]).replace(/#$/, "")}#${ledgerMoved[id]}` : path.replace(/#$/, "")]))));
cp("../../apps/site/src/site.css", "site.css");
cp("../../apps/site/src/site.js", "site.js");
for (const f of readdirSync(join(root, "../../apps/site/src"))) if (/\.(js|css)$/.test(f) && !["site.js", "site.css"].includes(f)) cp(`../../apps/site/src/${f}`, f);
for (const f of [...SITE_MODULES.filter((m) => m !== "firehorse.js"), "icons.css", "icons.json"]) cp(`dist/${f}`, f);
// Integration sheets (reveal.css): the public site serves the ones the public build ships; --all serves every one.
for (const i of buildPlan.integrations) if (showAll || !i.out) cp(i.out ? `dist/full/${i.name}` : `dist/${i.name}`, i.name);
cp("dist/full/admin.css", "admin.css");
// Firehorse Pro (private, beside Firehorse in the platform: ../firehorse-pro): its demo pages need the built CSS,
// calendar.js and keyfield.js. The public repo has no Pro, so the site builds without them.
const proDist = join(proRoot, "dist");
const cpPro = (from, to) => copyFileSync(join(proDist, from), join(out, to));
if (existsSync(join(proDist, "firehorse-pro.min.css"))) {
  cpPro("firehorse-pro.min.css", "firehorse-pro.css");
  cpPro("calendar.js", "calendar.js");
  cpPro("keyfield.js", "keyfield.js");
  if (existsSync(join(proDist, "motion.js"))) cpPro("motion.js", "motion-pro.js");
}
// ../../apps/site/src/audio (the Audio demo tracks) goes with Audio: held, so only --all copies it.
for (const dir of ["img/supply", "img/backdrop", "img/og", "img/brand", "img/theme-horses", ...(showAll || isLivePage("/audio/") ? ["audio"] : [])]) {
  mkdirSync(join(out, dir), { recursive: true });
  for (const f of readdirSync(join(root, `../../apps/site/src/${dir}`))) cp(`../../apps/site/src/${dir}/${f}`, `${dir}/${f}`);
}
for (const f of readdirSync(join(root, "../../apps/site/src"))) if (f.endsWith(".html") && f !== "index.html" && isLivePage(`/${f}`)) writeFileSync(join(out, f), fill(readFileSync(join(root, "../../apps/site/src", f), "utf8")));
// Developer portal: the CSS source and folder READMEs, served raw at /src/… for the viewer. sourceFiles() is the
// source this build serves: in the public build only what the public package keeps (developer.mjs served).
for (const f of sourceFiles()) { mkdirSync(join(out, "src", dirname(f)), { recursive: true }); cp(`src/${f}`, `src/${f}`); }
cp(`${cssDir}/firehorse.css`, "firehorse.css");
cp(`${cssDir}/firehorse.min.css`, "firehorse.min.css");
writeFileSync(join(out, "site-chrome.css"), chromeCss);
cp("dist/firehorse.js", "firehorse.js");
mkdirSync(join(out, "fonts"), { recursive: true });
for (const f of readdirSync(join(root, "../../apps/site/src/fonts"))) cp(`../../apps/site/src/fonts/${f}`, `fonts/${f}`);
mkdirSync(join(out, "img/avatars"), { recursive: true });
for (const f of readdirSync(join(root, "../../apps/site/src/img/avatars"), { withFileTypes: true })) {
  if (f.isFile()) cp(`../../apps/site/src/img/avatars/${f.name}`, `img/avatars/${f.name}`);
}
mkdirSync(join(out, "img/avatars/kinds"), { recursive: true });
for (const f of readdirSync(join(root, "../../apps/site/src/img/avatars/kinds"))) {
  cp(`../../apps/site/src/img/avatars/kinds/${f}`, `img/avatars/kinds/${f}`);
}
mkdirSync(join(out, "img/samples"), { recursive: true });
if (existsSync(join(root, "../../apps/site/src/img/samples"))) {
  for (const f of readdirSync(join(root, "../../apps/site/src/img/samples"))) cp(`../../apps/site/src/img/samples/${f}`, `img/samples/${f}`);
}
cp("dist/tokens.json", "tokens.json");
cp("dist/tokens.resolver.json", "tokens.resolver.json");
cp("../../apps/site/src/favicon.svg", "favicon.svg");
cp("dist/themes.css", "themes.css");
cp("dist/themes.json", "themes.json");
for (const f of readdirSync(join(root, "dist/themes"))) cp(`dist/themes/${f}`, `themes/${f}`);
mkdirSync(join(out, "art"), { recursive: true });
for (const f of readdirSync(join(root, "dist/art"))) cp(`dist/art/${f}`, `art/${f}`);
cp("agent/system.md", "agent/system.md");
cp("agent/components.md", "agent/components.md");
cp("agent/schema.md", "agent/schema.md");
cp("agent/index.md", "agent/index.md");
cp("agent/patterns.md", "agent/patterns.md");
mkdirSync(join(out, "agent/families"), { recursive: true });
for (const f of readdirSync(join(root, "agent/families"))) cp(`agent/families/${f}`, `agent/families/${f}`);
if (existsSync(join(root, "DESIGN.md"))) cp("DESIGN.md", "DESIGN.md");
// The Index the site's search reads: public, or (--all) every family with its status.
cp(showAll && existsSync(join(root, "dist/full/index.json")) ? "dist/full/index.json" : "dist/index.json", "index.json");
// The release's component areas beside the Index (C6e): the public component reads at the edge answer from it.
if (!showAll && existsSync(join(root, "dist/areas.json"))) cp("dist/areas.json", "areas.json");
cp("data/schema/mappings.json", "schema.json");
if (existsSync(join(root, "data/references.json")) && isLivePage("/references/")) cp("data/references.json", "references.json");
if (existsSync(join(root, "data/riig-rules.json"))) cp("data/riig-rules.json", "riig-rules.json");

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const base = "https://firehorse.design";
// agent/patterns.md is the Components level (tools/patterns-docs.mjs); its label follows the level manifest.
const agentLevel = levelByKey[LEVEL.components];
const themes = JSON.parse(readFileSync(join(root, "dist/themes.json"), "utf8")).themes;
const themeList = themes.filter((t) => !t.base).map((t) => t.label).join(", ");
// The Stable's posts (front matter slug and date), for the sitemap and llms.txt; drafts stay out.
const stablePosts = readdirSync(join(root, "../../apps/site/src/stable/posts")).filter((f) => f.endsWith(".md")).map((f) => {
  const fm = readFileSync(join(root, "../../apps/site/src/stable/posts", f), "utf8").match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const get = (k) => fm.match(new RegExp(`^${k}:\\s*(.*)$`, "m"))?.[1]?.trim();
  return { slug: get("slug"), date: get("date"), title: get("title"), draft: get("draft") === "true" };
}).filter((p) => p.slug && p.date && !p.draft).sort((a, b) => b.date.localeCompare(a.date));
// llms.txt (llmstxt.org): a short map an agent reads first. It names the files to read, in order, and links only
// the top-level docs pages; every page is in the sitemap, and llms-full.txt holds every agent file in one.
const topPages = docPages.filter((p) => p.path !== "/" && !p.meta.parent);
const llms = `# Firehorse

> Firehorse (v${pkg.version}, MIT) is a dark-first, container-native CSS design system by Rascode. Components respond to the container they sit in, not the viewport. It uses cascade layers, light-dark() schemes, data-tone category colors and native HTML (details, dialog, popover). The core needs no JavaScript; the optional firehorse-js package adds behavior.

Install with \`npm i firehorse@next\` (betas install from the next tag), or link the pinned, hash-checked CDN file given in the agent contract. Then write HTML with the fh-* classes. Read the files below in order: the contract, the index, and only the family files for what you build.

## Agent files

${existsSync(join(root, "DESIGN.md")) ? `- [DESIGN.md](${base}/DESIGN.md): the design system in Google's DESIGN.md format: colors, type, layout, shapes, motion, voice, components, and do's and don'ts, with the token values\n` : ""}- [Agent contract](${base}/agent/system.md): install, mental model, MUST and NEVER rules, theming, self-check
- [Firehorse Index](${base}/agent/index.md): one row per component family with its stable ID (CHP, CHP-1, CHP-1.2…) and a link to its file. When a person names an ID, look it up here
- Family files, one per component family (${base}/agent/families/<id>.md, for example [Chips, CHP](${base}/agent/families/chp.md)): every group and variant with its markup
- [Shared markup](${base}/agent/components.md): the class index and the page skeleton
- [${agentLevel.name}](${base}/agent/patterns.md): ${agentLevel.noun ?? agentLevel.key} by ID: what each is made of, and its markup
- [Structured data](${base}/agent/schema.md): which components map to which Schema.org types, and how to generate and check the JSON-LD
- [Design tokens](${base}/tokens.json): all ${tokenCount} tokens in the W3C Design Tokens format (2025.10), with [the resolver](${base}/tokens.resolver.json) for light, density and the lever presets
- MCP server: \`npx -y firehorse-mcp\` looks up components and tokens for an agent instead of reading files

## Docs

${topPages.map((p) => `- [${p.meta.name}](${base}${p.path}): ${p.meta.description}`).join("\n")}
- [The Stable](${base}/stable/): release notes and articles ([RSS](${base}/stable/feed.xml))

## Optional

- [Full context in one file](${base}/llms-full.txt): ${existsSync(join(root, "DESIGN.md")) ? "DESIGN.md, " : ""}system.md, patterns.md, index.md, schema.md, components.md and every family file in one file
- [Every docs page](${base}/sitemap.xml)
- [Index registry](${base}/index.json): every family and variant with name, classes and markup, as JSON
- [Stylesheets and themes](${base}/themes.json): ${themeList}, applied with \`data-fh-theme\` on \`<html>\`
- [Source repository](https://github.com/rascode/firehorse)
`;
writeFileSync(join(out, "llms.txt"), llms);
const famDir = join(root, "agent/families");
const famFiles = readdirSync(famDir).filter((f) => f.endsWith(".md")).sort();
writeFileSync(join(out, "llms-full.txt"), [
  ...(existsSync(join(root, "DESIGN.md")) ? ["DESIGN.md"] : []),
  "agent/system.md", "agent/patterns.md", "agent/index.md", "agent/schema.md", "agent/components.md",
  ...famFiles.map((f) => `agent/families/${f}`),
].map((f) => readFileSync(join(root, f), "utf8")).join("\n\n---\n\n"));
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...docPages.map((p) => p.path), "/playground.html", "/stable/"].filter((u) => docPages.some((p) => p.path === u) || isLivePage(u)).map((u) => `  <url><loc>${base}${u}</loc></url>`).concat(stablePosts.map((p) => `  <url><loc>${base}/stable/${p.slug}/</loc><lastmod>${p.date}</lastmod></url>`)).join("\n")}\n</urlset>\n`);
// Cloudflare Pages / Workers static assets headers
writeFileSync(join(out, "_headers"), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/*.css\n  Access-Control-Allow-Origin: *\n  Cache-Control: public, max-age=3600\n/tokens.json\n  Access-Control-Allow-Origin: *\n/tokens.resolver.json\n  Access-Control-Allow-Origin: *\n/themes.json\n  Access-Control-Allow-Origin: *\n/schema.json\n  Access-Control-Allow-Origin: *\n/index.json\n  Access-Control-Allow-Origin: *\n/llms*.txt\n  Access-Control-Allow-Origin: *\n  Content-Type: text/plain; charset=utf-8\n/agent/*\n  Access-Control-Allow-Origin: *\n  Content-Type: text/markdown; charset=utf-8\n`);

// Artifact preview variant: body-only page (the host adds the document skeleton).
const html = fill(render(docPages.find((p) => p.path === "/"), ctx));
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const keep = head.split("\n").filter((l) => /<title>|fonts\.g|stylesheet/.test(l)).join("\n");
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
writeFileSync(join(out, "artifact.html"), keep + "\n" + body);
// Public build: no link may point at a held page or a held family (mark hand-written ones data-fh-release-for).
if (!showAll) {
  const bad = await heldLinks(out);
  if (bad.length) { console.error(`✗ site: ${bad.length} link(s) point at held content (release.json):\n  ` + bad.join("\n  ")); process.exit(1); }
}
console.log(`../../apps/site/dist ready (${showAll ? "--all: everything, held marked" : "public"}):`, readdirSync(out).join(" "));
// When site.mjs runs alone (not the full `npm run site` chain), still write The Stable and 404.
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await import("./stable.mjs");
  await import("./not-found.mjs");
}
