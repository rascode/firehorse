import { existsSync } from "node:fs";
import { join } from "node:path";
import { exempt, finding } from "./css-context.mjs";
import { importFromRoot } from "../package-root.mjs";

const VALUES = await importFromRoot("src/js/values.js");

/**
 * Run one rule's check against CSS context.
 * @returns {ReturnType<typeof finding>[]}
 */
export function runCheck(rule, ctx) {
  if (!rule || rule.status === "retired") return [];
  const check = rule.check ?? rule.check_spec ?? { kind: "registry_only" };
  const kind = check.kind;
  switch (kind) {
    case "registry_only":
      return [];
    case "css_forbid_var_prefix":
      return checkForbidVarPrefix(rule, check, ctx);
    case "css_spacing_tokens":
      return checkSpacingTokens(rule, check, ctx);
    case "css_container_tiers":
      return checkContainerTiers(rule, check, ctx);
    case "css_font_size_floor":
      return checkFontFloor(rule, check, ctx);
    case "css_no_raw_color":
      return checkNoRawColor(rule, check, ctx);
    case "css_no_primitive_palette":
      return checkPrimitive(rule, check, ctx);
    case "css_fh_prefix":
      return checkFhPrefix(rule, check, ctx);
    case "css_no_important":
      return checkNoImportant(rule, check, ctx);
    case "css_defined_vars":
      return checkDefinedVars(rule, check, ctx);
    case "css_size_data_attr":
      return checkSizeDataAttr(rule, check, ctx);
    case "css_no_viewport_width_mq":
      return checkNoViewportMq(rule, check, ctx);
    case "css_focus_ring":
      return checkFocusRing(rule, check, ctx);
    case "css_reduced_motion_gate":
      return checkReducedMotion(rule, check, ctx);
    case "css_no_infinite_decorative":
      return checkInfiniteDecorative(rule, check, ctx);
    case "value_facet_render":
      return checkValueFacetRender(rule, check, ctx);
    case "file_exists":
      return checkFileExists(rule, check, ctx);
    case "registry_integrity":
      return checkRegistryIntegrity(rule, ctx);
    case "composition_adjacent":
      // Adjacent-only is enforced in npm test via composition / private-check; pack cites purpose when those fail separately.
      return [];
    case "external_verify":
      return [];
    default:
      return [];
  }
}

function checkForbidVarPrefix(rule, check, ctx) {
  const out = [];
  const prefixes = check.path_prefixes;
  for (const f of ctx.files) {
    if (prefixes?.length && !prefixes.some((p) => f.rel === p || f.rel.startsWith(p))) continue;
    if (!prefixes && exempt(f.rel, check.exempt_path_prefixes)) continue;
    f.lines.forEach((line, i) => {
      for (const m of line.matchAll(new RegExp(`var\\((${check.prefix}[\\w-]*)`, "g"))) {
        out.push(finding(rule, `${f.rel}:${i + 1}`, `${m[1]} — use a gap, inset, size rail or item token`));
      }
    });
  }
  return out;
}

function checkSpacingTokens(rule, check, ctx) {
  const out = [];
  const strict = new Set(ctx.meta?.spacing_strict ?? []);
  const loose = ctx.flags?.looseSpacing;
  for (const f of ctx.files) {
    if (exempt(f.rel, ["tokens/", "themes/", "layout/", "base/", "utilities/", "integrations/"])) continue;
    f.lines.forEach((line, i) => {
      const sp = line.match(/^\s*(padding|margin|gap|row-gap|column-gap|inset|padding-[\w-]+|margin-[\w-]+|inset-[\w-]+)\s*:\s*([^;]+)/);
      if (!sp) return;
      let bare = sp[2];
      for (let k = 0; k < 6 && /var\(/.test(bare); k++) bare = bare.replace(/var\([^()]*\)/g, "");
      bare = bare.replace(/(^|[^\w.])-?0(px|rem|em)\b/g, "$1");
      if (/(^|[^\w.-])-?\d*\.?\d+(px|rem|em)\b/.test(bare) && !/^\s*-?1px\s*$/.test(bare)) {
        const text = `${sp[1]}: ${sp[2].trim()} — a raw length; use a gap, inset, size, density or spacer token`;
        const isStrict = strict.has(f.rel);
        if (isStrict || ctx.flags?.listSpacing) {
          out.push(finding({ ...rule, severity: isStrict ? "error" : rule.severity }, `${f.rel}:${i + 1}`, text));
        } else if (!loose) {
          // counted as warn via severity on rule; only emit for strict unless --spacing
        }
      }
    });
  }
  // Second pass: emit non-strict as warns when not listing — keep parity with old lint (warn count via UI)
  if (!ctx.flags?.listSpacing) {
    const rest = [];
    for (const f of ctx.files) {
      if (exempt(f.rel, ["tokens/", "themes/", "layout/", "base/", "utilities/", "integrations/"])) continue;
      if (strict.has(f.rel)) continue;
      f.lines.forEach((line, i) => {
        const sp = line.match(/^\s*(padding|margin|gap|row-gap|column-gap|inset|padding-[\w-]+|margin-[\w-]+|inset-[\w-]+)\s*:\s*([^;]+)/);
        if (!sp) return;
        let bare = sp[2];
        for (let k = 0; k < 6 && /var\(/.test(bare); k++) bare = bare.replace(/var\([^()]*\)/g, "");
        bare = bare.replace(/(^|[^\w.])-?0(px|rem|em)\b/g, "$1");
        if (/(^|[^\w.-])-?\d*\.?\d+(px|rem|em)\b/.test(bare) && !/^\s*-?1px\s*$/.test(bare)) {
          rest.push(finding({ ...rule, severity: "warn" }, `${f.rel}:${i + 1}`, `${sp[1]} raw length (move onto tokens)`));
        }
      });
    }
    // Cap noise: attach a single summary warn if many
    if (rest.length && !ctx.flags?.spacing) {
      out.push(finding({ ...rule, severity: "warn" }, "(summary)", `${rest.length} raw lengths in spacing properties left to move onto tokens (pass --spacing to list)`));
    } else if (ctx.flags?.spacing) {
      out.push(...rest);
    }
  }
  return out;
}

function checkContainerTiers(rule, check, ctx) {
  const tiers = new Set(check.tiers_rem ?? [30, 48, 64, 80]);
  const out = [];
  for (const f of ctx.files) {
    f.lines.forEach((line, i) => {
      const cq = line.match(/@container\b([^{]*)/);
      if (!cq) return;
      for (const w of cq[1].matchAll(/(\d*\.?\d+)(rem|px|em|ch)\b/g)) {
        if (!(w[2] === "rem" && tiers.has(Number(w[1])))) {
          out.push(finding(rule, `${f.rel}:${i + 1}`, `container width ${w[0]} is not a tier: use 30rem, 48rem, 64rem or 80rem`));
        }
      }
    });
  }
  return out;
}

function checkFontFloor(rule, check, ctx) {
  const out = [];
  for (const f of ctx.files) {
    if (f.isToken) continue;
    f.lines.forEach((line, i) => {
      const fs = line.match(/font-size:\s*(\d*\.?\d+)(rem|px)\b/);
      if (!fs) return;
      const under = fs[2] === "rem" ? Number(fs[1]) < (check.min_rem ?? 0.6875) : Number(fs[1]) < (check.min_px ?? 11);
      if (under) out.push(finding(rule, `${f.rel}:${i + 1}`, `font-size under ${check.min_px}px — floor is --fh-type-fine`));
    });
  }
  return out;
}

function checkNoRawColor(rule, check, ctx) {
  const out = [];
  for (const f of ctx.files) {
    if (exempt(f.rel, check.exempt_path_prefixes)) continue;
    f.lines.forEach((line, i) => {
      if (/#[0-9a-f]{3,8}\b/i.test(line) && !/url\(/.test(line)) {
        out.push(finding(rule, `${f.rel}:${i + 1}`, "raw hex color — use a token"));
      }
      if (/\brgba?\(/.test(line)) out.push(finding(rule, `${f.rel}:${i + 1}`, "raw rgb() color — use a token"));
    });
  }
  return out;
}

function checkPrimitive(rule, check, ctx) {
  const out = [];
  const re = new RegExp(check.pattern);
  for (const f of ctx.files) {
    if (exempt(f.rel, check.exempt_path_prefixes)) continue;
    f.lines.forEach((line, i) => {
      if (re.test(line)) out.push(finding(rule, `${f.rel}:${i + 1}`, "primitive token in component — use a semantic token"));
    });
  }
  return out;
}

function checkFhPrefix(rule, check, ctx) {
  const out = [];
  for (const f of ctx.files) {
    if (exempt(f.rel, check.exempt_path_prefixes)) continue;
    f.lines.forEach((line, i) => {
      for (const m of line.matchAll(/(?<![\w-])\.([a-zA-Z][\w-]*)(?=[\s,.:{>+~)\[]|$)/g)) {
        const cls = m[1];
        if (/^\d/.test(cls) || /^(5|25|35|55|65|75|85|95)/.test(cls)) continue;
        if (/:\s*[^{]*$/.test(line.split(m[0])[0]) && !line.trim().startsWith(".") && !line.includes("{") && !line.trim().startsWith("&") && !line.trim().startsWith(":")) continue;
        if (!cls.startsWith("fh-")) out.push(finding(rule, `${f.rel}:${i + 1}`, `class .${cls} is not fh- prefixed`));
      }
    });
  }
  return out;
}

function checkNoImportant(rule, check, ctx) {
  const out = [];
  const allow = check.allow_paths ?? [];
  for (const f of ctx.files) {
    if (allow.some((a) => f.rel.includes(a))) continue;
    f.lines.forEach((line, i) => {
      if (/!important/.test(line)) out.push(finding(rule, `${f.rel}:${i + 1}`, "!important outside reset/motion safety"));
    });
  }
  return out;
}

function checkDefinedVars(rule, _check, ctx) {
  const out = [];
  for (const f of ctx.files) {
    f.lines.forEach((line, i) => {
      for (const m of line.matchAll(/var\((--[\w-]+)\s*(,)?/g)) {
        const [, name, hasFallback] = m;
        if (!ctx.defined.has(name) && !hasFallback && !name.startsWith("--font-rascode")) {
          out.push(finding(rule, `${f.rel}:${i + 1}`, `${name} is never defined and has no fallback`));
        }
      }
    });
  }
  return out;
}

function checkSizeDataAttr(rule, _check, ctx) {
  const out = [];
  const strict = ctx.flags?.strictSize;
  for (const f of ctx.files) {
    f.lines.forEach((line, i) => {
      for (const m of line.matchAll(/\.(fh-[\w-]+--(?:xs|sm|md|lg|xl|2xl))(?![\w-])/g)) {
        out.push(finding({ ...rule, severity: strict ? "error" : "warn" }, `${f.rel}:${i + 1}`, `.${m[1]} — set a size with data-fh-size`));
      }
    });
  }
  return out;
}

function checkNoViewportMq(rule, _check, ctx) {
  const out = [];
  for (const f of ctx.files) {
    f.lines.forEach((line, i) => {
      const mq = line.match(/@media\s+([^{]+)/);
      if (mq && /(min|max)-width|width\s*[<>]/.test(mq[1])) {
        out.push(finding(rule, `${f.rel}:${i + 1}`, "viewport width media query — use @container"));
      }
    });
  }
  return out;
}

function checkFocusRing(rule, _check, ctx) {
  const out = [];
  for (const f of ctx.files) {
    if (f.isToken || f.rel.includes("reset.css")) continue;
    f.lines.forEach((line, i) => {
      if (/outline\s*:\s*(none|0)\b/.test(line) && !/focus-visible|fh-focus|--fh-focus/.test(line)) {
        // look ahead few lines for replacement is hard; flag outline:none alone
        out.push(finding({ ...rule, severity: "warn" }, `${f.rel}:${i + 1}`, "outline removed — ensure a solid :focus-visible ring (≥2px, 3:1) remains"));
      }
    });
  }
  return out;
}

function checkReducedMotion(rule, _check, ctx) {
  const out = [];
  for (const f of ctx.files) {
    const hasAnim = /@keyframes|animation:|transition:/.test(f.css);
    if (!hasAnim) continue;
    if (!/prefers-reduced-motion/.test(f.css) && !f.isToken && !f.rel.includes("reset")) {
      out.push(finding({ ...rule, severity: "warn" }, f.rel, "file animates without a prefers-reduced-motion gate"));
    }
  }
  return out;
}

function checkInfiniteDecorative(rule, _check, ctx) {
  const out = [];
  for (const f of ctx.files) {
    if (/spinner|progress|skeleton|loader/i.test(f.rel)) continue;
    f.lines.forEach((line, i) => {
      if (/animation-iteration-count\s*:\s*infinite/.test(line) || /animation:[^;]*infinite/.test(line)) {
        out.push(finding(rule, `${f.rel}:${i + 1}`, "infinite animation outside feedback — motion should explain a state change"));
      }
    });
  }
  return out;
}

function checkFileExists(rule, check, ctx) {
  const out = [];
  const root = ctx.packageRoot;
  const any = (check.paths ?? []).some((p) => existsSync(join(root, p)));
  if (!any) out.push(finding(rule, "(package)", `missing ${(check.paths ?? []).join(" or ")}`));
  return out;
}

/*
 * RIIG rules on value facets (idea #220, migration 521): check.facet names a value facet, check.render what the
 * value renderer does for every semantic type wearing it, check.css the declarations that make it show.
 * The renderer (ctx.values, default src/js/values.js) draws a sample of each such type in each check.contexts
 * context, and the markup must carry the render; a Helm type that Firehorse does not publish is skipped.
 */
function checkValueFacetRender(rule, check, ctx) {
  const out = [];
  const v = ctx.values ?? VALUES;
  for (const c of check.css ?? []) {
    const f = ctx.files.find((x) => x.rel === c.path);
    if (f && !hasDeclaration(f.css, c.selector, c.declaration)) {
      out.push(finding(rule, c.path, `${c.selector} does not set ${c.declaration}`));
    }
  }
  const render = check.render ?? {};
  const types = Object.entries(ctx.semanticTypeFacets ?? {})
    .filter(([, fs]) => fs.some((f) => (f.key ?? f) === check.facet))
    .map(([key]) => key)
    .filter((key) => v.semanticTypes[key]);
  for (const type of types) {
    const where = `semantic_types/${type}`;
    if (!v.valueFacetRulesOf(type).some((r) => r.key === rule.key)) {
      out.push(finding(rule, where, `the value renderer does not apply ${rule.key} (run node scripts/value-rules.mjs)`));
      continue;
    }
    const field = { key: type, label: v.semanticTypes[type].label, semanticType: type, currency: "USD" };
    const sample = sampleValue(v, v.semanticTypes[type]);
    for (const context of check.contexts ?? ["cell"]) {
      let html;
      try {
        html = v.renderValue(field, sample, context);
      } catch (e) {
        out.push(finding(rule, where, `${context}: the renderer threw (${e.message})`));
        continue;
      }
      if (!html) continue; // the grid leaves the type out of this context
      const cls = (/class="([^"]*)"/.exec(html)?.[1] ?? "").split(/\s+/);
      const miss = (what) => out.push(finding(rule, where, `${context}: ${what}`));
      if (render.figures === "tabular" && !cls.includes("fh-value--tabular")) miss("no tabular figures (.fh-value--tabular)");
      if (render.align?.[context] === "end" && !cls.includes("fh-value--end")) miss("not aligned to the end (.fh-value--end)");
      if (render.mask) {
        const shown = html.replace(/<span data-fh-secret[^>]*>[^<]*<\/span>/g, "");
        if (!cls.includes("fh-value--masked")) miss("not masked (.fh-value--masked)");
        if (shown.includes(String(sample))) miss("the value shows in plain text");
        if (render.reveal && !/data-fh-reveal/.test(html)) miss("no reveal control (data-fh-reveal)");
      }
    }
    if (render.mask && v.textOf(field, sample) != null) {
      out.push(finding(rule, where, "text: the value has a text form (search, export, copy)"));
    }
  }
  return out;
}

/** A sample a type's shape can draw: an amount, a number, its first option, else a secret-like string. */
function sampleValue(v, t) {
  const first = v.optionSets?.[t.optionSet]?.options?.[0]?.value ?? t.options?.[0];
  switch (t.shape) {
    case "money": return { amount: 1250.5, currency: "USD" };
    case "number": case "ratio": return 42.5;
    case "option": return first ?? "a";
    case "options": return first != null ? [first] : ["a"];
    default: return "sk_" + "test_4eC39HqLyjWDarjtT1zdp7dc";
  }
}

/** True when a rule block whose selector list has `selector` declares `declaration` (whitespace-insensitive). */
function hasDeclaration(css, selector, declaration) {
  const norm = (d) => d.replace(/\s+/g, " ").replace(/\s*:\s*/, ": ").trim();
  const want = norm(declaration);
  const sel = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?:^|[\\s,}])${sel}\\s*(?:,[^{]*)?\\{([^}]*)\\}`, "g");
  for (const m of css.matchAll(re)) {
    if (m[1].split(";").map(norm).includes(want)) return true;
  }
  return false;
}

function checkRegistryIntegrity(rule, ctx) {
  const out = [];
  for (const r of ctx.effective.rules) {
    if (r.status !== "active") continue;
    const c = r.check;
    if (!c?.kind) out.push(finding(rule, r.key, "active rule has no check.kind"));
  }
  return out;
}
