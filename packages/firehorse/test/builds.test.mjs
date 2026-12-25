// Two builds (relay L2): the public CSS and package hold public families only, the full build is everything.
// Reads what npm run build wrote (and the site release.test.mjs built), stages the public package the way
// pack-site.mjs does and lists it with npm pack --dry-run. No browser. Run: node test/builds.test.mjs   (part of npm test)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { plan, classesIn, markupClasses, heldPackagePath, areaSheets, AREAS } from "../tools/builds.mjs";
import { stage } from "../tools/pack-site.mjs";
import { copiedFiles } from "../tools/stage-tools.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };
const read = (f) => readFileSync(join(root, f), "utf8");
const sha = (f) => createHash("sha256").update(readFileSync(join(root, f))).digest("hex");

// The full build is what dist/firehorse.css was before the split (base 633c585), plus the fh-tpl dialog fix and
// the record parts of relay L8a (stage section, expandable record rows, warning row state), plus the
// a.fh-sidenav__item rule of SHL-1.2 (relay SB1, 1.1.1), plus the token specimens of M1 (token-specimens.css), the sidecar resize handle (G2), W3 merged with DR1–DR4 (file variants drawn by renderValue), the Icon cube (CUB-1.5, sidebar and metric tiles), the Motion demo parts (G4), the quieter sidecar heads (G3), the Tiles family (TIL, tiles.css), its option tiles (TIL-3.1 to TIL-3.3, new look), the tile panel (MEG-3.1, new look), the tile menu (DRP-2.1, new look), the announcement banner (EMP-1.3, new look), the colour menu (THS-2.1, new look), the colour option tile (TIL-3.4, new look), the nav links (NAV-2.1, new look), the round icon buttons (BTN-4, new look), the etched pill (BTN-5.1, new look, with the --fh-icon-arrow-up token) and the design language fixes (DL2), and Segment switch moved to Forms with its Toggle group (SEG-2.1 rolling toggle, SEG-2.2 mode toggle, which the dictation switch now shares, and SEG-2.3 its icons; SEG-1.2 at the switch size with --lg; one family text size), and the masthead (MST, out of admin, with the MST-2.1 lockup) and Word rotator trimmed to its walk (WRT-1.1, WRT-1.2), and Segment switch on one set of measures, and the scroll cue (ACT-3.1, with the --fh-icon-arrow-down and --fh-weight-black tokens), and Action & link on one set of measures (the quiet link on the text link's recipe), and Backdrop out of admin with the BKD-2.1 frost line. Tiles family values (TIL, one set of --fh-tile-* values, fh-tiles--lg and --sm, uniform-values pass). Mega panel family values (MEG, the Tile panel as the model for Default and Headed). The Status chip (SCR) learns the semantic types' status words for the data display contract tone map (W1). Dropdown menu family values (DRP, the frost frame for every menu, DRP-1.2 Inset). The Tile menu closes each tile section on a soft rule. The context menu (DRP-3.1) and submenus. The sidebar build (relay/sb-firehorse-2: SBR, React Sidebar, BKD Blueprint) joined into the design-language branch. The Sidebar floats with no etched edge; its scrollbar fades. The tone ramp for ordinal option sets (data-ramp 1 to 4 in utilities/tone.css, data display contract W2b). Button family values (BTN, --lg the one step, Large and Large toned added, --sm retired; inner divisions on the family gap). Navigation family values (NAV, one set of --fh-nav-* values across nav links, search, stepper, pagination and sidenav; the new-look nav link is the base; Toned and Large added; the sidenav child fixed; the family frame between nav links). The surfaces on the data display contract (W3): the Rich menu (DRP-4.1) and the walk tokens, the column display menu, the datatable cells on Values with the records table folded in (DTB-2), the table fields mode, the Record table (TBL-3, with KVL, RVW and the description list moved in), metric tiles on the metric context, Avatar and reference (VAL-3.12), and fh-status moved to the Status chip. A select's open list is the Menu (customizable select on the menu's values, relay fh-select-menu). Entity values fit their slot (VAL-3, the avatar chip). Eyebrow pill family values (EYE, the Segment recipe and the new look, --lg the one step, Large and Large toned added, --sm retired), the Masthead family values (MST, new look, --fh-type-display-1), the shadow preset (data-fh-shadow, hint by default). Then the Backdrop family values pass (BKD: --fh-backdrop-* knobs, wash and blueprint tokens, --fh-blur-backdrop, --fh-blur-frost, --fh-opacity-faint), and Word rotator's (WRT: type and scale knobs retired, --fh-duration-roll and -dwell). The Timetable section's day mark (STT-1.3, fh-panel-section__day, RS1). The Timetable table stacks by data-label under 36rem (the fh-table reflow rule reaches STT) and the Segment mode toggle scrolls inside itself (RS1 dispatch 2). The Text fold (FOL, fold.css, RS1b). Commerce cut to Invoice (PRD, PDP, CKO, EXP, CCH, PAY, CRT, SUM, CNF, PRC removed; INV published). Wave 3: Fields (FLD at control height through --fh-field-height), Chips (CHP one chip size, parts fit, chip cards new look) and App shell (SHL bar at 46px, env band on tokens, no layout transitions). Wave 4: Stacking deck cut to one prototype (DEK-1.1, tile look) and Story card cut to one core card with six variants (STY). Liquid glass (LQG) removed. Wave 5: typography roles (prose rhythm as --fh-prose-* knobs in em), Upload, range, tags, sheet (UPL: range focus ring, compact dropzone at field height) and Audio player (PLY tokens). Wave 6 (language only, 43 families). Wave 7 (ENV, CUB, AUT family values; the spectrum tokens). Wave 8 (SLD slide pieces on the canvas tiers, AVT family values; the halo is a breathing ring, the spread snaps open). Wave 9 (EYE, MST, CHP/SCR language; the status tokens). Wave 10 (SPD, FBK, ENT language; --fh-z-deep). Wave 11 (SCD name on h3, shadcn charts on the spectrum, window dots on the semantic colours). Wave 12 (REC title on h2, TRK and MOT language). Wave 13 (TIR new-look cards with Icon cube heads; MET, CHO language). Wave 14 (DCK, TST quote h3, BAL, TAG, MEG, overlay nav on hero; the pass's last wave). Pricing tiers reimagined on the Tile panel (TIR foot cells, tile heads). Hidden raw values, cheap ones (token fallbacks, guides, border tokens). The Image stack (IMS, image-stack.css: stack, float-over fan, viewer). The Image field (IMF, image-field.css, PE1). The Crumb trail (MST-5, MST-4.4, crumb-trail.css, HC1; two levels, cube marks, chevrons on hover). The Account menu (PRF-2, profile-picker.css, HC4; frost with one etched edge, identity row, sidebar-recipe rows, sub-panels). The target floor (TGT, --fh-target-floor, G10) and the Now section (PRF-2.7 to PRF-2.9, G11). Checkbox and radio drawn at the target floor (Gate V1). AccountRow choice rows (HC3 verify). The Now panel facts at the rows' inset. The Code, Document and Tree sections (SCO kind-code.css, SDO kind-document.css, STR kind-tree.css; G1 to G3). The Gallery, Matrix and Chart sections (SGA kind-gallery.css with its IMS-2.1 opener in image-stack.js, SMX kind-matrix.css, SCV kind-chart.css; G4 to G6). The Place value (VAL-12 in values.css, G7) and the Diff section (SDF kind-diff.css, G9). FC3: the List row (LST-1, list-row.css), the meta role (fh-meta), the Chip cards list (CHP-3.5), the Choice row (CHO-1, choice-row.css) and the text-light, note and glass tokens; the Tree table (DTB-2.5, records.css) and the Split bar (VAL-5.6, values.css); the Tree table's columns sized to content (DTB-2.5, records.css). Toast body, description and action, and a neutral edge (DLG, relay fh-f1-toast); reduced motion does not translate. The Firehorse data tables relay: the Display menu (DRP-4.2, menu.css) as the column display menu, the Table surface (TBL-5, table-surface.css: seven levels, filter band, pin handle, one shared gray) and the record table's last row without a rule. Wave 2 of the Firehorse data tables relay: the figure sizes (VAL-4.9 to 4.13, VAL-6.8 to 6.12), the title and line displays (VAL-11.17 to 11.20) and the address pill (VAL-9.9, 9.10) in values.css. Wave 2 of the Firehorse data tables relay: collapsible records, card options, group headers, frozen rows and the tree, timeline, gallery, board and matrix levels (TBL-5.8 to 5.12) in table-surface.css. The record table's rows run edge to edge in a sidecar, with a compact display menu (record-table.css). The size scale: tokens/size.css, and every container query snapped to a width tier (30, 48, 64, 80rem). The hamburger rebuilt on the size scale (BRG-1.1 to 3.2, hamburger.css). The field frame (field-frame.css): the soft etch ring and the field ground as theme settings; fields on the control rail. Button rebuilt on the size scale Menus as rows Tile menu ask row Action label weight Menu glyph Kbd keys Section labels Avatar on the scale Avatar lines Tokens page Tokens and avatar Avatar explicit Avatar count Title weight lede and intro space scale renamed to steps 1 to 14 type system: ladder, roles, heading group vivid tones: ink and fill vivid tones and swatch cards Badge on the size scale (BDG: label, count, dot, key; fh-dot and fh-kbd retired) Badge: the shared box sits under each variant (label edge, count tint) density moves the space between (gap and inset tokens on the density weights; the old density retired) recorded: size inside a part, density between parts (industry standard) Cube on the size scale (value and icon cube, three looks; fh-sidebar__cube retired) Field on the size scale (the controls; quiet on the control; the Required chip in the badge look) fields have no background; data-fh-field-bg sets a ground Handle (HDL: grip and resize; the sidecar, data table and table surface draw it) Indicator (IND: spinner, skeleton, progress, meter, ring on the size scale) Indicator: a toned spinner takes its tone Link on the size scale (action and cue on data-fh-size; hover never the accent) Link: the scroll cue wraps as running text Media (MED): the thumbnail on the inline rail Node (NOD): the timeline dot on the inline rail Rail (RAL): the line between nodes; timelines draw Node and Rail Segment switch (SEG): one stylesheet on the control rail Stamp (STM): a time or date in mono; timelines and chat draw it Stamp (STM): a time or date in mono; timelines and chat draw it Stat (STS) Upload (UPD); range to Field Stat wraps its change labelled field FLD-1 dictation FLD-2 range field FLD-7 progress field FLD-8 cube cards CUB-2 labelled field wraps its end item cube card wraps its change Action rail (ACR) Entry (TML-3) Head (HGR-2) Meta line (MLN) Frame fixes (ACR, TML-3, HGR-2, MLN) Frame fixes 2 (ACR lead badge) Notice (EMP-2) Option (OPT) Row (LST-1) Table components (TBL-6) Facts list (CUB-3) Frame fixes 3 (OPT note wraps, select box primary, facts walk) Exploded view (XPL) XPL pill room XPL pitch 8rem Fireharchy and RIIG (d10613324: fh-stack and fh-cluster renamed fh-vcluster and fh-hcluster; the art url()s rebased from source by the build) On-tone text on the tone fill (fh-play--solid, the table surface's tone head and done bar paint --fh-tone-fill, relay fireharchy-index) Field hover, focus-visible and pressed (FLD label follows its control, ST2) The ruled section after a composed page shell starts one section gap below it (frame.css, LP1 round 2) The edge-only rules in their own block (8c5886d03: scroll-state and ::scroll-marker moved to src/edge/ and appended by the build, --fh-edge-markers set, the never-matching :stuck selector dropped) Plus the docs site templates TPL-1.8 to 1.14 (templates.css).
// Recorded on Thu, Dec 10, 2026: Timelines (TML-1, TML-2.2) moved in from Firehorse Pro; the booking calendar (CAL-3) moved out to Pro.
// Recorded on Fri, Dec 25, 2026: the calendar pickers (CAL-1, CAL-2.1) and the booking calendar (CAL-3) moved in from Firehorse Pro.
const BASE_FULL = "173e8298604fa59bbc374b8cdac45af22fa3d4fbedc300bfd4f8d89141ce44b3";
expect(sha("dist/full/firehorse.css") === BASE_FULL, "dist/full/firehorse.css differs from the recorded full build (633c585 dist/firehorse.css plus the fh-tpl dialog fix and the L8a record parts); a source change to a held or live family means recording the new hash here");
for (const f of ["firehorse.min.css", "firehorse.compat.min.css", "admin.css", "admin.min.css", "index.json"]) expect(existsSync(join(root, "dist/full", f)), `missing dist/full/${f}`);

// No held class is a selector in any public sheet: every dist/*.css the public package ships (staged below) and
// every dist/*.css the build writes that the package does not leave out. No exception.
const p = plan();
const leaks = (where, css) => {
  const leaked = classesIn(css).filter((c) => p.heldClasses.has(c));
  expect(!leaked.length, `${where}: ${leaked.length} held class(es) as selectors: ${leaked.slice(0, 8).join(" ")}`);
};
for (const f of readdirSync(join(root, "dist")).filter((f) => f.endsWith(".css") && !heldPackagePath(`dist/${f}`, p))) leaks(`dist/${f}`, read(`dist/${f}`));
// Integration sheets: each one in the full build; a held one (reveal.css: fh-canvas, Media) nowhere public.
for (const i of p.integrations) {
  expect(existsSync(join(root, "dist/full", i.name)), `missing dist/full/${i.name}`);
  if (i.out) expect(heldPackagePath(`dist/${i.name}`, p) && heldPackagePath(i.path, p), `${i.name} is held but the public package keeps it`);
}
expect(p.integrations.some((i) => i.name === "reveal.css" && i.out), "reveal.css should be in the full build only (Media is held)");

// Every class in the markup of a public family, group or variant that the full CSS defines, the public CSS defines.
const fullClasses = new Set(classesIn(read("dist/full/firehorse.css")));
const pubClasses = new Set(classesIn(read("dist/firehorse.css")));
const index = JSON.parse(read("dist/index.json"));
let checked = 0;
for (const f of index.families) for (const x of [f, ...f.groups, ...f.variants]) for (const c of markupClasses(x.markup)) {
  if (!fullClasses.has(c)) continue;
  checked++;
  expect(pubClasses.has(c), `${x.id}: ${c} is in the full CSS but not the public CSS`);
}
for (const [min, full] of [["dist/firehorse.min.css", "dist/full/firehorse.min.css"], ["dist/firehorse.compat.min.css", "dist/full/firehorse.compat.min.css"]])
  expect(read(min).length < read(full).length, `${min} is not smaller than ${full}`);

// Area sheets (tokens.css, colors.css, typography.css, layout.css, components/forms.css, …): each one is built,
// opens with the entry's full @layer order (so the sheets load in any order), is exported by name and holds no
// held class (the dist/*.css check above, and the tarball check below for dist/components/). colors.css holds
// every color token and only custom properties, and every variable it reads that a token sheet defines.
const layers = read("src/firehorse.css").match(/^@layer [^{;]+;$/m)[0];
const pkgExports = JSON.parse(read("package.json")).exports;
const areas = areaSheets(p);
expect(AREAS.every((a) => areas.some((x) => x.name === a.name)), `an area has no public file: ${AREAS.filter((a) => !areas.some((x) => x.name === a.name)).map((a) => a.name).join(" ")}`);
for (const a of areas) {
  const f = `dist/${a.name}`;
  if (!existsSync(join(root, f))) { expect(a.name.startsWith("components/"), `missing ${f}`); continue; }
  const css = read(f);
  const order = [...new Set([...css.matchAll(/@layer ([\w.]+(?:, [\w.]+)*)\s*[;{]/g)].flatMap((m) => m[1].split(", ")))];
  expect(order.join(", ") === layers.replace(/^@layer |;$/g, ""), `${f} does not open with the @layer order of src/firehorse.css`);
  expect(pkgExports[`./${a.name}`] === `./${f}` || (a.name.startsWith("components/") && pkgExports["./components/*"] === "./dist/components/*"), `${f} has no export`);
  if (a.name.includes("/")) leaks(f, css);
  for (const m of css.matchAll(/url\(["']?(?!data:|https?:|#)([^"')]+)["']?\)/g)) expect(existsSync(join(root, dirname(f), m[1])), `${f}: url(${m[1]}) does not exist`);
}
for (const a of areas.filter((a) => a.blocks && existsSync(join(root, "dist", a.name)))) {
  const other = classesIn(read(`dist/${a.name}`)).filter((c) => !a.blocks.includes(c.replace(/(__|--).*$/, "")));
  expect(!other.length, `dist/${a.name} styles classes outside ${a.blocks.join(" ")}: ${other.slice(0, 8).join(" ")}`);
  expect(a.blocks.every((b) => classesIn(read(`dist/${a.name}`)).includes(b)), `dist/${a.name} leaves out one of ${a.blocks.join(" ")}`);
}
const { tokens: tokenData } = await import(join(root, "dist/tokens.js"));
const colors = read("dist/colors.css"), tokenCss = read("dist/tokens.css");
const definedIn = (css) => new Set([...css.matchAll(/(--fh-[\w-]+)\s*:/g)].map((m) => m[1]));
const colorDefs = definedIn(colors), tokenDefs = definedIn(tokenCss);
const missingColors = Object.entries(tokenData).filter(([k, t]) => t.$type === "color" && tokenDefs.has(k) && !colorDefs.has(k)).map(([k]) => k);
expect(!missingColors.length, `dist/colors.css leaves out color tokens: ${missingColors.slice(0, 8).join(" ")}`);
const unread = [...new Set([...colors.matchAll(/var\((--fh-[\w-]+)/g)].map((m) => m[1]))].filter((v) => tokenDefs.has(v) && !colorDefs.has(v));
expect(!unread.length, `dist/colors.css reads variables it does not define: ${unread.slice(0, 8).join(" ")}`);
const notTokens = [...colors.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/^\s*([a-z][a-z-]*)\s*:/gm)].map((m) => m[1]).filter((n) => !["color-scheme", "syntax", "inherits", "initial-value"].includes(n));
expect(!notTokens.length, `dist/colors.css sets properties other than tokens: ${[...new Set(notTokens)].join(" ")}`);
expect(colorDefs.size < tokenDefs.size, "dist/colors.css is not smaller than dist/tokens.css");

// The tarball: the staged public package, listed by npm pack --dry-run.
const dir = join(root, "../../apps/site/dist/.builds-test-stage");
const pkg = stage(dir);
const packed = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
// npm 11 prints an array of results, later npm one object keyed by package name.
const { files } = Array.isArray(packed) ? packed[0] : Object.values(packed)[0];
const listed = files.map((f) => f.path);
for (const f of listed) {
  expect(!f.startsWith("dist/full/"), `tarball has ${f}`);
  expect(!/(^|\/)admin(\.min)?\.css$/.test(f) && !f.startsWith("src/admin/"), `tarball has admin CSS: ${f}`);
  expect(!heldPackagePath(f, p), `tarball has held source ${f}`);
}
for (const f of p.left) expect(!listed.includes(f.path), `tarball has held source ${f.path}`);
expect(!listed.some((f) => f.startsWith("templates/")), `tarball has templates/: ${listed.filter((f) => f.startsWith("templates/")).join(" ")}`);
expect(JSON.parse(read("package.json")).files.includes("templates") && existsSync(join(root, "templates/media.html")), "the full package (git installs) should keep templates/");
// The built sheets the tarball ships (src/ is source: a kept file can still name a class stripped at bundle time).
for (const f of listed.filter((f) => /^dist\/.+\.css$/.test(f))) leaks(`tarball ${f}`, readFileSync(join(dir, f), "utf8"));
for (const i of p.integrations.filter((i) => i.out)) expect(!listed.includes(`dist/${i.name}`) && !listed.includes(i.path), `tarball has held integration ${i.name}`);
expect(listed.includes("dist/firehorse.css") && listed.includes("dist/index.json"), "tarball has no dist/firehorse.css or dist/index.json");
expect(sha("dist/firehorse.css") === createHash("sha256").update(readFileSync(join(dir, "dist/firehorse.css"))).digest("hex"), "tarball dist/firehorse.css is not the public build");
const keys = Object.keys(pkg.exports);
expect(!keys.some((k) => /^\.\/(full|admin)/.test(k)), `tarball package.json exports ${keys.filter((k) => /^\.\/(full|admin)/.test(k)).join(" ")}`);

// Every exports target exists, in the repo (git installs) and in the tarball.
const targets = (exports) => Object.entries(exports).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : Object.values(v).map((t) => [k, t])));
const exists = (base, t) => existsSync(join(base, t.includes("*") ? dirname(t) : t));
for (const [k, t] of targets(JSON.parse(read("package.json")).exports)) expect(exists(root, t), `export ${k}: ${t} does not exist`);
// Every relative url() in a built sheet points at a file beside it (Helm failed to compile when the full
// build's sheets named art/etch-contours.svg and dist/full/art did not exist).
for (const sheet of ["dist/firehorse.css", "dist/full/firehorse.css", "dist/full/admin.css"]) for (const m of read(sheet).matchAll(/url\(["']?(?!data:|https?:|#)([^"')]+)["']?\)/g)) expect(exists(root, sheet.replace(/[^/]+$/, "") + m[1]), `${sheet}: url(${m[1]}) does not exist`);
// The same for the source sheets the development export condition serves (Helm and rascode.dev in dev): each
// url() resolves from the file that holds it, through the @import graph (rascode.localhost 500ed when
// src/components/forms/auth.css named art/etch-contours.svg, which exists only beside the built sheets).
const devSheets = targets(JSON.parse(read("package.json")).exports).filter(([k, t]) => /\.css$/.test(t) && JSON.parse(read("package.json")).exports[k]?.development === t);
const seen = new Set();
const devUrls = (file) => {
  if (seen.has(file) || !existsSync(join(root, file))) return;
  seen.add(file);
  const css = read(file).replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of css.matchAll(/@import\s+(?:url\()?["']([^"']+)["']/g)) if (!/^(https?:|data:)/.test(m[1])) devUrls(join(dirname(file), m[1]));
  for (const m of css.replace(/@import[^;]+;/g, "").matchAll(/url\(["']?(?!data:|https?:|#)([^"')]+)["']?\)/g)) expect(exists(root, join(dirname(file), m[1])), `${file} (development): url(${m[1]}) does not exist`);
};
for (const [, t] of devSheets) devUrls(t.replace(/^\.\//, ""));
expect(seen.has("src/components/forms/auth.css") && seen.has("src/components/content/backdrop.css"), "the development url() check did not reach auth.css and backdrop.css");
for (const [k, t] of targets(pkg.exports)) expect(t.includes("*") ? exists(dir, t) : listed.includes(t.replace(/^\.\//, "")), `tarball export ${k}: ${t} is not in the tarball`);

// Match data (T7): the tarball has the public data/match-data.json and neither full export; it names no held family.
expect(listed.includes("data/match-data.json"), "tarball has no data/match-data.json");
for (const f of ["data/gates.json", "data/riig-rules.json"]) expect(!listed.includes(f), `tarball has ${f} (it names held families)`);
const matchText = existsSync(join(dir, "data/match-data.json")) ? readFileSync(join(dir, "data/match-data.json"), "utf8") : "";
const heldFamilies = JSON.parse(read("data/gates.json")).components.filter((c) => c.status !== "live");
const named = heldFamilies.filter((h) => new RegExp(`\\b${h.id}\\b`).test(matchText) || matchText.includes(`"${h.name}"`));
expect(!named.length, `tarball data/match-data.json names held families: ${named.map((h) => h.id).join(" ")}`);
// The tarball ships no command code: the commands are firehorse-cli and firehorse-mcp (test/packages.test.mjs).
expect(!pkg.bin, "the firehorse package.json names commands (bin); they ship in firehorse-cli and firehorse-mcp");
expect(!pkg.dependencies || !Object.keys(pkg.dependencies).length, `the firehorse package has dependencies: ${Object.keys(pkg.dependencies ?? {}).join(" ")}`);
for (const tool of ["../firehorse-cli", "../firehorse-mcp"]) for (const f of copiedFiles(JSON.parse(read(`${tool}/package.json`)))) expect(!listed.includes(f), `tarball has command code ${f}`);
rmSync(dir, { recursive: true, force: true });

// The public site (release.test.mjs builds it into ../../apps/site/dist) serves the public CSS and the chrome sheet.
const site = join(root, "../../apps/site/dist");
let served = 0;
if (existsSync(join(site, "firehorse.css"))) {
  expect(readFileSync(join(site, "firehorse.css"), "utf8") === read("dist/firehorse.css"), "../../apps/site/dist/firehorse.css is not the public build");
  expect(existsSync(join(site, "site-chrome.css")), "../../apps/site/dist has no site-chrome.css");
  for (const i of p.integrations.filter((i) => i.out)) expect(!existsSync(join(site, i.name)), `../../apps/site/dist serves held integration ${i.name}`);
  expect(!existsSync(join(site, "templates")), "../../apps/site/dist serves templates/ (full build only)");
  // The developer portal serves (../../apps/site/dist/src) and links only the source the public package keeps.
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  const srcDir = join(site, "src");
  const servedFiles = existsSync(srcDir) ? walk(srcDir).map((f) => relative(site, f)) : [];
  served = servedFiles.length;
  for (const f of servedFiles) expect(!heldPackagePath(f, p), `../../apps/site/dist serves left-out source ${f}`);
  for (const f of [...p.left, ...p.integrations.filter((i) => i.out)]) expect(!existsSync(join(site, f.path)), `../../apps/site/dist serves left-out source ${f.path}`);
  for (const f of walk(site).filter((f) => f.endsWith(".html"))) {
    for (const m of readFileSync(f, "utf8").matchAll(/\s(href|src|data-dev-src)="([^"#?]+)/g)) {
      const path = m[1] === "data-dev-src" ? `src/${m[2].replace(/^\/+/, "")}` : m[2].replace(/^(https:\/\/firehorse\.rascode\.dev)?\//, "");
      if (path.startsWith("src/") && heldPackagePath(path, p)) errors.push(`${relative(root, f)}: ${m[1]}="${m[2]}" points at left-out source`);
    }
  }
}

if (errors.length) { console.error(`✗ builds: ${errors.length} problem(s)\n  ` + errors.slice(0, 60).join("\n  ")); process.exit(1); }
const kb = (f) => (readFileSync(join(root, f)).length / 1024).toFixed(1);
console.log(`✓ builds: full build matches the base; public CSS ${kb("dist/firehorse.min.css")} KB min (full ${kb("dist/full/firehorse.min.css")} KB), ${p.heldClasses.size} held classes in no public sheet, ${checked} public markup classes defined, ${p.left.length} source files left out, full build only: ${p.integrations.filter((i) => i.out).map((i) => i.name).join(" ") || "none"}; tarball ${listed.length} files, no full build, admin, held integration or held source; ${areas.filter((a) => existsSync(join(root, "dist", a.name))).length} area sheets; every export exists; match-data.json ${(matchText.length / 1024).toFixed(1)} KB names none of ${heldFamilies.length} held families and ranks DTB first by CLI and MCP; the portal serves ${served} source files, none left out`);
