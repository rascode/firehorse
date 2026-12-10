#!/usr/bin/env node
// DESIGN.md in Google's DESIGN.md format (https://github.com/google-labs-code/design.md), written from Helm's
// approved DESIGN.md document (site/design-md.json, Helm's export of firehorse/design-md: its sections in Google's
// order, each with Rascode's approved prose and the Firehorse data that fills it) and from Firehorse's own data: tokens.json and its resolver (colors, space, radius,
// motion), the type system (src/tokens/type.config.json), the public Index (dist/index.json) and the RIIG rules
// (site/riig-rules.json). Two copies: namespaces/firehorse/core/DESIGN.md (shipped in the npm package, its references
// relative to the package) and the repo root DESIGN.md (references from the repo root).
// Run after the build:
//   node scripts/design-md.mjs          write both copies
//   node scripts/design-md.mjs --check  exit 1 when a copy differs from what this writes, a section is out of
//                                       Google's order or missing without a reason, or a reference names a missing file
// The token values and the format itself are checked by Google's own linter (npx @google/design.md lint), run by
// test/design-md.test.mjs.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { flattenTokens } from "./tokens-resolve.mjs";
import { ladder } from "./type-scale.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(root, "../../..");
const read = (rel) => JSON.parse(readFileSync(join(root, rel), "utf8"));

/** Google's section order (spec "Section Order"), by the keys Helm uses. */
export const ORDER = ["overview", "colors", "typography", "layout", "elevation", "shapes", "motion", "voice", "components", "dos_and_donts"];

// ---- CSS values to plain values -------------------------------------------------------------------------------
// tokens.json keeps each token's CSS (light-dark(), color-mix(), calc() with the density switches). DESIGN.md takes
// plain values, so each token's CSS is worked out for one scheme at standard density.
const tokens = () => {
  const flat = flattenTokens(read("dist/tokens.json"));
  return Object.fromEntries(Object.entries(flat).map(([name, t]) => [name, typeof t.$value === "string" ? t.$value : JSON.stringify(t.$value)]));
};
const splitTop = (s, sep = ",") => {
  const out = []; let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === sep && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  return [...out, cur.trim()];
};
/** The text inside the parentheses of the first `fn(` in s, and where it ends. */
const callAt = (s, i) => {
  let depth = 0;
  for (let j = s.indexOf("(", i); j < s.length; j++) {
    if (s[j] === "(") depth++;
    if (s[j] === ")" && --depth === 0) return { inner: s.slice(s.indexOf("(", i) + 1, j), end: j + 1 };
  }
  throw new Error(`design-md: unbalanced parentheses in ${s}`);
};
const hex2 = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
const toRgba = (c) => {
  c = c.trim();
  let m = c.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((x) => x + x).join("");
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  m = c.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)$/);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4] };
  if (c === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  throw new Error(`design-md: can't read the color ${c}`);
};
const toHex = ({ r, g, b, a }) => `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 1 ? hex2(a * 255) : ""}`.toUpperCase();
/** calc() with + - * / over numbers that share one unit (or none). */
const calc = (expr) => {
  const toks = expr.match(/-?[\d.]+(?:rem|px|em|%|ms|s)?|[+*/()-]/g) ?? [];
  let i = 0, unit = "";
  const num = (t) => { const m = t.match(/^(-?[\d.]+)(\D*)$/); if (m[2]) unit = m[2]; return +m[1]; };
  const atom = () => { const t = toks[i++]; if (t === "(") { const v = sum(); i++; return v; } return num(t); };
  const prod = () => { let v = atom(); while (toks[i] === "*" || toks[i] === "/") v = toks[i++] === "*" ? v * atom() : v / atom(); return v; };
  const sum = () => { let v = prod(); while (toks[i] === "+" || toks[i] === "-") v = toks[i++] === "+" ? v + prod() : v - prod(); return v; };
  const v = sum();
  return `${Number(v.toFixed(4))}${unit}`;
};
export const evalCss = (css, scheme, vars, seen = new Set()) => {
  let s = String(css).trim();
  for (let i = s.search(/\b(var|light-dark|color-mix|calc)\(/); i !== -1; i = s.search(/\b(var|light-dark|color-mix|calc)\(/)) {
    const fn = s.slice(i).match(/^[\w-]+/)[0];
    const { inner, end } = callAt(s, i);
    let value;
    if (fn === "var") {
      const [name, fallback] = splitTop(inner);
      if (seen.has(name)) throw new Error(`design-md: ${name} refers to itself`);
      value = vars[name] != null ? evalCss(vars[name], scheme, vars, new Set([...seen, name])) : evalCss(fallback ?? "", scheme, vars, seen);
    } else if (fn === "light-dark") {
      const [light, dark] = splitTop(inner);
      value = evalCss(scheme === "light" ? light : dark, scheme, vars, seen);
    } else if (fn === "color-mix") {
      // color-mix(in <space>, A p%, B): Firehorse mixes a color with transparent, which is that color at p% alpha.
      const [, a, b] = splitTop(inner);
      const [ca, pa] = a.match(/^(.*?)\s+([\d.]+%|calc\(.*\))$/)?.slice(1) ?? [a, "50%"];
      const p = parseFloat(evalCss(pa, scheme, vars, seen)) / 100;
      const A = toRgba(evalCss(ca, scheme, vars, seen)), B = toRgba(evalCss(b, scheme, vars, seen));
      if (B.a !== 0) throw new Error(`design-md: color-mix with a second color other than transparent: ${s}`);
      value = toHex({ ...A, a: A.a * p });
    } else value = calc(evalCss(inner, scheme, vars, seen));
    s = s.slice(0, i) + value + s.slice(end);
  }
  return s;
};

// ---- token groups ----------------------------------------------------------------------------------------------
const remOrPx = (v) => (/^-?[\d.]+(px|rem|em)$/.test(v) ? v : null);
const ms = (v) => (v.endsWith("ms") ? v : v.endsWith("s") ? `${Math.round(parseFloat(v) * 1000)}ms` : v);
const groupOf = (vars, prefix) => Object.keys(vars).filter((k) => k.startsWith(prefix)).map((k) => [k.slice(prefix.length), k]);

const colorsBlock = (vars) => {
  const out = {};
  for (const scheme of ["dark", "light"]) {
    const g = (out[scheme] = {});
    for (const [name, v] of groupOf(vars, "--fh-color-")) g[name] = toHex(toRgba(evalCss(`var(${v})`, scheme, vars)));
    for (const [name, v] of groupOf(vars, "--fh-tone-")) g[`tone-${name}`] = toHex(toRgba(evalCss(`var(${v})`, scheme, vars)));
  }
  return out;
};

const typographyBlock = (vars) => {
  const cfg = read("src/tokens/type.config.json");
  const steps = new Map(ladder(cfg.scale).map((s) => [s.step, s]));
  const one = (r, rem) => {
    const t = { fontFamily: evalCss(`var(--fh-font-${r.family ?? "sans"})`, "dark", vars).replace(/"/g, "") };
    t.fontSize = `${rem}rem`;
    const weight = String(r.weight ?? "regular");
    t.fontWeight = Number(evalCss(weight.startsWith("var(") ? weight : `var(--fh-weight-${weight})`, "dark", vars));
    t.lineHeight = Number(evalCss(`var(--fh-leading-${r.leading ?? "normal"})`, "dark", vars));
    if (r.tracking) { const ls = evalCss(`var(--fh-tracking-${r.tracking})`, "dark", vars); if (remOrPx(ls) || ls === "0") t.letterSpacing = ls === "0" ? "0em" : ls; }
    return t;
  };
  // The weight a role names through a type token (var(--fh-type-display-weight)) is read from src/tokens/type.css.
  for (const m of readFileSync(join(root, "src/tokens/type.css"), "utf8").matchAll(/(--fh-type-[\w-]+-weight):\s*([^;]+);/g)) vars[m[1]] ??= m[2];
  const out = {}, sm = {}, lg = {};
  for (const [name, r] of Object.entries(cfg.roles)) {
    if (!r.step) continue;
    const s = steps.get(r.step);
    if (s.max == null) out[name] = one(r, s.min);
    else { sm[name] = one(r, s.min); lg[name] = one(r, s.max); }
  }
  return { ...out, sm, lg };
};

const spacingBlock = (vars) => {
  const pick = (prefix) => Object.fromEntries(groupOf(vars, prefix).map(([n, v]) => [n, remOrPx(evalCss(`var(${v})`, "dark", vars))]).filter(([, v]) => v));
  return { scale: pick("--fh-space-"), gap: pick("--fh-gap-"), inset: pick("--fh-inset-"), content: pick("--fh-content-"), measure: pick("--fh-measure-") };
};

const roundedBlock = (vars) => Object.fromEntries(groupOf(vars, "--fh-radius-").map(([n, v]) => {
  const css = evalCss(`var(${v})`, "dark", vars);
  return [n === "pill" ? "full" : n, css === "0" ? "0px" : remOrPx(css)];
}).filter(([, v]) => v));

const motionBlock = (vars, motion) => Object.fromEntries(Object.entries(motion).map(([name, m]) => [name, {
  duration: ms(evalCss(`var(--fh-duration-${m.duration})`, "dark", vars)),
  delay: "0ms",
  timingFunction: evalCss(`var(--fh-ease-${m.ease})`, "dark", vars),
}]));

// ---- YAML ------------------------------------------------------------------------------------------------------
const yamlKey = (k) => (/^[a-z][\w-]*$/i.test(k) ? k : JSON.stringify(k));
const yaml = (obj, indent = "") => Object.entries(obj).map(([k, v]) => (v && typeof v === "object"
  ? `${indent}${yamlKey(k)}:\n${yaml(v, indent + "  ")}`
  : `${indent}${yamlKey(k)}: ${typeof v === "number" ? v : JSON.stringify(v)}`)).join("\n");
const block = (obj) => "```yaml\n" + yaml(obj) + "\n```";

// ---- the file --------------------------------------------------------------------------------------------------
export function build() {
  const spec = read("site/design-md.json");
  const pkg = read("package.json");
  const vars = tokens();
  const index = read("dist/index.json");
  const riig = read("site/riig-rules.json");
  const sections = [...spec.sections].sort((a, b) => a.position - b.position);
  const body = (s) => {
    const parts = [`## ${s.heading}`, s.prose];
    switch (s.data?.source ?? null) {
      case "tokens:semantic.color": parts.push(block({ colors: colorsBlock(vars) })); break;
      case "type:roles": parts.push(block({ typography: typographyBlock(vars) })); break;
      case "tokens:space": parts.push(block({ spacing: spacingBlock(vars) })); break;
      case "tokens:shadow":
        parts.push(groupOf(vars, "--fh-shadow-").map(([n, v]) => `- \`${v}\` (${n})`).join("\n"));
        break;
      case "tokens:radius": parts.push(block({ rounded: roundedBlock(vars) })); break;
      case "tokens:motion":
        parts.push(Object.entries(s.data.purposes).map(([n, m]) => `- **${n}:** ${m.about}.`).join("\n"));
        parts.push(block({ motion: motionBlock(vars, s.data.purposes) }));
        break;
      case "index:families":
        parts.push(`| ID | Family | Layer | Markup |\n|---|---|---|---|\n${index.families.map((f) => `| ${f.id} | ${f.name} | ${f.layer} | \`@agent/families/${f.id.toLowerCase()}.md\` |`).join("\n")}`);
        break;
      case "riig:rules": {
        const active = riig.rules.filter((r) => r.status === "active");
        for (const t of riig.tiers) {
          const rules = active.filter((r) => r.tier_key === t.key);
          if (rules.length) parts.push(`### ${t.label ?? t.title ?? t.name ?? t.key}\n\n${rules.map((r) => `- **${r.title}** (RIIG ${r.rubric_id}): ${r.description}`).join("\n")}`);
        }
        break;
      }
      case "package": case null: break;
      default: throw new Error(`design-md: section ${s.key} names an unknown source ${s.data.source}`);
    }
    return parts.filter(Boolean).join("\n\n");
  };
  const front = yaml({ version: spec.file.standard_version, name: spec.file.name, description: spec.file.description });
  const doc = spec.document;
  const head = `---\n${front}\n---\n\n<!-- Generated by scripts/design-md.mjs from Helm's DESIGN.md document (${doc.app}/${doc.slug} version ${doc.version}, approved ${doc.approved_at.slice(0, 10)}; site/design-md.json) and Firehorse's tokens, type system, Index and RIIG rules, v${pkg.version}. Edit the document in Helm, not this file. Format: ${spec.file.standard} (${spec.file.standard_url}). -->\n\n# ${spec.file.name}\n\n${spec.file.description}`;
  return `${head}\n\n${sections.map(body).join("\n\n")}\n`;
}

/** Problems with Helm's definition: sections out of Google's order, unknown or repeated, or left out with no reason. */
export function problems(spec = read("site/design-md.json")) {
  const out = [];
  if (spec.document?.review_status !== "approved") out.push(`Helm's DESIGN.md document is ${spec.document?.review_status ?? "missing"}, not approved; export the approved version`);
  const keys = [...spec.sections].sort((a, b) => a.position - b.position).map((s) => s.key);
  for (const k of keys) if (!ORDER.includes(k)) out.push(`section ${k} is not one of Google's sections (${ORDER.join(", ")})`);
  if (new Set(keys).size !== keys.length) out.push("a section appears twice");
  const known = keys.filter((k) => ORDER.includes(k));
  if (known.some((k, i) => i && ORDER.indexOf(k) < ORDER.indexOf(known[i - 1]))) out.push(`sections are out of Google's order: ${known.join(", ")}`);
  const omitted = new Set((spec.omitted ?? []).filter((o) => o.reason).map((o) => o.section));
  for (const k of ORDER) if (!keys.includes(k) && !omitted.has(k)) out.push(`section ${k} is missing and has no reason to be left out`);
  return out;
}

/** The repo root copy: the same file, its @ references written from the repo root. */
const rootCopy = (md) => md.replace(/`@agent\//g, "`@namespaces/firehorse/core/agent/");
const brokenRefs = (md, base) => [...md.matchAll(/`@([^`#\s]+\.[a-z]+)(?:#[^`]*)?`/g)].map((m) => m[1]).filter((p) => !existsSync(join(base, p)));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const md = build();
  const copies = [[join(root, "DESIGN.md"), md, root], [join(repoRoot, "DESIGN.md"), rootCopy(md), repoRoot]];
  const errors = [...problems()];
  for (const [file, text, base] of copies) for (const p of brokenRefs(text, base)) errors.push(`${file} refers to @${p}, which does not exist`);
  if (process.argv.includes("--check")) {
    for (const [file, text] of copies) if (!existsSync(file) || readFileSync(file, "utf8") !== text) errors.push(`${file} is not what Helm's definition and Firehorse's data give; run node scripts/design-md.mjs`);
    if (errors.length) { console.error(`design-md:\n  ${errors.join("\n  ")}`); process.exit(1); }
    console.log(`design-md ok (${md.split("\n").length} lines, ${ORDER.length} sections in Google's order)`);
  } else {
    if (errors.length) { console.error(`design-md:\n  ${errors.join("\n  ")}`); process.exit(1); }
    for (const [file, text] of copies) writeFileSync(file, text);
    console.log(`design-md: wrote ${copies.length} copies (${md.split("\n").length} lines)`);
  }
}
