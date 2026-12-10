// Firehorse tokens in the W3C Design Tokens format (DTCG 2025.10: Format, Color and Resolver modules,
// https://www.designtokens.org/tr/2025.10/). Read from src/tokens/{primitives,semantic,config}.css; build.mjs writes
// dist/tokens.json (the dark scheme, standard density and the base theme's lever settings) and dist/tokens.resolver.json
// (the scheme, density and every lever preset as contexts over that one file).
//
// A value the format has no shape for (color-mix(), calc(), clamp(), em, %, url(), none) is not forced into one: the
// token stays at its path with its CSS as $value and no $type (the format allows that; tools treat the type as
// unknown and pass the value through), and $extensions["design.firehorse"].why says why. Icon tokens (url() data
// SVGs) are marked kind "asset". A token only a lever preset sets has $value "initial", the CSS word for unset.
// Every Firehorse fact that is not part of the format (the CSS variable, tier, group, the theme lever, the Helm lever
// key, the Index IDs, the CSS value) sits in $extensions["design.firehorse"].
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const FORMAT_SCHEMA = "https://www.designtokens.org/schemas/2025.10/format.json";
export const RESOLVER_SCHEMA = "https://www.designtokens.org/schemas/2025.10/resolver.json";
export const EXT = "design.firehorse";
const TIERS = ["primitives", "semantic", "config"];
const STROKE_STYLES = new Set(["solid", "dashed", "dotted", "double", "groove", "ridge", "outset", "inset"]);
const EASINGS = { ease: [0.25, 0.1, 0.25, 1], linear: [0, 0, 1, 1], "ease-in": [0.42, 0, 1, 1], "ease-out": [0, 0, 0.58, 1], "ease-in-out": [0.42, 0, 0.58, 1] };
const DENSITY = /^calc\(var\((--fh-[\w-]+)\) \* var\(--fh-density-compress, 0\) \+ var\((--fh-[\w-]+)\) \* var\(--fh-density-standard, 1\) \+ var\((--fh-[\w-]+)\) \* var\(--fh-density-spacious, 0\)\)$/;

/** The rules of a stylesheet: { at: [@ preludes around it], selector, decls: [[property, value]] }. */
export function cssRules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [], stack = [];
  let buf = "", paren = 0, quote = null;
  const flush = () => {
    const top = stack.at(-1), d = buf.trim();
    buf = "";
    const i = d.indexOf(":");
    if (top?.rule && i > 0) top.rule.decls.push([d.slice(0, i).trim(), d.slice(i + 1).replace(/\s+/g, " ").trim()]);
  };
  for (const ch of css) {
    if (quote) { buf += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; buf += ch; continue; }
    if (ch === "(") paren++;
    if (ch === ")") paren--;
    if (paren > 0 || ch === ")") { buf += ch; continue; }
    if (ch === "{") {
      const prelude = buf.trim();
      buf = "";
      if (prelude.startsWith("@")) stack.push({ at: prelude });
      else {
        const rule = { at: stack.filter((s) => s.at).map((s) => s.at), selector: prelude, decls: [] };
        out.push(rule);
        stack.push({ rule });
      }
    } else if (ch === "}") { flush(); stack.pop(); }
    else if (ch === ";") flush();
    else buf += ch;
  }
  return out;
}

const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const groupOf = (name) => name.slice(5).split("-")[0];
const restOf = (name) => name.slice(5).split("-").slice(1).join("-");
/** Top-level split on a separator, outside parentheses and quotes. */
function split(v, sep) {
  const out = [];
  let depth = 0, quote = null, cur = "";
  for (const ch of v) {
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (depth === 0 && !quote && (sep === " " ? /\s/.test(ch) : ch === sep)) { if (cur.trim()) out.push(cur.trim()); cur = ""; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
const round = (n, d = 4) => Number(n.toFixed(d));
const num = (s) => (/^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null);
const hex2 = (n) => Math.round(n * 255).toString(16).padStart(2, "0");

/** A CSS colour as a Color-module object, or null. */
export function color(v) {
  if (v === "transparent") return { colorSpace: "srgb", components: [0, 0, 0], alpha: 0, hex: "#000000" };
  if (v === "black") return color("#000000");
  if (v === "white") return color("#ffffff");
  let m = v.match(/^#([0-9a-f]{3,8})$/i);
  if (m && [3, 4, 6, 8].includes(m[1].length)) {
    const h = m[1].length < 6 ? [...m[1]].map((c) => c + c).join("") : m[1];
    const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return srgb(c, a);
  }
  m = v.match(/^rgba?\((.*)\)$/);
  if (m) {
    const [rgb, alpha] = m[1].includes("/") ? m[1].split("/").map((s) => s.trim()) : [m[1], null];
    const parts = rgb.split(/[\s,]+/).filter(Boolean);
    const extra = !alpha && parts.length === 4 ? parts.pop() : alpha;
    if (parts.length !== 3) return null;
    const c = parts.map((p) => (p.endsWith("%") ? num(p.slice(0, -1)) / 100 : num(p) / 255));
    const a = extra == null ? 1 : extra.endsWith("%") ? num(extra.slice(0, -1)) / 100 : num(extra);
    return c.some((x) => x == null || Number.isNaN(x)) || a == null ? null : srgb(c, a);
  }
  m = v.match(/^oklch\(([^/]+?)(?:\s*\/\s*([\d.%]+))?\)$/);
  if (m) {
    const [l, c, h] = m[1].trim().split(/\s+/);
    const L = l?.endsWith("%") ? num(l.slice(0, -1)) / 100 : num(l ?? "");
    const C = num(c ?? ""), H = num(h ?? "");
    if (L == null || C == null || H == null) return null;
    const out = { colorSpace: "oklch", components: [round(L), round(C), round(H)] };
    if (m[2]) out.alpha = m[2].endsWith("%") ? num(m[2].slice(0, -1)) / 100 : num(m[2]);
    return out;
  }
  return null;
}
function srgb(c, a) {
  const out = { colorSpace: "srgb", components: c.map((x) => round(x)) };
  if (a !== 1) out.alpha = round(a);
  out.hex = `#${c.map(hex2).join("")}`;
  return out;
}

function dimension(v, zero = false) {
  const m = v.match(/^(-?(?:\d+\.?\d*|\.\d+))(px|rem)$/);
  if (m) return { value: Number(m[1]), unit: m[2] };
  return zero && Number(v) === 0 && /^-?0*\.?0*$/.test(v) ? { value: 0, unit: "px" } : null;
}

// Names whose unitless 0 is a length (a radius, a lift), not a count.
const LENGTHY = /radius|space|border-(?!style)|gap|inset|lift|underline|pad|offset|width|height|size|blur|margin/;

/** A literal value (no var()) for this token: { type, value } or null when the format has no shape for it. */
function literal(name, v, ref) {
  if (/^--fh-font-/.test(name)) {
    const stack = split(v, ",").map((f) => f.replace(/^["']|["']$/g, ""));
    return stack.length ? { type: "fontFamily", value: stack.length === 1 ? stack[0] : stack } : null;
  }
  if (/border-style$/.test(name)) return STROKE_STYLES.has(v) ? { type: "strokeStyle", value: v } : null;
  if (/shadow/.test(name)) return shadow(v, ref);
  const c = color(v);
  if (c) return { type: "color", value: c };
  const n = num(v);
  if (n !== null) {
    if (/weight/.test(name)) return n >= 1 && n <= 1000 ? { type: "fontWeight", value: n } : null;
    if (n === 0 && LENGTHY.test(name)) return { type: "dimension", value: { value: 0, unit: "px" } };
    return { type: "number", value: n };
  }
  const d = dimension(v);
  if (d) return { type: "dimension", value: d };
  const t = v.match(/^(-?(?:\d+\.?\d*|\.\d+))(ms|s)$/);
  if (t) return { type: "duration", value: { value: Number(t[1]), unit: t[2] } };
  if (EASINGS[v]) return { type: "cubicBezier", value: EASINGS[v] };
  const b = v.match(/^cubic-bezier\(([^)]*)\)$/);
  if (b) {
    const p = b[1].split(",").map((s) => num(s.trim()));
    return p.length === 4 && p.every((x) => x !== null) && p[0] >= 0 && p[0] <= 1 && p[2] >= 0 && p[2] <= 1 ? { type: "cubicBezier", value: p } : null;
  }
  return null;
}

/** A box-shadow list as the format's shadow value (one object, or an array of layers). */
function shadow(v, ref) {
  const layers = [];
  for (const layer of split(v, ",")) {
    const parts = split(layer, " ");
    const inset = parts[0] === "inset" ? parts.shift() === "inset" : parts.at(-1) === "inset" ? parts.pop() === "inset" : false;
    const last = parts.at(-1);
    const col = /^var\(/.test(last ?? "") ? ref(last) : color(last ?? "");
    if (!col) return null;
    parts.pop();
    if (parts.length < 2 || parts.length > 4) return null;
    const dims = parts.map((p) => dimension(p, true));
    if (dims.some((d) => !d)) return null;
    const [offsetX, offsetY, blur = { value: 0, unit: "px" }, spread = { value: 0, unit: "px" }] = dims;
    layers.push({ color: col, offsetX, offsetY, blur, spread, ...(inset ? { inset: true } : {}) });
  }
  return layers.length ? { type: "shadow", value: layers.length === 1 ? layers[0] : layers } : null;
}

/**
 * Every token from the CSS: the base value (:root, with the base theme's lever presets laid over it) and each lever
 * preset. Returns { tokens: Map(name → { tier, group, css }), presets: [{ lever, options: Map(option → Map(name → css)), def }] }.
 */
export function readTokenSources(root) {
  const src = join(root, "src");
  const tokens = new Map();
  const levers = new Map();
  for (const tier of TIERS) {
    const css = readFileSync(join(src, "tokens", `${tier}.css`), "utf8");
    // A registered property with an initial value (@property --fh-tone: the tone in effect, a colour) is a token:
    // values read it, and its initial value is what they get where no data-tone sets it.
    for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/@property\s+(--fh-[\w-]+)\s*\{([^}]*)\}/g)) {
      const d = Object.fromEntries(m[2].split(";").map((s) => s.split(":").map((x) => x.trim())).filter(([k, v]) => k && v));
      if (d["initial-value"]) tokens.set(m[1], { tier, group: groupOf(m[1]), css: d["initial-value"], property: { syntax: d.syntax?.replace(/^["']|["']$/g, ""), inherits: d.inherits === "true" } });
    }
    for (const r of cssRules(css)) {
      if (r.at.some((a) => !a.startsWith("@layer"))) continue;
      const decls = r.decls.filter(([n]) => n.startsWith("--fh-"));
      if (!decls.length) continue;
      const sels = r.selector.split(",").map((s) => s.trim());
      if (sels.includes(":root")) {
        for (const [n, v] of decls) tokens.set(n, { tier: tokens.get(n)?.tier ?? tier, group: groupOf(n), css: v });
        continue;
      }
      const m = sels.length === 1 && sels[0].match(/^\[data-fh-([\w-]+)="([\w-]+)"\]$/);
      if (!m) throw new Error(`tokens/${tier}.css: "${r.selector}" sets tokens but is neither :root nor one lever preset`);
      if (!levers.has(m[1])) levers.set(m[1], new Map());
      levers.get(m[1]).set(m[2], new Map(decls));
    }
  }
  // The base theme picks a preset per lever (src/themes/firehorse.json config). A lever the theme leaves out takes the
  // preset whose every value is already the :root value (shadow: hint), else no preset ("default").
  const theme = JSON.parse(readFileSync(join(src, "themes", "firehorse.json"), "utf8"));
  const picked = Object.fromEntries(Object.entries(theme.config ?? {}).map(([k, v]) => [kebab(k), v]));
  const presets = [];
  for (const [lever, options] of levers) {
    let def = picked[lever];
    if (!def) def = [...options].find(([, d]) => [...d].every(([n, v]) => tokens.get(n)?.css === v))?.[0] ?? "default";
    presets.push({ lever, options, def });
  }
  // Tokens only a preset sets are the config tier; their base value is the default preset's.
  for (const { options, def } of presets) {
    for (const d of options.values()) for (const n of d.keys()) if (!tokens.has(n)) tokens.set(n, { tier: "config", group: groupOf(n), css: null });
    for (const [n, v] of options.get(def) ?? []) tokens.get(n).css = v;
  }
  for (const [n, v] of Object.entries(theme.tokens ?? {})) if (tokens.has(n)) tokens.get(n).css = v;
  // Helm's lever registry (site/levers.json, exported from firehorse.levers): the lever key whose CSS variable is a
  // token, and the Index IDs of the components the lever is bound to.
  const leverKeys = new Map(), index = new Map();
  const leversFile = join(root, "site", "levers.json");
  if (existsSync(leversFile)) {
    const { levers = [], bindings = [] } = JSON.parse(readFileSync(leversFile, "utf8"));
    for (const l of levers) if (l.css_var && tokens.has(l.css_var)) leverKeys.set(l.css_var, l.key);
    for (const [n, key] of leverKeys) {
      const ids = [...new Set(bindings.filter((b) => b.lever_key === key).map((b) => b.component_id))].sort();
      if (ids.length) index.set(n, ids);
    }
  }
  return { tokens, presets, leverKeys, index };
}

/** The DTCG path of a token: tier, group, then the rest of the name ($root when the name is the group). */
export const pathOf = (name, tier) => [tier, groupOf(name), restOf(name) || "$root"];

/**
 * Converts the sources. Returns { doc, resolver, flat, report }: the tokens.json document, the resolver document,
 * the flat map (CSS variable → { $value (CSS), $type, tier, group, path }) for tokens.js, and counts.
 */
export function buildDtcg(root, version) {
  const { tokens, presets, leverKeys, index } = readTokenSources(root);
  for (const n of tokens.keys()) {
    const [, g, r] = pathOf(n, "x");
    if ([g, r].some((s) => /[{}.]/.test(s)) || g.startsWith("$") || (r !== "$root" && r.startsWith("$"))) throw new Error(`${n}: not a valid token name under the format`);
  }
  const pathStr = (n) => pathOf(n, tokens.get(n).tier).join(".");

  // One CSS value → a shape: plain { type, value } (value may hold aliases), scheme { dark, light },
  // density { compress, standard, spacious }, or css { why }.
  const refs = new Set();
  const ref = (v) => {
    const m = v.match(/^var\((--fh-[\w-]+)\)$/);
    if (!m) return null;
    if (!tokens.has(m[1])) throw new Error(`${v}: not a Firehorse token, so the alias cannot resolve`);
    refs.add(m[1]);
    return `{${pathStr(m[1])}}`;
  };
  const whyCss = (css) => {
    const fn = css.match(/^([a-z-]+)\(/)?.[1];
    if (fn) return `no format type for ${fn}()`;
    const unit = css.match(/\d(em|%|ch|vh|svh|vw|cqi)$/)?.[1];
    if (unit) return `dimensions are px or rem only, not ${unit}`;
    return `no format type for "${css.length > 24 ? `${css.slice(0, 24)}…` : css}"`;
  };
  const convert = (name, css, modes = true) => {
    if (css == null) return { kind: "css", why: "unset unless a lever preset sets it" };
    const alias = ref(css);
    if (alias) return { kind: "plain", alias: css.slice(4, -1), value: alias };
    let m;
    if (modes && (m = css.match(/^light-dark\((.*)\)$/))) {
      const [light, dark] = split(m[1], ",");
      const l = convert(name, light, false), d = convert(name, dark, false);
      return l.kind === "plain" && d.kind === "plain" ? { kind: "scheme", light: l, dark: d } : { kind: "css", why: "light-dark() of a value the format has no shape for" };
    }
    if (modes && (m = css.match(DENSITY))) {
      const [compress, standard, spacious] = m.slice(1).map((v) => convert(name, `var(${v})`, false));
      return [compress, standard, spacious].every((x) => x.kind === "plain") ? { kind: "density", compress, standard, spacious } : { kind: "css", why: "density steps that are not tokens" };
    }
    const lit = literal(name, css, ref);
    return lit ? { kind: "plain", ...lit } : { kind: "css", why: whyCss(css) };
  };
  const shapes = new Map([...tokens].map(([n, t]) => [n, convert(n, t.css)]));

  // Aliases take their target's type: none when the target has no format type (the format allows an untyped alias).
  // A composite (a shadow) whose inner alias lands on an untyped token, or a light-dark() or density value whose steps
  // differ in type, cannot be one typed value, so it stays CSS. Repeat until nothing changes.
  const typeOf = (s) => (s.kind === "plain" ? s.type ?? null : s.kind === "scheme" ? s.dark.type ?? null : s.kind === "density" ? s.standard.type ?? null : null);
  const parts = (s) => (s.kind === "plain" ? [s] : s.kind === "scheme" ? [s.dark, s.light] : s.kind === "density" ? [s.compress, s.standard, s.spacious] : []);
  const subAliases = (s) => [...JSON.stringify(s.value ?? "").matchAll(/"(\{[^{}"]+\})"/g)].map((m) => m[1]);
  const byPath = new Map([...tokens.keys()].map((n) => [`{${pathStr(n)}}`, n]));
  for (let changed = true; changed; ) {
    changed = false;
    for (const [n, s] of shapes) {
      for (const p of parts(s).filter((p) => p.alias)) {
        const tt = typeOf(shapes.get(p.alias));
        if ((p.type ?? null) !== tt) { p.type = tt; changed = true; }
      }
      // Aliases inside a composite (a shadow's colour) must land on a typed token.
      for (const p of parts(s).filter((p) => !p.alias)) {
        for (const a of subAliases(p)) {
          const t = byPath.get(a);
          if (!t || !typeOf(shapes.get(t))) { shapes.set(n, { kind: "css", why: `uses ${t ?? a}, which has no format type` }); changed = true; }
        }
      }
      const cur = shapes.get(n);
      if (cur.kind === "scheme" || cur.kind === "density") {
        const types = new Set(parts(cur).map((p) => p.type ?? null));
        if (types.size !== 1 || types.has(null)) { shapes.set(n, { kind: "css", why: `${cur.kind === "scheme" ? "light-dark()" : "density"} steps without one format type` }); changed = true; }
      }
    }
  }
  // An alias must end on a value: follow each chain and fail the build on a cycle.
  for (const n of shapes.keys()) {
    const seen = new Set([n]);
    for (let s = shapes.get(n); s.kind === "plain" && s.alias; s = shapes.get(s.alias)) {
      if (seen.has(s.alias)) throw new Error(`${n}: alias cycle through ${[...seen].join(" → ")}`);
      seen.add(s.alias);
    }
  }

  const put = (tree, path, token) => {
    let o = tree;
    for (const k of path.slice(0, -1)) o = o[k] ??= {};
    o[path.at(-1)] = token;
  };
  // The theme lever (data-fh-*) whose presets set a token; a token more than one lever sets lists them all.
  const leverOf = new Map();
  for (const { lever, options } of presets) for (const d of options.values()) for (const n of d.keys()) leverOf.set(n, [...new Set([...(leverOf.get(n) ?? []), lever])]);
  const facts = (n) => {
    const t = tokens.get(n), lv = leverOf.get(n);
    return {
      var: n, tier: t.tier, group: t.group, css: t.css, ...(t.property ? { property: t.property } : {}),
      ...(lv ? { lever: lv.length === 1 ? lv[0] : lv } : {}),
      ...(leverKeys.has(n) ? { leverKey: leverKeys.get(n) } : {}),
      ...(index.has(n) ? { index: index.get(n) } : {}),
    };
  };
  // An image (an icon or a cursor as a url() data SVG): the format has no asset type.
  const isAsset = (n) => /^url\(/.test(tokens.get(n).css ?? "");

  const doc = {
    $schema: FORMAT_SCHEMA,
    $description: `Firehorse ${version} design tokens (DTCG 2025.10): the dark scheme, standard density and the base theme's lever settings. tokens.resolver.json adds light, the densities and every lever preset as contexts.`,
  };
  const flat = {};
  const report = { tokens: tokens.size, byTier: {}, byType: {}, aliases: 0, untyped: 0, assets: 0, untypedWhy: {} };
  for (const [n, s] of shapes) {
    const t = tokens.get(n);
    const path = pathOf(n, t.tier);
    report.byTier[t.tier] = (report.byTier[t.tier] ?? 0) + 1;
    if (s.kind === "css") {
      const why = isAsset(n) ? "an asset (url() image); the format has no asset type" : s.why;
      put(doc, path, { $value: t.css ?? "initial", $extensions: { [EXT]: { ...facts(n), ...(isAsset(n) ? { kind: "asset" } : {}), why } } });
      report.untyped++;
      if (isAsset(n)) report.assets++;
      const key = why.replace(/ \S*--fh-\S+/g, " a token").replace(/"[^"]*"/, "a value");
      report.untypedWhy[key] = (report.untypedWhy[key] ?? 0) + 1;
      flat[n] = { $value: t.css, $type: null, tier: t.tier, group: t.group, path: path.join(".") };
      continue;
    }
    const base = s.kind === "plain" ? s : s.kind === "scheme" ? s.dark : s.standard;
    const mode = s.kind === "scheme" ? { modes: ["scheme"] } : s.kind === "density" ? { modes: ["density"] } : {};
    const type = base.type ?? null;
    put(doc, path, { ...(type ? { $type: type } : {}), $value: base.value, $extensions: { [EXT]: { ...facts(n), ...mode } } });
    if (base.alias) report.aliases++;
    if (type) report.byType[type] = (report.byType[type] ?? 0) + 1;
    else { report.untyped++; report.untypedWhy["an alias to a token with no format type"] = (report.untypedWhy["an alias to a token with no format type"] ?? 0) + 1; }
    flat[n] = { $value: t.css, $type: type, tier: t.tier, group: t.group, path: path.join(".") };
  }
  doc.$extensions = { [EXT]: { name: "firehorse", version, resolver: "tokens.resolver.json" } };

  // —— Resolver: one set (tokens.json) and a modifier per mode and lever, applied in this order. ——
  // A context lists only the tokens it changes; a value with no format shape is its CSS with no $type, as in tokens.json.
  const context = (entries) => {
    const tree = {};
    for (const [n, s, css] of entries) {
      const f = { var: n, ...(css == null ? {} : { css }) };
      if (s.kind === "plain") put(tree, pathOf(n, tokens.get(n).tier), { ...(s.type ? { $type: s.type } : {}), $value: s.value, $extensions: { [EXT]: f } });
      else put(tree, pathOf(n, tokens.get(n).tier), { $value: css, $extensions: { [EXT]: { ...f, why: s.why } } });
    }
    return Object.keys(tree).length ? [tree] : [];
  };
  const modes = (kind, key) => [...shapes].filter(([, s]) => s.kind === kind).map(([n, s]) => [n, s[key], null]);
  const modifiers = {
    scheme: {
      description: "Light or dark (data-fh-scheme). Firehorse is dark by default; light-dark() values switch here.",
      contexts: { dark: [], light: context(modes("scheme", "light")) },
      default: "dark",
    },
    density: {
      description: "The space between parts (data-fh-density): every gap and inset steps one space step down or up.",
      contexts: { compress: context(modes("density", "compress")), standard: [], spacious: context(modes("density", "spacious")) },
      default: "standard",
    },
  };
  let contexts = 0;
  for (const { lever, options, def } of presets) {
    if (modifiers[lever]) throw new Error(`data-fh-${lever}: a lever preset named like the ${lever} modifier`);
    const ctx = {};
    if (!options.has(def)) ctx[def] = [];
    for (const [opt, decls] of options) {
      ctx[opt] = opt === def ? [] : context([...decls].map(([n, css]) => {
        let s = convert(n, css, false);
        // Inside a preset, an alias takes its target's type as in the base file; a composite's inner alias must land
        // on a typed token.
        if (s.kind === "plain" && s.alias) s.type = typeOf(shapes.get(s.alias));
        else if (s.kind === "plain" && subAliases(s).some((a) => !typeOf(shapes.get(byPath.get(a)) ?? { kind: "css" }))) s = { kind: "css", why: "uses a token with no format type" };
        return [n, s, css];
      }));
      contexts++;
    }
    modifiers[lever] = { description: `The ${lever} lever (data-fh-${lever}); the base theme uses ${def}.`, contexts: ctx, default: def };
  }
  const resolver = {
    $schema: RESOLVER_SCHEMA,
    name: "Firehorse",
    version: "2025.10",
    description: `Firehorse ${version}: tokens.json plus the scheme, density and lever presets as modifiers. Later entries in resolutionOrder win.`,
    sets: { firehorse: { description: "Every Firehorse token at its default.", sources: [{ $ref: "tokens.json" }] } },
    modifiers,
    resolutionOrder: [{ $ref: "#/sets/firehorse" }, ...Object.keys(modifiers).map((k) => ({ $ref: `#/modifiers/${k}` }))],
  };
  report.modifiers = Object.keys(modifiers).length;
  report.leverContexts = contexts;
  report.refsUsed = refs.size;
  return { doc, resolver, flat, report };
}

/** tokens.json (or a resolved tree) back to the flat map: CSS variable → { $value, $type, tier, group, path }. */
export function flattenDtcg(doc) {
  const out = {};
  const walk = (o, path) => {
    for (const [k, v] of Object.entries(o)) {
      if (k.startsWith("$") && k !== "$root") continue;
      if (v && typeof v === "object" && "$value" in v) {
        const f = v.$extensions?.[EXT] ?? {};
        out[f.var ?? [...path, k].join("-")] = { $value: "css" in f ? f.css : v.$value, $type: v.$type ?? null, tier: f.tier, group: f.group, path: [...path, k].join(".") };
      } else if (v && typeof v === "object") walk(v, [...path, k]);
    }
  };
  walk(doc, []);
  return out;
}
