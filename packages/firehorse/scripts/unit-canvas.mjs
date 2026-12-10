// Unit page template from the canvas (Helm idea #237, relay plan R5, built by Claude 2026-11-28).
// Source of truth: the live canvas "Firehorse · Level pages", boards "02 Segments · Family page template · Chip ·
// 1 of 2" and "· 2 of 2" (repo copies in docs/design/level-pages/live/ at the repo root). The markup below follows those boards section by
// section; every class is the board's own with the cv- prefix, styled by ../../apps/site/src/templates-canvas.css (each rule notes its
// board and section; ../../apps/site/src/templates-canvas.ledger.md lists them for R8). Every value comes from the unit's data
// (unitPage(id), the same object that writes <path>/<ID>.json) and from its real Firehorse markup: the board drew a
// stand-in chip, the site renders the real component, so one template serves every family, group and variant.
//
// Order (the boards): hero · 01 Levers and tokens · 02 Code · Interfaces · 03 Variants · 04 States · 05 Facets ·
// 06 Rules and examples · 07 Composition · 08 Identity and versions · 09 Cascade · Build with Firehorse.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { unitStates, stateMarkup, announces } from "./states-section.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

// Board colours (the six levels). Section numbers take these in the boards' order.
export const LEVEL_HEX = { settings: "#38BDF8", segments: "#A78BFA", composites: "#2DD4BF", components: "#FBBF24", structures: "#FF5A1F", templates: "#A3E635" };
const TONE_HEX = { sky: "#38BDF8", teal: "#2DD4BF", lime: "#A3E635", amber: "#FBBF24", orange: "#FF5A1F", rose: "#FB7185", fuchsia: "#E879F9", violet: "#A78BFA", accent: "#DA3A00" };
const TONES = ["sky", "teal", "lime", "amber", "orange", "rose", "fuchsia", "violet"];
const API = "#38BDF8", MCP = "#FF5A1F";

// —— icons (copied from the boards) ——————————————————————————————————————————————————————————————
const I = {
  api: `<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true" style="fill:none;stroke:${API};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/></svg>`,
  mcp: `<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true" style="fill:${MCP}"><path d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8 6.6 6.6Z"/></svg>`,
  copy: `<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:${API};stroke-width:2"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>`,
  copyPlain: `<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>`,
  send: `<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true" style="fill:${MCP}"><path d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8 6.6 6.6Z"></path></svg>`,
  out: `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4.5 3H9v4.5" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"></path></svg>`,
  out11: `<svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4.5 3H9v4.5" style="fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"></path></svg>`,
  chev: (c = "currentColor") => `<svg class="cv-sgch" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 3.8 5 6.2 7.5 3.8" style="fill:none;stroke:${c};stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round"></path></svg>`,
  globe: `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:#8A8A8A;stroke-width:1.6"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"></path></svg>`,
  right: (c) => `<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" style="fill:none;stroke:${c};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`,
  settings: `<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" style="display:block"><g><polygon style="fill:#161616;stroke:#38BDF8;stroke-width:1.3;stroke-linejoin:round;" points="1.82,10.31 7.57,10.31 12.18,5.64 6.99,5.64"></polygon></g></svg>`,
  segments: (c) => `<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" style="display:block"><g><polygon style="fill:${c}40;stroke:${c};stroke-width:1.3;stroke-linejoin:round;" points="3.55,6.73 3.55,12.18 8.4,6.73 8.4,1.82"></polygon></g></svg>`,
  tag: (c) => `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:${c};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><path d="M20 12 12 20 4 12l8-8h8z"/><circle cx="16" cy="8" r="1.4"/></svg>`,
  fact: {
    variants: (c) => `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:${c};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>`,
    level: (c) => `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:${c};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M12 3v14M6 11l6 6 6-6M5 21h14"/></svg>`,
    states: (c) => `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:${c};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>`,
    rules: (c) => `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:${c};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 6h16M4 12h10M4 18h6"/></svg>`,
    tokens: (c) => `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:${c};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M7 7h10v10H7z"/><path d="M3 12h4M17 12h4"/></svg>`,
    status: (c) => `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:${c};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>`,
  },
  cubeApi: `<svg viewBox="0 0 40 40" width="52" height="52" aria-hidden="true" style="display:block;flex:none"><polygon points="20,4 35,12.5 20,21 5,12.5" style="fill:#38BDF833;stroke:#38BDF8;stroke-width:1.3;stroke-linejoin:round"/><polygon points="5,12.5 20,21 20,37 5,28.5" style="fill:#161616;stroke:#38BDF8;stroke-width:1.3;stroke-linejoin:round"/><polygon points="35,12.5 20,21 20,37 35,28.5" style="fill:#1C1C1F;stroke:#38BDF8;stroke-width:1.3;stroke-linejoin:round"/><g transform="translate(-6.5 -0.4)"><path d="M17 25.5 14 28.5 17 31.5M23 25.5 26 28.5 23 31.5M21.2 24.6 18.8 32.4" style="fill:none;stroke:#38BDF8;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"/></g></svg>`,
  cubeMcp: `<svg viewBox="0 0 40 40" width="52" height="52" aria-hidden="true" style="display:block;flex:none"><polygon points="20,4 35,12.5 20,21 5,12.5" style="fill:#FF5A1F33;stroke:#FF5A1F;stroke-width:1.3;stroke-linejoin:round"/><polygon points="5,12.5 20,21 20,37 5,28.5" style="fill:#161616;stroke:#FF5A1F;stroke-width:1.3;stroke-linejoin:round"/><polygon points="35,12.5 20,21 20,37 35,28.5" style="fill:#1C1C1F;stroke:#FF5A1F;stroke-width:1.3;stroke-linejoin:round"/><g transform="translate(-7.5 2.5)"><path d="M20 21.2 21.1 25 24.9 26.1 21.1 27.2 20 31 18.9 27.2 15.1 26.1 18.9 25Z" style="fill:#FF5A1F"/></g></svg>`,
};

const ARR = `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"></path></svg>`;
const GO = `<svg width="13" height="13" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4.5 3H9v4.5" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"></path></svg>`;

// —— code blocks (board: "code block with tabs"; CSS-only tabs on class-named radios) ——————————————
const nb = (s) => esc(s).replace(/ /g, "&#160;");
const hl = {
  html: (line) => {
    if (/^\s*<!--/.test(line)) return `<span class="cv-c-cm">${nb(line)}</span>`;
    return line.split(/(<\/?[a-zA-Z][\w-]*|\s[\w:-]+(?==)|="[^"]*"|>)/).map((t) => {
      if (!t) return "";
      let m;
      if ((m = /^<(\/?)([\w-]+)$/.exec(t))) return `&lt;${m[1]}<span class="cv-c-tg">${m[2]}</span>`;
      if (/^\s[\w:-]+$/.test(t)) return `&#160;<span class="cv-c-at">${esc(t.trim())}</span>`;
      if (/^="/.test(t)) return `=<span class="cv-c-st">${nb(t.slice(1))}</span>`;
      if (t === ">") return "&gt;";
      return nb(t);
    }).join("");
  },
  css: (line) => {
    const [code, cm] = line.split(/(?=\/\*)/);
    const c = nb(code ?? "").replace(/var\((--[\w-]+)/g, 'var(<span class="cv-c-at">$1</span>').replace(/^(&#160;)*(--[\w-]+)(?=:)/, (m, sp, v) => `${m.slice(0, m.length - v.length)}<span class="cv-c-at">${v}</span>`);
    return c + (cm ? `<span class="cv-c-cm">${nb(cm)}</span>` : "");
  },
  json: (line) => nb(line).replace(/(&quot;[^&]*?&quot;)(:)/g, '<span class="cv-c-at">$1</span>$2').replace(/(:&#160;|^(?:&#160;)*|\[|,&#160;)(&quot;.*?&quot;)/g, '$1<span class="cv-c-st">$2</span>').replace(/(:&#160;)(-?\d[\d.]*|true|false|null)/g, '$1<span class="cv-c-nm">$2</span>'),
  js: (line) => {
    if (/^\s*\/\//.test(line)) return `<span class="cv-c-cm">${nb(line)}</span>`;
    return nb(line).replace(/(&quot;[^&]*?&quot;)/g, '<span class="cv-c-st">$1</span>').replace(/^(GET|POST)(&#160;)/, '<span class="cv-c-kw">$1</span>$2');
  },
};
const pre = (text, lang, n) => `<pre class="cv-cb__p cv-cb__p--${n}" tabindex="0">${String(text).replace(/\n+$/, "").split("\n").map((l, k) => `<span class="cv-cl"><span class="cv-c-ln" data-n="${String(k + 1).padStart(2, " ")}" aria-hidden="true"></span>${(hl[lang] ?? nb)(l)}</span>`).join("")}</pre>`;
let cbN = 0;
/** One tabbed code panel: tabs [{ label, text, lang }]. */
const codeBox = (tabs, { send = true, style = "" } = {}) => {
  const n = `cvcb${++cbN}`;
  return `<div class="cv-cb"${style ? ` style="${style}"` : ""}>
${tabs.map((t, k) => `<input type="radio" name="${n}" id="${n}-${k + 1}" class="cv-cb__r cv-cb__r--${k + 1}"${k ? "" : " checked"}>`).join("")}
<div class="cv-cb__bar"><div class="cv-cb__tabs">${tabs.map((t, k) => `<label for="${n}-${k + 1}">${esc(t.label)}</label>`).join("")}</div>
<div class="cv-cb__acts"><button type="button" class="cv-cb__btn" data-cv-copy>${I.copy}COPY</button>${send ? `<button type="button" class="cv-cb__btn" data-lv-agents-open>${I.send}SEND TO AN AGENT</button>` : ""}</div></div>
${tabs.map((t, k) => pre(t.text, t.lang, k + 1)).join("\n")}
</div>`;
};

// —— section head (board: .fp-hd, number dot, h2 with number cubes, op chips) ————————————————————
const nc = (n) => `<span class="cv-nc">${esc(n)}</span>`;
const op = (kind, label) => `<span class="cv-fp-op cv-fp-op--${kind}">${kind === "api" ? I.api : I.mcp}${esc(label)}</span>`;
const head = (no, label, colour, h2, p, ops = []) => `<div class="cv-fp-hd">
<div class="cv-fp-hd__l"><span class="cv-fp-no" style="--lv:${colour}"><i></i>${no ? `${no} · ` : ""}${esc(label)}</span>
<h2 class="cv-fp-h2" style="--lv:${colour}">${h2}</h2>
${p ? `<p class="cv-fp-p">${p}</p>` : ""}</div>
${ops.length ? `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">${ops.map(([k, l]) => op(k, l)).join("")}</div>` : ""}
</div>`;
const section = (label, body, extra = "", region = "") => `<section class="cv-fp-sec${extra ? ` ${extra}` : ""}" aria-label="${esc(label)}"${region ? ` data-fh-region="${region}"` : ""}>\n${body}\n</section>`;

// —— helpers on the unit's data ———————————————————————————————————————————————————————————————
const opName = (p, slug) => p.operations?.find((o) => o.operation === slug)?.operation ?? slug;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** The first one or two sentences of the summary, as the hero's short lede; attributes and classes in white. */
const shortLede = (s = "") => {
  const sentences = s.split(/(?<=\.)\s+/).filter(Boolean);
  let out = "";
  for (const x of sentences) { if ((out + x).length > 190 && out) break; out += (out ? " " : "") + x; }
  return esc(out).replace(/(data-[\w-]+|fh-[\w-]+|--fh-[\w-]+)/g, '<span class="cv-hi">$1</span>');
};
const PROP_WORDS = { "block-size": "the height", "inline-size": "the width", "min-block-size": "the least height", "border-style": "the edge style", "border-color": "the edge colour", "border-width": "the edge width", "border-radius": "the corners", "background-color": "the fill", background: "the fill", color: "text colour", padding: "the inner space", "padding-inline": "the side space", "padding-block": "top and bottom space", gap: "the space between parts", "font-size": "the text size", "font-family": "the typeface", "font-weight": "the weight", "letter-spacing": "the letter spacing", "line-height": "the line height", transition: "the transition", animation: "the animation", cursor: "the pointer", mask: "the icon shape", "box-shadow": "the shadow", outline: "the focus ring", "outline-offset": "the focus ring's offset" };
/** "root block-size" → { props: [block-size], words } */
const tokenUse = (uses = []) => {
  const props = [...new Set(uses.map((u) => u.split(" ").pop()).filter((x) => !x.startsWith("--")))];
  const words = props.map((x) => PROP_WORDS[x] ?? x.replace(/-/g, " ")).filter((v, i, a) => a.indexOf(v) === i);
  return { props, words: words.length ? `Sets ${words.join(", ")}` : "Read through a private value" };
};
let tokenValues;
/** The value each --fh-* token is declared with in src/tokens (its default theme). */
const valueOf = (name) => {
  tokenValues ??= new Map(readdirSync(join(root, "src/tokens")).filter((n) => n.endsWith(".css")).flatMap((n) => [...readFileSync(join(root, "src/tokens", n), "utf8").matchAll(/(--fh-[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])).reverse());
  return tokenValues.get(name) ?? "";
};
/** The base rule of the unit's root class in its source CSS (".fh-chip { … }"), as written. */
export const baseRuleOf = (files = [], rootClass) => {
  if (!rootClass) return "";
  for (const f of files) {
    const p = join(root, f);
    if (!existsSync(p)) continue;
    const css = readFileSync(p, "utf8");
    const m = new RegExp(`(^|\\n)\\s*\\.${rootClass}\\s*\\{([^}]*)\\}`).exec(css);
    if (m) return `.${rootClass} {\n${m[2].replace(/^\n+|\s+$/g, "").split("\n").map((l) => "  " + l.trim()).filter((l) => l.trim()).join("\n")}\n}`;
  }
  return "";
};

// ═════ HERO (board 1 of 2, top: title, lede, call, the unit in its etched ring with the lever tree, facts row) ═════
/** One lever pill with its options as a dropdown (board: .eye.eye--xs.sgc, .sgm, .sgi). */
const pill = (lv, colour, at) => `<div class="cv-eye cv-eye--xs cv-in-ch cv-sgc" tabindex="0" style="--d:${at}s" data-cv-lever="${esc(lv.key)}" data-cv-attr="${esc(lv.attr ?? "")}">
<span class="cv-eye__seg"><span style="color:${colour}">${esc(lv.label.toUpperCase())}</span><strong data-cv-now>${esc(lv.labels[lv.def] ?? lv.def)}</strong>${I.chev()}</span>
<div class="cv-sgm" role="group" aria-label="${esc(lv.label)} options">${lv.steps.map((s) => `<button type="button" class="cv-sgi cv-xi" data-cv-set="${esc(s)}"${s === lv.def ? " data-on" : ""}>${lv.swatch ? `<i style="width:10px;height:10px;border-radius:50%;background:${lv.swatch[s] ?? "transparent"}"></i>` : ""}<span>${esc(lv.labels[s] ?? cap(s))}</span></button>`).join("")}</div>
</div>`;

/** The lever tree: a trunk from the unit, one branch for Settings and one for Segments, a pill per lever, dashed
 *  leaders, and one dot at a time travelling from each pill to the unit (board: .cpw, .in-ln, .fpl). */
function leverTree(settings, segments, colour, unitHtml, wide = false) {
  const ROW = 38, TOP = 24;
  const sY = settings.map((_, k) => TOP + k * ROW);
  const gY = segments.map((_, k) => TOP + (settings.length + 1.4) * ROW + k * ROW);
  const all = [...sY, ...gY];
  if (!all.length) return `<div class="cv-cpw cv-cpw--bare" style="height:232px" data-fh-region="specimen"><div class="cv-in-av" style="top:116px${wide ? ";left:190px" : ""}">${unitHtml}</div></div>`;
  const height = Math.max(...all, 200) + 32;
  const unitY = Math.round((Math.min(...all) + Math.max(...all)) / 2);
  const bS = settings.length ? Math.round((sY[0] + sY[sY.length - 1]) / 2) : unitY;
  const bG = segments.length ? Math.round((gY[0] + gY[gY.length - 1]) / 2) : unitY;
  // A segment sits on the tree's left edge (the board). A wider unit (composites and up) gets its own slot, left of a
  // tighter tree, so it never crosses the title: the leader starts under the unit's centre, hidden by its frame.
  const OFF = wide ? 400 : 0, UNIT_AT = wide ? 190 : 20;
  const [TRUNK, NODE, BRANCH, PILL, UNIT_X] = wide ? [OFF + 20, OFF + 40, OFF + 150, OFF + 172, UNIT_AT] : [140, 160, 292, 318, 117];
  const WIDTH = wide ? PILL + 210 : 696;
  const ln = (d, at) => `<g class="cv-in-ln" style="--d:${at.toFixed(2)}s"><path d="${d}" style="fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4"></path></g>`;
  let lines = ln(`M${UNIT_X} ${unitY} H${TRUNK}`, 0.45) + ln(`M${TRUNK} ${Math.min(bS, bG)} V${Math.max(bS, bG)}`, 0.45);
  if (settings.length) lines += ln(`M${TRUNK} ${bS} H${NODE}`, 0.5) + ln(`M${NODE} ${bS} H${BRANCH}`, 0.5) + ln(`M${BRANCH} ${sY[0]} V${sY[sY.length - 1]}`, 0.5) + sY.map((y, k) => ln(`M${BRANCH} ${y} H${PILL}`, 0.65 + k * 0.05)).join("");
  if (segments.length) lines += ln(`M${TRUNK} ${bG} H${NODE}`, 0.6) + ln(`M${NODE} ${bG} H${BRANCH}`, 0.6) + ln(`M${BRANCH} ${gY[0]} V${gY[gY.length - 1]}`, 0.6) + gY.map((y, k) => ln(`M${BRANCH} ${y} H${PILL}`, 0.65 + (settings.length + k) * 0.05)).join("");
  // Travelling dots: one per pill, each in its own window of a shared cycle, so only one moves at a time.
  const paths = [...sY.map((y) => `M${PILL} ${y} H${BRANCH} V${bS} H${TRUNK} V${unitY} H${UNIT_X}`), ...gY.map((y) => `M${PILL} ${y} H${BRANCH} V${bG} H${TRUNK} V${unitY} H${UNIT_X}`)];
  const slot = 100 / Math.max(paths.length, 1), cycle = Math.max(paths.length * 6, 30);
  const dots = paths.map((d, k) => `<span class="cv-fpl" style="offset-path:path('${d}');animation:cv-fpl-go ${cycle}s ease-in-out infinite;animation-delay:${(1.9 + (k * cycle * slot) / 100).toFixed(2)}s;--c:${k < sY.length ? "#38BDF8" : colour}" aria-hidden="true"></span>`).join("");
  return `<div class="cv-cpw" style="height:${height}px${wide ? `;inline-size:${WIDTH}px` : ""}" data-fh-region="specimen">
<svg width="${WIDTH}" height="${height}" style="position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">${lines}</svg>
${dots}
<div class="cv-in-av" style="top:${unitY}px${wide ? `;left:${UNIT_AT}px` : ""}">${unitHtml}</div>
${settings.length ? `<div class="cv-eye cv-eye--xs cv-tnode cv-in-ch" style="--d:0.55s;left:${NODE}px;top:${bS - 15}px">${I.settings}<span style="color:#F2F0EA;letter-spacing:.1em">SETTINGS</span></div>` : ""}
${settings.map((lv, k) => `<div class="cv-tree-at" style="left:${PILL}px;top:${sY[k] - 15}px">${pill(lv, "#38BDF8", 0.7 + k * 0.05)}</div>`).join("")}
${segments.length ? `<div class="cv-eye cv-eye--xs cv-tnode cv-in-ch" style="--d:0.65s;left:${NODE}px;top:${bG - 15}px">${I.segments(colour)}<span style="color:#F2F0EA;letter-spacing:.1em">SEGMENTS</span></div>` : ""}
${segments.map((lv, k) => `<div class="cv-tree-at" style="left:${PILL}px;top:${gY[k] - 15}px">${pill(lv, colour, 0.95 + k * 0.05)}</div>`).join("")}
</div>`;
}

const cells = (n, on, cls = "cells") => `<span class="cv-fg cv-fg--${cls}">${Array.from({ length: n }, (_, k) => `<i${k < on ? ' data-on=""' : ""}></i>`).join("")}</span>`;
/** The facts row: six facts and the two actions (board: .ffs.ffs--etched, .ff). */
function factsRow(u) {
  const { p, levelHex, level } = u;
  const states = p.states ?? [];
  const drawn = states.filter((s) => s.coverage === "present").length, missing = states.filter((s) => s.coverage === "missing").length;
  const rules = p.rules ?? [], house = rules.filter((r) => r.house_rule).length;
  const tokens = p.tokens?.list?.length ?? 0, levers = p.counts?.levers ?? (p.levers ?? []).length;
  const latest = p.versions?.latest;
  const nVar = u.variantCount, nGroups = u.groups.length;
  const lvN = Number(level.n), LEVELS = 6;
  const ff = (key, colour, label, g, b, small) => `<div class="cv-ff" style="--lv:${colour}"><span class="cv-ff__k">${I.fact[key](colour)}${label}</span><div class="cv-ff__v">${g}<span><b>${b}</b><small>${small}</small></span></div></div>`;
  return `<div class="cv-ffs cv-ffs--etched" style="--lv:${levelHex}">
${ff("variants", levelHex, "Variants", cells(Math.min(Math.max(nVar, 1), 12), Math.min(nVar, 12)), nVar || 1, u.scope === "family" ? `in ${plural(nGroups, "group")}` : u.scope === "group" ? `in ${esc(u.name)}` : `in ${esc(u.group?.name ?? "")}`)}
${ff("level", LEVEL_HEX.settings, "Level", cells(LEVELS, lvN, "bars"), esc(level.name), `${u.scope} · level ${lvN}`)}
${ff("states", LEVEL_HEX.composites, "States", cells(Math.max(states.length, 1), drawn), `${drawn} drawn`, `${missing} missing`)}
${ff("rules", LEVEL_HEX.components, "Rules", cells(Math.max(rules.length + 1, 2), rules.length), `${rules.length} apply`, plural(house, "house rule"))}
${ff("tokens", LEVEL_HEX.structures, "Tokens", cells(6, Math.min(5, Math.ceil(tokens / 5))), `${tokens} read`, `${plural(levers, "lever")} bound`)}
${ff("status", LEVEL_HEX.templates, "Status", cells(3, 3), `${cap(u.status)} · ${u.tier}`, `${latest ? `v${latest.version} · ` : ""}${plural(p.versions?.count ?? 0, "version")}`)}
<div class="cv-ff cv-ff--acts"><button type="button" class="cv-ffb" data-cv-copy-markup>COPY MARKUP</button><button type="button" class="cv-ffb" data-lv-agents-open>SEND TO AN AGENT</button></div>
</div>`;
}

/** The two lever sets the hero and section 01 show: Settings (every part shares them) and Segments (the unit's own). */
export function leverSets(u) {
  const LABELS = { xs: "XS", sm: "S", md: "M", lg: "L", xl: "XL" };
  const settings = (u.p.universal_levers ?? []).filter((x) => x.attribute).map((x) => {
    const bound = (u.p.levers ?? []).find((b) => b.family === x.key);
    return { key: x.key, label: bound?.label ?? x.label, attr: x.attribute, steps: x.steps, def: x.key === "size" ? "xl" : x.default, labels: x.key === "size" ? LABELS : {}, tokens: [] };
  });
  const segments = [];
  // The unit's own colour: data-tone, when its CSS reads the tone.
  if (u.toned) segments.push({ key: "tone", label: "Tone", attr: "data-tone", steps: TONES, def: u.defaultTone ?? "violet", labels: {}, swatch: TONE_HEX, tokens: ["--fh-tone"] });
  // Its styles: the modifier classes its variants use (fh-chip--tone, fh-chip--solid), plus the plain root.
  if (u.modifiers.length) segments.push({ key: "style", label: "Style", cls: true, steps: ["", ...u.modifiers], def: u.defaultModifier ?? "", labels: { "": "Plain", ...Object.fromEntries(u.modifiers.map((m) => [m, cap(m.replace(/-/g, " "))])) }, tokens: [] });
  // Levers Helm binds on the unit below the settings level.
  for (const b of (u.p.levers ?? []).filter((x) => x.level !== "settings" && x.options?.length)) {
    segments.push({ key: b.key, label: b.label, attr: b.attribute ?? null, steps: b.options.map((o) => o.value), def: b.default, labels: Object.fromEntries(b.options.map((o) => [o.value, o.label])), tokens: [] });
  }
  // A setting set (u.setAttrs): only the levers that tell its examples apart, which pick the example shown. Size on a
  // tone would be a page control, not the setting's own (Rascode, 2026-11-28).
  if (u.setAttrs) {
    const own = new Set(u.setAttrs);
    return {
      settings: settings.filter((x) => own.has(x.attr)).map((x) => ({ ...x, def: x.steps.includes("md") && x.key === "size" ? "md" : x.def })),
      segments: own.has("data-tone") ? [{ key: "tone", label: "Tone", attr: "data-tone", steps: TONES, def: u.defaultTone ?? "sky", labels: {}, swatch: TONE_HEX, tokens: ["--fh-tone"] }] : [],
    };
  }
  return { settings, segments };
}

export function hero(u) {
  const { levelHex } = u;
  const { settings, segments } = leverSets(u);
  const wide = u.level?.key !== "segments"; // a setting set is a scale, wider than one segment
  const unitHtml = `<div class="cv-hunit${wide ? " cv-hunit--wide" : ""}${u.setAttrs ? " cv-hunit--set" : ""}" data-cv-specimen${wide ? "" : ' data-fh-size="xl" data-fh-radius="round"'}><span class="cv-hring" aria-hidden="true"></span><svg class="cv-hce" aria-hidden="true"><rect></rect></svg><div class="cv-hunit__in" data-cv-target>${u.heroMarkup}</div></div>`;
  return `<div class="cv-hero${wide ? " cv-hero--wide" : ""}" style="--lv:${levelHex}">
<div class="cv-hero__copy">
<div class="cv-in-tt">
<div class="cv-hero__eye"><i style="background:${levelHex};box-shadow:0 0 0 3px ${levelHex}26" data-cv-from="eye"></i><span>${esc(u.eyebrow)}</span></div>
<div class="cv-hero__lede">${shortLede(u.p.summary || u.blurb)}</div>
<div class="cv-hero__cta"><button type="button" class="cv-fha cv-fha--xl" data-lv-agents-open><span class="cv-fha__l">Send to an agent</span><span class="cv-fha__d">get_component</span>${I.out}</button></div>
</div>
<h1 class="cv-hero__title" id="page-title"><span style="color:${levelHex}">${esc(u.name)}</span><span class="cv-hero__dot" data-cv-from="title" aria-hidden="true"></span></h1>
</div>
${leverTree(settings, segments, levelHex, unitHtml, wide)}
<svg class="cv-hero__links" aria-hidden="true" data-cv-links></svg>
</div>
${factsRow(u)}`;
}

// ═════ CUSTOMIZE (board 1 of 2 levers and tokens + board 2 of 2 cascade, one section since 2026-11-28) ═════
// The levers to try, the tokens they read, then the cascade: change it once and follow it down.
function customizeSection(u, no) {
  const { p } = u;
  const { settings, segments } = leverSets(u);
  const bound = p.counts?.levers ?? (p.levers ?? []).length, tokens = p.tokens?.list?.length ?? 0;
  let n = 0;
  const row = (lv) => `<div class="cv-spc__row" data-cv-lever="${esc(lv.key)}" data-cv-attr="${esc(lv.attr ?? "")}"><span class="cv-spc__k"><i></i><span class="cv-spc__n">${String(++n).padStart(2, "0")} · </span>${esc(lv.label)}<b data-cv-now>${esc(lv.labels[lv.def] ?? cap(lv.def) ?? "")}</b></span>
<div class="cv-spc__o${lv.swatch ? " cv-spc__o--sw" : ""}" role="group" aria-label="${esc(lv.label)}">${lv.steps.map((s) => `<button type="button" class="cv-xo" data-cv-set="${esc(s)}"${s === lv.def ? " data-on" : ""}>${lv.swatch ? `<s style="background:${lv.swatch[s]}"></s><span>${esc(cap(s))}</span>` : esc(lv.labels[s] ?? cap(s))}</button>`).join("")}</div></div>`;
  const noun = u.noun;
  const nLev = settings.length + segments.length;
  const setHead = u.setAttrs && `${nc(nLev)} lever${nLev === 1 ? "" : "s"}, ${nc(u.variantCount)} to pick from`;
  const setLede = u.setAttrs && (nLev ? `${esc(u.name)} is a set. ${nLev === 1 ? "The lever" : "Each lever"} on the left picks which one shows, and the example on the right follows. Below: the tokens it reads, and how one change reaches every page.` : `${esc(u.name)} is a set, shown one example at a time; every example has its own card in Variants. Below: the tokens it reads, and how one change reaches every page.`);
  return section("Customize", `${head(no, "Customize", LEVEL_HEX.settings, setHead || `${nc(bound)} lever${bound === 1 ? "" : "s"} bound, ${nc(tokens)} tokens read`,
    setLede || (`Try every way you can style a ${esc(noun)}. Settings are the choices every Firehorse part shares, like size and font. Segments are the ones that belong to ${esc(/s$/.test(noun) ? noun : `${noun}s`)}${segments.length ? `, like ${segments.map((s) => s.label.toLowerCase()).slice(0, 2).join(" and ")}` : ""}. Change any of them and the ${esc(noun)} on the right updates as you go; then see the tokens it reads and how one change reaches every page.`),
    [["api", opName(p, "firehorse.components.tokens.get")], ["mcp", "get_tokens"]])}
<div class="cv-fp-split cv-lvs" data-cv-levers>
<div class="cv-lvt">
<input type="radio" name="cvlvt" id="cvlvt-1" class="cv-lvt__r cv-lvt__r--1"${settings.length || !segments.length ? " checked" : ""}><input type="radio" name="cvlvt" id="cvlvt-2" class="cv-lvt__r cv-lvt__r--2"${settings.length || !segments.length ? "" : " checked"}>
<div class="cv-lvt__tabs" role="group" aria-label="Lever groups">${settings.length ? `<label for="cvlvt-1" class="cv-lvt__tab cv-lvt__tab--1">${I.settings}Settings</label>` : ""}${segments.length ? `<label for="cvlvt-2" class="cv-lvt__tab cv-lvt__tab--2">${I.segments(u.levelHex)}Segments</label>` : ""}</div>
<div class="cv-spc cv-lvp cv-lvp--1">${settings.map(row).join("")}</div>
<div class="cv-spc cv-lvp cv-lvp--2">${segments.map(row).join("")}</div>
</div>
<div class="cv-lvstage${u.level?.key !== "segments" ? " cv-lvstage--wide" : ""}${u.setAttrs ? " cv-lvstage--set" : ""}" data-cv-specimen data-fh-size="xl"><div class="cv-lvstage__in" data-cv-target>${u.heroMarkup}</div></div>
</div>
${tokensBox(u)}
${cascadeBlock(u)}`, "cv-lvs-sec");
}

/** The tokens the unit reads, as a table (board 1 of 2, under the code; in Customize since 2026-11-28). */
function tokensBox(u) {
  const { p } = u;
  const toks = (p.tokens?.list ?? []);
  const named = toks.filter((t) => t.w3c), rest = toks.filter((t) => !t.w3c);
  const row = (t) => {
    const use = tokenUse(t.uses);
    return `<tr><td><span class="cv-tk">${esc(t.token)}<button type="button" class="cv-cpy" aria-label="Copy ${esc(t.token)}" data-cv-copy-text="${esc(t.token)}">${I.copyPlain}</button></span></td>
<td><div class="cv-tkuse"><code><span class="cv-c-tg">.${esc(u.rootClass ?? u.noun)}</span> { ${use.props.map((x) => `<span class="cv-c-at">${esc(x)}</span>`).join("; ") || "…"} }</code><small>${esc(use.words)}</small></div></td>
<td>${t.w3c ? `<a class="cv-w3c" href="https://www.designtokens.org/tr/drafts/format/" target="_blank" rel="noopener" title="W3C Design Tokens format: where this naming comes from">${I.globe}<span>${esc(t.w3c.replace(/[{}]/g, ""))}</span>${I.out11}</a>` : `<span class="cv-w3c cv-w3c--none">not in the W3C file yet</span>`}</td></tr>`;
  };
  const table = () => `<table class="cv-tkl"><colgroup><col class="cv-c1"><col class="cv-c2"><col class="cv-c3"></colgroup>`;
  const first = [...named, ...rest].slice(0, 6), more = [...named, ...rest].slice(6);
  return `<div style="margin-top:28px"><div class="cv-fp-box" style="padding:24px 26px">
<div class="cv-tkh"><div><h3>Tokens ${esc(u.name)} reads</h3><p>Each variable its CSS uses, what it sets on the ${esc(u.noun)}, and its name in the W3C Design Tokens format. Copy a token to use it in your own CSS.</p></div></div>
${toks.length ? `${table()}<thead><tr><th>Token</th><th>What it sets</th><th>W3C name</th></tr></thead><tbody>${first.map(row).join("\n")}</tbody></table>
${more.length ? `<details class="cv-tkx"><summary>${I.chev("#F2F0EA")}${more.length} more token${more.length > 1 ? "s" : ""}</summary>${table()}<tbody>${more.map(row).join("\n")}</tbody></table></details>` : ""}` : `<p class="cv-fp-p">${esc(u.name)} reads no tokens of its own.</p>`}
</div></div>`;
}

// ═════ CODE (board 1 of 2: one panel with html, tsx, css, tokens; the API and MCP pair joined it 2026-11-28) ═════
function codeSection(u, no) {
  const { p } = u;
  const file = u.noun.replace(/\s+/g, "-");
  const Comp = u.name.replace(/[^A-Za-z0-9]/g, "");
  const toks = (p.tokens?.list ?? []);
  const named = toks.filter((t) => t.w3c), rest = toks.filter((t) => !t.w3c);
  const html = `<!-- ${u.primary.id} · ${u.primary.name} -->\n${u.markupText}`;
  const tsx = `import { ${Comp} } from "firehorse/react";\n\n<${Comp}${u.defaultTone && u.toned ? ` tone="${u.defaultTone}"` : ""}>${esc(u.primaryLabel)}</${Comp}>`;
  const css = u.cssRule ? `/* the rule ${u.name} ships with */\n${u.cssRule}` : `/* ${u.name} has no rule of its own: it is composed from the parts it places */`;
  const pad = (s, w) => s + " ".repeat(Math.max(1, w - s.length));
  const w = Math.max(20, ...toks.map((t) => t.token.length + valueOf(t.token).length + 4));
  const tokCss = `/* the tokens ${u.name} reads, as CSS variables */\n:root {\n${toks.map((t) => `  ${pad(`${t.token}: ${valueOf(t.token) || "…"};`, w)}${t.w3c ? `/* ${t.w3c.replace(/[{}]/g, "")} */` : ""}`).join("\n")}\n}`;
  const dtcg = {};
  for (const t of named) {
    const path = t.w3c.replace(/[{}]/g, "").split(".");
    let o = dtcg;
    path.slice(0, -1).forEach((k) => { o = o[k] ??= {}; });
    o[path[path.length - 1]] = { $value: valueOf(t.token) || null };
  }
  const tokJson = JSON.stringify(dtcg, null, 2);
  const ifc = interfaceParts(u);
  return section("Code", `${head(no, "Code", u.levelHex, "Copy it. Paste it. It works.",
    `Plain HTML with ${u.rootClass ? "one class" : "Firehorse classes"} and its attributes. It picks up your settings the moment the stylesheet loads. Every way to use ${esc(u.name)} is in one panel: the markup, the React component, its CSS and tokens, and the same data from the Rascode API or the Firehorse MCP server.`,
    [["api", opName(p, "firehorse.components.code.markup.get")], ["mcp", "get_component"]])}
<div data-fh-region="markup">${codeBox([{ label: `${file}.html`, text: html, lang: "html" }, { label: `${Comp}.tsx`, text: tsx, lang: "js" }, { label: `${file}.css`, text: css, lang: "css" }, { label: "tokens.css", text: tokCss, lang: "css" }, { label: "tokens.json", text: tokJson, lang: "json" }, { label: "API", text: ifc.apiText, lang: "js" }, { label: "MCP", text: ifc.mcpText, lang: "js" }], { style: "height:440px" })}</div>
<div class="cv-fp-split cv-ifc-pair" style="align-items:stretch;margin-top:28px">
<div class="cv-fp-box cv-ifc" style="--lv:#38BDF8"><div class="cv-ifc__hd">${I.cubeApi}<div style="display:flex;flex-direction:column;gap:6px"><span class="cv-ifc__aud">For people who build</span><h3 class="cv-ifc__t"><b>A</b> <span>(</span><em>Personal</em><span>)</span> Interface<s>::</s>API<s>::</s>Humans</h3></div></div>
<p class="cv-fp-p" style="max-width:none">Read ${esc(u.name)}, or any one area of it, from your own code: the same data that draws this page.</p>
${ifc.listApi}</div>
<div class="cv-fp-box cv-ifc" style="--lv:#FF5A1F"><div class="cv-ifc__hd">${I.cubeMcp}<div style="display:flex;flex-direction:column;gap:6px"><span class="cv-ifc__aud">For agents</span><h3 class="cv-ifc__t">An <span>(</span><em>Agentic</em><span>)</span> Interface<s>::</s>MCP<s>::</s>Agents</h3></div></div>
<p class="cv-fp-p" style="max-width:none">An agent gets everything on this page in one call, finds ${esc(u.name)} by meaning, places it and checks the result.</p>
${ifc.listMcp}<div class="cv-ifc__note cv-ifc__note--mcp"><i></i>Works in Claude, Cursor, Codex and any agent that speaks MCP.</div></div>
</div>`, "cv-code-sec");
}

// ═════ INTERFACES (board 1 of 2: the (Personal) API and (Agentic) MCP pair; inside Code since 2026-11-28) ═════
function interfaceParts(u) {
  const { p } = u;
  const api = "https://api.firehorse.design/v1/components";
  const nVar = u.variantCount, states = p.states?.length ?? 0, tokens = p.tokens?.list?.length ?? 0, rules = p.rules?.length ?? 0;
  const request = `GET ${api}/${u.id}\nAuthorization: Bearer $RASCODE_KEY\n\n// one area only\nGET ${api}/${u.id}/states`;
  const answer = JSON.stringify({ id: u.id, name: p.name, level: p.level, semantic_type: p.semantic_type, counts: { variants: nVar, states, tokens, rules }, page: p.page }, null, 2);
  const call = `// Firehorse MCP server\nget_component({ id: "${u.id}", include: ["states", "tokens", "rules"] })\n\n// or find it by what it means\nmatch_component({ semantic_type: "${p.semantic_type ?? p.layer}" })`;
  const reply = JSON.stringify({ id: u.id, name: p.name, states: (p.states ?? []).slice(0, 3).map((s) => s.key), tokens: (p.tokens?.list ?? []).slice(0, 3).map((t) => t.token), rules: (p.rules ?? []).slice(0, 2).map((r) => r.rubric_id) }, null, 2);
  const rowsApi = [["firehorse.components.get", "the row and every area"], ["firehorse.components.variants.get", `${plural(nVar, "variant")}${u.groups.length > 1 ? `, ${plural(u.groups.length, "group")}` : ""}`], ["firehorse.components.states.get", `${plural(states, "state")} and their ARIA`], ["firehorse.components.tokens.get", `${tokens} tokens it reads`], ["firehorse.components.rules.effective.get", `${plural(rules, "rule")} that reach it`]];
  const rowsMcp = [["get_component", "the whole page, one call"], ["match_component", `find it by meaning: ${esc(p.semantic_type ?? p.layer)}`], ["get_tokens", "tokens with W3C names"], ["get_rules", "rules with do and don't"], ["compose_page · check", "place it, then check the page"]];
  const list = (rows) => `<div class="cv-ifc__list">${rows.map(([c, s]) => `<div class="cv-ifc__row"><code>${esc(c)}</code><span>${s}</span></div>`).join("")}</div>`;
  return { apiText: `${request}\n\n// response\n${answer}`, mcpText: `${call}\n\n// answer\n${reply}`, listApi: list(rowsApi), listMcp: list(rowsMcp) };
}

// ═════ VARIANTS (board 1 of 2: index cards by group, one shared gap) ═════
function variantsSection(u, no) {
  if (u.scope === "variant") return sameGroup(u, no);
  const nVar = u.variantCount, nG = u.groups.length;
  // A div with a stretched link, not the board's <a>: the real markup inside can hold links of its own.
  const card = (e, g, k) => `<div class="cv-kc" style="--_c:${TONE_HEX[TONES[k % TONES.length]]};min-height:270px">${e.path ? `<a class="cv-kc__hit" href="${e.path}" aria-label="Open ${esc(e.name)}, ${e.id}"></a>` : ""}
<span class="cv-kc__top"><span class="cv-kc__slot" data-fh-size="md">${e.render}</span>${e.path ? `<span class="cv-kc__arr">${ARR}</span>` : ""}</span>
<span><b class="cv-kc__n">${esc(e.name)}</b><small class="cv-kc__s"><code>${e.id}</code> · ${esc(g.name)}</small></span>
<span class="cv-kc__spec"><span class="cv-kc__k"><span>VERSION</span><span>${e.version ? `v${e.version} · ` : ""}${esc(e.status ?? "live")}</span></span></span>
${e.path ? `<span class="cv-kc__go"><span>Open variant</span>${GO}</span>` : ""}</div>`;
  return section("Variants", `${head(no, "Variants", u.levelHex, u.scope === "family" ? `${nc(nVar)} variant${nVar === 1 ? "" : "s"}, ${nc(nG)} group${nG === 1 ? "" : "s"}` : `${nc(nVar)} variant${nVar === 1 ? "" : "s"} in ${esc(u.name)}`,
    u.setAttrs && u.allItems.every((e) => !e.path) ? `Every example in ${esc(u.name)}, each on its own card. The set has no variant pages; Customize shows one at a time.` : u.scope === "family" ? `Every ${esc(u.noun)} the family holds, filed by group. Each card opens its variant page. On a group page this index lists only that group; on a variant page it becomes a short strip of the same group.` : `Every variant in ${esc(u.name)}. Each card opens its variant page.`,
    [["api", "firehorse.components.variants.get"], ["mcp", "list_families"]])}
${u.groups.map((g) => `<div class="cv-grh"><span class="cv-grh__id">${g.id}</span><h3 class="cv-grh__t">${esc(g.name)}</h3><span class="cv-grh__n"><b>${g.items.length}</b> variant${g.items.length === 1 ? "" : "s"}</span></div>
<div class="cv-kc-grid">${g.items.map((e, k) => card(e, g, k)).join("\n")}</div>`).join("\n")}`, "cv-var-sec", "index");
}
/** On a variant page the index becomes a short strip of the same group (board 1 of 2, Variants lede). */
function sameGroup(u, no) {
  const g = u.group;
  return section("Variants", `${head(no, "Same group", u.levelHex, `${esc(g.name)}: ${nc(g.items.length)} variant${g.items.length === 1 ? "" : "s"}`, `The rest of ${esc(g.name)}. Each has its own page like this one.`, [["api", "firehorse.components.variants.get"], ["mcp", "list_families"]])}
<div class="cv-kc-grid">${g.items.map((e, k) => `<div class="cv-kc${e.id === u.id ? " cv-kc--here" : ""}" style="--_c:${TONE_HEX[TONES[k % TONES.length]]};min-height:220px">${e.path && e.id !== u.id ? `<a class="cv-kc__hit" href="${e.path}" aria-label="Open ${esc(e.name)}, ${e.id}"></a>` : ""}<span class="cv-kc__top"><span class="cv-kc__slot" data-fh-size="md">${e.render}</span><span class="cv-kc__arr">${ARR}</span></span><span><b class="cv-kc__n">${esc(e.name)}</b><small class="cv-kc__s"><code>${e.id}</code>${e.id === u.id ? " · this page" : ""}</small></span><span class="cv-kc__go"><span>${e.id === u.id ? "This page" : "Open variant"}</span>${GO}</span></div>`).join("")}</div>`, "cv-var-sec");
}

// ═════ STATES (board 2 of 2: a card per state, trigger and what it announces; then states.html) ═════
function statesSectionCv(u, no) {
  const colour = LEVEL_HEX.composites;
  const states = unitStates(u.id);
  const drawn = states.filter((s) => s.coverage === "present").length, missing = states.filter((s) => s.coverage === "missing").length;
  const cards = states.map((s) => {
    const gap = s.coverage === "missing" || s.coverage === "not_applicable";
    const st = gap ? null : stateMarkup(u.markup, s);
    const said = st ? announces(st.dom) : "";
    const stage = gap
      ? `<div class="cv-an cv-an--gap" style="width:100%;min-height:112px"></div>`
      : `<div class="cv-an" style="width:100%;min-height:112px;background:transparent"><div class="cv-an__c" data-st-host data-cv-specimen data-fh-size="md">${u.inert(u.suffix(st.html, `cvst-${s.key}-${u.key}`))}</div></div>`;
    const trig = st?.trigger ? st.trigger : (s.cat.mechanisms ?? [])[0] ?? "none";
    return `<div class="cv-kc" id="${s.anchor}" data-st-cell data-st-state="${s.key}" data-index-id="${esc(s.index_id)}" data-st-coverage="${esc(s.coverage)}" style="--_c:${colour};min-height:0"><span class="cv-kc__slot" style="min-height:112px;display:block">${stage}</span>
<span><b class="cv-kc__n" style="font-size:19px">${esc(s.cat.label)}</b><small class="cv-kc__s"><code>${s.index_id}</code></small></span>
<span class="cv-kc__spec"><span class="cv-kc__k"><span>TRIGGER</span><span>${esc(trig)}</span></span>${said ? `<span class="cv-kc__k"><span>ANNOUNCED</span><span>“${esc(said)}”</span></span>` : ""}</span>
<span class="cv-kc__go"><span>${gap ? "A gap to fill" : "Copy markup"}</span>${GO}</span></div>`;
  }).join("\n");
  const one = u.markupText;
  const cur = states.find((s) => s.key === "current" && s.coverage === "present");
  const code = `<!-- one markup, ${plural(states.length, "state")} -->\n${one}${cur ? `\n\n<!-- ${cur.cat.label.toLowerCase()} -->\n${stateMarkup(u.markup, cur).html.trim()}` : ""}`;
  const aria = states.filter((s) => s.aria?.length).map((s) => `${s.key}: ${s.aria.map((a) => `${a.attribute}${a.value ? `="${a.value}"` : ""}`).join(" ")}`).join("\n") || "// no ARIA set by a state";
  return section("States", `${head(no, "States", colour, `Every state of ${esc(u.name)}: ${nc(drawn)} drawn, ${nc(missing)} missing`,
    `Each stage is the same markup in one state, so it takes every lever: change one in Customize and every state follows. The callout names what the state reads.`,
    [["api", "firehorse.components.states.get"], ["mcp", "get_component · states"]])}
${states.length ? `<div class="cv-kc-grid cv-kc-grid--3" style="--lv:${colour}" data-st-section data-st-unit="${esc(u.id)}">${cards}</div>
<div style="margin-top:24px">${codeBox([{ label: "states.html", text: code, lang: "html" }, { label: "aria", text: aria, lang: "js" }])}</div>` : emptyBox(colour, "No states recorded yet", `Once Helm lists ${u.name}'s states, each shows here in its own stage with its trigger and what a screen reader says.`)}`, "cv-st-sec");
}
const emptyBox = (colour, title, text, extra = "") => `<div class="cv-fp-box"><div class="cv-emp"><span class="cv-emp__ic">${I.tag(colour)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p>${extra}</div></div>`;

// ═════ RULES (board 2 of 2: the rules table, then each example as a do and a don't with code) ═════
function rulesSection(u, no) {
  const { p } = u;
  const colour = LEVEL_HEX.structures;
  const rules = p.rules ?? [];
  const house = rules.filter((r) => r.house_rule).length;
  const cites = (r) => r.house_rule ? "Firehorse house rule" : esc((r.standard ?? "").replace(/^Understanding\s+/, "").replace(/\s*SC\s+([\d.]+).*$/, " · $1").replace(/:.*$/, "") || "—");
  const LEVEL = { error: "ERROR", warn: "WARN", warning: "WARN", info: "INFO" };
  const shown = rules.slice(0, 4);
  const table = `<div class="cv-fp-box" style="padding:24px 26px;margin-bottom:24px"><table class="cv-tb"><thead><tr><th>Rule</th><th>What it asks</th><th>Cites</th><th>Level</th></tr></thead><tbody>
${shown.map((r) => `<tr data-cv-rule="${esc(r.key)}"><td><a class="cv-tb__rule" href="${esc(r.href ?? "#")}" data-cv-rule-link><code>RIIG ${esc(r.rubric_id)}</code></a></td><td><b style="color:#F2F0EA;font-weight:600">${esc(r.title)}</b><small>${esc(r.body)}</small></td><td>${cites(r)}</td><td><span class="cv-sev cv-sev--${r.severity === "error" ? "err" : "warn"}">${esc(r.severity === "error" ? "error" : "warn")}</span></td></tr>`).join("\n")}
</tbody></table>${rules.length > shown.length ? `<p class="cv-tb__more" data-cv-more="${rules.length - shown.length}">${plural(rules.length - shown.length, "more rule")}</p>` : ""}</div>`;
  // The board rewrites each example for the unit's own class; the stage applies the example's CSS to the real unit.
  const own = (css) => (u.rootClass ? css.replace(/\.fh-(input|field)\b/g, `.${u.rootClass}`) : css);
  let k = 0;
  const stage = (css) => {
    const cls = `cv-ex-${u.key}-${++k}`;
    const scoped = /\{/.test(css) ? own(css).replace(/:(focus-visible|focus|hover|active)\b/g, "").split("}").filter((x) => x.trim()).map((x) => `.${cls} ${x.trim()}}`).join(" ") : "";
    return `<div class="cv-an ${cls}" style="width:100%;min-height:150px">${scoped ? `<style>@layer cv.examples { ${scoped} }</style>` : ""}<div class="cv-an__c" data-fh-size="md">${u.inert(u.suffix(u.markup, `cvex${k}-${u.key}`))}</div></div>`;
  };
  const pretty = (css) => own(css).replace(/\{\s*/g, "{\n  ").replace(/;\s*(?=[^\s}])/g, ";\n  ").replace(/;\s*\}/g, ";\n}");
  const examples = rules.filter((r) => (r.examples ?? []).some((e) => e.kind === "do") && (r.examples ?? []).some((e) => e.kind === "dont")).slice(0, 3).map((r) => {
    const d = r.examples.find((e) => e.kind === "do"), x = r.examples.find((e) => e.kind === "dont");
    const side = (e, ok) => `<div data-cv-example="${ok ? "do" : "dont"}" data-cv-rule="${esc(r.key)}"${ok ? "" : " inert"}><div class="cv-ddr__h"><span class="cv-dd__k cv-dd__k--${ok ? "do" : "dont"}">${ok ? "Do" : "Don't"} · RIIG ${esc(r.rubric_id)}</span></div>${e.lang === "css" ? stage(e.markup) : `<div class="cv-an" style="width:100%;min-height:150px"><div class="cv-an__c" data-fh-size="md">${u.inert(u.suffix(e.markup, `cvexm${++k}-${u.key}`))}</div></div>`}<p>${esc(e.why)}</p><pre>${esc(e.lang === "css" ? pretty(e.markup) : e.markup)}</pre></div>`;
    return `<div class="cv-ddr">${side(d, true)}${side(x, false)}</div>`;
  }).join("\n");
  return section("Rules", `${head(no, "Rules", colour, `${nc(rules.length)} rule${rules.length === 1 ? "" : "s"} appl${rules.length === 1 ? "ies" : "y"}, shown by example`,
    `Every rule that reaches ${esc(u.name)}, in plain language, with the standard it cites; then each rule drawn as a do and a don't, with the code under each.${house ? ` ${house} ${house === 1 ? "is a Firehorse house rule" : "are Firehorse house rules"}.` : ""}`,
    [["api", "firehorse.components.rules.effective.get"], ["mcp", "get_rules"]])}
${rules.length ? `${table}\n<div style="display:flex;flex-direction:column;gap:20px">${examples}</div>` : emptyBox(colour, "No rules reach it yet", `Rules land here once Helm links them to ${u.name}'s level or facets.`)}`, "cv-ru-sec");
}

// ═════ WHERE IT'S USED (was Composition) (board 2 of 2: parts and slots, used by as cards, used-by.html) ═════
function compositionSection(u, no) {
  const { p } = u;
  const colour = LEVEL_HEX.templates;
  const parts = p.parts ?? [], slots = p.slots ?? [], used = p.used_by ?? [];
  const left = parts.length || slots.length
    ? `<div class="cv-fp-box"><div class="cv-emp" style="padding:24px 26px;gap:10px"><h3>${plural(parts.length, "part")}, ${plural(slots.length, "slot")}</h3><div class="cv-ix" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[...parts.map((x) => ["Part", x]), ...slots.map((x) => ["Slot", x])].map(([k, x]) => `<span class="cv-ix__c" style="min-height:0;padding:14px 16px;gap:6px"><span class="cv-fp-k">${k} · ${esc(x.id ?? x.key ?? "")}</span><b style="font-size:14px;font-weight:600">${esc(x.name ?? x.label ?? x.key ?? x)}</b></span>`).join("")}</div></div></div>`
    : `<div class="cv-fp-box"><div class="cv-emp" style="padding:24px 26px;gap:10px"><h3>No parts or slots</h3><p>${u.layer === "segment" ? "A segment is one part." : `${esc(u.name)} has no parts recorded yet.`} Parts and slots show here for composites and components, each with the markup its slot takes.</p></div></div>`;
  const usedHtml = used.length ? `<div><div class="cv-grh" style="margin-top:8px"><span class="cv-grh__id">${u.id}</span><h3 class="cv-grh__t">Used by</h3><span class="cv-grh__n"><b>${used.length}</b> place${used.length === 1 ? "" : "s"}</span></div>
<div class="cv-ix" style="grid-template-columns:repeat(3,minmax(0,1fr))">${used.map((x) => `<a href="${x.page ?? "#"}" class="cv-ix__c" style="min-height:0;padding:14px 16px;gap:6px"><span class="cv-fp-k">${esc(x.id)}</span><b style="font-size:14px;font-weight:600">${esc(x.name)}</b></a>`).join("")}</div></div>` : "";
  const code = u.usedMarkup.length ? u.usedMarkup.map((x) => `<!-- ${x.id} · ${x.name} -->\n${x.markup}`).join("\n\n") : `<!-- nothing places ${u.name} yet -->`;
  return section("Where it's used", `${head(no, "Where it's used", colour, `${nc(parts.length)} parts, ${nc(slots.length)} slots, used by ${nc(used.length)}`,
    `What ${esc(u.name)} is made of and where it is used.${!parts.length && u.layer === "segment" ? ` ${esc(u.name)} is a single part, so its parts tree is empty;` : ""} ${used.length ? `${used.length} composites and components place it.` : "Nothing places it yet."}`,
    [["api", "firehorse.components.composition.get"], ["mcp", "get_component · composition"]])}
<div class="cv-fp-split"><div style="display:flex;flex-direction:column;gap:16px">${left}${usedHtml}</div>${codeBox([{ label: "used-by.html", text: code, lang: "html" }])}</div>`, "cv-co-sec");
}

// ═════ ABOUT (board 2 of 2 identity and versions, with the facets; one reference section since 2026-11-28) ═════
function aboutSection(u, no) {
  const { p } = u;
  const colour = LEVEL_HEX.segments;
  const hist = p.versions?.history ?? [], count = p.versions?.count ?? hist.length;
  const facets = p.facets ?? [];
  const chip = (t) => `<span class="cv-xchip cv-xchip--plain" style="--t:${u.levelHex}">${esc(t)}</span>`;
  const facetCell = facets.length
    ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${facets.map((f) => chip(f.key ?? f)).join("")}</div>`
    : `<span style="color:#8F8D88">None attached yet. Facets land with the capabilities layer; agents match on them through match_component.</span>`;
  const rows = [["Name", esc(p.name)], ["Index ID", esc(u.id)], ["Level", esc(`${u.level.name} · ${u.scope}`)], ...(u.scope === "family" ? [["Groups", esc(u.groups.map((g) => `${g.name} ${g.id}`).join(" · "))]] : u.group ? [["Group", esc(`${u.group.name} ${u.group.id}`)]] : []), ["Semantic type", esc(p.semantic_type ?? "—")], ["Status", esc(`${cap(u.status)} · ${u.tier}`)], ["Facets", facetCell]];
  return section("About", `${head(no, "About", colour, `Who it is, and its ${nc(count)} versions`, `Its place in the Fireharchy, the facets an agent can match on, and every version, newest first.`, [["api", "firehorse.components.versions.get"], ["api", "firehorse.components.facets.get"], ["mcp", "get_component"]])}
<div class="cv-fp-split"><div class="cv-fp-box" style="padding:20px 26px"><table class="cv-tb"><tbody>${rows.map(([k, v]) => `<tr><td class="cv-fp-k" style="padding-top:16px">${esc(k)}</td><td style="color:#F2F0EA">${v}</td></tr>`).join("")}</tbody></table></div>
<div class="cv-fp-box" style="padding:22px 26px"><table class="cv-tb"><thead><tr><th>Variant</th><th>Version</th><th>Change</th><th>Date</th></tr></thead><tbody>${hist.slice(0, 6).map((v) => `<tr><td><code>${esc(v.id)}</code></td><td>v${v.version}</td><td>${esc(v.change)}</td><td>${esc(v.date)}</td></tr>`).join("")}${count > 6 ? `<tr><td colspan="4" style="color:#8A8A8A">${count - 6} earlier versions</td></tr>` : ""}</tbody></table></div></div>`, "cv-id-sec");
}

// ═════ CASCADE (board 2 of 2: four steps with their own tone picker; the end of Customize since 2026-11-28) ═════
function cascadeBlock(u) {
  const { p } = u;
  const used = p.used_by ?? [];
  const def = u.defaultTone ?? "violet";
  const CC = ["sky", "violet", "teal", "amber", "orange", "lime"];
  const picker = CC.map((t) => `<button type="button" class="cv-ccs cv-ccs--${t}" title="${cap(t)}" data-cv-tone="${t}"${t === def ? " data-on" : ""}><s style="background:${TONE_HEX[t]}"></s><span class="cv-vh">${cap(t)}</span></button>`).join("");
  const step = (n, kicker, title, stage, foot, stageStyle = "") => `<div class="cv-ccstep"><span class="cv-ccstep__n"><span class="cv-nc">${n}</span><span class="cv-fp-k">${kicker}</span></span><h3>${title}</h3><div class="cv-ccstep__stage"${stageStyle ? ` style="${stageStyle}"` : ""}>${stage}</div><p>${foot}</p></div>`;
  const variants = u.allItems.slice(0, u.setAttrs ? 3 : 12).map((e) => `<span data-fh-size="sm">${u.setAttrs ? e.render : e.one ?? e.render}</span>`).join("");
  const places = u.usedMarkup.slice(0, 3).map((x) => `<div class="cv-ccm"><span class="cv-fp-k" style="color:#8F8D88">${esc(x.id)} · ${esc(x.name)}</span><div class="cv-ccm__row" data-fh-size="sm">${x.render}</div></div>`).join("");
  return `<div class="cv-csc" style="margin-top:56px">
<div class="cv-tkh"><div><h3>Change it once. It changes everywhere.</h3><p>Pick a tone and follow it down. One setting changes; ${esc(u.name)} reads it; ${u.variantCount > 1 ? `all ${u.variantCount} variants follow; ` : ""}${used.length ? `the ${used.length} places that use ${esc(u.name)} follow; ` : ""}every page that loads Firehorse shows it. Nothing to rebuild, nothing to hunt for.</p></div></div>
<div class="cv-ccflow" data-cv-cascade data-tone="${def}" style="--t:${TONE_HEX[def]}">
${step(1, "Settings", "One setting changes", `<div class="cv-ccsw" role="group" aria-label="Tone" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${picker}</div><span class="cv-tk">--fh-tone: <span data-cv-tone-hex>${TONE_HEX[def]}</span><button type="button" class="cv-cpy" aria-label="Copy" data-cv-copy-text="--fh-tone">${I.copyPlain}</button></span>`, `The tone lives in settings, once. Here it is <b style="color:var(--t)" data-cv-tone-name>${def}</b>.`, "flex-direction:column;gap:16px")}
${step(2, `Segment · ${u.family.id}`, `${esc(u.name)} reads it`, `<span data-fh-size="lg">${u.heroRender}</span>`, `${esc(u.name)} holds no colour of its own. It takes the tone through data-tone.`)}
${u.variantCount > 1 ? step(u.variantCount, "Variants", `All ${u.variantCount} variants follow`, variants, `${esc(u.groups.map((g) => g.name.toLowerCase()).join(", "))}: each one is the same ${esc(u.noun)}, so each one moves.`) : ""}
${used.length ? step(used.length, "Composites and components", `The ${used.length} place${used.length === 1 ? "" : "s"} that use it follow`, places, `${esc(used.slice(0, 3).map((x) => x.name).join(", "))}${used.length > 3 ? ` and ${used.length - 3} more` : ""} pick up the change on their own.`, "flex-direction:column;align-items:stretch") : ""}
</div>
<div class="cv-ccend"><span><b>Every page that loads Firehorse shows it.</b><span style="color:#8F8D88;font-size:14px">No rebuild, no find and replace, no drift between the design and the site.</span></span>${op("mcp", "check · confirms every page still passes")}</div>
</div>`;
}

// ═════ BUILD WITH FIREHORSE (board 2 of 2, closing; cards and buttons reworked 2026-11-28 after Rascode's review) ═════
// Two cards that say what each path gives you, each with the header's square button: a label, a subheading, an arrow.
function buildSection(u) {
  const card = ({ cube, colour, eyebrow, title, text, points, href, label, sub, ext }) => `<div class="cv-fp-box cv-bld" style="--lv:${colour}">
<div class="cv-bld__hd">${cube}<span class="cv-bld__eye">${eyebrow}</span></div>
<h2 class="cv-fp-h2">${title}</h2>
<p class="cv-fp-p">${text}</p>
<ul class="cv-bld__pts">${points.map((x) => `<li><i aria-hidden="true"></i>${x}</li>`).join("")}</ul>
<div class="cv-bld__go"><a href="${href}" class="cv-fha cv-fha--xl"${ext ? ' target="_blank" rel="noopener"' : ""}><span class="cv-fha__l">${label}</span><span class="cv-fha__d">${sub}</span>${I.out}</a></div>
</div>`;
  return section("Build with Firehorse", `<div class="cv-fp-split cv-bld-pair">
${card({ cube: I.cubeMcp, colour: "#FF5A1F", eyebrow: "For your agent · Firehorse MCP", title: "Build with Firehorse in the agent you already use.", text: `Connect the Firehorse MCP server and ask for a page. Your agent places ${esc(u.name)} and every other part, then checks the result.`, points: ["Works in Claude, Cursor, Codex and any agent that speaks MCP", `Finds ${esc(u.name)} and every part by what it means`, "Checks the page against every rule before you ship it"], href: "/agents/", label: "Connect an agent", sub: "MCP server" })}
${card({ cube: I.cubeApi, colour: "#38BDF8", eyebrow: "For your team · Rascode studio", title: "Want a custom design system, site or agent?", text: "Hire the studio that built Firehorse.", points: ["A design system of your own, built the Firehorse way", "A site or docs like this one", "An agent that builds with your parts"], href: "https://rascode.dev", label: "Talk to Rascode", sub: "rascode.dev", ext: true })}
</div>`, "cv-build-sec");
}

// ═════ PAGER (Rascode, 2026-11-28: the boards draw none; previous and next in the boards' card language) ═════
function pagerSection(u) {
  const { prev, next, kind } = u.pager ?? {};
  if (!prev && !next) return "";
  const card = (x, rel) => x ? `<a class="cv-pn__c cv-pn__c--${rel}" href="${esc(x.path)}" rel="${rel}"><span class="cv-pn__k">${rel === "prev" ? `<span aria-hidden="true">←</span> Previous` : `Next`} ${esc(kind)}${rel === "next" ? ` <span aria-hidden="true">→</span>` : ""}</span><b>${x.name}</b></a>` : `<span class="cv-pn__c cv-pn__c--none" aria-hidden="true"></span>`;
  return `<nav class="cv-pn" data-fh-region="pager" aria-label="Previous and next ${esc(kind)}">${card(prev, "prev")}${card(next, "next")}</nav>`;
}

/** The whole unit page in the canvas template: { header, body } — header is the hero and facts row (the shell's
 *  header region), body is every section after it. */
export function canvasUnitPage(u) {
  cbN = 0;
  return {
    // What the template draws, for the shell's region count (scripts/pages.mjs, R1's check): the hero is the header
    // and holds the live specimen; 01 Variants is the index (a strip on a variant page); 02 Code is the markup.
    regions: [...(u.pager?.prev || u.pager?.next ? ["pager"] : []), "specimen", "markup", ...(u.scope === "variant" ? [] : ["index"])],
    header: `<div class="cv-page cv-fp" data-fh-scheme="dark" data-fh-region="header" data-cv-unit="${u.id}" data-cv-root="${esc(u.rootClass ?? "")}">${u.levelRail ?? ""}${hero(u)}</div>`,
    body: `<div class="cv-page cv-fp" data-fh-scheme="dark" data-cv-unit-body="${u.id}"${u.setAttrs ? " data-cv-setting" : ""}>
<i class="lv" data-lv="${u.level.tone}" hidden></i><!-- marker: the level pages' site-chrome rules (body:has(.lv), ../../apps/site/src/levels.css) without their tone remap on the units -->
${variantsSection(u, "01")}
${codeSection(u, "02")}
${customizeSection(u, "03")}
${statesSectionCv(u, "04")}
${rulesSection(u, "05")}
${compositionSection(u, "06")}
${aboutSection(u, "07")}
${pagerSection(u)}
${buildSection(u)}
</div>`,
  };
}
