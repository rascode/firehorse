// Firehorse build: bundle + minify CSS, emit token manifest.
// Zero config: `node scripts/build.mjs`
import { bundle, browserslistToTargets } from "lightningcss";
import browserslist from "browserslist";
import { mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, rmSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// The build reads only files in this repo. Data that Helm owns (RIIG rules, levels, gates, states, unit pages, books,
// component areas) is committed here and refreshed by `npm run helm:export`, which runs where Helm can be read and
// arrives as a pull request. Nothing in a build reads a database.

// Dependency gate: only approved packages, and src imports nothing from outside Firehorse.
execFileSync(process.execPath, [join(root, "scripts/check-deps.mjs")], { stdio: "inherit" });
// Edge gate: syntax Turbopack can't parse (scroll-state(), ::scroll-marker, :stuck) stays in src/edge/.
execFileSync(process.execPath, [join(root, "scripts/check-edge.mjs")], { stdio: "inherit" });
// The public part of the two exports (live families only) that firehorse-match and match_component read in an npm install.
execFileSync(process.execPath, [join(root, "scripts/export-match-data.mjs")], { stdio: "inherit" });
const src = join(root, "src");
const dist = join(root, "dist");
mkdirSync(join(dist, "themes"), { recursive: true });
// Themes are defined in JSON; compile them to CSS first (fails on low contrast).
execFileSync(process.execPath, [join(root, "scripts/gen-themes.mjs")], { stdio: "inherit" });

// Modern build: Baseline 2024 browsers (native nesting, light-dark, @starting-style).
const modern = browserslistToTargets(browserslist(["chrome >= 123", "edge >= 123", "firefox >= 128", "safari >= 17.5", "ios_saf >= 17.5"]));
// Compat build: lowers nesting and light-dark() for 2022–23 browsers.
const compat = browserslistToTargets(browserslist(["chrome >= 108", "firefox >= 115", "safari >= 16.4", "ios_saf >= 16.4"]));

function build(entry, out, targets, minify) {
  const { code, warnings } = bundle({ filename: entry, targets, minify, sourceMap: false, visitor: rebaseArt });
  for (const w of warnings) if (!/scroll-(marker|button)/.test(w.message)) console.warn(`warn ${basename(entry)}: ${w.message}`);
  writeFileSync(out, code);
  return code.length;
}

// Edge rules (src/edge/edge.css): CSS some bundlers can't parse yet (scroll-state() queries, ::scroll-marker). The
// source entries leave them out so Turbopack can read Firehorse's source; every built sheet gets them appended here,
// so dist/ is unchanged for the sites that use it.
const edgeEntry = join(src, "edge/edge.css");
const adminEdgeEntry = join(src, "edge/admin-dock.edge.css");
function appendEdge(out, edge, targets, minify, visitor = rebaseArt) {
  const { code, warnings } = bundle({ filename: edge, targets, minify, sourceMap: false, visitor });
  for (const w of warnings) if (!/scroll-(marker|button)/.test(w.message)) console.warn(`warn ${basename(edge)}: ${w.message}`);
  const joined = Buffer.concat([readFileSync(out), Buffer.from("\n"), Buffer.from(code)]);
  writeFileSync(out, joined);
  return joined.length;
}

const sizes = {};
// —— Two builds (scripts/builds.mjs) ——
// Full, under dist/full/: everything in src, admin included (Helm, rascode.dev and the UI audit import it).
// Public, at dist/: the CSS of public families only (release.json). Which classes are held comes from the full
// Index, so the Index is written first, straight from the docs pages (gen-index --dist: the two index.json files,
// no ledger, no agent docs). That keeps `npm run build` working on a clean dist.
execFileSync(process.execPath, [join(root, "scripts/gen-index.mjs"), "--dist"], { stdio: "inherit" });
// Build gates: every live page resolves to a template (by depth in the level tree, else by page type; the family
// pages come from the Index just written), every page on disk is in Helm, every live family has a semantic type.
execFileSync(process.execPath, [join(root, "scripts/check-gates.mjs")], { stdio: "inherit" });
const { plan, publicEntry, stripHeld, rebaseArt, bundleFrom, PUBLIC_ENTRY, areaSheets, keepTokens, colorClosure, classesIn, rebaseArtFrom, blockOf } = await import("./builds.mjs");
const full = join(dist, "full");
mkdirSync(full, { recursive: true });
const entry = join(src, "firehorse.css");
for (const [name, targets, minify] of [["firehorse.css", modern, false], ["firehorse.min.css", modern, true], ["firehorse.compat.min.css", compat, true]]) {
  build(entry, join(full, name), targets, minify);
  sizes[`full/${name}`] = appendEdge(join(full, name), edgeEntry, targets, minify);
}
// Admin category: operator UI, its own stylesheet (load after firehorse.css), in the full build only.
for (const [name, minify] of [["admin.css", false], ["admin.min.css", true]]) {
  build(join(src, "admin/admin.css"), join(full, name), modern, minify);
  sizes[`full/${name}`] = appendEdge(join(full, name), adminEdgeEntry, modern, minify);
}
// Public: the generated entry (left-out files commented out), held rules stripped as it bundles.
const p = plan();
const pubCss = publicEntry(p);
async function buildPublic(out, targets, minify) {
  const stats = { rules: 0, selectors: 0 };
  const { code, warnings } = await bundleFrom(PUBLIC_ENTRY, pubCss, { targets, minify, visitor: { ...stripHeld(p.heldClasses, stats), ...rebaseArt } });
  for (const w of warnings) if (!/scroll-(marker|button)/.test(w.message)) console.warn(`warn firehorse.css (public): ${w.message}`);
  writeFileSync(out, code);
  // The edge rules of held families are stripped the same way.
  const size = appendEdge(out, edgeEntry, targets, minify, { ...stripHeld(p.heldClasses, { rules: 0, selectors: 0 }), ...rebaseArt });
  return { size, stats };
}
let stripped;
sizes["firehorse.css"] = (stripped = await buildPublic(join(dist, "firehorse.css"), modern, false)).size;
sizes["firehorse.min.css"] = (await buildPublic(join(dist, "firehorse.min.css"), modern, true)).size;
sizes["firehorse.compat.min.css"] = (await buildPublic(join(dist, "firehorse.compat.min.css"), compat, true)).size;
// Area sheets (builds.mjs AREAS): tokens.css, colors.css, typography.css, layout.css, components/forms.css and the
// rest, each a slice of the public build to import on its own. Color tokens come from the token data, so colors.css
// needs no hand-kept list. Edge rules go only to the sheets that style their classes.
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const { buildDtcg } = await import("./tokens-dtcg.mjs");
const { doc, resolver, flat: tokens, report } = buildDtcg(root, pkg.version);
const colorTokens = new Set(Object.entries(tokens).filter(([, t]) => t.$type === "color").map(([k]) => k));
const edgeImports = [...readFileSync(edgeEntry, "utf8").matchAll(/^@import\s+"([^"]+)";/gm)].map((m) => join(src, "edge", m[1]));
const edgeClasses = new Set(edgeImports.flatMap((f) => classesIn(readFileSync(f, "utf8"))));
const areas = areaSheets(p);
rmSync(join(dist, "components"), { recursive: true, force: true }); // a category that loses its last public file loses its sheet
for (const a of areas) {
  const out = join(dist, a.name);
  mkdirSync(dirname(out), { recursive: true });
  const art = rebaseArtFrom(a.name.split("/").length - 1);
  const only = a.only === "color" ? keepTokens(await colorClosure(a.css, colorTokens, { targets: modern })) : {};
  const { code, warnings } = await bundleFrom(PUBLIC_ENTRY, a.css, { targets: modern, minify: false, visitor: { ...stripHeld(a.blocks ? new Set([...p.heldClasses, ...[...a.classes].filter((c) => !a.blocks.includes(blockOf(c)))]) : p.heldClasses), ...art, ...only } });
  for (const w of warnings) if (!/scroll-(marker|button)/.test(w.message)) console.warn(`warn ${a.name}: ${w.message}`);
  // An area whose public rules were all stripped (audio keeps only held classes) gets no sheet.
  if (!code.toString().replace(/\/\*[\s\S]*?\*\//g, "").replace(/@layer[^{;]*;/g, "").replace(/@layer[^{;]*\{\s*\}/g, "").trim()) { a.empty = true; continue; }
  writeFileSync(out, code);
  const edgeHere = [...edgeClasses].some((c) => a.classes.has(c));
  sizes[a.name] = edgeHere ? appendEdge(out, edgeEntry, modern, false, { ...stripHeld(new Set([...p.heldClasses, ...[...edgeClasses].filter((c) => !a.classes.has(c))])), ...art }) : code.length;
}
// Optional icon set, shipped as its own stylesheet.
sizes["icons.css"] = build(join(src, "icons/icons.css"), join(dist, "icons.css"), modern, true);
writeFileSync(join(dist, "icons.json"), readFileSync(join(src, "icons/icons.json")));
// Integration sheets (src/integrations, e.g. the reveal.js adapter, loaded after firehorse.css): every one in the
// full build; at dist/ only when a live family uses the classes it styles (builds.mjs). reveal.css styles fh-canvas
// slides (Media, held), so it is dist/full/reveal.css only.
for (const i of p.integrations) {
  sizes[`full/${i.name}`] = build(i.file, join(full, i.name), modern, true);
  if (!i.out) sizes[i.name] = build(i.file, join(dist, i.name), modern, true);
}
// Art the components point at by default (e.g. the auth panel's etched contours).
mkdirSync(join(dist, "art"), { recursive: true });
// The full build's sheets point at the same art by a relative url(), so it sits beside them too.
mkdirSync(join(dist, "full", "art"), { recursive: true });
for (const f of readdirSync(join(src, "art"))) for (const d of ["art", "full/art"]) writeFileSync(join(dist, d, f), readFileSync(join(src, "art", f)));
for (const f of readdirSync(join(src, "themes"))) {
  if (!f.endsWith(".css") || f.startsWith("_")) continue;
  sizes[`themes/${f}`] = build(join(src, "themes", f), join(dist, "themes", f), modern, false);
}
// Every JSON-defined theme in one sheet, for sites that offer a theme select.
const manifest = JSON.parse(readFileSync(join(dist, "themes.json"), "utf8"));
const allThemes = manifest.themes.map((t) => readFileSync(join(dist, "themes", `${t.name}.css`), "utf8")).join("\n");
writeFileSync(join(dist, "themes.css"), allThemes);
sizes["themes.css"] = allThemes.length;

// —— Optional JavaScript modules (enhancer, datatable, …) ——
for (const f of readdirSync(join(src, "js"))) {
  if (f.endsWith(".js")) {
    const js = readFileSync(join(src, "js", f), "utf8");
    writeFileSync(join(dist, f), js);
    sizes[f] = js.length;
  } else if (f.endsWith(".d.ts")) {
    // Ship TypeScript types next to the JS (e.g. datatable.d.ts).
    writeFileSync(join(dist, f), readFileSync(join(src, "js", f), "utf8"));
    sizes[f] = statSync(join(src, "js", f)).size;
  }
}
// Every module without hand-written types gets them from its code and JSDoc (TypeScript), so every JS export is typed.
{
  const { declareJs } = await import("./declare-js.mjs");
  const untyped = readdirSync(join(src, "js")).filter((f) => f.endsWith(".js") && !readdirSync(join(src, "js")).includes(f.replace(/\.js$/, ".d.ts")));
  for (const d of declareJs(untyped.map((f) => join(dist, f)))) sizes[basename(d)] = statSync(d).size;
  // The two package entry points that are not in src/js: firehorse/email and firehorse/tokens-dtcg. Their types go to
  // dist/types/<name>/ with the modules they import, and package.json names them as each entry's types.
  rmSync(join(dist, "types"), { recursive: true, force: true });
  declareJs([join(src, "email/email.js")], join(dist, "types/email"));
  declareJs([join(root, "scripts/tokens-dtcg.mjs")], join(dist, "types/tokens-dtcg"));
}

// —— Tokens: W3C Design Tokens format 2025.10 (tokens.json + tokens.resolver.json), and the flat map by CSS variable ——
writeFileSync(join(dist, "tokens.json"), `${JSON.stringify(doc, null, 2)}\n`);
writeFileSync(join(dist, "tokens.resolver.json"), `${JSON.stringify(resolver, null, 2)}\n`);
writeFileSync(join(dist, "tokens.d.ts"),
  `/** Firehorse ${pkg.version} — CSS custom property names. Generated. tokens.json is the same set in the W3C Design Tokens format (2025.10). */\nexport type FirehorseToken =\n${Object.keys(tokens).map((t) => `  | "${t}"`).join("\n")};\n\nexport type Token = FirehorseToken;\n\n/** $value is the CSS value (null when only a lever preset sets it); $type is the format type, null when the format has no shape for the value; path is the token's place in tokens.json. */\nexport declare const tokens: Record<FirehorseToken, { $value: string | null; $type: string | null; tier: string; group: string; path: string }>;\n`);
writeFileSync(join(dist, "tokens.js"), `export const tokens = ${JSON.stringify(tokens, null, 2)};\n`);

console.log(`Firehorse ${pkg.version}`);
console.log(`  public build: ${p.kept.length}/${p.files.length} source files, ${p.heldClasses.size} held classes, ${stripped.stats.rules} rules and ${stripped.stats.selectors} selectors stripped`);
for (const f of p.left) console.log(`    left out ${f.path} (${f.out})`);
for (const i of p.integrations.filter((i) => i.out)) console.log(`    full build only: ${i.path} (${i.out})`);
for (const [k, v] of Object.entries(sizes)) console.log(`  dist/${k.padEnd(28)} ${(v / 1024).toFixed(1)} KB`);
console.log(`  dist/tokens.json                ${report.tokens} tokens (${Object.entries(report.byTier).map(([k, v]) => `${v} ${k}`).join(", ")}): ${report.aliases} aliases, ${report.untyped} with no format type (${report.assets} assets)`);
console.log(`  dist/tokens.resolver.json       ${report.modifiers} modifiers (scheme, density and ${report.modifiers - 2} levers), ${report.leverContexts} lever contexts`);
