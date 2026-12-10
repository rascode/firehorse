// Family pages (level pages relay, wave 2): one page per family on a V1 level, at /<level>/<family slug>/
// (/parts/buttons/), drawn from the canvas board Site2-Part-BTN. Built when the site builds, never written by hand:
// the family list and its words come from data/levels.json, everything else from the Firehorse Index
// (dist/full/index.json) through the specimen helpers: variants and markup, the exploded view (XPL-1.1), the tokens
// the family's CSS reads, its own knobs and its agent notes. Like specimen pages, these pages are not in pages(),
// so the Index never reads them as a source.
import { dropHeldLinks, isPublic, shownStatus, tierOf } from "./release.mjs";
import { readIndex, entriesOf, tokensOf, familyValues, agentEntry, oneSize, renderedCopy, codeHtml, explodedView, highlight, askLine, EXPLODED_LAYERS } from "./specimen.mjs";
import { LAYOUT } from "./fh-tag.mjs";
import { levels, esc, icon, crumbNav, cube, header, footer, work, familyPath, catalogPath, hasFamilyPage, agentButton, agentDialog, directories } from "./levels.mjs";
import { itemHref, leversFromMarkup, nameSlug } from "./addresses.mjs";
import { PAGELESS_FAMILY_IDS } from "./pageless-families.mjs";
import { catalogItemMain } from "./catalog-item.mjs";
import { catalogGroupMain } from "./catalog-group.mjs";
import { KIND } from "./levels-keys.mjs";
import { statesSection } from "./states-section.mjs";
import { canvasUnitPage, LEVEL_HEX, baseRuleOf } from "./unit-canvas.mjs";
import { unitStory, unitInterfaces, unitPage, resolveUnitLinks, withCode, emptyState } from "./unit-page.mjs";

const SIZES = [["xs", "XS"], ["sm", "S"], ["md", "M · default"], ["lg", "L"], ["xl", "XL"]];
const plain = (s = "") => String(s).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
const suffix = (markup, k) => String(markup).replace(/\s(id|for|name|aria-controls|aria-labelledby|aria-describedby|aria-errormessage|aria-details|aria-owns|aria-activedescendant|popovertarget|list|form)="([^"]+)"/g, (m, a, v) => ` ${a}="${v.split(/\s+/).map((x) => `${x}-${k}`).join(" ")}"`);
const inert = (markup) => String(markup).replace(/<(a|button)\b(?![^>]*\stabindex=)/g, '<$1 tabindex="-1"');

/** The child elements of the first element in some markup: { open, close, kids } (kids as markup strings). */
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
function childrenOf(html) {
  const s = String(html).trim();
  const open = /^<([a-z][a-z0-9-]*)\b[^>]*>/i.exec(s);
  if (!open) return null;
  const tag = open[1].toLowerCase(), re = /<(\/?)([a-z][a-z0-9-]*)\b[^>]*?(\/?)>/gi;
  re.lastIndex = open[0].length;
  const kids = [];
  let depth = 0, start = -1, m;
  while ((m = re.exec(s))) {
    const name = m[2].toLowerCase(), closing = !!m[1], self = !!m[3] || VOID.has(name);
    if (!closing && depth === 0) start = m.index;
    if (closing) depth--; else if (!self) depth++;
    if (depth < 0) return { open: open[0], close: `</${tag}>`, kids };
    if (depth === 0 && start >= 0 && (closing || self)) { kids.push(s.slice(start, re.lastIndex)); start = -1; }
  }
  return { open: open[0], close: `</${tag}>`, kids };
}
const PICK_ATTRS = ["data-tone", "data-fh-size", "data-fh-density", "data-fh-radius", "data-fh-type"];
/** A setting set as examples: the items, how to draw one in the set's frame, a picker holding all of them (one shown,
 *  the levers choose), and the attributes that tell them apart (the levers that apply). */
function settingSet(entries, frame, v) {
  let items, wrap, virtual = false;
  const split = entries.length === 1 ? childrenOf(entries[0].markup) : null;
  if (entries.length > 1) {
    items = entries.map((e) => String(e.markup).trim());
    wrap = (m) => (frame && !m.includes(frame) ? `<div class="${frame}">${m}</div>` : m);
  } else if (split && split.kids.length > 1) {
    items = split.kids; virtual = true;
    wrap = (m) => `${split.open}${m}${split.close}`;
  } else {
    items = [String(entries[0].markup).trim()]; wrap = (m) => m;
  }
  const attrOf = (m, a) => new RegExp(`^<[a-z][a-z0-9-]*\\b[^>]*\\s${a}="([^"]*)"`, "i").exec(m)?.[1];
  const attrs = PICK_ATTRS.filter((a) => new Set(items.map((m) => attrOf(m, a)).filter(Boolean)).size > 1);
  const names = items.map((m, k) => {
    const named = /class="[^"]*__name[^"]*"[^>]*>([^<]+)</.exec(m)?.[1];
    const tone = attrOf(m, "data-tone");
    return (named ?? (tone ? tone.replace(/^./, (c) => c.toUpperCase()) : `Example ${k + 1}`)).trim();
  });
  const first = v ? Math.max(0, entries.findIndex((e) => e.id === v.id)) : 0;
  const tag = (m, on) => m.replace(/^<([a-z][a-z0-9-]*)/i, `<$1 data-cv-item${on ? "" : " hidden"}`);
  const picker = (fix) => {
    const all = items.map((m, k) => tag(m, k === first)).join("\n");
    return fix(entries.length > 1 ? `<div${frame ? ` class="${frame}"` : ""} data-cv-pick>${all}</div>` : split && split.kids.length > 1 ? `${split.open.replace(/>$/, " data-cv-pick>")}${all}${split.close}` : items[0]);
  };
  return { items, wrap, virtual, attrs, names, first, picker };
}

// Token families the CSS reads, from the token names (--fh-radius-sm reads Radius).
const READS = [[/-(color|fill|tone)-|-neutral-/, "Neutral ramp and tones"], [/-size-/, "Size scale"], [/-(space|gap)-?/, "Space"], [/-density|-spacer/, "Density and spacers"],
  [/-radius-/, "Radius"], [/-(shadow|elevation)-/, "Elevation"], [/-(font|text|type|leading|tracking)-/, "Type"], [/-width-|-measure/, "Width tiers"]];
const readsFrom = (tokens) => READS.filter(([re]) => tokens.some((t) => re.test(t))).map(([, n]) => n);

/** The Index view of a level family: a whole family (BTN) or one group of it (FLD-1). */
function viewOf(index, id) {
  const [fam] = id.split("-");
  const f = index.families.find((x) => x.id === fam);
  if (!f) return null;
  if (fam === id) return f;
  const g = f.groups.find((x) => x.id === id);
  return g ? { ...f, id, name: g.name, groups: [g], markup: g.markup ?? f.markup } : null;
}

/** A knob worth changing in the before and after, and what it becomes. */
function demoKnob(values) {
  const r = values.find((v) => /radius/.test(v.name));
  if (r) return { ...r, to: "var(--fh-radius-pill)", say: "corner", before: "the flat corner", after: "the pill corner" };
  const c = values.find((v) => /-(bg|fill|color)$/.test(v.name));
  if (c) return { ...c, to: "var(--fh-fill-accent)", say: "fill", before: "its fill", after: "the theme root" };
  return null;
}

/** Families elsewhere in the Index whose markup draws this family's root class: where it shows up. */
function usedBy(index, f, root) {
  if (!root) return [];
  const re = new RegExp(`class="(?:[^"]*\\s)?${root}(?=[\\s"])`);
  return index.families.filter((x) => x.id !== f.id.split("-")[0] && isPublic(x.id)).map((x) => {
    if (!["segment", "field", "composite"].includes(x.layer)) return null;
    const v = (x.variants ?? []).find((y) => isPublic(y.id) && re.test(y.markup ?? "") && oneSize(y.markup).length < 500);
    return v ? { id: v.id, name: x.name, layer: x.layer, markup: oneSize(v.markup) } : null;
  }).filter(Boolean).slice(0, 2);
}

/** Group and variant addresses: name slugs (item-address-plan.md). */
export const idPath = (l, lf, g) => catalogPath(l.key, lf, { group: g });
export const variantPath = (l, lf, g, v) => catalogPath(l.key, lf, { group: g, variant: typeof v === "string" ? { id: v, name: v } : v });
/** Groups of a whole family that get an ID page (a level family that is itself a group, FLD-1, has none). */
// A group that is a level family of its own (HGR-2, Head) has its family page instead of an ID page.
const ownPage = new Map(levels.flatMap((l) => (l.families ?? []).filter((f) => f.id.includes("-")).map((f) => [f.id, familyPath(l, f)])));
const idGroups = (view, lf) => (lf.id.includes("-") ? [] : view.groups.filter((g) => g.id !== lf.id && !ownPage.has(g.id) && entriesOf({ ...view, groups: [g] }).length));

// scope: an ID page, one group of the family ({ g, gi, groups }); without it, the whole family page.
function familyMain(index, l, lf, i, scope) {
  const whole = viewOf(index, lf.id);
  const v = scope?.v;
  const f = v ? { ...whole, id: v.id, name: v.name, groups: [{ ...scope.g, variants: [v.id] }], markup: v.markup }
    : scope ? { ...whole, id: scope.g.id, name: scope.g.name, groups: [scope.g], markup: scope.g.markup ?? whole.markup } : whole;
  const groups = entriesOf(f);
  const items = groups.flatMap((g) => g.items);
  const entries = items.length ? items : [{ id: f.id, name: f.name, markup: f.markup ?? "" }];
  const { files, tokens } = tokensOf(f.classes);
  const values = familyValues(files, f.id.split("-")[0]);
  const notes = agentEntry(f.id) || agentEntry(f.id.split("-")[0]);
  const root = (f.classes ?? []).find((c) => /^fh-/.test(c) && !/^fh-icon/.test(c) && !LAYOUT.has(c));
  const status = shownStatus(lf.id), tier = tierOf(lf.id);
  const asLink = (x) => x && { id: x.id, name: x.name, blurb: x.blurb ?? "", path: familyPath(l, x) };
  const asGroup = (g) => g && { id: g.id, name: g.name, blurb: `${entriesOf({ ...whole, groups: [g] }).flatMap((x) => x.items).length} variants of the ${lf.name}`, path: idPath(l, lf, g) };
  const asVariant = (x) => x && { id: x.id, name: x.name, blurb: `${scope.g.name} · ${lf.name}`, path: variantPath(l, lf, scope.g, x) };
  const prev = v ? asVariant(scope.siblings[scope.vi - 1]) : scope ? asGroup(scope.groups[scope.gi - 1]) : asLink(l.families[i - 1]);
  const next = v ? asVariant(scope.siblings[scope.vi + 1]) : scope ? asGroup(scope.groups[scope.gi + 1]) : asLink(l.families[i + 1]);
  const name = v ? `${v.name} ${lf.name.toLowerCase()}` : scope ? scope.g.name : lf.name, kind = KIND[l.key] ?? l.kind ?? l.name;
  const pages = scope ? [] : idGroups(whole, lf);
  // A setting set is shown whole, once per variant (its scale is the demo); it has no size matrix and no knob to turn.
  const isSetting = f.layer === "setting";
  const setTokens = [...new Set(entries.flatMap((e) => [...String(e.markup).matchAll(/var\((--fh-[\w-]+)/g)].map((m) => m[1])))].slice(0, 24);
  const forAttr = (e, k) => items.length ? ` data-specimen-for="${e.id}"${k ? " hidden" : ""}` : "";

  // Variant crumb is Parts › Avatar › Shapes (group name), not the old avt-1-1 leaf.
  const trail = [{ href: "/", label: "Firehorse" }, { href: `/${l.key}/`, label: l.name }, ...(scope ? [{ href: familyPath(l, lf), label: lf.name }, { label: esc(scope.g.name) }] : [{ label: name }])];
  const pager = `<nav class="sx-pn" data-fh-region="pager" aria-label="Previous and next ${v ? "variant" : scope ? "group" : String(kind).toLowerCase()}">${prev ? `<a href="${prev.path}" rel="prev">${icon("arrow-left")}${prev.name}</a>` : ""}${next ? `<a href="${next.path}" rel="next">${next.name}${icon("arrow-right")}</a>` : ""}</nav>`;

  // The hero's right side: the picked variant, large, with pointers to what makes it (Rascode, 2026-11-20).
  const own = new Set(values.map((v) => v.name));
  const topTokens = [...tokens].sort((a, b) => (own.has(b) - own.has(a)) || (/-(color|tone|fill)-/.test(b) - /-(color|tone|fill)-/.test(a))).slice(0, 2);
  const madeOf = (m) => {
    const cls = [...String(m).matchAll(/\sclass="([^"]*)"/g)].flatMap((x) => x[1].split(/\s+/));
    const mods = [...new Set(cls.filter((c) => root && c.startsWith(root + "--")))].map((c) => "." + c);
    const attrs = [...new Set([...String(m).matchAll(/\s(data-tone="[^"]*"|disabled|aria-busy="true"|aria-pressed="true"|aria-expanded="true")/g)].map((x) => x[1]))];
    return [...mods, ...attrs];
  };
  const itemLink = (e, extra = {}) => {
    if (!e?.id?.includes(".") || v) return "";
    const g = scope?.g ?? whole.groups.find((x) => (x.variants ?? []).includes(e.id));
    if (!g) return "";
    if (!(scope || pages.some((x) => x.id === g.id) || (lf.id.includes("-") && g.id === lf.id))) return "";
    return itemHref(variantPath(l, lf, g, e), leversFromMarkup(e.markup, extra));
  };
  // Hero callouts (wave 6B, Rascode 2026-11-20): far less text, a number, a plain name and the one value to use.
  const pointer = (side, n, label, value, row) => `<div class="fam-pt fam-pt--${side} fam-pt--row${row}"><div class="fam-pt__text"><b><span class="fam-pt__n">${n}</span>${label}</b><code class="fam-pt__line">${value}</code></div><i class="fam-pt__node" aria-hidden="true"></i></div>`;
  const feature = isSetting ? "" : `<div class="fam-feature" aria-label="${esc(name)}, rendered">${entries.map((e, k) => {
  const href = itemLink(e, { size: "lg" });
  const stage = inert(suffix(oneSize(e.markup), `h-${e.id.replace(/\./g, "-")}`));
  return `<figure class="fam-fig"${forAttr(e, k)}>
${pointer("l", "05", "Token", esc(topTokens[0] ?? "--fh-color-text"), 1)}
${pointer("l", "04", "Class", root ? `.${root}` : "none", 2)}
${href ? `<a class="fam-stage fam-stage--link" href="${href}" data-fh-size="lg" aria-label="Open ${esc(e.name)}">${stage}</a>` : `<div class="fam-stage" data-fh-size="lg">${stage}</div>`}
${pointer("r", "03", "Index ID", e.id, 1)}
${pointer("r", "02", "Size", "xs to xl", 2)}
<figcaption class="sx-mono">${e.id} · ${esc(e.name)} · L</figcaption><svg class="fam-edges" aria-hidden="true"></svg></figure>`;
}).join("")}</div>`;
  // Facts strip (Rascode, 2026-11-20): every fact the same shape, icon and label, then a small graphic with the value
  // and a line under it, on one common grid. The level ladder set the pattern.
  const marks = (n, on = () => true, cls = "") => `<span class="fam-g${cls}">${Array.from({ length: n }, (_, k) => `<i${on(k) ? " data-on" : ""}></i>`).join("")}</span>`;
  const depth = f.id.includes(".") ? 3 : f.id.includes("-") ? 2 : 1;
  const nKnobs = isSetting ? setTokens.length : values.length;
  const facts = [
    ["hash", "Index ID", marks(3, (k) => k < depth, " fam-g--steps"), `<code>${f.id}</code>`, ["family", "group", "variant"][depth - 1]],
    ...(v ? [["layers", "Group", marks(Math.min(scope.siblings.length, 12), (k) => k === scope.vi, " fam-g--cells"), `<a href="${scope.parent}">${esc(scope.g.name)}</a>`, `variant ${scope.vi + 1} of ${scope.siblings.length}`]] : scope ? [["layers", "Family", marks(scope.groups.length, (k) => k === scope.gi, " fam-g--cells"), `<a href="${familyPath(l, lf)}">${lf.name}</a>`, `group ${scope.gi + 1} of ${scope.groups.length}`]] : []),
    ["layout-grid", "Variants", marks(Math.min(Math.max(items.length, 1), 12), () => true, " fam-g--cells"), items.length || 1, scope ? "in this group" : `in ${Math.max(groups.length, 1)} group${groups.length > 1 ? "s" : ""}`],
    ["ruler", "Sizes", marks(5, () => true, " fam-g--bars"), "XS–XL", "five sizes"],
    ["maximize-2", "Default size", marks(5, (k) => k === 2, " fam-g--bars"), "M", "medium"],
    ["git-branch", "Level", marks(levels.length, (k) => levels[k] === l, " fam-g--ladder"), l.name, `level ${Number(l.n)} of ${levels.length}`],
    [isSetting ? "palette" : "sliders-horizontal", isSetting ? "Tokens" : "Knobs", marks(Math.min(Math.max(nKnobs, 1), 10), () => nKnobs > 0, " fam-g--ticks"), nKnobs || "None", isSetting ? "in the set" : nKnobs ? "settings to theme" : "reads the tokens"],
  ];
  const ttlHead = `<div class="sx-badges" data-fh-size="md"><span class="fh-badge fh-badge--label">${f.id}</span><span class="fh-badge fh-badge--label">${scope ? `${kind} · ${lf.name}` : kind}</span><span class="fh-badge fh-badge--label">${esc(plain(lf.meta).split(" · ")[0])}</span><span class="fh-badge fh-badge--label" data-tone="${tier === "pro" ? "fuchsia" : "sky"}">${tier === "pro" ? "Pro" : "Free"}</span>${status === "live" ? `<span class="fh-badge fh-badge--label" data-tone="lime">Live</span>` : `<span class="fh-badge fh-badge--label">${status === "hold" ? "On hold" : "Draft"}</span>`}</div>
<p class="sx-lede sx-lede--fam">${esc(f.summary || plain(lf.blurb))}</p>`;
  const factsRow = `<div class="fam-facts" data-fh-size="sm" style="--fam-n: ${facts.length}">${facts.map(([ic, k, g, v, sub]) => `<div class="fam-fact"><span class="sx-mono">${icon(ic)}${k}</span><div class="fam-fact__v">${g}<span><b>${v}</b><small>${sub}</small></span></div></div>`).join("")}<div class="fam-fact fam-fact--acts"><button class="fh-button fh-button--etched" type="button" data-fam-copy>${icon("copy")}Copy markup</button>${agentButton()}</div></div>`;
  const headerPart = `<div class="fam-hero sx-bp" data-fh-region="header">
${crumbNav(trail)}
<section class="sx-ttl" aria-labelledby="fam-title"><div>
<h1 class="sx-display sx-display--fam" id="fam-title">${name}<span>.</span></h1>
${ttlHead}</div></section>
${factsRow}
<p id="agent-prompt" hidden>${esc(askLine(f.id, scope ? `${lf.name} › ${scope.g.name}` : name))} Read https://firehorse.design/llms.txt first and use only fh-* classes and --fh-* tokens.</p>
</div>`;

  const exploded = EXPLODED_LAYERS.has(f.layer) ? explodedView(f, entries, items, tokens, values) : "";

  // Bands inside a group (Rascode, 2026-11-20): plain variants, then toned ones, then the ones whose size is pinned
  // on the element itself; a pinned variant shows only in its own size column.
  const kindOf = (e) => { const m = oneSize(e.markup); const fx = /^\s*<[a-z][^>]*\sdata-fh-size="(\w+)"/.exec(m); return fx ? { band: "fixed", size: fx[1] } : /^\s*<[a-z][^>]*\sdata-tone="/.test(m) ? { band: "toned" } : { band: "plain" }; };
  const BANDS = [["plain", "Plain", "The variant as it comes, on the size scale."], ["toned", "Toned", "Any style takes a colour from data-tone."], ["fixed", "Fixed size", "The size is pinned with data-fh-size on the element itself, so it shows in its own column."]];
  const SIZE_ORDER = ["xs", "sm", "md", "lg", "xl"];
  const banded = (list) => {
    const by = BANDS.map(([b, t, d]) => ({ b, t, d, items: list.filter((e) => kindOf(e).band === b).sort((x, y) => b === "fixed" ? SIZE_ORDER.indexOf(kindOf(x).size) - SIZE_ORDER.indexOf(kindOf(y).size) : 0) })).filter((x) => x.items.length);
    return by.length > 1 ? by : [{ b: "", items: list }];
  };
  // Where a variant's own page is (wave 4): under its ID page, or under the family page when the level family is a group.
  const vpath = (g, e) => {
    if (!g || !e.id.includes(".") || v) return "";
    if (scope) return variantPath(l, lf, g, e);
    if (lf.id.includes("-") && g.id === lf.id) return variantPath(l, lf, g, e);
    return pages.some((x) => x.id === g.id) ? variantPath(l, lf, g, e) : "";
  };
  /** Size-column specimens link to the item page with levers from markup + column size. */
  const cellsOf = (e, g) => {
    const k = kindOf(e);
    const base = vpath(g, e);
    return SIZES.map(([sz]) => {
      if (k.band === "fixed" && sz !== k.size) return `<div class="vx-c vx-c--off" aria-hidden="true"></div>`;
      const inner = inert(suffix(oneSize(e.markup), `${sz}-${e.id.replace(/\./g, "-")}`));
      if (!base) return `<div class="vx-c" data-fh-size="${sz}">${inner}</div>`;
      const href = itemHref(base, leversFromMarkup(e.markup, { size: sz }));
      return `<a class="vx-c vx-c--link" href="${href}" data-fh-size="${sz}" aria-label="${esc(e.name)}, size ${sz}">${inner}</a>`;
    }).join("");
  };
  const row = (e, k, g) => {
    const base = vpath(g, e);
    const open = base ? itemHref(base, leversFromMarkup(e.markup)) : "";
    const name = open
      ? `<a class="vx-k${k ? "" : " vx-k--on"}" href="${open}" data-fam-pick="${e.id}" aria-pressed="${!k}"><code>${e.id}</code><b>${esc(e.name)}</b></a>`
      : `<button type="button" class="vx-k${k ? "" : " vx-k--on"}" data-fam-pick="${e.id}" aria-pressed="${!k}"><code>${e.id}</code><b>${esc(e.name)}</b></button>`;
    const token = isSetting
      ? (open ? `<a class="vx-wide vx-c--link" href="${open}">${inert(suffix(e.markup, `w-${e.id.replace(/\./g, "-")}`))}</a>` : `<div class="vx-wide">${inert(suffix(e.markup, `w-${e.id.replace(/\./g, "-")}`))}</div>`)
      : cellsOf(e, g);
    return `<div class="vx-kc">${name}${open ? `<a class="vx-open" href="${open}" aria-label="Open ${e.id}, ${esc(e.name)}">Open${icon("arrow-up-right")}</a>` : ""}</div>${token}`;
  };
  let n = 0;
  const vgroups = (groups.length ? groups : [{ id: f.id, name, items: entries }]).map((g) => `<div class="vx-g" id="vx-${g.id}"><div class="vx-gh">${pages.some((x) => x.id === g.id) || ownPage.has(g.id) ? `<a class="sx-mono lv-strong vx-ga" href="${ownPage.get(g.id) ?? idPath(l, lf, g)}">${g.id} · ${esc(g.name)}${icon("arrow-up-right")}</a>` : `<span class="sx-mono lv-strong">${g.id} · ${esc(g.name)}</span>`}<span class="sx-mono">${g.items.length} variant${g.items.length > 1 ? "s" : ""}</span></div>
<div class="vx-grid${isSetting ? " vx-grid--token" : ""}"><div class="vx-h sx-mono">Variant</div>${isSetting ? `<div class="vx-h sx-mono">The set, live</div>` : SIZES.map(([, t]) => `<div class="vx-h sx-mono">${t}</div>`).join("")}${banded(g.items).map((bd) => (bd.b ? `<div class="vx-band"><span class="sx-mono">${bd.t} · ${bd.items.length}</span><span>${bd.d}</span></div>` : "") + bd.items.map((e) => row(e, n++, g)).join("")).join("")}</div></div>`).join("\n");
  // ID pages (scope): each variant as a card, large, with its sizes and what makes it that variant.
  const cards = `<div class="vc-grid">${items.map((e, k) => `<article class="vc"><div class="vc-stage" data-fh-size="md">${inert(suffix(oneSize(e.markup), `c-${e.id.replace(/\./g, "-")}`))}</div>
<div class="vc-sizes">${SIZES.map(([sz, t]) => `<div class="vc-size"><div data-fh-size="${sz}">${inert(suffix(oneSize(e.markup), `${sz}c-${e.id.replace(/\./g, "-")}`))}</div><span class="sx-mono">${t.split(" ")[0]}</span></div>`).join("")}</div>
<div class="vc-foot">${vpath(scope?.g, e) ? `<a class="vx-open vc-open" href="${vpath(scope.g, e)}" aria-label="Open ${e.id}, ${esc(e.name)}">Open its page${icon("arrow-up-right")}</a>` : ""}<button type="button" class="vc-k${k ? "" : " vx-k--on"}" data-fam-pick="${e.id}" aria-pressed="${!k}"><code>${e.id}</code><b>${esc(e.name)}</b></button>
<div class="vc-made">${madeOf(e.markup).length ? madeOf(e.markup).map((x) => `<code>${esc(x)}</code>`).join("") : root ? `<code>.${root}</code><span>the default</span>` : ""}</div></div></article>`).join("")}</div>`;
  // Variant pages (wave 4): every size, every tone (where the family reads tones), and the rest of the group.
  function variantSections() {
    const m = oneSize(v.markup), k = kindOf(v), key = v.id.replace(/\./g, "-");
    const cell = (html, label, code) => `<div class="vp-cell"><div class="vp-cell-stage">${html}</div><div class="vp-cell-h"><b>${label}</b>${code ? `<code>${esc(code)}</code>` : ""}</div></div>`;
    const sizes = k.band === "fixed"
      ? `<p class="sx-p">This variant pins its size with <code>data-fh-size="${k.size}"</code> on the element, so it is always ${k.size.toUpperCase()}.</p><div class="vp-row">${cell(inert(suffix(m, `s-${key}`)), k.size.toUpperCase(), `data-fh-size="${k.size}"`)}</div>`
      : `<div class="vp-row">${SIZES.map(([sz, t]) => cell(`<div data-fh-size="${sz}">${inert(suffix(m, `${sz}-${key}`))}</div>`, t, `data-fh-size="${sz}"`)).join("")}</div>`;
    const toned = tokens.some((t) => /^--fh-tone(-fill)?$/.test(t)) && !isSetting;
    const TONES = ["", "accent", "sky", "violet", "teal", "lime", "amber", "rose", "fuchsia"];
    const withTone = (t) => (t ? m.replace(/\sdata-tone="[^"]*"/, "").replace(/^(\s*<[a-z][a-z0-9-]*)/, `$1 data-tone="${t}"`) : m.replace(/\sdata-tone="[^"]*"/, ""));
    const tones = toned ? `<section class="sx-sec" aria-labelledby="vp-tones"><div class="sx-sec-h"><div><span class="sx-mono">Every tone</span><h2 class="sx-h3" id="vp-tones">${esc(v.name)} in any tone</h2><p class="sx-p">Add <code>data-tone</code> in your HTML and it takes that tone; leave it out for neutral.</p></div></div>
<div class="vp-row vp-row--tones">${TONES.map((t) => cell(inert(suffix(withTone(t), `t${t}-${key}`)), t ? t[0].toUpperCase() + t.slice(1) : "Neutral", t ? `data-tone="${t}"` : "no tone")).join("")}</div></section>` : "";
    const rest = `<section class="sx-sec" aria-labelledby="vp-rest"><div class="sx-sec-h"><div><span class="sx-mono">The rest of the group · ${scope.g.id}</span><h2 class="sx-h3" id="vp-rest">${esc(scope.g.name)}: ${scope.siblings.length} variant${scope.siblings.length > 1 ? "s" : ""}</h2><p class="sx-p">Each has its own page like this one.</p></div><a class="fh-action" href="${scope.parent}">All of ${scope.g.id}</a></div>
<div class="vc-grid">${scope.siblings.map((x) => `<a class="vc vc--link${x.id === v.id ? " vc--here" : ""}" href="${variantPath(l, lf, scope.g, x)}"${x.id === v.id ? ` aria-current="page"` : ""}><div class="vc-stage" data-fh-size="md">${inert(suffix(oneSize(x.markup), `r-${x.id.replace(/\./g, "-")}`))}</div><div class="vc-foot"><span class="vc-k"><code>${x.id}</code><b>${esc(x.name)}</b>${x.id === v.id ? `<small class="sx-mono">this page</small>` : ""}</span></div></a>`).join("")}</div></section>`;
    if (isSetting) return `<section class="sx-sec" aria-labelledby="vp-set"><div class="sx-sec-h"><div><span class="sx-mono">The set, live</span><h2 class="sx-h3" id="vp-set">${esc(v.name)}</h2><p class="sx-p">Shown live in this theme. Change the tokens in your theme's CSS file and this changes with them.</p></div></div><div class="vp-row vp-row--one"><div class="vx-wide">${inert(suffix(v.markup, `w-${key}`))}</div></div></section>
<section class="sx-sec" aria-labelledby="vp-rest"><div class="sx-sec-h"><div><span class="sx-mono">The rest of the group · ${scope.g.id}</span><h2 class="sx-h3" id="vp-rest">${esc(scope.g.name)}: ${scope.siblings.length} variants</h2></div><a class="fh-action" href="${scope.parent}">All of ${scope.g.id}</a></div>
<div class="vp-list">${scope.siblings.map((x) => `<a class="vp-li${x.id === v.id ? " vc--here" : ""}" href="${variantPath(l, lf, scope.g, x)}"${x.id === v.id ? ` aria-current="page"` : ""}><code>${x.id}</code><b>${esc(x.name)}</b>${x.id === v.id ? `<small class="sx-mono">this page</small>` : ""}</a>`).join("")}</div></section>`;
    return `<section class="sx-sec" aria-labelledby="vp-sizes"><div class="sx-sec-h"><div><span class="sx-mono">Every size</span><h2 class="sx-h3" id="vp-sizes">Five sizes, one rail</h2><p class="sx-p">Set <code>data-fh-size</code> in your HTML, on the element or anything around it: xs, sm, md, lg or xl. There are no size classes.</p></div></div>${sizes}</section>
${tones}${rest}`;
  }
  const variants = `<section class="sx-sec fam-vars sx-bp" aria-labelledby="fam-variants"><div class="sx-sec-h"><div><span class="sx-mono">Variants</span><h2 class="sx-h3" id="fam-variants">${items.length ? `${items.length} variant${items.length > 1 ? "s" : ""}${scope ? "" : `, ${groups.length} group${groups.length > 1 ? "s" : ""}`}` : "One variant"}</h2><p class="sx-p">${isSetting ? "Each variant shows the whole set, live in this theme." : "Every variant on the size scale, XS to XL."} Open a specimen to its item page — size and other show levers travel in the URL.</p></div>
${groups.length > 1 ? `<nav class="fh-segment" aria-label="Jump to a group" data-fh-size="sm">${groups.map((g) => `<a href="#vx-${g.id}">${esc(g.name)} <b>${g.items.length}</b></a>`).join("")}</nav>` : ""}</div>
${scope && !isSetting ? cards : `<div class="vx">${vgroups}</div>`}</section>`;
  const vsections = v ? variantSections() : "";
  // States (ST2): every state of this unit from Helm, on the unit's own markup (states-section.mjs).
  const states = statesSection(f.id, entries[0].markup, { name, links: { [whole.id]: familyPath(l, lf), ...(scope ? { [scope.g.id]: idPath(l, lf, scope.g) } : {}) } });
  // The whole story (ST3): ten sections from Helm, the States section fourth (unit-page.mjs).
  const here = v ? variantPath(l, lf, scope.g, v) : scope ? idPath(l, lf, scope.g) : familyPath(l, lf);
  const story = unitStory(f.id, { markup: entries[0].markup, statesHtml: states }) || states;
  // The interface pair (#237): API for developers, MCP for agents, straight after the hero.
  const pair = unitInterfaces(f.id, { json: `${here}${f.id}.json` });

  // Notes: the agent entry's prose paragraphs (no code, no markup), less the summary the lede already shows.
  const lead = plain(f.summary).slice(0, 40);
  const paras = notes.replace(/```[\s\S]*?```/g, "").split(/\n{2,}/).map((p) => p.trim()).filter((p) => p && !p.includes("<") && !(lead && plain(p).startsWith(lead))).slice(0, 4);
  const note = (p) => { const t = plain(p).replace(/`([^`]+)`/g, "$1"); const [head, ...rest] = t.split(/(?<=\.)\s/); return `<div class="sx-note">${icon("info")}<b>${esc(head)}</b>${esc(rest.join(" ")).replace(/(--fh-[\w-]+|\.fh-[\w-]+|data-[\w-]+)/g, "<code>$1</code>")}</div>`; };
  // Use it (wave 6B, item 10): plain headings and one line each, so a newcomer knows what each part is for and what to do.
  const thing = isSetting ? "token in the set" : lf.name.toLowerCase();
  const use = `<section class="sx-sec" aria-labelledby="fam-use"><div class="sx-sec-h"><div><span class="sx-mono">Use it</span><h2 class="sx-h3" id="fam-use">Put the ${esc(lf.name.toLowerCase())} in your page</h2><p class="sx-p">Three steps: copy the HTML, change what you want in your theme, and read the few rules worth knowing.</p></div></div>
<div class="fam-use"><div class="fam-use__col"><h3 class="fam-use__h"><span class="fam-use__n">1</span>Copy the HTML</h3><p class="fam-use__p">Paste it into your page as it is. The second tab says the same thing as a sentence you can send to an AI agent.</p><div class="sx-code"><div class="sx-code-h"><div class="fh-segment" role="group" aria-label="Format" data-fh-size="sm"><button type="button" aria-pressed="true" data-fam-format="html">HTML</button><button type="button" aria-pressed="false" data-fam-format="ask">Ask an agent</button></div></div>
<div class="sx-code-b">${entries.map((e, k) => `<pre class="sx-pre" data-fam-code="html"${forAttr(e, k)}><code>${highlight(e.markup)}</code></pre><pre class="sx-pre sx-pre--wrap" data-fam-code="ask" hidden${forAttr(e, 1).replace(" hidden", "")}><code>${esc(askLine(e.id, e.id === f.id ? name : `${name} › ${e.name}`))}</code></pre>`).join("")}</div></div></div>
<div class="fam-use__col"><h3 class="fam-use__h"><span class="fam-use__n">2</span>${isSetting ? "Change a value in your theme" : "Change it in your theme"}</h3><p class="fam-use__p">${isSetting ? "Each line is a CSS variable in this set. Give it a new value in your theme's CSS file and everything that uses it follows." : values.length ? `Each line is a setting, written as a CSS variable. Give it a new value in your theme's CSS file and every ${esc(thing)} on your site changes; until you do, it uses the value on the right.` : `The ${esc(thing)} has no settings of its own: it follows your theme's colours, sizes and spacing.`}</p>
<div class="sx-tbl">${isSetting ? `<div class="sx-tbl-r"><span>CSS variable</span><span>Set</span></div>${setTokens.map((t) => `<div class="sx-tbl-r"><span>${esc(t)}</span><span>${lf.id}</span></div>`).join("")}` : `<div class="sx-tbl-r"><span>Setting</span><span>Uses until you change it</span></div>${values.length ? values.map((v) => `<div class="sx-tbl-r"><span>${esc(v.name)}</span><span>${esc(v.def || "—")}</span></div>`).join("") : `<div class="sx-tbl-r"><span>No settings of its own</span><span>Follows your theme</span></div>`}`}</div></div></div>
${paras.length ? `<div class="fam-use__col"><h3 class="fam-use__h"><span class="fam-use__n">3</span>Good to know</h3><p class="fam-use__p">Short rules from the Firehorse guide for using the ${esc(thing)} well.</p><div class="sx-notes">${paras.map(note).join("")}</div></div>` : ""}</section>`;

  const knob = isSetting ? null : demoKnob(values), where = isSetting ? [] : usedBy(index, f, root);
  const self = { id: entries[0].id, name, layer: kind.toLowerCase(), markup: oneSize(entries[0].markup) };
  const rows = [self, ...where];
  const cell = (m, k, after) => `<div class="cx-cell${after ? " cx-after" : ""}"${after && knob ? ` style="${knob.name}: ${knob.to}"` : ""}>${inert(suffix(m, k))}</div>`;
  const cascade = `<section class="sx-sec" aria-labelledby="fam-cascade"><div class="sx-sec-h"><div><span class="sx-mono">Write once, cascade everywhere</span><h2 class="sx-h3" id="fam-cascade">Change the ${lf.name} once.<span class="cx-then">It changes everywhere.</span></h2></div>
${readsFrom(tokens).length ? `<div class="sx-badges cx-reads" data-fh-size="sm"><span class="sx-mono">Reads from</span>${readsFrom(tokens).map((r) => `<span class="fh-badge fh-badge--label"><i class="cx-dot" aria-hidden="true"></i>${r}</span>`).join("")}</div>` : ""}</div>
<div class="cx-steps">${[["01", knob ? "You change one knob" : isSetting ? "You change one value" : "You change one token", knob ? `In your theme, set the ${lf.name}'s ${knob.say} with <code>${knob.name}</code>. One line.` : isSetting ? `Set a new value for a token in this set in your theme file. One line.` : `The ${name} reads the system tokens, so a theme that changes them changes it.`], ["02", "Every place that draws it follows", isSetting ? "Every part, component and pattern that reads it picks it up." : `The ${kind.toLowerCase()} and everything built on it pick it up.`], ["03", "Nothing else to edit", "No component is touched. That is the difference between a system and a site."]].map(([k, b, p]) => `<div class="cx-step"><span data-fh-size="lg"><b class="fh-cube lv-num" data-lv-cube>${k}</b></span><div><b>${b}</b><p>${p}</p></div></div>`).join("")}</div>
${knob ? `<div class="cx-body"><div class="cx-diff"><div class="sx-code-h"><span class="sx-mono">theme.css · the change</span></div><pre>:root {\n<span class="cx-del">-  ${esc(knob.name)}: ${esc(knob.def || "its default")};</span><span class="cx-add">+  ${esc(knob.name)}: ${esc(knob.to)};</span>}</pre></div>
<div class="cx-tbl"><div class="cx-h sx-mono">Where it shows up</div><div class="cx-h sx-mono">Before · ${knob.before}</div><div class="cx-h"></div><div class="cx-h sx-mono">After · ${knob.after}</div>
${rows.map((r, k) => `<div class="cx-where"><span><b>${esc(r.name)}</b><small class="sx-mono">${esc(r.layer)} · ${r.id}</small></span></div>${cell(r.markup, `b${k}`)}<div class="cx-arrow">${icon("arrow-right")}</div>${cell(r.markup, `a${k}`, true)}`).join("")}</div></div>`
  : where.length ? `<div class="cx-list"><span class="sx-mono">Where it shows up</span>${rows.map((r) => `<span class="fh-badge fh-badge--label">${esc(r.name)} · ${r.id}</span>`).join("")}</div>` : ""}</section>`;

  const pn = `<nav class="sx-pnx" aria-label="Previous and next ${v ? "variant" : scope ? "group" : kind.toLowerCase()}">${prev ? `<a class="sx-pnc" href="${prev.path}" rel="prev">${icon("arrow-left")}<div><span class="sx-mono">Previous · ${prev.id}</span><h2>${prev.name}</h2><p>${plain(prev.blurb)}</p></div></a>` : "<span></span>"}${next ? `<a class="sx-pnc sx-pnc--next" href="${next.path}" rel="next"><div><span class="sx-mono">Next · ${next.id}</span><h2>${next.name}</h2><p>${plain(next.blurb)}</p></div>${icon("arrow-right")}</a>` : v ? `<a class="sx-pnc sx-pnc--next" href="${scope.parent}"><div><span class="sx-mono">${scope.g.id} · every variant</span><h2>${esc(scope.g.name)}</h2><p>Back to the group.</p></div>${icon("arrow-right")}</a>` : scope ? `<a class="sx-pnc sx-pnc--next" href="${familyPath(l, lf)}"><div><span class="sx-mono">${lf.id} · every group</span><h2>${lf.name}</h2><p>Back to the family.</p></div>${icon("arrow-right")}</a>` : `<a class="sx-pnc sx-pnc--next" href="/${l.key}/"><div><span class="sx-mono">${l.n} · ${l.name}</span><h2>All ${l.name.toLowerCase()}</h2><p>Back to the level.</p></div>${icon("arrow-right")}</a>`}</nav>`;

  const indexPart = v ? "" : withCode(variants, f.id, "variants");
  const specimenPart = feature || (isSetting ? emptyState("specimen", "A setting set has no single live example") : "");
  const anatomyPart = exploded ? `<div class="fam-x sx-bp">${exploded}</div>` : emptyState("anatomy", "No exploded view for this unit yet");
  const parts = {
    header: headerPart,
    pager,
    specimen: specimenPart,
    anatomy: anatomyPart,
    index: indexPart,
  };
  const main = `<!-- catalog-family: generated by scripts/families.mjs from data/levels.json and the Index. Do not edit. -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..800&amp;family=Geist+Mono:wght@400;500;600;700;800&amp;display=swap">
<div class="sx lv lv--fam" data-fh-type="geist" data-lv="${l.tone}" data-fam="${lf.id}" data-catalog-family>
${dropHeldLinks(header(l))}
${pair}
${v ? `<div class="fam-vars sx-bp">${vsections}</div>` : ""}
${story}
${use}
${cascade}
${pn}
${work(l)}
${footer()}
${agentDialog()}
</div>`;
  // The canvas template (#237, R5): every unit page is drawn from the live canvas Chip boards
  // (scripts/unit-canvas.mjs, ../../apps/site/src/templates-canvas.css). The hero is the shell's header region; the rest is @main.
  // Every unit, setting sets included (Rascode, 2026-11-28), is drawn by the canvas template.
  {
    const p = unitPage(f.id) ?? {};
    // The unit's own class (fh-chip), not the demo row around it (fh-chips): the class named for the unit, else the first.
    const noun = (familyPath(l, lf).split("/").filter(Boolean).pop() ?? lf.name).replace(/-/g, " ").toLowerCase();
    const own = (f.classes ?? []).find((c) => c === `fh-${noun.replace(/\s+/g, "-")}`) ?? root;
    /** The first element that carries the unit's class, with everything inside it: one chip, not the row of chips. */
    const single = (m) => {
      const html = oneSize(m);
      const at = own ? html.search(new RegExp(`<([a-z][a-z0-9-]*)\\b[^>]*\\sclass="(?:[^"]*\\s)?${own}(?=[\\s"])`)) : -1;
      if (at < 0) return html;
      const tag = /^<([a-z][a-z0-9-]*)/.exec(html.slice(at))[1];
      const re = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, "g");
      re.lastIndex = at;
      let depth = 0, m2;
      while ((m2 = re.exec(html))) { if (m2[1]) depth--; else if (!m2[2]) depth++; if (depth === 0) return html.slice(at, re.lastIndex); }
      return html.slice(at);
    };
    const hist = new Map((p.versions?.history ?? []).map((x) => [x.id, x]));
    const key = f.id.replace(/\./g, "-");
    const toned = tokens.some((t) => /^--fh-tone(-fill)?$/.test(t)) || /\sdata-tone="/.test(entries[0].markup);
    const defaultTone = /\sdata-tone="([\w-]+)"/.exec(entries[0].markup)?.[1] ?? "violet";
    // A tone only for markup that has none: a unit that sets its own tones inside (pricing tiers) keeps them.
    const withTone = (m) => (toned && !/\sdata-tone=/.test(m) ? m.replace(/^(\s*<[a-z][a-z0-9-]*)/, `$1 data-tone="${defaultTone}"`) : m);
    const render = (m, k) => inert(suffix(withTone(oneSize(m)), k));
    // A setting set (Rascode, 2026-11-28): the hero, Customize, States and Rules show one example, and the levers that
    // name it pick which; every example is its own card in Variants. The examples are the set's variants, or, when
    // the set is one piece of markup (fh-swatch-cards), the elements inside it. Each is drawn in the set's own frame.
    const frame = (f.stageClasses ?? [])[0];
    const set = isSetting ? settingSet(entries, frame, v) : null;
    const gs = (set?.virtual ? [{ id: f.id, name, items: set.items.map((m, k) => ({ id: `${f.id}·${set.names[k].toLowerCase().replace(/\W+/g, "-").replace(/^-|-$/g, "")}`, name: set.names[k], markup: set.wrap(m), virtual: true })) }] : groups.length ? groups : [{ id: f.id, name, items: entries }]).map((g) => ({ id: g.id, name: g.name, items: g.items.map((e) => ({ id: e.id, name: e.name, path: e.virtual ? undefined : vpath(g, e) || undefined, render: render(e.markup, `cvk-${e.id.replace(/\./g, "-")}`), one: render(single(e.markup), `cvo-${e.id.replace(/\./g, "-")}`), version: hist.get(e.id)?.version, status: shownStatus(e.id) })) }));
    const mods = own ? [...new Set(entries.flatMap((e) => [...String(e.markup).matchAll(/\sclass="([^"]*)"/g)].flatMap((x) => x[1].split(/\s+/))).filter((c) => c.startsWith(`${own}--`)).map((c) => c.slice(own.length + 2)))] : [];
    const one = set ? set.wrap(set.items[set.first]) : single(entries[0].markup);
    const firstMod = own ? (new RegExp(`class="[^"]*${own}--([\\w-]+)`).exec(one)?.[1] ?? "") : "";
    // Where it is used, as markup: usedBy() (small examples), else the first places in its used_by list, cut to the
    // element that holds the unit.
    const variantMarkup = (id) => { const fam = index.families.find((x) => x.id === id.split("-")[0]); return (fam?.variants ?? []).find((y) => y.id === id)?.markup ?? (id === fam?.id ? fam.markup : ""); };
    const around = (m) => {
      const html = oneSize(m);
      const at = own ? html.search(new RegExp(`class="(?:[^"]*\\s)?${own}(?=[\\s"])`)) : -1;
      if (at < 0 || html.length < 700) return html.trim();
      const start = html.lastIndexOf("<", html.lastIndexOf("<", at) - 1);
      const line0 = html.lastIndexOf("\n", start) + 1;
      const lines = html.slice(line0).split("\n");
      return lines.slice(0, 5).join("\n").trim();
    };
    const listed = (p.used_by ?? []).map((x) => ({ id: x.id, name: x.name, markup: variantMarkup(x.id) })).filter((x) => x.markup && (!own || x.markup.includes(own)));
    const where = (usedBy(index, f, root).length ? usedBy(index, f, root) : listed.slice(0, 3).map((x) => ({ ...x, markup: around(x.markup) })))
      .map((x) => ({ ...x, render: render(single(x.markup) || x.markup, `cvu-${x.id.replace(/\./g, "-")}`) }));
    const scopeName = v ? "variant" : scope ? "group" : "family";
    const u = {
      id: f.id, key, scope: scopeName, name, noun,
      eyebrow: `${p.name ?? lf.name} · ${f.id} · ${(f.layer ?? kind).replace(/^./, (c) => c.toUpperCase())} ${scopeName}`,
      blurb: plain(lf.blurb), family: { id: lf.id, name: lf.name }, level: l, levelHex: LEVEL_HEX[l.key] ?? "#A78BFA", layer: f.layer ?? "", status, tier,
      p, groups: gs, allItems: gs.flatMap((g) => g.items), variantCount: set?.virtual ? set.items.length : Math.max(items.length, 1),
      group: scope ? { id: scope.g.id, name: scope.g.name, items: (v ? scope.siblings.map((x) => ({ id: x.id, name: x.name, path: variantPath(l, lf, scope.g, x), render: render(x.markup, `cvs-${x.id.replace(/\./g, "-")}`) })) : gs[0]?.items ?? []) } : null,
      primary: entries[0], markup: withTone(one), markupText: withTone(one).trim(), primaryLabel: plain(one).trim() || name,
      heroMarkup: set ? set.picker((m) => inert(suffix(m, `cvh-${key}`))) : inert(suffix(withTone(one), `cvh-${key}`)), heroRender: render(one, `cvc-${key}`),
      setAttrs: set?.attrs ?? null,
      toned, defaultTone, modifiers: mods, defaultModifier: firstMod, rootClass: own, cssRule: baseRuleOf(files, own),
      usedMarkup: where, inert, suffix, levelRail: dropHeldLinks(header(l)),
      pager: { prev, next, kind: v ? "variant" : scope ? "group" : String(kind).toLowerCase() },
    };
    const page = canvasUnitPage(u);
    const canvasMain = `<!-- catalog-family: the canvas unit template (scripts/unit-canvas.mjs), from the Index and Helm. Do not edit. -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..800&amp;family=Geist+Mono:wght@400;500;600;700;800&amp;family=Inter:wght@700&amp;family=Hanken+Grotesk:wght@700&amp;family=Archivo:wght@700&amp;display=swap">
${page.body}
<p id="agent-prompt" hidden>${esc(askLine(f.id, scope ? `${lf.name} › ${scope.g.name}` : name))} Read https://firehorse.design/llms.txt first and use only fh-* classes and --fh-* tokens.</p>
${agentDialog()}`;
    return { parts: { header: page.header }, main: canvasMain, canvas: true, bodyRegions: page.regions };
  }
  return { parts, main };
}

/** The canvas template where familyMain drew it (every unit but a setting set); the older builder otherwise. */
const canvasOr = (page, older) => (page.canvas ? page : older());

/** Demo markup can point at anchors of the old docs pages (#c-button); on a family page those go nowhere, so any
 *  in-page link whose target is not on the page becomes a plain "#". */
const localAnchors = (html, ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))) =>
  html.replace(/\shref="#([^"]+)"/g, (m, id) => (ids.has(id) ? m : ' href="#"'));

/** localAnchors over a whole unit page: the shell parts (R2, #237) and @main share one set of ids, and both are cleaned. */
const localPage = ({ parts = {}, main, canvas, bodyRegions }) => {
  const ids = new Set([main, ...Object.values(parts)].flatMap((h) => [...String(h ?? "").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return { ...(bodyRegions ? { bodyRegions } : {}), parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, v ? localAnchors(v, ids) : v])), main: localAnchors(main, ids) };
};

/** Directory pages (/parts/user/, /tokens/space/) before the families they list. */
function withDirectories(list) {
  const out = [];
  const taken = new Set(list.map((p) => p.path));
  for (const p of list) {
    out.push(p);
    const l = levels.find((x) => `/${x.key}/` === p.path && x.v1);
    if (!l) continue;
    for (const d of directories.filter((x) => x.levelKey === l.key)) {
      if (taken.has(d.path)) throw new Error(`directories: ${d.path} collides with another page`);
      // A family that folded under this key (components/field/1) owns deeper paths; the directory is the shelf.
      if ([...taken].some((t) => t !== d.path && t.startsWith(d.path) && t.slice(d.path.length).split("/").filter(Boolean).length === 0)) {
        throw new Error(`directories: ${d.path} collides with a family`);
      }
      taken.add(d.path);
      const tiles = d.families.filter((f) => hasFamilyPage(f)).map((f) => {
        const href = familyPath(l, f);
        return `<a class="sx-tile" href="${href}" data-lv-name="${esc(`${f.name} ${f.id}`.toLowerCase())}">
<div class="sx-stage" data-fh-size="${f.size ?? "md"}"><span class="sx-mono sx-stage__id">${f.id}</span><span class="sx-go" aria-hidden="true">${icon("arrow-up-right")}</span>${f.stage}</div>
<div class="sx-blk">${cube(f.icon, f.tone)}<div><h3>${esc(f.name)}</h3><p>${f.blurb}</p></div></div>
<div class="sx-meta"><span class="sx-mono">${esc(f.meta)}</span></div></a>`;
      }).join("\n");
      const levelDirs = directories.filter((x) => x.levelKey === l.key);
      const di = levelDirs.findIndex((x) => x.path === d.path);
      const prevDir = di > 0 ? levelDirs[di - 1] : null;
      const nextDir = di >= 0 && di < levelDirs.length - 1 ? levelDirs[di + 1] : null;
      const pager = `<nav class="sx-pn" data-fh-region="pager" aria-label="Previous and next directory">${prevDir ? `<a href="${prevDir.path}" rel="prev">${icon("arrow-left")}${esc(prevDir.name)}</a>` : ""}${nextDir ? `<a href="${nextDir.path}" rel="next">${esc(nextDir.name)}${icon("arrow-right")}</a>` : ""}</nav>`;
      const headerPart = `<section class="sx-hero sx-bp" aria-labelledby="page-title" data-fh-region="header">
<div class="sx-hero__copy">
<div>${crumbNav([{ href: "/", label: "Firehorse" }, { href: `/${l.key}/`, label: l.name }, { label: esc(d.name) }])}</div>
<h1 class="sx-display sx-display--fam" id="page-title">${esc(d.name)}<span>.</span></h1>
<p class="sx-lede sx-lede--fam">Families filed under ${esc(d.name)} on the ${l.name.toLowerCase()} level.</p>
</div>
</section>`;
      const indexPart = `<section class="sx-body" aria-label="${esc(d.name)} families" data-fh-region="index"><div class="sx-grid">${tiles || `<p class="sx-empty">No families on this shelf yet.</p>`}</div></section>`;
      const main = `<!-- catalog-directory: generated from data/directories.json (address-plan.md). -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..800&amp;family=Geist+Mono:wght@400;500;600;700;800&amp;display=swap">
<div class="sx lv" data-fh-type="geist" data-lv="${l.tone}" data-catalog-directory>
${dropHeldLinks(header(l))}
${work(l)}
${footer()}
</div>`;
      const parts = { header: headerPart, pager, index: indexPart };
      out.push({
        file: null, rel: null, path: d.path, out: d.path.slice(1) + "index.html",
        meta: { path: d.path, name: d.name, parent: p.path, tone: l.tone, icon: l.icon ?? "layers", order: p.meta.order, unlisted: true,
          title: `${d.name} · ${l.name} · Firehorse`, description: `${d.name} directory on the Firehorse ${l.name.toLowerCase()} level.`,
          styles: ["/levels.css"], scripts: ["/levels.js"] },
        jsonld: "", after: "", release: "live", ...localPage({ parts, main }),
      });
    }
  }
  return out;
}

/** The page list with every public level family's page after its level landing. */
export const withFamilies = (list) => {
  const index = readIndex();
  if (!index) return list;
  const seeded = withDirectories(list);
  const out = [];
  // Every unit page's address by Index ID, so the story's links and JSON resolve once every page is known (ST3).
  const unitPaths = new Map();
  const unitPageOf = (id, path, page) => { unitPaths.set(id, path); if (unitPage(id)) page.json = { id, out: `${path.slice(1)}${id}.json` }; return page; };
  const taken = new Set(seeded.map((p) => p.path));
  for (const p of seeded) {
    out.push(p);
    // A specimen page that carries a story (specimen.mjs) is that unit's page.
    if (p.json) unitPaths.set(p.json.id, p.path);
    const l = levels.find((x) => `/${x.key}/` === p.path && x.v1);
    if (!l) continue;
    l.families.forEach((lf, i) => {
      if (!hasFamilyPage(lf) || !viewOf(index, lf.id)) return;
      const path = familyPath(l, lf);
      if (taken.has(path)) throw new Error(`families: ${lf.id} and another page share the address ${path}`);
      taken.add(path);
      const exploded = EXPLODED_LAYERS.has(viewOf(index, lf.id).layer);
      const familyPage = {
        file: null, rel: null, path, out: path.slice(1) + "index.html",
        meta: { path, name: lf.name, parent: p.path, tone: l.tone, icon: l.icon ?? "layers", order: p.meta.order, unlisted: true,
          title: `${lf.name} (${lf.id}) · ${l.name} · Firehorse`, description: `${plain(lf.blurb)} A Firehorse ${KIND[l.key].toLowerCase()} (${lf.id}).`,
          styles: ["/levels.css"], scripts: ["/levels.js", "/families.js", "/states.js", "/unit-page.js", "/unit-canvas.js", ...(exploded ? ["/exploded-view.js"] : [])] },
        jsonld: "", after: "", release: shownStatus(lf.id), ...localPage(familyMain(index, l, lf, i)),
      };
      out.push(unitPageOf(lf.id, path, familyPage));
      // Wave 3: an ID page for each group of the family, /parts/buttons/btn-2/ (the page shows BTN-2).
      const whole = viewOf(index, lf.id), groups = idGroups(whole, lf);
      groups.forEach((g, gi) => {
        const gp = idPath(l, lf, g);
        if (taken.has(gp)) throw new Error(`families: ${g.id} and another page share the address ${gp}`);
        taken.add(gp);
        out.push(unitPageOf(g.id, gp, {
          file: null, rel: null, path: gp, out: gp.slice(1) + "index.html",
          meta: { path: gp, name: g.name, parent: path, tone: l.tone, icon: l.icon ?? "layers", order: p.meta.order, unlisted: true,
            title: `${g.name} (${g.id}) · ${lf.name} · Firehorse`, description: `${g.name}, a group of the Firehorse ${lf.name} (${g.id}).`,
            styles: ["/levels.css"], scripts: ["/levels.js", "/families.js", "/states.js", "/unit-page.js", "/unit-canvas.js"] },
          jsonld: "", after: "", release: shownStatus(g.id), ...localPage(canvasOr(familyMain(index, l, lf, i, { g, gi, groups }), () => catalogGroupMain(index, l, lf, g, gi, groups))),
        }));
      });
      // Item pages: name-slug under group (or under family when the level family is a folded group).
      // Always keep every segment — same name as the parent means a doubled path (/dictation/dictation/).
      const parents = lf.id.includes("-") ? whole.groups.filter((g) => g.id === lf.id).map((g) => [g, path]) : groups.map((g) => [g, idPath(l, lf, g)]);
      for (const [g, parent] of parents) {
        const siblings = entriesOf({ ...whole, groups: [g] }).flatMap((x) => x.items).filter((x) => x.id.includes("."));
        siblings.forEach((x, vi) => {
          const vp = variantPath(l, lf, g, x);
          if (taken.has(vp)) throw new Error(`families: ${x.id} and another page share the address ${vp}`);
          taken.add(vp);
          const itemScripts = ["/levels.js", "/families.js", "/catalog-levers.js", "/states.js", "/unit-page.js", "/unit-canvas.js", ...(exploded ? ["/exploded-view.js"] : [])];
          // Page name is the item only — crumb already carries the family.
          out.push(unitPageOf(x.id, vp, {
            file: null, rel: null, path: vp, out: vp.slice(1) + "index.html",
            meta: { path: vp, name: x.name, parent, tone: l.tone, icon: l.icon ?? "layers", order: p.meta.order, unlisted: true,
              title: `${x.name} (${x.id}) · ${l.name} · Firehorse`, description: `${x.name}, a variant of the Firehorse ${lf.name} (${x.id}).`,
              styles: ["/levels.css"], scripts: itemScripts },
            jsonld: "", after: "", release: shownStatus(x.id), ...localPage(canvasOr(familyMain(index, l, lf, i, { g, v: x, siblings, vi, parent }), () => catalogItemMain(index, l, lf, g, x, siblings))),
          }));
        });
      }
    });
  }
  withCategoryFamilies(out, taken, unitPageOf);
  for (const p of out) {
    if (p.main?.includes("{{unit:")) p.main = resolveUnitLinks(p.main, unitPaths, { keep: true });
    if (p.json) p.json.text = resolveUnitLinks(JSON.stringify({ ...unitPage(p.json.id), page: p.path, json: `/${p.json.out}` }, null, 2), unitPaths, { keep: true }) + "\n";
  }
  return out;
};

/** Site path for a docs category family: the category page plus the family name slug (item-address-plan.md). */
export const categoryFamilyPath = (categoryPath, f) => {
  const l = levelForCategory(categoryPath);
  return catalogPath(l.key, lfOnCategory(f, categoryPath));
};

/** levelOf entries for gen-index.mjs so the Index points at the family page, not #anchors. */
export const categoryFamilyLevelPaths = () => {
  const index = readIndex();
  if (!index) return {};
  return Object.fromEntries(
    index.families
      .filter((f) => PAGELESS_FAMILY_IDS.has(f.id) && isPublic(f.id))
      .map((f) => {
        const cat = f.page.replace(/^\/index-only/, "");
        return [f.id, categoryFamilyPath(cat, f)];
      }),
  );
};

const levelForCategory = (categoryPath) => {
  if (categoryPath.startsWith("/pro/")) return { key: "pro", name: "Pro", tone: "fuchsia", icon: "sparkles", kind: "Pro" };
  const key = categoryPath.split("/").filter(Boolean)[0];
  return levels.find((x) => x.key === key) ?? levels.find((x) => x.key === "composites");
};

const lfOnCategory = (f, categoryPath) => {
  const parts = categoryPath.split("/").filter(Boolean);
  const slug = nameSlug(f.name);
  const under = parts.length > 1 ? parts.slice(1).join("/") : undefined;
  return {
    id: f.id,
    name: f.name,
    slug,
    under,
    blurb: plain(f.summary ?? ""),
    meta: f.id,
    icon: "layers",
    status: "live",
    group: "content",
  };
};

/** Every public pageless family on a docs category page gets a level-style family page and a card on the grid. */
function withCategoryFamilies(list, taken, unitPageOf) {
  const index = readIndex();
  if (!index) return;
  const levelIds = new Set(levels.flatMap((l) => (l.families ?? []).map((f) => f.id)));
  const hubs = new Set([...categorySourcePaths(), "/pro/project-management/", "/pro/keys/"]);
  for (const p of list) {
    if (!hubs.has(p.path)) continue;
    const fams = index.families
      .filter((f) => (f.page === p.path || f.page === `/index-only${p.path}`) && PAGELESS_FAMILY_IDS.has(f.id) && isPublic(f.id) && !levelIds.has(f.id))
      .sort((a, b) => a.id.localeCompare(b.id));
    if (!fams.length) continue;
    const l = levelForCategory(p.path);
    const landing = { ...l, families: fams.map((f) => lfOnCategory(f, p.path)) };
    const specs = [];
    fams.forEach((f, i) => {
      const lf = landing.families[i];
      const path = categoryFamilyPath(p.path, f);
      if (taken.has(path)) throw new Error(`category families: ${f.id} and another page share ${path}`);
      taken.add(path);
      const whole = viewOf(index, lf.id);
      if (!whole) return;
      const exploded = EXPLODED_LAYERS.has(whole.layer);
      const page = unitPageOf(lf.id, path, {
        file: null, rel: null, path, out: path.slice(1) + "index.html",
        meta: {
          path, name: lf.name, parent: p.path, tone: p.meta.tone ?? l.tone, icon: p.meta.icon ?? l.icon ?? "layers", order: p.meta.order, unlisted: true,
          title: `${lf.name} (${lf.id}) · ${p.meta.name} · Firehorse`,
          description: `${plain(f.summary ?? lf.blurb)} A Firehorse ${(KIND[l.key] ?? l.kind ?? l.name).toLowerCase()} (${lf.id}).`,
          styles: ["/levels.css"], scripts: ["/levels.js", "/families.js", "/states.js", "/unit-page.js", "/unit-canvas.js", ...(exploded ? ["/exploded-view.js"] : [])],
        },
        jsonld: "", after: "", release: shownStatus(lf.id), ...localPage(familyMain(index, landing, lf, i)),
      });
      specs.push({ path, specimen: f, meta: page.meta, release: page.release });
      list.push(page);
    });
    const onPage = index.families.filter((f) => (f.page === p.path || f.page === `/index-only${p.path}`) && isPublic(f.id) && !levelIds.has(f.id));
    if (onPage.length && onPage.every((f) => PAGELESS_FAMILY_IDS.has(f.id))) p.specimenGrid = specs;
  }
}

function categorySourcePaths() {
  return ["/composites/actions/", "/composites/content/", "/composites/navigation/", "/composites/overlays/", "/composites/avatars/", "/composites/sections/"];
}
