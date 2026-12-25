#!/usr/bin/env node
// Firehorse spec tool. `check` proves the spec; `generate` writes the CSS from it.
// No dependencies: Node 22 only.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
      if (themed && !("dark" in t && "light" in t)) errors.push(`${at}: token ${name} needs both dark and light`);
      if (!themed && !("value" in t)) errors.push(`${at}: token ${name} has no value`);
      if (f.id === "type" || f.id === "space" || f.id === "radius" || f.id === "target") {
        if (/^-?[\d.]+px$/.test(String(t.value)) && !name.includes("focus")) errors.push(`${at}: ${name} is in px; use rem so it scales with text size`);
      }
      tokens[name] = t;
    }
  }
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
  // generated file in step with the spec
  const out = generate(false);
  if (!existsSync(join(root, "src/setting/setting.css")) || readFileSync(join(root, "src/setting/setting.css"), "utf8") !== out) errors.push("src/setting/setting.css is out of date; run `npm run generate`");
  return { errors, families: families.length, tokens: Object.keys(tokens).length, pairs: results.length };
}

export function generate(write = true) {
  const { families } = loadSpec();
  const dark = [], light = [], plain = [];
  for (const f of families) for (const [n, t] of Object.entries(f.tokens)) {
    if ("dark" in t) { dark.push(`    ${n}: ${t.dark};`); light.push(`    ${n}: ${t.light};`); } else plain.push(`    ${n}: ${t.value};`);
  }
  const motion = families.find((f) => f.id === "motion");
  const css = `/* Generated from spec/setting by tools/firehorse.mjs. Do not edit by hand. */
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
  @media (prefers-color-scheme: light) {
    :root:not([data-fh-theme]) {
${light.map((l) => "  " + l).join("\n")}
      color-scheme: light;
    }
  }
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
  if (write) writeFileSync(join(root, "src/setting/setting.css"), css);
  return css;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2];
  if (cmd === "generate") { generate(); console.log("wrote src/setting/setting.css"); }
  else if (cmd === "check") {
    const r = check();
    if (r.errors.length) { console.error(r.errors.join("\n")); console.error(`\n${r.errors.length} problem(s)`); process.exit(1); }
    console.log(`ok: ${r.families} families, ${r.tokens} tokens, ${r.pairs} contrast checks (dark and light)`);
  } else { console.error("usage: firehorse.mjs check | generate"); process.exit(2); }
}
