// Board "02 Segments · Unit page template · Chip" (idea #237): the unit page spec drawn on
// Segments › Chip. Reads the built unit JSON (site/dist/segments/chip/), so every count, rule,
// token and operation on the board is the live one. Writes two stacked boards,
// ../project/02-segments-chip-template.dc.html and -2.dc.html; with measured heights it also places them in canvas.json.
//   node packages/firehorse/design/level-pages/generators/chip-template.mjs [--heights=<h1>,<h2>]
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, "../../../../packages/firehorse/site/dist/segments/chip");
const readUnit = (p) => JSON.parse(readFileSync(path.join(dist, p), "utf8"));
const fam = readUnit("CHP.json");
const groups = [readUnit("kinds/CHP-1.json"), readUnit("parts/CHP-2.json"), readUnit("chip-cards/CHP-3.json")];
const API = "https://api.firehorse.design/v1/firehorse/components";

const LEVEL = { settings: "#38BDF8", segments: "#A78BFA", composites: "#2DD4BF", components: "#FBBF24", structures: "#FF5A1F", templates: "#A3E635" };
const TONE = { sky: "#38BDF8", violet: "#A78BFA", teal: "#2DD4BF", orange: "#FF5A1F", lime: "#A3E635", fuchsia: "#E879F9" };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const levelOf = (page) => {
  const top = page.split("/")[1];
  if (LEVEL[top]) return top;
  return top === "pro" || top === "data" || top === "commerce" ? "components" : "composites";
};

// ── pieces ────────────────────────────────────────────────────────────────
const SYMBOL = {
  code: '<path d="M8 8 4 12l4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
  bot: '<rect x="5" y="8" width="14" height="10" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M2 12v3M22 12v3"/>',
  tag: '<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="7.5" r="1"/>',
  grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  slot: '<rect x="4" y="6" width="16" height="12" rx="1" stroke-dasharray="3 3"/><path d="M8 12h8"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="1"/><path d="M15 9V4H4v11h5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  out: '<path d="M7 17 17 7M9 7h8v8"/>',
};
const cube = (sym, colour = "#A78BFA") =>
  `<span class="cube" style="--c:${colour}" aria-hidden="true"><svg viewBox="0 0 24 24">${SYMBOL[sym]}</svg></span>`;
const ico = (sym) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${SYMBOL[sym]}</svg>`;
// Every number in a heading sits in a cube.
const ncube = (n, colour = LEVEL.segments) => `<span class="ncube" style="--c:${colour}">${esc(n)}</span>`;
// A token is a self-contained code chip with its own copy button.
const tok = (t) => `<span class="tok"><code>${esc(t)}</code><button type="button" class="tok__copy" aria-label="Copy ${esc(t)}">${ico("copy")}</button></span>`;
// Renderings carry no token callouts (the tokens table defines them). A do or don't that turns on
// an attribute, not a token, names it in a plain caption under the specimen: no leader, no dot.
const noted = (specimen, note) => `<span class="nt">${specimen}<code class="nt__c">${esc(note)}</code></span>`;

let tabSeq = 0;
// The canvas drops whitespace-only text, so each code line is its own block and its spaces are
// non-breaking: a pane reads as the real file, one declaration a line, indents kept. A blank line
// would be whitespace-only too, and dropping it glued its neighbours together (":root" onto the
// comment), so a blank line becomes a top margin on the line after it.
const codeLines = (text) => text.split("\n").reduce((acc, l) => {
  if (!l.trim()) return { ...acc, gap: acc.html !== "" };
  return { html: `${acc.html}<span class="ln${acc.gap ? " ln--gap" : ""}">${esc(l).replace(/ /g, "&nbsp;")}</span>`, gap: false };
}, { html: "", gap: false }).html;
// CSS-only tabs: one radio per tab, :checked shows its panel. The bar ends in two coloured actions,
// Copy (sky) and Send to an agent (violet).
const code = (tabs, { label = "" } = {}) => {
  const id = `t${++tabSeq}`;
  const radios = tabs.map((t, i) => `<input type="radio" name="${id}" id="${id}-${i}"${i ? "" : " checked"}>`).join("");
  const heads = tabs.map((t, i) => `<label for="${id}-${i}">${esc(t.label)}</label>`).join("");
  const panes = tabs.map((t) => `<pre><code>${codeLines(t.code)}</code></pre>`).join("");
  return `<div class="code">${radios}<div class="code__bar"><span class="code__tabs">${heads}</span>${label ? `<span class="code__op">${esc(label)}</span>` : ""}<span class="code__act code__act--copy">${ico("copy")}COPY</span><span class="code__act code__act--agent">${ico("bot")}SEND TO AN AGENT</span></div><div class="code__panes">${panes}</div></div>`;
};
const op = (name) => fam.operations.find((o) => o.operation === name);
const callCode = (name, extra = "") => {
  const o = op(name);
  return code(
    [
      { label: "curl", code: `curl ${o.url}` },
      { label: "MCP", code: `${o.mcp_tool}({ id: "CHP"${extra} })` },
    ],
    { label: o.operation },
  );
};
const sectionCode = (key, name, extra) =>
  `<div class="sec__code" id="up-${key}-api"><div class="eyebrow">THE CODE · READ IT</div>${callCode(name, extra)}</div>`;

// Header chip: number cube, label, then the section's API and agent doors.
const headChip = (n, label, key, opName) => {
  const o = op(opName);
  return `<div class="hchip">${ncube(n)}<span class="hchip__t">CHP · ${esc(label.toUpperCase())}</span><span class="hchip__doors"><a href="#up-${key}-api" class="hchip__door" title="API · ${esc(o.operation)}" aria-label="API: ${esc(o.operation)}">${ico("code")}</a><a href="#up-${key}-api" class="hchip__door hchip__door--agent" title="Agent · ${esc(o.mcp_tool)}" aria-label="Agent tool: ${esc(o.mcp_tool)}">${ico("bot")}</a></span></div>`;
};
const section = (n, key, title, lede, body, opName, extra) =>
  `<section class="sec" id="sec-${key}"><div class="sec__head">${headChip(n, title, key, opName)}<h2>${esc(title)}</h2>${lede ? `<p class="lede">${lede}</p>` : ""}</div>${body}${opName ? sectionCode(key, opName, extra) : ""}</section>`;

const empty = (sym, title, text, anchor) =>
  `<div class="empty" data-fh="EMP-2.1">${cube(sym, "#8A8A8A")}<div><div class="empty__title">${esc(title)}</div><div class="empty__text">${esc(text)}</div></div><a class="pill" href="#${anchor}">SEE ITS CODE <span aria-hidden="true">↓</span></a></div>`;

// Card (02 Segments › Details › Cards, thinned): stage, name and ID, key-value rows.
const card = (stage, name, id, rows, { tag = "a" } = {}) =>
  `<${tag} class="card"${tag === "a" ? ' href="#"' : ""}><div class="card__stage">${stage}</div><div class="card__body"><div class="card__h"><b>${esc(name)}</b><span>${esc(id)}</span></div>${rows.map(([k, v]) => `<div class="kv"><span>${k}</span><span>${v}</span></div>`).join("")}</div></${tag}>`;

const chip = (label, { tone = "violet", kind = "tone", extra = "" } = {}) => {
  const c = TONE[tone];
  if (kind === "plain") return `<span class="chip chip--plain"${extra}>${esc(label)}</span>`;
  if (kind === "solid") return `<span class="chip chip--solid" style="--t:${c}"${extra}>${esc(label)}</span>`;
  if (kind === "underline") return `<span class="chip chip--under" style="--t:${c}"${extra}>${esc(label)}</span>`;
  return `<span class="chip chip--tone" style="--t:${c}"${extra}><i></i>${esc(label)}</span>`;
};

// ── header + level rail (from board 02 Segments) ──────────────────────────
const LEVELS = ["Settings", "Segments", "Composites", "Components", "Structures", "Templates"];
const header = `<header class="top"><nav aria-label="Main" class="top__nav">${["Docs", "Pro", "The Stable", "Rascode"].map((t, i) => `<a href="#"${i ? "" : ' class="on"'}>${t}</a>`).join("")}</nav><a href="#" aria-label="Firehorse home" class="logo"><b><i></i>firehorse</b></a><div class="top__end"><span class="scheme"><span>Light</span><span class="on">Dark</span></span><a href="#" class="dl">DOWNLOAD</a></div></header>
<nav aria-label="Levels" class="rail">${LEVELS.map((l, i) => `<a href="#"${i === 1 ? ' aria-current="page"' : ""} style="--c:${LEVEL[l.toLowerCase()]}"><span class="rail__n">0${i + 1}</span><span class="rail__t">${l}</span></a>`).join("")}</nav>`;

// ── hero: live example with pickers, code tabs, facts row ─────────────────
const itemCount = groups.reduce((n, g) => n + (g.variants?.length ?? 0), 0);
const latest = fam.versions.latest;
const facts = [
  ["LEVEL", "02 Segments", LEVEL.segments],
  ["READS", `${1 + fam.universal_levers.length} settings`, LEVEL.settings],
  ["VARIANTS", `${fam.variants.length} groups · ${itemCount} items`, LEVEL.segments],
  ["STATES", `${fam.counts.states}`, "#F2F0EA"],
  ["RULES", `${fam.counts.rules} · ${fam.counts.examples} examples`, "#F2F0EA"],
  ["TOKENS", `${fam.counts.tokens}`, LEVEL.settings],
  ["USED BY", `${fam.used_by.length} units`, LEVEL.composites],
  ["VERSION", `${latest.id} · v${latest.version} · ${latest.date}`, "#F2F0EA"],
];
// Hero options: one chip drawn oversized for illustration on a bare stage (no box, no grid): an
// etched white line, its dot colour on the 02 Segments Doppler dot, XL by default, centred on the page.
// Every setting the view defines (dot colour, and each universal lever in the unit JSON) is a pill on a
// tree on the right: chip, trunk, a Settings and a Chip branch, each leading to its pills, each pill
// a dropdown of steps. The same levers are the "Chip settings" table in 01 Levers and tokens, right
// under the facts, which drives its own chip. CSS-only: the radios sit first on the board, so
// :checked~ reaches the hero and the table.
const lever = (key) => fam.universal_levers.find((l) => l.key === key);
const TOKENS = {
  dotc: [],
  textc: ["--fh-color-text"],
  size: ["--fh-inset-tight", "--fh-type-label"],
  type: ["--fh-font-sans", "--fh-weight-medium"],
  density: ["--fh-gap-bound", "--fh-inset-tile"],
  radius: [],
  width: [],
  outline: ["--fh-color-etch"],
  outlinec: [],
};
// The illustration's line colour: white (the canvas etch), each palette colour, or graphite.
const LINE = { white: "rgba(242,240,234,.85)", ...TONE, graphite: "#5A5853" };
// The hero orders its pills by branch (see TREE); this order is 01's table. Outline is the illustration's line, not a unit lever: etched (long dashes, the
// canvas etch), solid or none, so the option always names what the rendering shows; its colour is its own lever.
// `unit` is the unit's default; `def` is the hero's and the 01 chip's first pick.
const OPTS = [
  { name: "dotc", label: "dot colour", attr: "data-tone", steps: Object.keys(TONE), def: "lime", unit: "none" },
  ...["size", "type", "density", "radius", "width"].map((key) => ({ name: key, attr: lever(key).attribute, steps: lever(key).steps, def: key === "size" ? "xl" : lever(key).default, unit: lever(key).default })),
  { name: "outline", attr: "border-style", steps: ["etched", "solid", "none"], def: "etched", unit: "etched" },
  { name: "outlinec", label: "outline colour", attr: "border-color", steps: Object.keys(LINE), def: "white", unit: "white" },
].map((o) => ({ ...o, tokens: TOKENS[o.name] }));
// 01's chip also takes a fill. Fill colour comes first: none (the bare ground) or a palette colour,
// so picking a colour fills the chip at once. Fill is how strongly: solid (the colour itself) or
// tint (the colour at 18% over the ground). Text colour is its own lever: auto follows the fill with
// the Firehorse ink-on-fill formula (light on none, the fill's light shade on tint, dark or light by
// the fill's lightness on solid), and a picked colour overrides it. Fill and text colour are 01's
// alone; the hero's tree has a pill for each of OPTS.
const FILL_OPTS = [
  { name: "fillc", label: "fill colour", attr: "background-color", steps: ["none", ...Object.keys(TONE)], def: "none", unit: "none", tokens: [] },
  { name: "fill", attr: "background", steps: ["solid", "tint"], def: "solid", unit: "solid", tokens: [] },
  { name: "textc", label: "text colour", attr: "color", steps: ["auto", ...Object.keys(TONE)], def: "auto", unit: "auto", tokens: TOKENS.textc },
];
const S_OPTS = [...OPTS, ...FILL_OPTS];
// Illustration scale: about one and a half times the built chip, XL at 52 px.
const SIZE_H = { xs: 28, sm: 34, md: 40, lg: 46, xl: 52 };
const RADIUS = { sharp: "0px", soft: "6px", round: "calc(var(--h) / 2)" };
const FONT = { geist: "Geist", inter: "Inter", hanken: "'Hanken Grotesk'", archivo: "Archivo" };
const GAP = { compress: 4, standard: 6, spacious: 9 };
const WIDTH = { narrow: 96, medium: 108, wide: 120 };
const DASH = { etched: "10 6", solid: "none" };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const stepLabel = (o, s) => (o.name === "size" ? `${s.toUpperCase()} · ${SIZE_H[s]} px` : cap(s));
// Two radio sets: `o-` for the hero pills and `s-` for the 01 table, so each restyles only its own
// chip. Both sit first on the board, so :checked~ reaches the hero and #sec-levers.
const radios = (p, opts = OPTS) => opts.flatMap((o) => o.steps.map((s) => `<input type="radio" class="opt__r" name="${p}-${o.name}" id="${p}-${o.name}-${s}"${s === o.def ? " checked" : ""}>`)).join("");
const optRadios = radios("o") + radios("s", S_OPTS);
const on = "{background:#F2F0EA;color:#161616;border-color:#F2F0EA;font-weight:600}";
// 01's pickers are segmented, not etched: the picked step takes a soft fill and white text. Nothing
// changes width, so the rows never reflow when a step is picked.
const picked = "{background:rgba(242,240,234,.12);color:#F2F0EA}";
const H = "~.hero .hero__grid";
const S = "~#sec-levers .lvstage";
const chipCss = (p, scope) => [
  ...Object.entries(TONE).map(([k, c]) => `#${p}-dotc-${k}:checked${scope} .big{--t:${c}}`),
  ...Object.entries(SIZE_H).map(([k, h]) => `#${p}-size-${k}:checked${scope} .big{--h:${h}px;font-size:${Math.round(h * 0.3)}px}`),
  ...Object.entries(RADIUS).map(([k, r]) => `#${p}-radius-${k}:checked${scope} .big{--r:${r}}`),
  ...Object.entries(DASH).map(([k, d]) => `#${p}-outline-${k}:checked${scope} .big__edge rect{stroke-dasharray:${d}}`),
  `#${p}-outline-none:checked${scope} .big__edge rect{stroke-opacity:0}`,
  ...Object.entries(LINE).map(([k, c]) => `#${p}-outlinec-${k}:checked${scope} .big__edge rect{stroke:${c}}`),
  ...Object.entries(FONT).map(([k, f]) => `#${p}-type-${k}:checked${scope} .big{font-family:${f},system-ui,sans-serif}`),
  ...Object.entries(GAP).map(([k, g]) => `#${p}-density-${k}:checked${scope} .big{gap:${g}px}`),
  ...Object.entries(WIDTH).map(([k, w]) => `#${p}-width-${k}:checked${scope} .big{width:${w}px}`),
];
const optCss = [
  ...chipCss("o", H),
  ...chipCss("s", S),
  ...Object.entries(TONE).map(([k, c]) => `#s-fillc-${k}:checked${S} .big{--f:${c}}`),
  // A fill draws only once a colour is picked: `--f` is unset on None, so these declarations drop out.
  `#s-fill-tint:checked${S} .big{background:color-mix(in srgb,var(--f) 18%,#000);--ink:color-mix(in srgb,var(--f) 55%,#F2F0EA)}`,
  `#s-fill-solid:checked${S} .big{background:var(--f);--ink:oklch(from var(--f) clamp(0.16, (0.64 - l) * 100, 0.99) calc(c * 0.25) h)}`,
  ...Object.entries(TONE).map(([k, c]) => `#s-textc-${k}:checked${S} .big{--tc:${c}}`),
  // Rows whose lever can't show anything yet fade, so no option looks dead.
  `#s-fillc-none:checked~#sec-levers .lvrow--fill .lvrow__o,#s-outline-none:checked~#sec-levers .lvrow--outlinec .lvrow__o{opacity:.35}`,
  ...Object.entries(TONE).map(([k, c]) => `#o-dotc-${k}:checked${H} .ins,#o-dotc-${k}:checked${H} .ins__l{--t:${c}}`),
  ...S_OPTS.flatMap((o) => o.steps.map((s) => `#s-${o.name}-${s}:checked~#sec-levers .lv label[for=s-${o.name}-${s}]${picked}`)),
  ...OPTS.flatMap((o) => o.steps.map((s) => `#o-${o.name}-${s}:checked${H} .sel__menu label[for=o-${o.name}-${s}]${on}`)),
  ...OPTS.flatMap((o) => o.steps.map((s) => `#o-${o.name}-${s}:checked${H} .eye [data-v=${o.name}-${s}]{display:inline}`)),
].join("\n");
// The hero's pulses: a dot on an etched line (dash 3 4; each stretch is drawn once, so none reads
// solid). Two lanes. `in`, the left side (title and description into the chip), loops on its own
// short IN_CYCLE at IN_SPEED, so it is always there. `out`, the settings tree on the right, runs at
// SPEED px a second, one dot at a time: each leaves PL_GAP after the one before has landed, the first
// at PL_D, so a long branch takes longer than a short one. Where an out dot lands on a branch title,
// a pill or the chip's edge, its target pings with the 02 Segments Doppler (two r4 rings, 1.5px,
// scale 1 to 4.6 over 2.2s ease-out, the second 1.1s after the first). Each dot has its own
// keyframes (`pl0`, `pl1` …) on its lane's cycle.
const SPEED = 120;
const IN_SPEED = 360;
const PL_D = 1.9;
const PL_GAP = 0.4;
const IN_REST = 1.6;
const FADE = 0.2;
const RING2 = 1.1;
const s2 = (n) => `${Math.round(n * 100) / 100}s`;
// Length of an absolute M/H/V path, the only kind drawn here.
const pathLength = (d) => {
  let x = 0;
  let y = 0;
  let len = 0;
  for (const [, cmd, a, b] of d.matchAll(/([MHV])([\d.-]+)(?:\s([\d.-]+))?/g)) {
    if (cmd === "M") [x, y] = [+a, +b];
    if (cmd === "H") [len, x] = [len + Math.abs(+a - x), +a];
    if (cmd === "V") [len, y] = [len + Math.abs(+a - y), +a];
  }
  return len;
};
// The timeline: dots in order on their lane, each with its start, travel time and colour.
const dots = [];
const clocks = { in: 0.4, out: PL_D };
const addDot = (d, lane = "out", c = LEVEL.settings) => {
  const dot = { d, n: dots.length, lane, c, start: clocks[lane], travel: pathLength(d) / (lane === "in" ? IN_SPEED : SPEED) };
  dots.push(dot);
  clocks[lane] += dot.travel + PL_GAP;
  return dot;
};
const pdStyle = (dot) => `offset-path:path('${dot.d}');animation-name:pl${dot.n};--pd:${s2(dot.start)}${dot.lane === "out" ? `;background:${dot.c}` : ""}`;
// In: the title, then the description, into the chip. Hero grid coordinates: "Chips" (Geist 800
// 88px) ends at x 230 on y 76; the summary's first line ends by x 540 on y 196 (its column is 568
// wide); the chip spans x 596 to 596 + its width, centred on y 150. The two lines mirror each other
// across the chip: the title's runs along, down the column's edge (x 550), along DROP below the
// chip and up into the middle of its bottom edge; the description's starts clear of it (x 564), runs
// up its own column (x 578), along DROP above the chip and down into the middle of its top edge. They
// meet only at the chip. Neither pings: the chip is their target.
const CHIP_W = WIDTH[OPTS.find((o) => o.name === "width").def];
const CHIP_MID = 596 + CHIP_W / 2;
const CHIP_TOP = 150 - SIZE_H.xl / 2;
const CHIP_BOTTOM = 150 + SIZE_H.xl / 2;
const DROP = 244 - CHIP_BOTTOM;
const INS = [`M250 76H550V244H${CHIP_MID}V${CHIP_BOTTOM}`, `M564 196H578V${CHIP_TOP - DROP}H${CHIP_MID}V${CHIP_TOP}`].map((d) => addDot(d, "in"));
const ring = (cx, cy, at, c) => [0, RING2].map((r) => `<circle class="pa" cx="${cx}" cy="${cy}" r="4" style="stroke:${c};--pd:${s2(at + r)}"/>`).join("");
const landed = (dot) => dot.start + dot.travel;
const ins = `<svg class="ins__l" aria-hidden="true">${INS.map((l) => `<path d="${l.d}"/>`).join("")}</svg><span class="ins" aria-hidden="true">${INS.map((l) => `<i class="pd" style="${pdStyle(l)}"></i>`).join("")}</span>`;
// Out: the settings as a tree, on a 680 × 300 stage. The chip starts at x -36 (page x 660), 96 to
// 120 wide and 28 to 52 tall, centred on y 150; the pills sit at x 344, one per lever in OPTS, their
// centres spread evenly from y 22 to 278. A short trunk leaves the chip's right end (it starts under the chip, so the line shows from
// the chip's edge) to a spine at TRUNK_X. The spine holds two branch titles, icon and name: Settings
// first (the five universal levers), then Segments (the chip's own dot colour, outline and outline colour). Each title sits
// level with the middle of its options and leads to them through a twig at TWIG_X, one stub per pill.
// The dots leave the chip for Settings, then out to each of its pills, then the same for Chip, each
// pinging where it lands. Then they run back: each pill to its title, each title to the chip's edge.
const CHIP_X = -36;
const CHIP_END = CHIP_X + CHIP_W;
const PILL_Y = OPTS.map((o, i) => Math.round(22 + (i * 256) / (OPTS.length - 1)));
const TRUNK_X = 100;
const BR_X = 112;
const BR_W = 100;
const TWIG_X = 232;
const PILL_X = 344;
// The branch marks: the Settings mark from the 02 Segments callouts, and a chip for Segments.
const settingsMark = `<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><polygon points="1.82,10.31 7.57,10.31 12.18,5.64 6.99,5.64" style="fill:#161616;stroke:${LEVEL.settings};stroke-width:1.3;stroke-linejoin:round"/></svg>`;
const chipMark = `<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><rect x="1.5" y="3.8" width="11" height="6.4" rx="3.2" style="fill:#161616;stroke:${LEVEL.segments};stroke-width:1.3"/><circle cx="4.7" cy="7" r="1.2" style="fill:${LEVEL.segments}"/></svg>`;
let row = 0;
const TREE = [
  { title: "Settings", c: LEVEL.settings, mark: settingsMark, opts: ["size", "type", "density", "radius", "width"] },
  { title: "Segments", c: LEVEL.segments, mark: chipMark, opts: ["dotc", "outline", "outlinec"] },
].map((b) => {
  const leaves = b.opts.map((name) => ({ o: OPTS.find((o) => o.name === name), y: PILL_Y[row++] }));
  return { ...b, leaves, y: (leaves[0].y + leaves.at(-1).y) / 2 };
});
TREE.forEach((b) => {
  b.out = addDot(`M40 150H${TRUNK_X}V${b.y}H${BR_X}`, "out", b.c);
  b.leaves.forEach((l) => (l.out = addDot(`M${BR_X + BR_W} ${b.y}H${TWIG_X}V${l.y}H${PILL_X}`, "out", b.c)));
});
TREE.forEach((b) => {
  b.leaves.forEach((l) => (l.in = addDot(`M${PILL_X} ${l.y}H${TWIG_X}V${b.y}H${BR_X + BR_W}`, "out", b.c)));
  b.in = addDot(`M${BR_X} ${b.y}H${TRUNK_X}V150H40`, "out", b.c);
});
// Each stretch of the tree is drawn once, so shared stretches (trunk, spine, twigs) stay etched.
const LINES = [
  `M40 150H${TRUNK_X}`,
  `M${TRUNK_X} ${TREE[0].y}V${TREE.at(-1).y}`,
  ...TREE.flatMap((b) => [`M${TRUNK_X} ${b.y}H${BR_X}`, `M${BR_X + BR_W} ${b.y}H${TWIG_X}`, `M${TWIG_X} ${b.leaves[0].y}V${b.leaves.at(-1).y}`, ...b.leaves.map((l) => `M${TWIG_X} ${l.y}H${PILL_X}`)]),
];
// The out lane's cycle holds every dot in turn, then a rest for the last rings to spread; the in
// lane loops on its own, much shorter.
const CYCLE = Math.ceil(clocks.out + 2.2 + RING2);
const IN_CYCLE = Math.ceil(clocks.in + IN_REST);
const pct = (sec, cycle = CYCLE) => `${Math.round((sec / cycle) * 10000) / 100}%`;
const outDots = dots.filter((dot) => dot.lane === "out");
const leaders = `<svg class="leads" viewBox="0 0 680 300" aria-hidden="true">${LINES.map((d) => `<path d="${d}"/>`).join("")}</svg><span class="outs" aria-hidden="true">${outDots.map((dot) => `<i class="pd" style="${pdStyle(dot)}"></i>`).join("")}</span>`;
const branches = TREE.map((b) => `<span class="br" style="top:${b.y - 13}px;left:${BR_X}px;width:${BR_W}px;--c:${b.c}">${b.mark}<span>${esc(b.title.toUpperCase())}</span></span>`).join("");
const targets = `<svg class="tgts" viewBox="0 0 680 300" aria-hidden="true">${TREE.map((b) => `${ring(BR_X, b.y, landed(b.out), b.c)}${ring(CHIP_END, 150, landed(b.in), b.c)}${b.leaves.map((l) => `${ring(PILL_X, l.y, landed(l.out), b.c)}<circle cx="${PILL_X}" cy="${l.y}" r="3" style="fill:${b.c}"/>${ring(BR_X + BR_W, b.y, landed(l.in), b.c)}`).join("")}`).join("")}</svg>`;
// Each dot's keyframes: fade in, travel at its lane's speed (linear), fade out where it lands.
const dotKeyframes = dots.map((dot) => {
  const c = dot.lane === "in" ? IN_CYCLE : CYCLE;
  return `@keyframes pl${dot.n}{0%{opacity:0;offset-distance:0%}${pct(FADE, c)}{opacity:1}${pct(dot.travel, c)}{opacity:1;offset-distance:100%}${pct(dot.travel + FADE, c)},100%{opacity:0;offset-distance:100%}}`;
}).join("\n");
// The branch title names the level, so each pill shows only its option and step.
const pills = TREE.flatMap((b) => b.leaves.map((l) => ({ ...l, c: b.c }))).map(({ o, y, c }) => `<details class="sel" style="top:${y - 15}px"><summary class="eye"><span class="eye__seg"><span style="color:${c}">${esc((o.label ?? o.name).toUpperCase())}</span><strong>${o.steps.map((s) => `<span class="v" data-v="${o.name}-${s}">${esc(stepLabel(o, s))}</span>`).join("")}</strong>${ico("down")}</span></summary><div class="sel__menu" role="listbox" aria-label="${esc(cap(o.label ?? o.name))}">${o.steps.map((s) => `<label for="o-${o.name}-${s}">${esc(stepLabel(o, s))}</label>`).join("")}</div></details>`).join("");
// 01's levers in two tabs, so only a handful show at once: Settings (the five universal levers)
// first, then Segments (Chip's own: fill, colours and outline). Each lever is one quiet row: its
// name and attribute, its steps as a segmented picker, its default and the tokens it reads. No
// box around it; an etched line parts the names from the options, the head row starts on one and each row ends on one. CSS-only: the tab radios sit first on the board.
const LV_TABS = [
  { key: "settings", ...TREE[0], opts: TREE[0].opts.map((n) => OPTS.find((o) => o.name === n)) },
  { key: "segments", ...TREE[1], opts: [...FILL_OPTS, ...TREE[1].opts.map((n) => OPTS.find((o) => o.name === n))] },
];
const tabRadios = LV_TABS.map((t, i) => `<input type="radio" class="opt__r" name="s-tab" id="s-tab-${t.key}"${i ? "" : " checked"}>`).join("");
const tabCss = LV_TABS.map((t) => `#s-tab-${t.key}:checked~#sec-levers .lv__tab[for=s-tab-${t.key}]{color:#F2F0EA;border-bottom-color:var(--c)}#s-tab-${t.key}:checked~#sec-levers .lv__pane--${t.key}{display:block}`).join("\n");
const lvRow = (o) => `<div class="lvrow lvrow--${o.name}"><div class="lvrow__n"><b>${esc(cap(o.label ?? o.name))}</b><code>${esc(o.attr ?? "no attribute")}</code></div><div class="lvrow__o" role="radiogroup" aria-label="${esc(cap(o.label ?? o.name))}">${o.steps.map((s) => `<label for="s-${o.name}-${s}">${esc(cap(s))}</label>`).join("")}</div><div class="lvrow__d">${esc(cap(o.unit))}</div><div class="lvrow__t">${o.tokens.length ? o.tokens.map((t) => `<code>${esc(t)}</code>`).join("") : "—"}</div></div>`;
const optGrid = `<div class="lv"><div class="lv__tabs" role="tablist">${LV_TABS.map((t) => `<label for="s-tab-${t.key}" class="lv__tab" role="tab" style="--c:${t.c}">${t.mark}<span>${esc(t.title)}</span><span class="lv__k">${t.opts.length}</span></label>`).join("")}</div>${LV_TABS.map((t) => `<div class="lv__pane lv__pane--${t.key}" role="tabpanel"><div class="lvrow lvrow--head"><div>Lever</div><div>Steps</div><div>Default</div><div>Tokens</div></div>${t.opts.map(lvRow).join("")}</div>`).join("")}</div>`;
const heroMarkup = `<div class="fh-chips" role="group" aria-label="Filter">
  <button class="fh-chip fh-chip--tone" data-tone="lime" data-fh-size="xl" aria-pressed="true">Design</button>
  <button class="fh-chip fh-chip--tone" data-tone="sky">Engineering</button>
  <button class="fh-chip fh-chip--tone" data-tone="teal">Research</button>
  <button class="fh-chip fh-chip--plain">All</button>
</div>`;
// No React package ships; the React tab is JSX on the same classes, with firehorse.css loaded.
const heroReact = heroMarkup.replace(/class=/g, "className=").replace('aria-pressed="true"', "aria-pressed={true}");
const hero = `<section class="hero"><ol class="crumbs" data-schema="breadcrumb"><li>Docs</li><li>Segments</li><li aria-current="page">Chip</li></ol>
<div class="hero__grid"><div><div class="eyebrow eyebrow--n" style="color:${LEVEL.segments}">${ncube("02")} SEGMENTS · FAMILY</div><h1>Chips</h1><div class="idrow"><span class="id">CHP</span><span class="pill">FREE</span><span class="pill">TAGS</span></div><p class="summary">Chips filter or jump; the selected one fills with its colour. Every variant takes its colour from <code>data-tone</code>; a record's status uses <code>data-status</code>.</p>
<nav class="toc" aria-label="On this page"><div class="eyebrow">ON THIS PAGE</div><ol>${["Levers and tokens", "Copy it, paste it, it works", "Interfaces", "Variants", "States", "Facets", "Rules and examples", "Composition", "Identity and versions", "Cascade"].map((t, i) => `<li><a href="#">${ncube(String(i + 1).padStart(2, "0"))}${t}</a></li>`).join("")}</ol></nav></div>${ins}
<div class="spec"><div class="spec__stage"><span class="chip big" style="margin-left:${CHIP_X}px"><svg class="big__edge" aria-hidden="true"><rect/></svg>Design</span>${leaders}${branches}${pills}${targets}</div>${code([{ label: "HTML", code: heroMarkup }, { label: "React", code: heroReact }], { label: "CHP-1.1 · Filter" })}</div></div>
<dl class="facts">${facts.map(([k, v, c]) => `<div><dt>${k}</dt><dd style="color:${c}">${esc(v)}</dd></div>`).join("")}</dl></section>`;

// ── 03 interface pair ─────────────────────────────────────────────────────
const unitOp = op("firehorse.components.get");
const q = JSON.stringify;
const response = `{
  "id": ${q(fam.id)}, "name": ${q(fam.name)}, "kind": ${q(fam.kind)},
  "level": ${q(fam.level)}, "status": ${q(fam.status)},
  "variants": ${q(fam.variants.map((v) => v.id)).replace(/,/g, ", ")},
  "counts": { "states": ${fam.counts.states}, "rules": ${fam.counts.rules}, "tokens": ${fam.counts.tokens} },
  "…": "${Object.keys(fam).length - 7} more keys"
}`;
const mcpCall = `firehorse_components_get({
  id: "CHP",
  include: ["variants", "states", "rules", "tokens",
            "composition", "versions", "code"]
})`;
const mcpAnswer = `{
  "id": "CHP", "name": "Chips",
  "variants": [${fam.variants.length}], "states": [${fam.states.length}],
  "rules": [${fam.rules.length}], "tokens": [${fam.tokens.list.length}],
  "used_by": [${fam.used_by.length}], "versions": [${fam.versions.count}],
  "code": { "html": "…", "css": "…" }
}   // one call, the whole page`;
const pair = `<section class="sec sec--pair" id="sec-interfaces"><div class="sec__head">${headChip("03", "The interfaces", "interfaces", "firehorse.components.get")}<h2>Use it from code, or hand it to an agent</h2></div><div class="pair">
<div class="pair__col" id="up-interfaces-api"><h3>${cube("code")}<span><small>A (Personal)</small> Interface :: API :: Humans</span></h3><p class="lede">For developers. Chips are available by API: ${fam.operations.length} public reads, no key needed. This page as JSON: <code>${esc(fam.json)}</code></p>
${code([{ label: "Request", code: `curl ${unitOp.url}` }, { label: "fetch", code: `const chip = await fetch("${unitOp.url}")\n  .then((r) => r.json());` }], { label: unitOp.operation })}
${code([{ label: "Response · abridged", code: response }])}
<details class="fold"><summary>All ${ncube(fam.operations.length)} operations</summary><ul class="ops">${fam.operations.map((o) => `<li><span class="m">${o.method}</span><code>${esc(o.url.replace(API, "…"))}</code></li>`).join("")}</ul></details></div>
<div class="pair__col"><h3>${cube("bot")}<span><small>An (Agentic)</small> Interface :: MCP :: Agents</span></h3><p class="lede">For agents. One call returns the whole unit: variants, states, rules, tokens, composition and code.</p>
${code([{ label: "Call", code: mcpCall }, { label: "Local · firehorse-mcp", code: `match_component({ describe: "filter row for a board" })\n→ CHP-1.1 Filter` }], { label: unitOp.mcp_tool })}
${code([{ label: "Answer · abridged", code: mcpAnswer }])}
<div class="tools"><div class="eyebrow">AGENT TOOLS</div><div class="tools__row">${["get_component", "match_component", "get_tokens", "get_rules", "compose_page", "check"].map((t) => `<span class="tool">${t}</span>`).join("")}</div></div></div>
</div></section>`;

// ── 04 variants (index as cards) ──────────────────────────────────────────
// Each stage draws the group's variants, bare: the tokens table defines what they read.
const groupSpec = [
  `${chip("Filter", { tone: "violet" })}${chip("Choice", { kind: "plain" })}${chip("Fill", { tone: "sky", kind: "solid" })}${chip("Tabs", { tone: "lime", kind: "underline" })}`,
  `${chip("Design · 12", { tone: "teal" })}${chip("Remove ×", { tone: "orange" })}`,
  `<span class="mini"><i style="background:${TONE.violet}"></i>Data architecture</span><span class="mini"><i style="background:${TONE.teal}"></i>Automation</span>`,
];
// Group card: the same header on every group (ID cube, name, variant count), then its stage and rows.
const groupCard = (g, stage) =>
  `<a class="card card--group" href="#"><div class="grp"><span class="grp__id">${esc(g.id)}</span><b class="grp__n">${esc(g.name)}</b><span class="grp__c"><b class="grp__k">${esc(g.variants.length)}</b> VARIANTS</span></div><div class="card__stage">${stage}</div><div class="card__body">${[["ITEMS", g.variants.map((v) => esc(v.name)).join(" · ")], ["READS", "Size · Density · Radius · Type"]].map(([k, val]) => `<div class="kv"><span>${k}</span><span>${val}</span></div>`).join("")}</div></a>`;
const variants = section(
  "04",
  "variants",
  "Variants",
  `${fam.variants.length} groups, ${itemCount} variants. Pick one to see its page.`,
  `<div class="cards">${groups.map((g, i) => groupCard(g, groupSpec[i])).join("")}</div>`,
  "firehorse.components.variants.get",
);

// ── 05 states ─────────────────────────────────────────────────────────────
const stateRender = {
  default: chip("Design", { tone: "violet" }),
  hover: `<span class="chip chip--tone is-hover" style="--t:${TONE.violet}"><i></i>Design</span>`,
  "focus-visible": `<span class="chip chip--tone is-focus" style="--t:${TONE.violet}"><i></i>Design</span>`,
  pressed: chip("Design", { tone: "violet", kind: "solid" }),
  checked: `<span class="chip chip--solid" style="--t:${TONE.violet}">✓ Design</span>`,
  current: chip("Overview", { tone: "lime", kind: "underline" }),
};
const stateMarkup = {
  default: '<button class="fh-chip" data-tone="violet">',
  hover: "/* :hover — colour wash */",
  "focus-visible": "/* 2px solid ring, 3:1 */",
  pressed: '<button aria-pressed="true">',
  checked: '<input type="checkbox" checked>',
  current: '<a aria-current="true">',
};
const states = section(
  "05",
  "states",
  "States",
  `${fam.states.length} states, each drawn. One render per state, with its trigger and ARIA.`,
  `<div class="cards cards--states">${fam.states.map((s) => card(stateRender[s.key] ?? "", s.key, "", [["TRIGGER", s.trigger.length ? s.trigger.map(esc).join(" ") : "—"], ["ARIA", s.aria.length ? s.aria.map(esc).join(" ") : "—"], ["MARKUP", `<code class="state__m">${esc(stateMarkup[s.key] ?? "")}</code>`]], { tag: "div" })).join("")}</div>`,
  "firehorse.components.states.get",
);

// ── 06 facets (empty state) ───────────────────────────────────────────────
const facets = section(
  "06",
  "facets",
  "Facets",
  "",
  empty("tag", "No facet reaches this unit yet, so no rule does either.", "When Helm assigns a facet (interactive, for a chip), its required states and ARIA contract show here as chips, with the facet JSON. RIIG rule Every unit has an effective facet flags the gap.", "up-facets-api"),
  "firehorse.components.facets.get",
);

// ── 07 rules and examples ─────────────────────────────────────────────────
// A rendering for every do and don't, drawn on a chip.
const v = TONE.violet;
const tc = (label, cls = "", style = "") => `<span class="chip chip--tone ${cls}" style="--t:${v};${style}"><i></i>${label}</span>`;
const RENDER = {
  "riig.interaction.target_minimum": {
    do: `<span class="target">${tc("Design")}</span>`,
    dont: noted(tc("Design", "", "height:18px;font-size:10px;padding:0 7px;gap:5px"), "block-size: 20px"),
  },
  "riig.interaction.focus_ring": {
    do: tc("Design", "is-focus"),
    dont: noted(tc("Design", "is-kbd"), "outline: none"),
  },
  "riig.interaction.control_has_name": {
    do: noted(`<span class="chip chip--tone" style="--t:${v}"><i></i>Design<span class="x">×</span></span>`, 'aria-label="Remove Design"'),
    dont: noted(`<span class="chip chip--tone" style="--t:${v};padding:0 10px"><span class="x" style="margin:0">×</span></span>`, "no name"),
  },
  "riig.interaction.required_states": {
    do: `<span class="strip">${[["", "default"], ["is-hover", "hover"], ["is-focus", "focus"], ["is-off", "disabled"]].map(([c, l]) => `<span class="strip__c">${tc("A", c)}<small>${l}</small></span>`).join("")}</span>`,
    dont: `<span class="strip">${["default", "hover", "focus", "disabled"].map((l) => `<span class="strip__c">${tc("A")}<small>${l}</small></span>`).join("")}</span>`,
  },
  "riig.stewardship.facet_coverage": {
    do: noted(tc("Design"), 'data-fh="CHP-1.1"'),
    dont: noted(tc("Design"), "no data-fh"),
  },
};
const rule = (r) => {
  const ex = r.examples ?? [];
  const pick = (k) => ex.find((e) => e.kind === k);
  const tabs = ["do", "dont"].map((k) => pick(k)).filter(Boolean).map((e) => ({ label: e.kind === "do" ? "Do" : "Don't", code: e.markup }));
  const why = ex.filter((e) => e.why).slice(0, 2).map((e) => `<li class="${e.kind}"><b>${e.kind === "do" ? "DO" : "DON'T"}</b>${esc(e.why)}</li>`).join("");
  const draw = RENDER[r.key];
  if (!draw) throw new Error(`no do/don't rendering for ${r.key}: add one to RENDER`);
  const renders = ["do", "dont"].filter((k) => pick(k)).map((k) => `<figure class="dd dd--${k}"><figcaption>${k === "do" ? "✓ DO" : "✕ DON'T"}</figcaption><div class="dd__stage">${draw[k]}</div></figure>`).join("");
  return `<div class="rule"><div><div class="rule__k"><span class="sev sev--${r.severity}">${esc(r.severity.toUpperCase())}</span>${esc(r.key)}</div><h4>${esc(r.title)}</h4><p>${esc(r.body)}</p><ul class="why">${why}</ul></div><div class="rule__ex"><div class="dds">${renders}</div>${tabs.length ? code(tabs, { label: r.tier }) : ""}</div></div>`;
};
const rules = section(
  "07",
  "rules",
  "Rules and examples",
  `${fam.rules.length} RIIG rules reach chips by layer default. Each rule, then its do and don't, each with code.`,
  `<div class="rules">${fam.rules.map(rule).join("")}</div>`,
  "firehorse.components.rules.effective.get",
);

// ── 01 levers and tokens ──────────────────────────────────────────────────
const tokenRows = fam.tokens.list;
// Each use reads "<part> <property>": the root part is the chip, the index part its count.
const PART = { root: ".fh-chip", index: ".fh-chip__index" };
const PART_WORDS = { root: "the chip's", index: "the count's" };
const PROP_WORDS = {
  "block-size": "height", "border-style": "outline style", "border-color": "outline colour", "background-color": "background",
  color: "text colour", cursor: "pointer on hover", transition: "hover fade", animation: "pulse", "font-family": "typeface",
  "font-size": "text size", "font-weight": "text weight", "line-height": "line height", "letter-spacing": "letter spacing",
  gap: "space between dot and label", "padding-block": "top and bottom padding", "--_pad-b": "top and bottom padding",
  "--_pad-i": "side padding", mask: "chevron icon",
};
const uses = (t) => t.uses.map((u) => u.split(" ")).map(([part, prop]) => ({ part, prop, sel: PART[part] ?? `.fh-chip__${part}` }));
// tokens.css is a real file: each token's value as firehorse.css first declares it, under :root,
// then each part's rule reading them, one declaration a line.
const fhCss = readFileSync(path.resolve(here, "../../../../packages/firehorse/dist/full/firehorse.css"), "utf8");
const tokenValue = (token) => new RegExp(`(?:^|[\\s;{])${token}:\\s*([^;]+);`).exec(fhCss)?.[1].replace(/\s+/g, " ").trim();
const rootLines = tokenRows.map((t) => [t.token, tokenValue(t.token)]).filter(([, val]) => val).map(([token, val]) => `  ${token}: ${val};`);
const partRule = (part) => `${PART[part]} {\n${tokenRows.flatMap((t) => uses(t).filter((u) => u.part === part).map((u) => `  ${u.prop}: var(${t.token});`)).join("\n")}\n}`;
const tokenCss = [`/* tokens.css · the ${tokenRows.length} tokens Chip reads */`, `:root {\n${rootLines.join("\n")}\n}`, ...Object.keys(PART).map(partRule)].join("\n\n");
const tokenW3c = JSON.stringify(Object.fromEntries(tokenRows.map((t) => [t.token.replace(/^--fh-/, ""), { $value: t.w3c ?? tokenValue(t.token) ?? null }])), null, 2);
// The token table: token, where its CSS reads it (in plain words, then as the CSS rule), and its W3C
// name as a reference link. The rows past the first ten sit in a second table with the same columns,
// so they line up when opened.
const W3C_SPEC = "https://www.designtokens.org/tr/drafts/format/";
const tokRow = (t) => `<tr><td><code class="tt__tok">${esc(t.token)}</code></td><td>${uses(t).map((u) => `<div class="rd"><span class="rd__w">Sets ${esc(PART_WORDS[u.part] ?? `the ${u.part}'s`)} ${esc(PROP_WORDS[u.prop] ?? u.prop)}</span><code class="css"><span class="css__s">${esc(u.sel)}</span> <span class="css__b">{</span> <span class="css__p">${esc(u.prop)}</span><span class="css__b">:</span> <span class="css__v">var(${esc(t.token)})</span> <span class="css__b">}</span></code></div>`).join("")}</td><td>${t.w3c ? `<a class="w3c" href="${W3C_SPEC}" title="W3C design token reference ${esc(t.w3c)}">${ico("web")}<span>${esc(t.w3c.replace(/^\{|\}$/g, ""))}</span>${ico("out")}</a>` : `<span class="w3c w3c--none">no W3C name yet</span>`}</td></tr>`;
const tokTable = (rows, head = true) => `<table class="tbl tbl--tok"><colgroup><col style="width:26%"><col style="width:44%"><col style="width:30%"></colgroup>${head ? "<thead><tr><th>Token</th><th>Where its CSS reads it</th><th>W3C name</th></tr></thead>" : ""}<tbody>${rows.map(tokRow).join("")}</tbody></table>`;
// 01, right under the hero facts: its own chip, drawn bare (no stage, no background), then the Chip
// settings table, one column per lever with its steps, its default and the tokens it reads. Picking
// a step there restyles this chip only; the hero has its own pills. Then the tokens and their code.
// The title counts as the live unit page does.
const plural = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;
const levers = `<section class="sec sec--levers" id="sec-levers"><div class="sec__head">${headChip("01", "Levers and tokens", "levers", "firehorse.components.tokens.get")}<h2>${plural(fam.levers.length, "lever")} bound, ${tokenRows.length} tokens read</h2><p class="lede">Try a chip your way. The Settings tab holds what every Firehorse piece shares, like size, type and corners; the Segments tab holds what is Chip's own, like its fill, colours and outline. Pick an option and the chip above changes to match.</p></div>
<div class="lvstage"><span class="chip big"><svg class="big__edge" aria-hidden="true"><rect/></svg><i></i>Design</span></div>
${optGrid}${sectionCode("levers", "firehorse.components.tokens.get")}</section>`;

// ── 02 copy it, paste it, it works ────────────────────────────────────────
// Every file a chip needs, in one panel under its own header: the markup, the component, the
// family's CSS and the tokens it reads, each read from its source. Then the tokens table.
const coreFile = (p) => readFileSync(path.resolve(here, "../../../../packages/firehorse", p), "utf8");
const chipHtml = `<link rel="stylesheet" href="firehorse.css">\n\n${heroMarkup}`;
const reactSrc = coreFile("react/src/index.tsx");
const reactLine = (re) => reactSrc.split("\n").find((l) => re.test(l));
const reactChip = /export const Chip = [\s\S]*?\n\);/.exec(reactSrc)[0]
  .replace(": React.HTMLAttributes<HTMLSpanElement> & ", ":\n  React.HTMLAttributes<HTMLSpanElement> & ");
const chipTsx = [`// Chip.tsx · the Chip on firehorse.css, from Firehorse react/src/index.tsx.`, `import type * as React from "react";`, "", reactLine(/^type Tone /), reactLine(/^const cx /), "", reactChip].join("\n");
// chips.css: the base .fh-chip rule as firehorse.css declares it, up to its nested states and parts.
const chipsCss = coreFile("src/components/actions/chips.css").split("\n");
const ruleAt = chipsCss.findIndex((l) => /^ {2}\.fh-chip \{/.test(l));
const ruleEnd = chipsCss.findIndex((l, i) => i > ruleAt && /^ {4}&/.test(l));
const chipCssFile = [
  "/* chip.css · the base rule from src/components/actions/chips.css */",
  ...chipsCss.slice(ruleAt, ruleEnd).map((l) => l.slice(2)).filter((l) => !/^\s*\/\*.*\*\/$/.test(l)).map((l) => l.trimEnd()),
  `  /* … the dot, hover, pressed, focus and parts: ${chipsCss.length - ruleEnd} more lines in chips.css */`,
  "}",
].join("\n");
const paste = `<section class="sec sec--paste" id="sec-paste"><div class="sec__head">${headChip("02", "Copy it, paste it, it works", "paste", "firehorse.components.code.get")}<h2>Copy it, paste it, it works</h2><p class="lede">Load firehorse.css, paste the markup, and the chip is drawn. Nothing to install, nothing to configure.</p></div>
<div class="kit"><div class="kit__head"><h3>Markup, component and styles ${ncube(5)}</h3><p class="lede">The five files a chip needs: its markup, its React component, its CSS and the tokens that CSS reads, as a stylesheet and as W3C design tokens. Pick a file and copy it.</p></div>
${code([{ label: "chip.html", code: chipHtml }, { label: "Chip.tsx", code: chipTsx }, { label: "chip.css", code: chipCssFile }, { label: "tokens.css", code: tokenCss }, { label: "tokens.json", code: tokenW3c }], { label: "CHP · code" })}</div>
<div class="tt"><div class="tt__head"><h3>Tokens Chip reads ${ncube(tokenRows.length, LEVEL.settings)}</h3><p class="lede">The design tokens behind every chip. Each row says what the token sets and where the chip's CSS reads it, then gives its W3C name. Change a token and every chip follows.</p></div>
${tokTable(tokenRows.slice(0, 10))}
<details class="moretok" open><summary><span>+ ${tokenRows.length - 10} more tokens</span>${ico("down")}</summary>${tokTable(tokenRows.slice(10), false)}</details></div>${sectionCode("paste", "firehorse.components.code.get")}</section>`;

// ── 08 composition ────────────────────────────────────────────────────────
const composition = section(
  "08",
  "composition",
  "Composition",
  `A chip is a single part. ${fam.used_by.length} units are made with it.`,
  `${empty("slot", "Chips have no parts or slots.", "A segment is one part. Parts and slots, with their slot markup, show here for units made of parts (a composite and up).", "up-composition-api")}
<div class="eyebrow eyebrow--n" style="margin:32px 0 14px">USED BY ${ncube(fam.used_by.length, LEVEL.composites)}</div><div class="used">${fam.used_by.map((u) => { const lv = levelOf(u.page); return `<a class="use" href="#" style="--c:${LEVEL[lv]}"><span class="use__id">${esc(u.id)}</span><b>${esc(u.name)}</b><span class="use__lv">${lv.toUpperCase()}</span></a>`; }).join("")}</div>`,
  "firehorse.components.composition.used_by.get",
);

// ── 09 identity and versions ──────────────────────────────────────────────
const identity = section(
  "09",
  "versions",
  "Identity and versions",
  `${fam.versions.count} versioned units under CHP. Latest ${latest.id}, v${latest.version}, ${latest.date}.`,
  `<div class="lt"><dl class="ident">${[["ID", fam.id], ["Kind", fam.kind], ["Layer", fam.layer], ["Semantic type", fam.semantic_type], ["Tier", fam.tier], ["Status", fam.status]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
<table class="tbl"><thead><tr><th>Unit</th><th>Version</th><th>Change</th><th>Date</th></tr></thead><tbody>${fam.versions.history.slice(0, 6).map((h) => `<tr><td><code>${esc(h.id)}</code></td><td>v${h.version}</td><td>${esc(h.change)}</td><td>${esc(h.date)}</td></tr>`).join("")}<tr><td colspan="4" class="more">+ ${fam.versions.count - 6} more versions</td></tr></tbody></table></div>`,
  "firehorse.components.versions.get",
);

// ── 10 cascade (family) ───────────────────────────────────────────────────
// The story, told as a flow: one setting changes, Chip reads it, every variant follows, every unit
// made with chips follows, and so does every page that draws them. Its own tone picker (CSS-only:
// the radios sit first in the section) recolours every step at once.
const usedLevels = [...new Set(fam.used_by.map((u) => levelOf(u.page)))];
const levelNo = (lv) => `0${LEVELS.indexOf(cap(lv)) + 1}`;
const allVariants = groups.flatMap((g) => g.variants);
const casRadios = Object.keys(TONE).map((k) => `<input type="radio" class="opt__r" name="c-tone" id="c-tone-${k}"${k === "violet" ? " checked" : ""}>`).join("");
const casPicker = `<div class="casp"><span class="eyebrow">PICK A COLOUR</span>${Object.entries(TONE).map(([k, c]) => `<label for="c-tone-${k}" style="--sw:${c}"><i></i>${k}</label>`).join("")}</div>`;
const toneName = Object.keys(TONE).map((k) => `<span class="cv" data-cv="${k}">${k}</span>`).join("");
const step = (n, lvs, title, text, stage) =>
  `<div class="step"><div class="step__h">${[lvs].flat().map((lv) => `<span class="eyebrow eyebrow--n" style="color:${LEVEL[lv]}">${ncube(levelNo(lv), LEVEL[lv])} ${lv.toUpperCase()}</span>`).join("")}<span class="step__n">STEP ${ncube(n, "#F2F0EA")}</span></div><div class="step__stage">${stage}</div><div class="step__b"><h4>${title}</h4><p>${text}</p></div></div>`;
const casChip = (label) => `<span class="chip chip--tone" style="--t:var(--ct)"><i></i>${esc(label)}</span>`;
const casCss = [
  ...Object.entries(TONE).map(([k, c]) => `#c-tone-${k}:checked~.flow{--ct:${c}}#c-tone-${k}:checked~.flow [data-cv=${k}]{display:inline}#c-tone-${k}:checked~.casp label[for=c-tone-${k}]${on}`),
].join("\n");
const cascade = section(
  "10",
  "cascade",
  "Cascade",
  "Change one setting and it travels up the levels on its own. Pick a colour and follow it.",
  `${casRadios}${casPicker}<div class="flow">
${step("1", "settings", "One setting changes", "Colour is a setting. Set it once, as <code>data-tone</code>; nothing else is edited.", `<code class="setv">data-tone="${toneName}"</code><span class="sw"></span>`)}
${step("2", "segments", "Chip reads it", "CHP takes its fill, ring and text from that colour. No chip CSS changes.", `<span class="chip chip--tone big2" style="--t:var(--ct)"><i></i>Chips · CHP</span>`)}
${step("3", "segments", `All ${allVariants.length} variants follow`, `${groups.length} groups, one source. Every variant is drawn from the same chip.`, `<span class="wrap">${allVariants.map((x) => casChip(x.name)).join("")}</span>`)}
${step("4", [...usedLevels].sort((a, b) => levelNo(a).localeCompare(levelNo(b))),`The ${fam.used_by.length} units made with it follow`, `Across ${usedLevels.map(cap).join(" and ")}: each one shows the new colour.`, `<span class="wrap">${fam.used_by.map((u) => `<span class="node" style="--c:var(--ct)">${esc(u.name)}</span>`).join("")}</span>`)}
</div><div class="flow__end"><span class="flow__arrow" aria-hidden="true">→</span><b>And every page that draws them</b><span>at the next build. One setting changed; no page was edited.</span></div>`,
  "firehorse.components.composition.get",
);

// ── closing: studio and agent calls to action ─────────────────────────────
const closing = `<section class="close"><div class="close__col"><div class="eyebrow" style="color:${LEVEL.segments}">STUDIO</div><h2>Build with chips</h2><p class="lede">Open Chips in the Studio, set the levers, and copy the markup.</p><a class="btn" href="#">OPEN IN STUDIO →</a>${code([{ label: "HTML", code: '<button class="fh-chip fh-chip--tone" data-tone="violet"\n        data-fh-size="md" data-fh-radius="round"\n        aria-pressed="true">Design</button>' }, { label: "React", code: '<button className="fh-chip fh-chip--tone" data-tone="violet"\n        data-fh-size="md" data-fh-radius="round"\n        aria-pressed={true}>Design</button>' }], { label: "CHP-1.1 · from the Studio" })}</div><div class="close__col"><div class="eyebrow" style="color:${LEVEL.segments}">AGENTS</div><h2>Describe it</h2><div class="ask">A filter row for a project board, with counts</div>${code([{ label: "MCP", code: 'match_component({ describe: "filter row for a project board, with counts" })\n→ CHP-2.2 Counted · 0.94' }])}</div></section>`;

// ── footer (the live site footer, as built into segments/chip/index.html) ─
const FOOT = [
  ["The system", ["Settings", "Segments", "Composites", "Components"]],
  ["Build", ["Agents", "The Firehorse Index", "Theming", "Developer portal", "llms.txt"]],
  ["Rascode", ["The Stable", "Pro", "Work with Rascode", "rascode.dev", "GitHub"]],
  ["Licensing", ["MIT licence", "Pro licence", "Photo and font credits", "Commercial use"]],
  ["Legal", ["Privacy policy", "Terms of use", "Cookies"]],
  ["Contact", ["hi@firehorse.design", "Rascode and Company", "Start a project"]],
];
const footer = `<footer class="foot"><div class="foot__lead"><a href="#" class="logo"><b><i></i>firehorse</b></a><p>Firehorse isn't just a site.<br><span>Firehorse is a system.</span></p></div><nav class="foot__cols" aria-label="Footer">${FOOT.map(([h, links], i) => `<div><div class="eyebrow eyebrow--n">${ncube(`0${i + 1}`, "#F2F0EA")} ${esc(h.toUpperCase())}</div><ul>${links.map((l) => `<li><a href="#">${esc(l)}</a></li>`).join("")}</ul></div>`).join("")}</nav><div class="foot__bar"><span>© 2026 Rascode and Company. All rights reserved.</span><span class="foot__legal"><a href="#">Privacy policy</a><a href="#">Terms of use</a><a href="#">Licensing</a></span><span>V1.1 · Open source · MIT licensed · 82.6 KB gzip</span></div></footer>`;

// ── board ─────────────────────────────────────────────────────────────────
const css = `
body{margin:0}a{color:inherit}
.b{width:1440px;box-sizing:border-box;background:#161616;background-image:radial-gradient(rgba(242,240,234,.05) 1.05px,transparent 1.1px);background-size:14px 14px;color:#F2F0EA;font-family:Geist,system-ui,sans-serif;padding-bottom:96px}
.b code,.b pre{font-family:'Geist Mono',ui-monospace,monospace}
.eyebrow{font-family:'Geist Mono',ui-monospace,monospace;font-size:11px;letter-spacing:.14em;color:#8A8A8A}
.num{color:#A78BFA;margin-right:6px}
.top{height:76px;box-sizing:border-box;padding:12px 56px;background:#161616;display:grid;grid-template-columns:1fr auto 1fr;align-items:center}
.top__nav{display:flex;gap:2px;margin-left:-13px}.top__nav a{padding:7px 13px;border-radius:999px;font-family:'Geist Mono',monospace;font-size:11.5px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;color:#8A8A8A}.top__nav a.on{color:#F2F0EA;background:rgba(242,240,234,.08)}
.logo{text-decoration:none}.logo b{display:inline-flex;align-items:flex-end;font-size:26px;font-weight:700;letter-spacing:-.045em;line-height:1}.logo i{display:inline-block;width:.42em;height:.13em;margin:0 .05em .08em 0;background:#A78BFA}
.top__end{display:flex;gap:10px;justify-self:end;align-items:center}.scheme{display:inline-flex;gap:2px;height:30px;align-items:center;padding:0 3px;border:1px dashed rgba(242,240,234,.22);border-radius:999px;font-size:12.5px;color:#8A8A8A}.scheme span{padding:3px 8px;border-radius:999px}.scheme .on{background:#F2F0EA;color:#161616;font-weight:600}
.dl{height:32px;display:inline-flex;align-items:center;padding:0 15px;border-radius:999px;background:#F2F0EA;color:#161616;font-family:'Geist Mono',monospace;font-size:11px;font-weight:600;letter-spacing:.12em;text-decoration:none}
.rail{background:#161616;border-top:1px dashed rgba(242,240,234,.18);border-bottom:1px dashed rgba(242,240,234,.18);display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:7px 40px}
.rail a{display:flex;align-items:center;gap:12px;height:38px;padding:0 14px;border-radius:3px;text-decoration:none}
.rail__n{display:inline-flex;align-items:center;justify-content:center;width:26px;height:20px;border-radius:3px;border:0;background:rgba(242,240,234,.08);box-sizing:border-box;font-family:'Geist Mono',monospace;font-size:11px;color:#8A8A8A}
.rail__t{font-family:'Geist Mono',monospace;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:#8A8A8A}
.rail a[aria-current]{background:rgba(242,240,234,.06)}.rail a[aria-current] .rail__n{background:var(--c);border:0;color:#161616;font-weight:700}.rail a[aria-current] .rail__t{color:#F2F0EA;font-weight:600}
.hero{padding:40px 64px 0}
.crumbs{list-style:none;margin:0 0 36px;padding:0;display:flex;gap:10px;font-family:'Geist Mono',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#6E6B66}.crumbs li+li::before{content:"/";margin-right:10px}.crumbs [aria-current]{color:#F2F0EA}
.hero__grid{display:grid;grid-template-columns:1fr 680px;gap:64px;align-items:start}
h1{margin:14px 0 18px;font-size:88px;font-weight:800;letter-spacing:-.05em;line-height:.9}
.idrow{display:flex;gap:8px;align-items:center;margin-bottom:22px}.id{font-family:'Geist Mono',monospace;font-size:13px;letter-spacing:.12em;color:#A78BFA;margin-right:6px}
.pill{display:inline-flex;align-items:center;gap:8px;height:26px;padding:0 12px;border:1px dashed rgba(242,240,234,.22);border-radius:999px;font-family:'Geist Mono',monospace;font-size:10.5px;letter-spacing:.12em;color:#D9D7D1;text-decoration:none;white-space:nowrap}
.pill--live i{width:7px;height:7px;border-radius:50%;background:#A3E635;box-shadow:0 0 0 4px #A3E63526}
.summary,.lede{font-size:16px;line-height:1.6;color:#8A8A8A;max-width:560px;margin:0}.summary code,.lede code,.note code{font-size:.86em;color:#D9D7D1}
.toc{margin-top:40px;max-width:420px}.toc ol{list-style:none;margin:12px 0 0;padding:0;columns:2;column-gap:24px}.toc a{display:flex;gap:12px;padding:7px 0;border-top:1px dashed rgba(242,240,234,.12);font-size:13.5px;color:#D9D7D1;text-decoration:none;break-inside:avoid}.toc a span{font-family:'Geist Mono',monospace;font-size:11px;color:#A78BFA}
.spec{border:1px dashed rgba(242,240,234,.22);border-radius:3px;background:#131315}
.spec__stage{height:190px;display:flex;align-items:center;justify-content:center;gap:10px;border-bottom:1px dashed rgba(242,240,234,.14);background-image:radial-gradient(#26262A 1px,transparent 1.2px);background-size:14px 14px}
.spec__picks{display:flex;gap:18px;flex-wrap:wrap;padding:14px 16px;border-bottom:1px dashed rgba(242,240,234,.14)}
.pick{display:flex;align-items:center;gap:10px}.pick__k{font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;color:#6E6B66}
.seg{display:inline-flex;border:1px dashed rgba(242,240,234,.22);border-radius:999px;padding:2px}.seg input,.code input{display:none}
.seg label{padding:3px 9px;border-radius:999px;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.1em;color:#8A8A8A;cursor:pointer}.seg input:checked+label{background:#F2F0EA;color:#161616;font-weight:600}
.spec .code{border:0;border-radius:0}
.facts{display:grid;grid-template-columns:repeat(8,1fr);margin:48px 0 0;border-top:1px dashed rgba(242,240,234,.18);border-bottom:1px dashed rgba(242,240,234,.18)}
.facts div{padding:16px 16px 16px 0}.facts div+div{padding-left:16px;border-left:1px dashed rgba(242,240,234,.12)}
.facts dt{font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;color:#6E6B66;margin-bottom:8px}.facts dd{margin:0;font-family:'Geist Mono',monospace;font-size:12.5px}
.chip{display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 13px;border-radius:999px;font-size:13px;font-weight:600;white-space:nowrap;box-sizing:border-box}
.chip--tone{border:1px solid var(--t);background:color-mix(in srgb,var(--t) 13%,transparent);color:var(--t)}.chip--tone i{width:6px;height:6px;border-radius:50%;background:currentColor}
.chip--solid{background:var(--t);color:#161616;border:1px solid var(--t)}
.chip--plain{border:1px dashed rgba(242,240,234,.3);color:#D9D7D1}
.chip--under{border-radius:0;padding:0 4px;color:#F2F0EA;box-shadow:inset 0 -2px 0 var(--t)}
.is-hover{background:color-mix(in srgb,var(--t) 26%,transparent)}.is-focus{outline:2px solid #F2F0EA;outline-offset:3px}
.mini{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 12px 0 4px;border:1px dashed rgba(242,240,234,.22);border-radius:3px;font-size:12.5px;color:#D9D7D1}.mini i{width:26px;height:26px;border-radius:3px}
.sec{margin:0 64px;padding:88px 0 0}.sec__head{margin-bottom:32px}
h2{margin:12px 0 12px;font-size:40px;font-weight:800;letter-spacing:-.04em;line-height:1}
.sec__code{margin-top:28px;padding-top:22px;border-top:1px dashed rgba(242,240,234,.14);display:grid;grid-template-columns:160px 1fr;gap:24px;align-items:start}.sec__code .eyebrow{padding-top:12px}
.code{position:relative;border:1px dashed rgba(242,240,234,.22);border-radius:3px;background:#111113;overflow:hidden}
.code__bar{display:flex;align-items:center;gap:12px;height:38px;padding:0 6px 0 4px;border-bottom:1px dashed rgba(242,240,234,.14)}
.code__tabs{display:flex;gap:2px}.code__tabs label{padding:4px 10px;border:1px dashed transparent;border-radius:999px;font-family:'Geist Mono',monospace;font-size:10.5px;letter-spacing:.1em;color:#8A8A8A;cursor:pointer}
.code__op{margin-left:auto;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.08em;color:#6E6B66}
.code__act{display:inline-flex;align-items:center;gap:6px;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.12em;color:#D9D7D1;padding:5px 10px;border:1px dashed rgba(242,240,234,.18);border-radius:999px;white-space:nowrap;cursor:pointer}.code__act .ico{width:12px;height:12px}.code__act--copy .ico{color:#38BDF8}.code__act--agent .ico{color:#A78BFA}.code__tabs+.code__act{margin-left:auto}
.code pre{display:none;margin:0;padding:16px 18px;max-height:520px;overflow:auto;font-size:12.5px;line-height:1.65;color:#D9D7D1;white-space:pre}.code .ln{display:block}.code .ln--gap{margin-top:1.65em}
.code pre{scrollbar-width:thin;scrollbar-color:transparent transparent}.code pre:hover{scrollbar-color:rgba(242,240,234,.26) transparent}
.code pre::-webkit-scrollbar{width:6px;height:6px;background:transparent}.code pre::-webkit-scrollbar-track,.code pre::-webkit-scrollbar-corner{background:transparent}.code pre::-webkit-scrollbar-thumb{background:transparent;border-radius:999px}.code pre:hover::-webkit-scrollbar-thumb{background:rgba(242,240,234,.26)}
${[0, 1, 2, 3, 4].map((i) => `.code input:nth-of-type(${i + 1}):checked~.code__panes pre:nth-child(${i + 1}){display:block}.code input:nth-of-type(${i + 1}):checked~.code__bar label:nth-child(${i + 1}){background:rgba(242,240,234,.1);color:#F2F0EA}.sec--paste .code input:nth-of-type(${i + 1}):checked~.code__bar label:nth-child(${i + 1}){background:rgba(242,240,234,.06);border-color:rgba(242,240,234,.6)}`).join("\n")}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.pair__col{display:flex;flex-direction:column;gap:16px;padding:28px;border:1px dashed rgba(242,240,234,.22);border-radius:3px;background:rgba(17,17,19,.6)}
.pair__col h3{display:flex;align-items:center;gap:14px;margin:0;font-size:22px;font-weight:700;letter-spacing:-.02em}.pair__col h3 small{font-weight:400;color:#8A8A8A;font-size:22px}
.cube{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;flex:0 0 40px;border-radius:3px;background:var(--c);color:#161616}.cube svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.fold{border:1px dashed rgba(242,240,234,.18);border-radius:3px;padding:10px 14px}.fold summary{font-family:'Geist Mono',monospace;font-size:11px;letter-spacing:.12em;color:#D9D7D1;cursor:pointer;text-transform:uppercase}
.ops{list-style:none;margin:12px 0 0;padding:0;columns:1}.ops li{font-size:11.5px;padding:3px 0;color:#8A8A8A}.ops .m{display:inline-block;width:40px;font-family:'Geist Mono',monospace;font-size:10px;color:#A3E635}
.tools__row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.tool{padding:6px 12px;border:1px dashed rgba(167,139,250,.5);border-radius:999px;font-family:'Geist Mono',monospace;font-size:11.5px;color:#A78BFA}.note{margin:0;font-size:13.5px;color:#8A8A8A}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.card{display:block;text-decoration:none;border:1px dashed rgba(242,240,234,.22);border-radius:3px;overflow:hidden}
.card__stage{height:150px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;padding:0 16px;border-bottom:1px dashed rgba(242,240,234,.14);background-image:radial-gradient(#26262A 1px,transparent 1.2px);background-size:14px 14px}
.card__body{padding:18px 20px 12px}.card__h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}.card__h b{font-size:18px}.card__h span{font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.12em;color:#6E6B66}
.kv{display:grid;grid-template-columns:78px 1fr;gap:10px;padding:8px 0;border-top:1px dashed rgba(242,240,234,.14);font-family:'Geist Mono',monospace;font-size:11.5px;color:#D9D7D1}.kv span:first-child{font-size:10px;letter-spacing:.14em;color:#6E6B66}
.states{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}.state{border:1px dashed rgba(242,240,234,.22);border-radius:3px;padding:0 14px 14px}
.state__stage{height:110px;display:flex;align-items:center;justify-content:center;margin:0 -14px 12px;border-bottom:1px dashed rgba(242,240,234,.14);background-image:radial-gradient(#26262A 1px,transparent 1.2px);background-size:14px 14px}
.state__k{font-weight:700;font-size:15px;margin-bottom:6px}.state .kv{grid-template-columns:60px 1fr;font-size:10.5px;word-break:break-word}.state__m{display:block;margin-top:8px;font-size:10.5px;color:#A78BFA;word-break:break-word}
.empty{display:grid;grid-template-columns:auto 1fr auto;gap:22px;align-items:center;padding:28px;border:1px dashed rgba(242,240,234,.22);border-radius:3px}.empty__title{font-size:17px;font-weight:700;margin-bottom:6px}.empty__text{font-size:14px;line-height:1.55;color:#8A8A8A;max-width:780px}
.rules{display:flex;flex-direction:column}.rule{display:grid;grid-template-columns:1fr 1fr;gap:40px;padding:26px 0;border-top:1px dashed rgba(242,240,234,.14)}
.rule__k{display:flex;gap:10px;align-items:center;font-family:'Geist Mono',monospace;font-size:11px;color:#6E6B66}.rule h4{margin:10px 0 6px;font-size:20px;letter-spacing:-.02em}.rule p{margin:0 0 12px;font-size:14.5px;line-height:1.55;color:#8A8A8A}
.sev{padding:2px 8px;border-radius:999px;font-size:9.5px;letter-spacing:.12em;border:1px solid #FBBF24;color:#FBBF24}.sev--error{border-color:#FF5A1F;color:#FF5A1F}.sev--info{border-color:#38BDF8;color:#38BDF8}
.why{list-style:none;margin:0;padding:0}.why li{font-size:13px;line-height:1.5;color:#D9D7D1;padding:4px 0}.why b{font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.12em;margin-right:10px;color:#A3E635}.why .dont b{color:#FF5A1F}
.lt{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}
.tbl{width:100%;border-collapse:collapse;margin-top:12px;font-size:12.5px}.tbl th{text-align:left;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;color:#6E6B66;font-weight:400;text-transform:uppercase;padding:8px 10px 8px 0}.tbl td{padding:8px 10px 8px 0;border-top:1px dashed rgba(242,240,234,.12);color:#D9D7D1;font-family:'Geist Mono',monospace;font-size:11.5px}.tbl .more{color:#8A8A8A}
.used{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.use{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border:1px dashed rgba(242,240,234,.22);border-left:2px solid var(--c);border-radius:3px;text-decoration:none}.use b{font-size:14.5px}.use__id,.use__lv{font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.12em;color:#6E6B66}.use__lv{color:var(--c)}
.ident{display:grid;grid-template-columns:1fr 1fr;margin:0;border-top:1px dashed rgba(242,240,234,.14)}.ident div{padding:14px 0;border-bottom:1px dashed rgba(242,240,234,.14)}.ident dt{font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;color:#6E6B66;text-transform:uppercase;margin-bottom:6px}.ident dd{margin:0;font-size:16px;font-weight:600}
.casp{display:flex;align-items:center;gap:6px;margin-bottom:var(--gap)}.casp .eyebrow{font-size:10px;color:#6E6B66;margin-right:10px}
.casp label{display:inline-flex;align-items:center;gap:7px;padding:5px 12px;border:1px dashed rgba(242,240,234,.24);border-radius:999px;font-family:'Geist Mono',monospace;font-size:10.5px;color:#D9D7D1;cursor:pointer}.casp label i{width:8px;height:8px;border-radius:50%;background:var(--sw)}
.flow{--ct:#A78BFA;display:grid;grid-template-columns:.8fr .8fr 1.2fr 1.2fr}
.step{display:flex;flex-direction:column;border:1px dashed rgba(242,240,234,.22);border-radius:16px;overflow:hidden}
.step__h{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:14px 16px;border-bottom:1px dashed rgba(242,240,234,.14)}.step__h .eyebrow{font-size:10px}.step__n{margin-left:auto;display:inline-flex;align-items:center;gap:8px;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;color:#8A8A8A}
.step__stage{flex:1;min-height:170px;display:flex;align-items:center;justify-content:center;gap:12px;padding:20px 16px;background-image:radial-gradient(#26262A 1px,transparent 1.2px);background-size:14px 14px}
.step__b{padding:14px 16px 16px;border-top:1px dashed rgba(242,240,234,.14)}.step h4{margin:0 0 6px;font-size:17px;letter-spacing:-.02em}.step p{margin:0;font-size:13.5px;line-height:1.5;color:#8A8A8A}.step p code{font-size:.9em;color:#D9D7D1}
.setv{font-size:13px;color:#D9D7D1}.setv .cv{display:none;color:var(--ct);font-weight:700}.sw{width:28px;height:28px;border-radius:3px;background:var(--ct)}
.big2{height:44px;padding:0 18px;font-size:16px;background:var(--t);color:#161616}.big2 i{width:8px;height:8px}
.wrap{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}.wrap .chip{height:26px;padding:0 10px;font-size:11.5px;gap:6px}.wrap .chip i{width:5px;height:5px}
.flow__end{display:flex;align-items:baseline;gap:14px;margin-top:var(--gap);padding:18px 20px;border:1px dashed rgba(242,240,234,.22);border-radius:16px}.flow__end b{font-size:17px}.flow__end span{font-size:13.5px;color:#8A8A8A}.flow__arrow{color:#F2F0EA!important;font-size:18px!important}
.step,.casp label,.node,.chip{transition:background .15s,border-color .15s,color .15s}
.node{padding:7px 12px;border:1px dashed color-mix(in srgb,var(--c) 55%,transparent);border-radius:3px;font-size:13px;color:#D9D7D1}.wrap .node{padding:5px 10px;font-size:12px;border:1px solid color-mix(in srgb,var(--c) 60%,transparent);background:color-mix(in srgb,var(--c) 10%,transparent)}
.close{margin:96px 64px 0;display:grid;grid-template-columns:1fr 1fr;gap:24px}.close__col{padding:36px;border:1px dashed rgba(242,240,234,.22);border-radius:3px;display:flex;flex-direction:column;gap:14px;align-items:flex-start}.close__col .code{align-self:stretch}
.btn{display:inline-flex;align-items:center;height:38px;padding:0 18px;border-radius:999px;background:#F2F0EA;color:#161616;font-family:'Geist Mono',monospace;font-size:11px;font-weight:600;letter-spacing:.12em;text-decoration:none}
.ask{align-self:stretch;padding:14px 16px;border:1px dashed rgba(167,139,250,.5);border-radius:3px;font-size:15px;color:#D9D7D1}
.ico{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}
.ncube{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 4px;box-sizing:border-box;border:0;outline:0;box-shadow:none;border-radius:3px;background:var(--c);color:#161616;font-family:'Geist Mono',monospace;font-size:10.5px;font-weight:700;letter-spacing:0;vertical-align:middle}
.eyebrow--n{display:flex;align-items:center;gap:10px}
.toc a{align-items:center}.toc a .ncube{min-width:20px;height:20px;font-size:10px;color:#161616}
.fold summary .ncube{margin:0 4px;height:18px;min-width:18px;font-size:9.5px}
.hchip{display:inline-flex;align-items:center;gap:12px;height:36px;padding:0 4px 0 4px;border:1px dashed rgba(242,240,234,.22);border-radius:999px;background:#161616}.hchip .ncube{border-radius:3px 3px 3px 3px;margin-left:3px}
.hchip__t{font-family:'Geist Mono',monospace;font-size:11px;letter-spacing:.14em;color:#D9D7D1}
.hchip__doors{display:inline-flex;gap:2px;margin-left:2px}
.hchip__door{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;color:#38BDF8;text-decoration:none}.hchip__door--agent{color:#A78BFA}.hchip__door:hover{background:rgba(242,240,234,.08)}
.tok{display:inline-flex;align-items:center;gap:2px;height:26px;padding:0 2px 0 9px;border:1px dashed rgba(56,189,248,.45);border-radius:999px;background:#111113;white-space:nowrap}.tok code{font-size:11px;color:#38BDF8}
.tok__copy{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:999px;background:none;color:#8A8A8A;cursor:pointer}.tok__copy:hover{color:#F2F0EA;background:rgba(242,240,234,.08)}.tok__copy .ico{width:12px;height:12px}
.spec{border:0;background:none}.spec .code{border:1px dashed rgba(242,240,234,.22);border-radius:3px}
.spec__stage{position:relative;height:300px;justify-content:flex-start;padding-left:0;border-bottom:0;background:none;margin-bottom:16px}.opt__r{display:none}
.big{--h:52px;--r:6px;position:relative;z-index:1;width:120px;justify-content:flex-start;height:var(--h);font-size:16px;font-weight:700;gap:6px;padding:0 11px;border:0;border-radius:var(--r);background:#161616;color:var(--tc,var(--ink,#F2F0EA));transition:height .15s,width .15s,gap .15s}
.big__edge{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.big__edge rect{x:.75px;y:.75px;width:calc(100% - 1.5px);height:calc(100% - 1.5px);rx:max(0px,calc(var(--r) - .75px));ry:max(0px,calc(var(--r) - .75px));fill:none;stroke:rgba(242,240,234,.85);stroke-width:1.5;stroke-dasharray:10 6}
.hero__grid{position:relative}
.pd{position:absolute;left:0;top:0;width:5.2px;height:5.2px;border-radius:50%;offset-rotate:0deg;offset-anchor:center;opacity:0;animation:pl0 ${CYCLE}s linear infinite;animation-delay:var(--pd)}
${dotKeyframes}
@keyframes pa{0%{transform:scale(1);opacity:.9;animation-timing-function:ease-out}${pct(2.2)},100%{transform:scale(4.6);opacity:0}}
.pa{fill:none;stroke-width:1.5;transform-box:fill-box;transform-origin:center;opacity:0;animation:pa ${CYCLE}s linear infinite;animation-delay:var(--pd)}
.ins__l{position:absolute;inset:0;width:100%;height:100%;z-index:2;overflow:visible;pointer-events:none}.ins__l path,.leads path{fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4}
.ins{--t:#A3E635;position:absolute;left:0;top:0;z-index:2;pointer-events:none}.ins .pd{background:var(--t);animation-duration:${IN_CYCLE}s}
.br{position:absolute;z-index:2;box-sizing:border-box;display:flex;align-items:center;gap:7px;height:26px;padding:0 10px;border:1px dashed color-mix(in srgb,var(--c) 50%,transparent);border-radius:3px;background:#000;font-family:'Geist Mono',monospace;font-size:10px;font-weight:600;letter-spacing:.14em;color:var(--c);white-space:nowrap}.br svg{flex:none;width:12px;height:12px}
.leads{position:absolute;inset:0;width:100%;height:100%;z-index:0;overflow:visible;pointer-events:none}
.outs{position:absolute;left:0;top:0;z-index:0;pointer-events:none}.outs .pd{background:${LEVEL.settings}}
.tgts{position:absolute;inset:0;width:100%;height:100%;z-index:3;overflow:visible;pointer-events:none}
.sel{position:absolute;left:344px;width:320px;z-index:3}.sel[open]{z-index:4}
.eye{box-sizing:border-box;display:flex;align-items:center;gap:10px;height:30px;padding:0 10px 0 12px;border:1px dashed rgba(242,240,234,.22);border-radius:999px;background:#000;font-family:'Geist Mono',monospace;font-size:9.5px;line-height:1.15;letter-spacing:.1em;text-transform:uppercase;color:#8A8A8A;white-space:nowrap;list-style:none;cursor:pointer}.eye::-webkit-details-marker{display:none}
.eye__seg{display:inline-flex;align-items:center;gap:6px}.eye__seg svg{width:12px;height:12px}.eye__seg:only-child{flex:1}.eye__seg+.eye__seg{flex:1;padding-left:10px;border-left:1px dashed rgba(242,240,234,.18);align-self:stretch}.eye strong{color:#F2F0EA;font-weight:700}.eye .v{display:none}.eye .ico{margin-left:auto;width:10px;height:10px}
.sel[open] .eye .ico{transform:rotate(180deg)}.sel[open] .eye{border-color:rgba(242,240,234,.4)}
.sel__menu{position:absolute;top:35px;right:0;left:100px;display:flex;flex-direction:column;gap:2px;padding:6px;border:1px dashed rgba(242,240,234,.22);border-radius:16px;background:#161616;box-shadow:0 12px 32px rgba(0,0,0,.5)}
.sel__menu label{padding:7px 12px;border:1px solid transparent;border-radius:999px;font-family:'Geist Mono',monospace;font-size:11px;letter-spacing:.08em;color:#D9D7D1;cursor:pointer}.sel__menu label:hover{background:rgba(242,240,234,.06)}
.sec--levers{padding-top:64px}
.lvstage{display:flex;align-items:center;justify-content:center;height:160px;margin-bottom:24px;border:1px dashed rgba(242,240,234,.22);border-radius:3px;background:#000}.lvstage .big{background:none}.lvstage .big i{flex:none;width:7px;height:7px;border-radius:50%;background:var(--t)}
.lv__tabs{display:flex;gap:28px;border-bottom:1px solid rgba(242,240,234,.08)}
.lv__tab{display:inline-flex;align-items:center;gap:9px;padding:0 2px 12px;margin-bottom:-1px;border-bottom:2px solid transparent;font-size:14px;font-weight:600;color:#8A8A8A;cursor:pointer}
.lv__k{font-family:'Geist Mono',monospace;font-size:11px;font-weight:400;color:#6E6B66}
.lv__pane{display:none}
.lvrow{display:grid;grid-template-columns:200px 1fr 96px 240px;align-items:center;gap:24px;padding:14px 0;border-bottom:1px dashed rgba(242,240,234,.14)}
.lvrow>:first-child{align-self:stretch;display:flex;flex-direction:column;justify-content:center;margin:-14px 0;padding:14px 0;border-right:1px dashed rgba(242,240,234,.14)}
.lvrow--head>:first-child{margin:-16px 0 -10px;padding:16px 0 10px}
.lvrow--head{margin-top:14px;padding:16px 0 10px;border-top:1px dashed rgba(242,240,234,.14);font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#6E6B66}
.lvrow__n{display:flex;flex-direction:column;gap:3px}.lvrow__n b{font-size:14px;font-weight:500;color:#F2F0EA}.lvrow__n code{font-family:'Geist Mono',monospace;font-size:10.5px;color:#6E6B66}
.lvrow__o{display:inline-flex;flex-wrap:wrap;justify-self:start;gap:2px;padding:3px;border-radius:7px;background:rgba(242,240,234,.04)}
.lvrow__o label{padding:5px 11px;border-radius:5px;font-size:12.5px;color:#8A8A8A;cursor:pointer}.lvrow__o label:hover{color:#D9D7D1}
.lvrow__d{font-size:12.5px;color:#D9D7D1}
.lvrow__t{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12.5px;color:#6E6B66}.lvrow__t code{font-family:'Geist Mono',monospace;font-size:11px;color:#38BDF8}
.card{border-radius:16px;border-color:rgba(242,240,234,.16)}.card__stage{height:auto;min-height:118px;padding:18px 16px;align-items:flex-start;align-content:center}.card__body{padding:12px 16px 6px}.card__h{margin-bottom:6px}.card__h b{font-size:15.5px}.card .kv{padding:6px 0;font-size:11px;grid-template-columns:70px 1fr}
.cards--states{grid-template-columns:repeat(6,1fr);gap:14px}.cards--states .card__body{padding:10px 12px 4px}.cards--states .kv{grid-template-columns:1fr;gap:3px;font-size:10.5px;word-break:break-word}
.state__m{margin-top:0}
.rule__ex{display:flex;flex-direction:column;gap:14px}.dds{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dd{margin:0;border:1px dashed rgba(242,240,234,.16);border-radius:16px;overflow:hidden}.dd figcaption{padding:8px 14px;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;border-bottom:1px dashed rgba(242,240,234,.12)}
.dd--do figcaption{color:#A3E635}.dd--dont figcaption{color:#FF5A1F}.dd--dont{border-color:rgba(255,90,31,.35)}
.dd__stage{min-height:128px;display:flex;align-items:center;justify-content:center;padding:16px;background-image:radial-gradient(#26262A 1px,transparent 1.2px);background-size:14px 14px}
.target{display:inline-flex;padding:7px;border:1px dashed rgba(163,230,53,.6);border-radius:999px}
.is-kbd{outline:0}.is-off{opacity:.45}
.x{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-left:2px;border-radius:999px;background:color-mix(in srgb,var(--t) 22%,transparent);font-size:12px}
.strip{display:flex;gap:10px}.strip__c{display:flex;flex-direction:column;align-items:center;gap:8px}.strip__c small{font-family:'Geist Mono',monospace;font-size:9.5px;letter-spacing:.1em;color:#6E6B66}
.tbl tbody tr:last-child td{border-bottom:0}
.moretok summary{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-top:1px dashed rgba(242,240,234,.18);list-style:none;cursor:pointer;font-family:'Geist Mono',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#D9D7D1}.moretok summary::-webkit-details-marker{display:none}
.moretok[open] summary .ico{transform:rotate(180deg)}.moretok .tbl{margin-top:0}
.tt{margin-top:56px}.tt__head{margin-bottom:8px}.tt__head h3{display:flex;align-items:center;gap:12px;margin:0 0 8px;font-size:24px;font-weight:800;letter-spacing:-.03em}
.tbl--tok{table-layout:fixed}.tbl--tok td{vertical-align:top;padding:10px 16px 10px 0}.tt__tok{color:#38BDF8}
.rd+.rd{margin-top:8px}.rd__w{display:block;font-family:Geist,system-ui,sans-serif;font-size:13px;color:#F2F0EA;margin-bottom:3px}
.css{font-size:11.5px}.css__s{color:#A78BFA}.css__b{color:#6E6B66}.css__p{color:#2DD4BF}.css__v{color:#8A8A8A}
.w3c{display:inline-flex;align-items:center;gap:7px;color:#D9D7D1;text-decoration:none;max-width:100%}.w3c span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-bottom:1px dashed rgba(242,240,234,.3)}.w3c .ico{width:12px;height:12px;color:#38BDF8}.w3c .ico:last-child{color:#8A8A8A}.w3c:hover span{color:#F2F0EA;border-bottom-color:#F2F0EA}.w3c--none{color:#6E6B66}
.kit{margin-top:8px}.kit__head{margin-bottom:16px}.kit__head h3{display:flex;align-items:center;gap:12px;margin:0 0 8px;font-size:24px;font-weight:800;letter-spacing:-.03em}
.foot{margin:120px 0 0;padding:72px 64px 36px;background:#161616;border-top:1px dashed rgba(242,240,234,.18)}
.foot__lead{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:56px}.foot__lead .logo b{font-size:44px}.foot__lead p{margin:0;font-size:28px;font-weight:700;letter-spacing:-.03em;line-height:1.15;text-align:right;color:#8A8A8A}.foot__lead p span{color:#F2F0EA}
.foot__cols{display:grid;grid-template-columns:repeat(6,1fr);gap:24px;padding-bottom:48px}.foot__cols ul{list-style:none;margin:16px 0 0;padding:0}.foot__cols li{padding:5px 0}.foot__cols a{font-size:14px;color:#D9D7D1;text-decoration:none}
.foot__bar{display:flex;justify-content:space-between;gap:24px;padding-top:22px;border-top:1px dashed rgba(242,240,234,.14);font-family:'Geist Mono',monospace;font-size:10.5px;letter-spacing:.1em;color:#6E6B66}.foot__legal{display:flex;gap:18px}.foot__legal a{text-decoration:none}
.b{--gap:20px}
.pair,.cards,.cards--states,.dds,.used,.close,.rule__ex,.flow{gap:var(--gap)}.rule{column-gap:40px}
.nt{display:inline-flex;flex-direction:column;align-items:center;gap:12px}.nt__c{font-size:10.5px;color:#8A8A8A}
.card--group .card__stage{border-top:0}
.grp{display:flex;align-items:center;gap:12px;padding:16px}.grp__id{display:inline-flex;align-items:center;height:28px;padding:0 9px;border-radius:3px;background:#A78BFA;color:#161616;font-family:'Geist Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.08em}
.grp__n{font-size:20px;font-weight:800;letter-spacing:-.02em}.grp__c{margin-left:auto;display:inline-flex;align-items:center;gap:8px;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;color:#8A8A8A}.grp__k{color:#A78BFA;font-size:13px;font-weight:800;letter-spacing:0}
.part{display:flex;align-items:center;justify-content:space-between;margin:0 64px;padding:22px 0;border-bottom:1px dashed rgba(242,240,234,.18);font-family:'Geist Mono',monospace;font-size:11px;letter-spacing:.14em;color:#8A8A8A}.part--end{margin-top:72px;border-bottom:0;border-top:1px dashed rgba(242,240,234,.18)}
${optCss}
${tabCss}
${casCss}
`;

// The canvas caps a board at 8000px, so the page is two stacked boards: hero to States, then
// Facets down to the footer. Heights come from a render (pass --heights=<h1>,<h2> to record them).
const TITLE = "02 Segments · Unit page template · Chip";
const part = (n, end = false) => `<div class="part${end ? " part--end" : ""}"><span>${esc(TITLE.toUpperCase())}</span><span class="eyebrow--n">BOARD ${ncube(n)} OF ${ncube(2)}${end ? " · CONTINUES ON 2 ↓" : ""}</span></div>`;
const BOARDS = [
  { file: "02-segments-chip-template.dc.html", title: `${TITLE} · 1 of 2`, body: `<div class="b">${optRadios}${tabRadios}${header}${hero}${levers}${paste}${pair}${variants}${states}${part(1, true)}</div>` },
  { file: "02-segments-chip-template-2.dc.html", title: `${TITLE} · 2 of 2`, body: `<div class="b" style="padding-bottom:0;padding-top:28px">${part(2)}${facets}${rules}${composition}${identity}${cascade}${closing}${footer}</div>` },
];
const heights = (process.argv.find((a) => a.startsWith("--heights="))?.slice(10).split(",").map(Number)) ?? [];
const page = (b, h) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Firehorse · ${esc(b.title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800&amp;family=Inter:wght@700&amp;family=Hanken+Grotesk:wght@700&amp;family=Archivo:wght@700&amp;family=Geist+Mono:wght@400;500;700&amp;display=swap">
<style>${css.replace(/\n/g, "")}</style>
</helmet>
${b.body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${h || 8000}}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
BOARDS.forEach((b, i) => {
  const out = path.resolve(here, "../project", b.file);
  const html = page(b, heights[i]);
  writeFileSync(out, html);
  console.log(`wrote ${path.relative(process.cwd(), out)} (${html.length} bytes${heights[i] ? `, ${heights[i]}px` : ""})`);
});

// With measured heights, stack the two boards on page 02 Segments, right of the Details boards.
if (heights.length === BOARDS.length) {
  const canvasPath = path.resolve(here, "../project/canvas.json");
  const canvas = JSON.parse(readFileSync(canvasPath, "utf8"));
  const anchor = canvas.boards[BOARDS[0].file] ?? { x: 3040, y: 0 };
  const boards = {};
  for (const [k, val] of Object.entries(canvas.boards)) {
    if (BOARDS.some((b) => b.file === k)) continue;
    boards[k] = val;
    if (k === "02-segments-details-table.dc.html") {
      let y = anchor.y;
      BOARDS.forEach((b, i) => {
        boards[b.file] = { page: "segments", x: anchor.x, y, h: heights[i], w: 1440, title: b.title };
        y += heights[i] + 80;
      });
    }
  }
  canvas.boards = boards;
  writeFileSync(canvasPath, `${JSON.stringify(canvas, null, 2)}\n`);
  console.log(`placed ${BOARDS.length} boards in canvas.json`);
}
