// dist/tokens.json and dist/tokens.resolver.json (W3C Design Tokens format 2025.10, scripts/tokens-dtcg.mjs):
// both validate against the official 2025.10 JSON schemas (vendored in test/dtcg, see SOURCE.md); the file keeps the
// format's rules (names, $ keys, value shapes per type); every alias resolves (in the file and in every resolver
// context); the token count holds; and Style Dictionary builds CSS from the file plus each resolver context whose
// values match Firehorse's own token CSS in Chromium, for every token. Run after the build: `node test/tokens-dtcg.test.mjs`.
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";
import StyleDictionary from "style-dictionary";
import { chromium } from "playwright";
import { EXT, FORMAT_SCHEMA, RESOLVER_SCHEMA, flattenDtcg } from "../scripts/tokens-dtcg.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const doc = JSON.parse(readFileSync(join(root, "dist/tokens.json"), "utf8"));
const resolver = JSON.parse(readFileSync(join(root, "dist/tokens.resolver.json"), "utf8"));
let fail = 0;
const failures = [];
const expect = (ok, msg) => { if (!ok) { fail++; failures.push(msg); } };

// —— Format rules (Format and Color modules, 2025.10) ——
const TYPES = new Set(["color", "dimension", "fontFamily", "fontWeight", "duration", "cubicBezier", "number", "strokeStyle", "border", "transition", "shadow", "gradient", "typography"]);
const SPACES = new Set(["srgb", "srgb-linear", "display-p3", "a98-rgb", "prophoto-rgb", "rec2020", "xyz-d50", "xyz-d65", "lab", "lch", "oklab", "oklch", "hsl", "hwb"]);
const WEIGHTS = new Set(["thin", "hairline", "extra-light", "ultra-light", "light", "normal", "regular", "book", "medium", "semi-bold", "demi-bold", "bold", "extra-bold", "ultra-bold", "black", "heavy", "extra-black", "ultra-black"]);
const STROKES = new Set(["solid", "dashed", "dotted", "double", "groove", "ridge", "outset", "inset"]);
const GROUP_KEYS = new Set(["$type", "$description", "$extensions", "$deprecated", "$extends", "$root"]);
const TOKEN_KEYS = new Set(["$value", "$type", "$description", "$extensions", "$deprecated"]);
const isAlias = (v) => typeof v === "string" && /^\{[^{}]+\}$/.test(v);
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const shape = {
  color: (v) => v && SPACES.has(v.colorSpace) && Array.isArray(v.components) && v.components.length === 3 && v.components.every((c) => isNum(c) || c === "none")
    && (v.alpha === undefined || (isNum(v.alpha) && v.alpha >= 0 && v.alpha <= 1)) && (v.hex === undefined || /^#[0-9a-f]{6}$/i.test(v.hex))
    && Object.keys(v).every((k) => ["colorSpace", "components", "alpha", "hex"].includes(k)),
  dimension: (v) => v && isNum(v.value) && ["px", "rem"].includes(v.unit) && Object.keys(v).length === 2,
  duration: (v) => v && isNum(v.value) && ["ms", "s"].includes(v.unit) && Object.keys(v).length === 2,
  number: isNum,
  fontWeight: (v) => (isNum(v) && v >= 1 && v <= 1000) || WEIGHTS.has(v),
  fontFamily: (v) => typeof v === "string" || (Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === "string")),
  cubicBezier: (v) => Array.isArray(v) && v.length === 4 && v.every(isNum) && v[0] >= 0 && v[0] <= 1 && v[2] >= 0 && v[2] <= 1,
  strokeStyle: (v) => STROKES.has(v),
  shadow: (v) => (Array.isArray(v) ? v : [v]).every((l) => l && typeof l === "object"
    && (isAlias(l.color) || shape.color(l.color)) && ["offsetX", "offsetY", "blur", "spread"].every((k) => isAlias(l[k]) || shape.dimension(l[k]))
    && (l.inset === undefined || typeof l.inset === "boolean") && Object.keys(l).every((k) => ["color", "offsetX", "offsetY", "blur", "spread", "inset"].includes(k))),
};

/** Every token in a tree: [path, token]. Checks names and $ keys on the way. */
function tokensOf(tree, where, path = []) {
  const out = [];
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith("$") && k !== "$root") {
      expect(GROUP_KEYS.has(k) || (path.length === 0 && k === "$schema"), `${where} ${path.join(".") || "(root)"}: ${k} is not a group property`);
      continue;
    }
    expect(!/[{}.]/.test(k), `${where} ${[...path, k].join(".")}: a name may not hold { } or .`);
    if (v && typeof v === "object" && "$value" in v) {
      for (const key of Object.keys(v)) expect(TOKEN_KEYS.has(key), `${where} ${[...path, k].join(".")}: ${key} is not a token property`);
      out.push([[...path, k].join("."), v]);
    } else if (v && typeof v === "object") {
      if (k === "$root") expect(false, `${where} ${[...path, k].join(".")}: $root must be a token`);
      out.push(...tokensOf(v, where, [...path, k]));
    } else expect(false, `${where} ${[...path, k].join(".")}: neither a token nor a group`);
  }
  return out;
}
function checkTokens(tree, where, lookup) {
  const list = tokensOf(tree, where);
  for (const [p, t] of list) {
    expect(t.$extensions?.[EXT]?.var?.startsWith("--fh-"), `${where} ${p}: no CSS variable in $extensions["${EXT}"]`);
    // No $type: a value the format has no shape for (its CSS, with the reason), or an alias to such a token.
    if (t.$type === undefined) {
      if (isAlias(t.$value)) {
        const target = lookup(t.$value.slice(1, -1));
        expect(target && target.$type === undefined, `${where} ${p}: an untyped alias to ${target ? `a ${target.$type} token` : `${t.$value}, which does not resolve`}`);
      } else expect(typeof t.$value === "string" && t.$extensions[EXT].why, `${where} ${p}: no $type and no reason in $extensions["${EXT}"].why`);
      continue;
    }
    expect(TYPES.has(t.$type), `${where} ${p}: $type ${t.$type} is not a format type`);
    if (isAlias(t.$value)) {
      const target = lookup(t.$value.slice(1, -1));
      expect(target, `${where} ${p}: alias ${t.$value} does not resolve`);
      if (target) expect(target.$type === t.$type, `${where} ${p}: alias to a ${target.$type} token, typed ${t.$type}`);
    } else expect(shape[t.$type]?.(t.$value), `${where} ${p}: ${JSON.stringify(t.$value).slice(0, 120)} is not a ${t.$type} value`);
    for (const m of JSON.stringify(t.$value).matchAll(/"\{([^{}"]+)\}"/g)) expect(lookup(m[1]), `${where} ${p}: alias {${m[1]}} does not resolve`);
  }
  return list;
}
const at = (tree, path) => path.split(".").reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), tree);
const tokenAt = (tree) => (p) => { const t = at(tree, p); return t && "$value" in t ? t : null; };

expect(doc.$schema === FORMAT_SCHEMA, `tokens.json $schema is ${doc.$schema}`);
const baseList = checkTokens(doc, "tokens.json", tokenAt(doc));

// —— The official 2025.10 schemas (draft-07, one file per part, each under its designtokens.org $id) ——
const ajv = new Ajv({ strict: false, allErrors: true, validateFormats: false });
const schemaDir = join(root, "test/dtcg");
const schemaFiles = (dir) => readdirSync(join(schemaDir, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? schemaFiles(join(dir, e.name)) : e.name.endsWith(".json") ? [join(dir, e.name)] : []));
for (const f of schemaFiles(".")) ajv.addSchema(JSON.parse(readFileSync(join(schemaDir, f), "utf8")));
for (const [name, id, data] of [["tokens.json", FORMAT_SCHEMA, doc], ["tokens.resolver.json", RESOLVER_SCHEMA, resolver]]) {
  const validate = ajv.getSchema(id);
  expect(validate, `${id} is not in test/dtcg`);
  if (validate) expect(validate(data), `${name} against ${id}: ${ajv.errorsText(validate.errors?.slice(0, 5)).slice(0, 600)}`);
}

// —— Count: every token once. 362: the 361 of the old file, plus --fh-tone (semantic.css registers it with
// @property and an initial colour; lever presets read it, so a build without it gives invalid colours). 16
// primitives the old file called config (set in primitives.css, then overridden by a lever preset in config.css) are
// primitives now, with the lever in $extensions. ——
const flat = flattenDtcg(doc);
const vars = baseList.map(([, t]) => t.$extensions[EXT].var);
expect(new Set(vars).size === vars.length, "a CSS variable appears twice in tokens.json");
const TOTAL = 362;
expect(vars.length === TOTAL && Object.keys(flat).length === TOTAL, `${vars.length} tokens, expected ${TOTAL} (src/tokens primitives, semantic and config)`);
const tiers = Object.values(flat).reduce((a, t) => ({ ...a, [t.tier]: (a[t.tier] ?? 0) + 1 }), {});
expect(tiers.primitives === 216 && tiers.semantic === 110 && tiers.config === 36, `tiers ${JSON.stringify(tiers)}`);
const typed = baseList.filter(([, t]) => t.$type).length;
expect(typed >= 290, `only ${typed} tokens have a format type`);
const assets = baseList.filter(([, t]) => t.$extensions[EXT].kind === "asset");
expect(assets.length === 16 && assets.every(([, t]) => t.$type === undefined), `${assets.length} asset tokens (14 icons and 2 cursors), each with no $type`);

// —— Resolver (2025.10 Resolver module) ——
expect(resolver.version === "2025.10", "resolver version");
expect(resolver.sets?.firehorse?.sources?.[0]?.$ref === "tokens.json", "the resolver's set is tokens.json");
const order = resolver.resolutionOrder ?? [];
for (const r of order) expect(at(resolver, r.$ref.replace(/^#\//, "").replaceAll("/", ".")), `resolutionOrder ${r.$ref} does not resolve`);
expect(order.length === Object.keys(resolver.modifiers).length + 1, "every modifier is in resolutionOrder");

const clone = (o) => structuredClone(o);
/** Lays a source over a tree: tokens replace tokens, groups merge. */
function merge(into, src) {
  for (const [k, v] of Object.entries(src)) {
    if (k === "$extensions" && into !== src) continue;
    if (v && typeof v === "object" && !("$value" in v) && !Array.isArray(v)) merge((into[k] ??= {}), v);
    else into[k] = clone(v);
  }
  return into;
}
/** The tree for a choice per modifier (defaults otherwise). */
function resolve(inputs = {}) {
  const tree = {};
  for (const r of order) {
    const [kind, name] = r.$ref.replace(/^#\//, "").split("/");
    if (kind === "sets") for (const s of resolver.sets[name].sources) merge(tree, s.$ref === "tokens.json" ? doc : s);
    else {
      const m = resolver.modifiers[name];
      for (const s of m.contexts[inputs[name] ?? m.default]) merge(tree, s);
    }
  }
  return tree;
}
const contexts = [{}];
for (const [name, m] of Object.entries(resolver.modifiers)) {
  expect(m.default in m.contexts, `modifier ${name}: default ${m.default} is not a context`);
  for (const c of Object.keys(m.contexts)) if (c !== m.default) contexts.push({ [name]: c });
}
for (const inputs of contexts) {
  const tree = resolve(inputs);
  for (const [name, choice] of Object.entries(inputs)) for (const s of resolver.modifiers[name].contexts[choice]) checkTokens(s, `resolver ${name}.${choice}`, tokenAt(tree));
}

// —— Style Dictionary round trip, against Firehorse's own token CSS in Chromium ——
StyleDictionary.registerTransform({ name: "name/firehorse", type: "name", transform: (t) => t.$extensions[EXT].var.slice(2) });
const TRANSFORMS = ["name/firehorse", "color/css", "size/rem", "time/seconds", "cubicBezier/css", "fontFamily/css", "shadow/css/shorthand"];
async function sdCss(tokens) {
  const sd = new StyleDictionary({ tokens, log: { verbosity: "silent", warnings: "disabled" }, platforms: { css: { transforms: TRANSFORMS, files: [{ destination: "t.css", format: "css/variables" }] } } });
  const [out] = await sd.formatPlatform("css");
  return out.output;
}
// How a token is read back: the property it is used in, so both sides are computed by the browser.
const PROBE = { color: "color", dimension: "margin-left", duration: "transition-duration", cubicBezier: "transition-timing-function", fontFamily: "font-family", fontWeight: "font-weight", shadow: "box-shadow", strokeStyle: "border-top-style" };
// A token with no format type is read through the property its CSS is for (a color-mix() as a colour, a clamp() or em
// as a length), so light-dark() and nested var() are resolved by the browser on both sides; the rest as written.
const cssOf = (tree, t) => {
  for (let i = 0; i < 10 && isAlias(t?.$value); i++) t = tokenAt(tree)(t.$value.slice(1, -1));
  return t?.$extensions?.[EXT]?.css ?? "";
};
function probeOf(tree, t) {
  if (t.$type) return [t.$type, PROBE[t.$type] ?? null];
  const c = cssOf(tree, t), v = t.$extensions[EXT].var;
  if (/shadow/.test(v)) return ["raw", "box-shadow"];
  if (/^(color-mix|light-dark)\(/.test(c)) return ["color", "color"];
  if (/^blur\(/.test(c)) return ["raw", "filter"];
  if (/^\d+(\.\d+)?\s*\/\s*\d/.test(c)) return ["raw", "aspect-ratio"];
  if (/^(clamp|calc|min|max)\(|\d(em|%|ch|vh|svh|vw)$/.test(c)) return ["raw", "margin-left"];
  return ["raw", null];
}
// Each probe sets its own font, so an em or ch length is measured the same on both pages (a type lever changes the
// page font on Firehorse's side, which is not a token value).
const probeHtml = (list) => list.map(([v, type, prop], i) => (prop ? `<i id="p${i}" style="font: 16px/1 monospace; ${prop}: var(${v}); ${type === "strokeStyle" ? "border-top-width: 1px;" : ""}"></i>` : `<i id="p${i}"></i>`)).join("");
async function read(page, list) {
  return page.evaluate((list) => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#010203"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
    return list.map(([v, type, prop], i) => {
      const el = document.getElementById(`p${i}`), cs = getComputedStyle(el);
      if (!prop) return getComputedStyle(document.documentElement).getPropertyValue(v).trim();
      const val = cs.getPropertyValue(prop);
      return type === "color" ? rgba(val) : val;
    });
  }, list);
}
const norm = (type, v) => {
  if (type === "fontFamily") return String(v).replace(/["']/g, "").replace(/\s*,\s*/g, ",");
  if (type === "cubicBezier") return { ease: "cubic-bezier(0.25, 0.1, 0.25, 1)", linear: "cubic-bezier(0, 0, 1, 1)", "ease-in": "cubic-bezier(0.42, 0, 1, 1)", "ease-out": "cubic-bezier(0, 0, 0.58, 1)", "ease-in-out": "cubic-bezier(0.42, 0, 0.58, 1)" }[v] ?? v;
  if (type === "number") return Number(v);
  if (type === "shadow") return String(v).replace(/rgba?\(([^)]+)\)/g, (m, a) => `rgba(${a.split(",").map((x, i) => (i === 3 ? Number(x).toFixed(2) : x.trim())).join(",")})`);
  return v;
};
// Colours match to one step in 8 bits; an oklch colour outside sRGB is gamut-mapped differently by Chromium and by
// Style Dictionary (colorjs.io), so it gets ten.
const same = (type, a, b, slack = 1) => (type === "color" ? a.every((x, i) => Math.abs(x - b[i]) <= slack) : JSON.stringify(norm(type, a)) === JSON.stringify(norm(type, b)));

// Firehorse's side is its token layer as declared (src/tokens, size.css for the density weights), not the whole sheet:
// adaptive.css re-derives some text and tone colours at run time for contrast, and that is not a token value.
const css = ["primitives", "semantic", "config", "size"].map((f) => readFileSync(join(root, `src/tokens/${f}.css`), "utf8")).join("\n");
const oklch = new Set(Object.values(flat).filter((t) => t.path && at(doc, t.path)?.$value?.colorSpace === "oklch").map((t) => t.path));
const browser = await chromium.launch();
const fhPage = await browser.newPage(), sdPage = await browser.newPage();
let compared = 0;
try {
  for (const inputs of contexts) {
    const tree = resolve(inputs);
    const resolved = tokensOf(tree, "resolved");
    const list = resolved.map(([, t]) => [t.$extensions[EXT].var, ...probeOf(tree, t)]);
    const slack = resolved.map(([p, t]) => (oklch.has(p) || t.$value?.colorSpace === "oklch" ? 10 : 1));
    // Firehorse: the token CSS, the context's attributes on <html> (each lever at the base theme's preset unless chosen).
    const attrs = Object.entries(resolver.modifiers).map(([name, m]) => [name, inputs[name] ?? m.default]).filter(([name, v]) => resolver.modifiers[name].contexts[v] && (name === "scheme" || name === "density" || v !== "default"));
    const html = (head, a) => `<!doctype html><html ${a}><head><style>${head}</style></head><body>${probeHtml(list)}</body></html>`;
    await fhPage.setContent(html(css, attrs.map(([k, v]) => `data-fh-${k}="${v}"`).join(" ")));
    await sdPage.setContent(html(await sdCss(tree), `style="color-scheme: ${inputs.scheme ?? "dark"}"`));
    const [a, b] = [await read(fhPage, list), await read(sdPage, list)];
    const label = Object.entries(inputs).map(([k, v]) => `${k}=${v}`).join(" ") || "base";
    list.forEach(([v, type], i) => { compared++; expect(same(type, a[i], b[i], slack[i]), `${label} ${v} (${resolved[i][1].$type ?? `no type, read as ${type}`}): Firehorse ${JSON.stringify(a[i])}, Style Dictionary ${JSON.stringify(b[i])}`); });
  }
} finally {
  await browser.close();
}

if (fail) {
  // One line per token: the first failure, and how many contexts fail the same way.
  const byToken = new Map();
  for (const f of failures) { const k = f.match(/ (--fh-[\w-]+) /)?.[1] ?? f; byToken.set(k, [...(byToken.get(k) ?? []), f]); }
  for (const [, fs] of [...byToken].slice(0, 40)) console.error(`✗ ${fs[0]}${fs.length > 1 ? ` (and ${fs.length - 1} more contexts)` : ""}`);
  if (byToken.size > 40) console.error(`… and ${byToken.size - 40} more tokens`);
  console.error(`✗ tokens-dtcg: ${fail} failures`);
  process.exit(1);
}
console.log(`✓ tokens-dtcg: ${TOTAL} tokens (${typed} typed, ${TOTAL - typed} with no format type, ${assets.length} of them assets); both files valid against the 2025.10 schemas; ${contexts.length} contexts resolved; ${compared} values match between Style Dictionary and Firehorse's CSS`);
