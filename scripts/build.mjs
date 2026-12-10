// Firehorse build: bundle + minify CSS, emit token manifest.
// Zero config: `node scripts/build.mjs`
import { bundle, browserslistToTargets } from "lightningcss";
import browserslist from "browserslist";
import { mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// RIIG rules come from Helm: refresh site/riig-rules.json first (keeps the committed export when Helm is unreachable).
execFileSync(process.execPath, [join(root, "scripts/export-riig.mjs")], { stdio: "inherit" });
// Each piece's level comes from Helm (thread 11, idea 354): write it into schema/composition.json before the Index reads it.
execFileSync(process.execPath, [join(root, "scripts/export-composition.mjs")], { stdio: "inherit" });
// Books the RIIG cites, from the library (site/data/books.json), for the book pages under /references/books/.
execFileSync(process.execPath, [join(root, "scripts/export-books.mjs")], { stdio: "inherit" });
// Dependency gate: only approved packages, and src imports nothing from outside Firehorse.
execFileSync(process.execPath, [join(root, "scripts/check-deps.mjs")], { stdio: "inherit" });
// Edge gate: syntax Turbopack can't parse (scroll-state(), ::scroll-marker, :stuck) stays in src/edge/.
execFileSync(process.execPath, [join(root, "scripts/check-edge.mjs")], { stdio: "inherit" });
// Build gates from Helm: refresh site/gates.json now; they are checked once the Index is written (below).
execFileSync(process.execPath, [join(root, "scripts/export-gates.mjs")], { stdio: "inherit" });
// Every public unit's states (ST2): the States section of each unit page and the states the agent docs list.
execFileSync(process.execPath, [join(root, "scripts/export-states.mjs")], { stdio: "inherit" });
// Every public unit's page data (ST3): the rest of the unit page template's ten sections, and the rules' examples.
execFileSync(process.execPath, [join(root, "scripts/export-unit-pages.mjs")], { stdio: "inherit" });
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
// The component areas beside the Index (C6e): rules, states, composition, tagged versions, facets and Pro of every live
// unit, for the public reads at the edge (keeps the committed dist/areas.json when Helm or the server build is absent).
execFileSync(process.execPath, [join(root, "scripts/export-areas.mjs")], { stdio: "inherit" });
// Build gates: every live page resolves to a template (by depth in the level tree, else by page type; the family
// pages come from the Index just written), every page on disk is in Helm, every live family has a semantic type.
execFileSync(process.execPath, [join(root, "scripts/check-gates.mjs")], { stdio: "inherit" });
const { plan, publicEntry, stripHeld, rebaseArt, bundleFrom, PUBLIC_ENTRY } = await import("./builds.mjs");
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

// —— Tokens: W3C Design Tokens format 2025.10 (tokens.json + tokens.resolver.json), and the flat map by CSS variable ——
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const { buildDtcg } = await import("./tokens-dtcg.mjs");
const { doc, resolver, flat: tokens, report } = buildDtcg(root, pkg.version);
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
