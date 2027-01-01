#!/usr/bin/env node
// Firehorse spec tool. `check` proves the spec; `generate` writes the CSS from it.
// No dependencies: Node 22 only.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkCodes } from "../src/js/codes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

export function loadSpec() {
  const index = read("spec/index.json");
  const families = [];
  for (const [level, ids] of Object.entries(index.families)) {
    for (const id of ids) families.push({ file: `spec/${level}/${id}.json`, ...read(`spec/${level}/${id}.json`) });
  }
  return { index, families };
}

// —— contrast (WCAG 2.x relative luminance) ——
const hex = (h) => { const n = h.replace("#", ""); const f = n.length === 3 ? [...n].map((c) => c + c).join("") : n; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255); };
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => { const [r, g, b] = hex(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export function check() {
  const { index, families } = loadSpec();
  const errors = [];
  const levels = new Set(index.levels.map((l) => l.key));
  const seenId = new Set(); const seenToken = new Map();
  const tokens = {};
  for (const f of families) {
    const at = f.file;
    for (const k of ["id", "level", "name", "plain", "agent", "a11y", "tokens"]) if (!f[k]) errors.push(`${at}: missing ${k}`);
    if (!levels.has(f.level)) errors.push(`${at}: level "${f.level}" is not one of the six`);
    if (seenId.has(f.id)) errors.push(`${at}: duplicate id ${f.id}`); seenId.add(f.id);
    for (const line of index.accessibility.perLevel[f.level] ?? []) if (!f.a11y?.[line]) errors.push(`${at}: a11y says nothing for "${line}"`);
    for (const [name, t] of Object.entries(f.tokens ?? {})) {
      if (!name.startsWith("--fh-")) errors.push(`${at}: token ${name} must start with --fh-`);
      if (seenToken.has(name)) errors.push(`${at}: token ${name} already defined in ${seenToken.get(name)}`); seenToken.set(name, at);
      if (!t.plain) errors.push(`${at}: token ${name} has no plain text`);
      const themed = "dark" in t || "light" in t;
      for (const v of [t.dark, t.light, t.value]) for (const m of String(v ?? "").matchAll(/var\((--fh-[\w-]+)/g)) if (!families.some((x) => m[1] in (x.tokens ?? {}))) errors.push(`${at}: token ${name} points at ${m[1]}, which is not in the spec`);
      if (themed && !("dark" in t && "light" in t)) errors.push(`${at}: token ${name} needs both dark and light`);
      if (!themed && !("value" in t)) errors.push(`${at}: token ${name} has no value`);
      if (f.id === "type" || f.id === "space" || f.id === "radius" || f.id === "target") {
        if (/^-?[\d.]+px$/.test(String(t.value)) && !name.includes("focus")) errors.push(`${at}: ${name} is in px; use rem so it scales with text size`);
      }
      tokens[name] = t;
    }
  }
  for (const f of families) for (const [look, set] of Object.entries(f.looks ?? {})) for (const n of Object.keys(set)) if (!tokens[n]) errors.push(`${f.file}: look "${look}" changes ${n}, which is not in the spec`);
  const motion = families.find((f) => f.id === "motion");
  if (!motion?.reducedMotion?.length) errors.push("spec/setting/motion.json: no reducedMotion list");
  // contrast
  const results = [];
  for (const f of families) for (const p of f.pairs ?? []) for (const theme of ["dark", "light"]) {
    const fg = tokens[p.fg]?.[theme]; const bg = tokens[p.bg]?.[theme];
    if (!fg || !bg) { errors.push(`${f.file}: pair ${p.fg} on ${p.bg} names a token without a ${theme} value`); continue; }
    const r = ratio(fg, bg);
    results.push({ theme, fg: p.fg, bg: p.bg, ratio: +r.toFixed(2), min: p.min });
    if (r < p.min) errors.push(`${f.file}: ${theme} ${p.fg} ${fg} on ${p.bg} ${bg} is ${r.toFixed(2)}:1, needs ${p.min}:1`);
  }
  // each look is checked on the theme it sits on: its own values first, then that theme's
  const isHex = (v) => /^#[0-9a-fA-F]{3,6}$/.test(String(v ?? ""));
  const lookThemes = Object.assign({}, ...families.map((f) => f.lookThemes ?? {}));
  for (const [look, theme] of Object.entries(lookThemes)) {
    const over = Object.assign({}, ...families.map((f) => f.looks?.[look] ?? {}));
    if (!Object.keys(over).length) { errors.push(`lookThemes names "${look}", which no family defines`); continue; }
    for (const f of families) for (const p of f.pairs ?? []) {
      if (!(p.fg in over) && !(p.bg in over)) continue;
      const fg = over[p.fg] ?? tokens[p.fg]?.[theme], bg = over[p.bg] ?? tokens[p.bg]?.[theme];
      if (!isHex(fg) || !isHex(bg)) continue;
      const r = ratio(fg, bg);
      results.push({ theme: look, fg: p.fg, bg: p.bg, ratio: +r.toFixed(2), min: p.min });
      if (r < p.min) errors.push(`${f.file}: look "${look}" ${p.fg} ${fg} on ${p.bg} ${bg} is ${r.toFixed(2)}:1, needs ${p.min}:1`);
    }
  }
  // hand-written CSS follows the rules
  for (const f of families.filter((x) => x.css)) {
    if (!existsSync(join(root, f.css))) { errors.push(`${f.file}: css file ${f.css} is missing`); continue; }
    const css = readFileSync(join(root, f.css), "utf8");
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
    if (/#[0-9a-fA-F]{3,8}\b/.test(bare) || /\brgba?\(/.test(bare)) errors.push(`${f.css}: raw color; use a color token`);
    for (const m of bare.matchAll(/(?<![\w-])(-?[\d.]+)px/g)) if (!["1", "2"].includes(m[1])) errors.push(`${f.css}: ${m[0]} is in px; use rem or a token (only 1px and 2px lines are allowed)`);
    for (const m of bare.matchAll(/var\((--fh-[\w-]+)/g)) if (!tokens[m[1]] && !css.includes(`${m[1]}:`)) errors.push(`${f.css}: ${m[1]} is not defined in the spec`);
    for (const c of f.classes ?? []) if (!bare.includes(`.${c}`)) errors.push(`${f.css}: class ${c} is listed in the spec but not styled`);
    for (const m of bare.matchAll(/\.(fh-[\w-]+)/g)) if (!(f.classes ?? []).includes(m[1])) errors.push(`${f.css}: class ${m[1]} is styled but not listed in ${f.file}`);
    if (/outline:\s*none/.test(bare)) errors.push(`${f.css}: outline: none removes the focus ring`);
  }
  // short codes agree with the specs and the CSS
  const cssById = Object.fromEntries(families.filter((x) => x.css && existsSync(join(root, x.css))).map((x) => [x.id, readFileSync(join(root, x.css), "utf8")]));
  errors.push(...checkCodes(families, cssById));
  // generated file in step with the spec
  const out = generate(false);
  if (!existsSync(join(root, "src/firehorse.css")) || readFileSync(join(root, "src/firehorse.css"), "utf8") !== out) errors.push("src/firehorse.css is out of date; run `npm run generate`");
  return { errors, families: families.length, tokens: Object.keys(tokens).length, pairs: results.length };
}

export function generate(write = true) {
  const { families } = loadSpec();
  const dark = [], light = [], plain = [], linked = [];
  const looks = {};
  for (const f of families) for (const [n, t] of Object.entries(f.tokens)) {
    if ("dark" in t) { dark.push(`    ${n}: ${t.dark};`); light.push(`    ${n}: ${t.light};`); } else { plain.push(`    ${n}: ${t.value};`); if (String(t.value).includes("var(")) linked.push(`    ${n}: ${t.value};`); }
  }
  for (const f of families) for (const [look, set] of Object.entries(f.looks ?? {})) (looks[look] ??= []).push(...Object.entries(set).map(([n, v]) => `    ${n}: ${v};`));
  const motion = families.find((f) => f.id === "motion");
  const css = `/* Generated from spec by tools/firehorse.mjs. Do not edit by hand. */
@layer fh.setting, fh.element, fh.group, fh.component, fh.section, fh.page;
@layer fh.setting {
  :root {
${plain.join("\n")}
    color-scheme: dark;
  }
  :root, [data-fh-theme="dark"] {
${dark.join("\n")}
  }
  [data-fh-theme="light"] {
${light.join("\n")}
    color-scheme: light;
  }
  /* values that point at a theme color are read again wherever a theme starts, so a light part inside a dark page is light all through */
  :where([data-fh-theme]) {
${linked.join("\n")}
  }
${Object.entries(looks).map(([k, l]) => `  [data-fh-view="${k}"] {\n${l.join("\n")}\n  }`).join("\n")}
  @media (prefers-reduced-motion: reduce) {
    :root {
${motion.reducedMotion.map((n) => `      ${n}: 0ms;`).join("\n")}
    }
  }
  :where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
    outline: var(--fh-focus-width) solid var(--fh-focus-color);
    outline-offset: var(--fh-focus-offset);
  }
}
`;
  const parts = [css];
  for (const f of families.filter((x) => x.css)) parts.push(`/* ${f.level}/${f.id} */\n` + readFileSync(join(root, f.css), "utf8"));
  const all = parts.join("\n");
  if (write) writeFileSync(join(root, "src/firehorse.css"), all);
  return all;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2];
  if (cmd === "generate") { generate(); console.log("wrote src/firehorse.css"); }
  else if (cmd === "check") {
    const r = check();
    if (r.errors.length) { console.error(r.errors.join("\n")); console.error(`\n${r.errors.length} problem(s)`); process.exit(1); }
    console.log(`ok: ${r.families} families, ${r.tokens} tokens, ${r.pairs} contrast checks (dark and light)`);
  } else { console.error("usage: firehorse.mjs check | generate"); process.exit(2); }
}
