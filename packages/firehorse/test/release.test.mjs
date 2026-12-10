// Release manifest (release.json): the public build shows live items only, --all still builds everything.
// Builds the site twice (no browser): --all into ../../apps/site/dist/.release-all, then the public site into ../../apps/site/dist
// (which clears the first). Run: node test/release.test.mjs   (part of npm test)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { pages, indexSources } from "../scripts/pages.mjs";
import { isPublic, pageStatus, familiesIn, liveFieldTypes, heldPagePaths } from "../scripts/release.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "../../apps/site/dist");
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };
const run = (script, args = [], env = {}) => execFileSync(process.execPath, [join(root, script), ...args], { cwd: root, env: { ...process.env, ...env, FH_RELEASE: "" }, stdio: ["ignore", "ignore", "inherit"] });
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

const list = pages();
// The Index reads the Index-only sources too (../../apps/site/src/index-sources): their families are in it, on no published page.
const families = [...new Set([...list, ...indexSources()].flatMap((p) => familiesIn(p.main)))];
const held = families.filter((id) => !isPublic(id));
const publicFams = families.filter(isPublic);
const heldPages = heldPagePaths(list);
const fileOf = (dir, path) => join(dir, path.endsWith(".html") ? path.slice(1) : path.replace(/^\//, "") + "index.html");

// --all: every page builds.
for (const s of ["scripts/gen-index.mjs", "scripts/agent-docs.mjs", "scripts/patterns-docs.mjs"]) run(s);
const allOut = join(dist, ".release-all");
run("scripts/site.mjs", ["--all"], { FH_SITE_OUT: allOut });
for (const p of list) expect(existsSync(fileOf(allOut, p.path)), `--all: ${p.path} was not built`);
for (const path of heldPages.filter((x) => x.endsWith(".html"))) expect(existsSync(fileOf(allOut, path)), `--all: ${path} was not built`);
// Some built page shows a held demo, marked (the Actions page was the example until Cubes went live).
const marked = list.some((p) => existsSync(fileOf(allOut, p.path)) && /data-fh-release="(hold|draft)"/.test(readFileSync(fileOf(allOut, p.path), "utf8")));
expect(held.length === 0 || marked, "--all: held demos carry data-fh-release");

expect(existsSync(join(allOut, "audio")) && readdirSync(join(allOut, "audio")).some((f) => f.endsWith(".mp3")), "--all: ../../apps/site/src/audio/*.mp3 not copied");

// The public build.
run("scripts/site.mjs", ["--check"]);
// Audio is held: its demo tracks stay out of the public site (unless Helm sets /audio/ live).
if (pageStatus("/audio/", []) !== "live") expect(!existsSync(join(dist, "audio")), "public site serves ../../apps/site/src/audio (Audio is held)");
const files = walk(dist).filter((f) => f.endsWith(".html"));
const heldSet = new Set(held);
for (const f of files) {
  const html = readFileSync(f, "utf8"), rel = f.slice(root.length + 1);
  for (const m of html.matchAll(/data-fh-id="([A-Z]{3})(?:-[\d.]+)?"/g)) if (heldSet.has(m[1])) errors.push(`${rel}: held family ${m[1]} as data-fh-id`);
  for (const m of html.matchAll(/href="[^"]*#([A-Z]{3})(?:-[\d.]+)?"/g)) if (heldSet.has(m[1])) errors.push(`${rel}: link to held #${m[1]}`);
}
for (const path of heldPages) expect(!existsSync(fileOf(dist, path)), `held page ${path} is in ../../apps/site/dist`);

// The public Index holds exactly the public families.
const index = JSON.parse(readFileSync(join(root, "dist/index.json"), "utf8"));
const got = index.families.map((f) => f.id).sort().join(" "), want = [...publicFams].sort().join(" ");
expect(got === want, `dist/index.json families differ from the public set:\n    got  ${got}\n    want ${want}`);
expect(index.families.every((f) => f.variants.every((v) => isPublic(v.id))), "dist/index.json has a held variant");
const full = JSON.parse(readFileSync(join(root, "dist/full/index.json"), "utf8"));
expect(full.families.length === families.length && full.families.every((f) => f.status && f.tier), "dist/full/index.json lists every family with status and tier");

// Agent files and llms.txt name no held family or page.
const named = (text, id) => new RegExp(`(?:\`|## |### |#### |#)${id}(?:-[\\d.]+)?\\b`).test(text);
for (const file of ["agent/index.md", "agent/components.md", "agent/patterns.md"]) {
  const text = readFileSync(join(root, file), "utf8");
  for (const id of held) if (named(text, id)) errors.push(`${file} names held family ${id}`);
}
// agent/families/<id>.md: one file per public family and no other; together they list every public variant of
// the Index exactly once, as "### BTN-1.2 · Tone edge", no held ID, and no docs-site (site-*) class.
const famDir = join(root, "agent/families");
const famFiles = readdirSync(famDir).filter((n) => n.endsWith(".md"));
const wantFiles = new Set(index.families.map((f) => `${f.id.toLowerCase()}.md`));
for (const n of famFiles) if (!wantFiles.has(n)) errors.push(`agent/families/${n} is no public family`);
for (const n of wantFiles) if (!famFiles.includes(n)) errors.push(`agent/families/${n} is missing`);
const commented = [];
for (const n of famFiles) {
  const text = readFileSync(join(famDir, n), "utf8");
  for (const id of held) if (named(text, id)) errors.push(`agent/families/${n} names held family ${id}`);
  commented.push(...[...text.matchAll(/^### ([A-Z]{3}-\d+\.\d+) · /gm)].map((m) => m[1]));
  for (const m of text.matchAll(/\sclass="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c.startsWith("site-")) errors.push(`agent/families/${n} has the site class ${c}`);
}
for (const f of index.families) for (const v of f.variants) {
  const n = commented.filter((id) => id === v.id).length;
  if (n !== 1) errors.push(`agent/families lists ${v.id} ${n} times (want 1)`);
}
for (const id of commented) if (!isPublic(id)) errors.push(`agent/families lists held variant ${id}`);

// The description and lede of a live page in ../../apps/site/dist name no held family (names from the full Index and
// release.json). ALLOW: held family names that are also plain words in a sentence.
const ALLOW = new Set(["Guides", "Captions", "Values", "Sidebar"]);
const heldNames = new Map([...full.families.filter((f) => !isPublic(f.id)).map((f) => [f.name, f.id]),
  ...JSON.parse(readFileSync(join(root, "data/release.json"), "utf8")).components.filter((c) => c.name && !isPublic(c.id)).map((c) => [c.name, c.id])]);
const wordRe = (name) => { const l = name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); return new RegExp(`\\b(?:${l}|${l.endsWith("s") ? l.slice(0, -1) : l + "s"})\\b`, "i"); };
const plain = (s = "") => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
let copyChecked = 0;
for (const f of files) {
  const html = readFileSync(f, "utf8"), rel = f.slice(root.length + 1);
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (description == null) continue;
  const lede = html.match(/<p class="fh-subtitle-1">([\s\S]*?)<\/p>/)?.[1] ?? "";
  copyChecked++;
  for (const [name, id] of heldNames) {
    if (ALLOW.has(name)) continue;
    for (const [what, text] of [["description", description], ["lede", lede]]) if (wordRe(name).test(plain(text))) errors.push(`${rel}: ${what} names held family ${name} (${id})`);
  }
}
expect(copyChecked > 0, "no page in ../../apps/site/dist has a meta description");

const llms = readFileSync(join(dist, "llms.txt"), "utf8");
for (const path of heldPages) if (llms.includes(`https://firehorse.design${path}`)) errors.push(`llms.txt lists held page ${path}`);
for (const id of held) if (named(llms, id)) errors.push(`llms.txt names held family ${id}`);
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
for (const path of heldPages) if (sitemap.includes(`<loc>https://firehorse.design${path}</loc>`)) errors.push(`sitemap.xml lists held page ${path}`);

// Forms shows exactly the live field types (credential types live on the Pro Keys page, not here).
const forms = readFileSync(join(dist, "forms/index.html"), "utf8");
const shown = [...forms.matchAll(/data-fh-sample-type="([^"]+)"/g)].map((m) => m[1]);
const keyTypes = new Set(JSON.parse(readFileSync(join(root, "data/schema/semantic-types.json"), "utf8")).types.filter((t) => t.htmlInputType === "password" || /^vault:/.test(t.example ?? "")).map((t) => t.key));
const live = liveFieldTypes().filter((k) => !keyTypes.has(k));
expect(shown.slice().sort().join(" ") === live.slice().sort().join(" "), `Forms field types differ from the live set: ${shown.length} shown, ${live.length} live`);
expect(forms.includes(`publishes, ${live.length} in all`), `Forms field types text does not say ${live.length}`);
expect(!/data-fh-release=/.test(forms), "Forms (public) carries a release marker");

if (errors.length) { console.error(`✗ release: ${errors.length} problem(s)\n  ` + errors.slice(0, 60).join("\n  ")); process.exit(1); }
console.log(`✓ release: ${publicFams.length} public families, ${list.filter((p) => pageStatus(p.path, familiesIn(p.main)) === "live").length} live docs pages, ${live.length} live field types; ${held.length} held families and ${heldPages.length} held pages kept out of site/dist; --all builds all ${list.length} pages; agent/families lists all ${commented.length} public variants once; ${copyChecked} pages' description and lede name no held family (allowed as plain words: ${[...ALLOW].join(", ")})`);
