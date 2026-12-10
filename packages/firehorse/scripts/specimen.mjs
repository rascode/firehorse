// Specimen pages: one generated page per public component family, all with one anatomy, nothing written by hand.
//   1. Head      breadcrumb, then the name with the ID and tier beside it, then the summary (head)
//   1b. Exploded the Exploded view (XPL-1.1) on part pages: the picked variant in five layers (explodedView)
//   2. Stage     one .site-stage per variant, holding only the component's markup       (stages)
//   3. Switcher  the family's groups as labelled rows of its public variants              (switcher)
//   4. Panels    Markup, Classes & tokens, Agent notes                                     (panels)
//   5. Foot      previous and next family in the category, back to the category grid    (foot)
// Built from dist/full/index.json (gen-index.mjs) and release.json (release.mjs). The address is the family's
// category page plus its name as a slug: /components/actions/button/. A category gets specimens when its
// release.json key is in SPECIMEN_CATEGORIES; its category page then shows a grid of cards instead of its demos
// (pages.mjs, categoryGrid). Without script the switcher is a list of anchors to every variant's section;
// ../../apps/site/src/specimen.js shows one variant at a time and keeps the address (#BTN-1.2) in step.
// Specimen chrome is the site-specimen block in ../../apps/site/src/site.css. The component sits in .site-stage
// (an opaque frame, fill or inline). Nothing with a site-* class goes inside a stage
// (scripts/lint-site.mjs fails the build if it does).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { showAll, isPublic, shownStatus, tierOf, categoryOf, chip, stageOf, previewChip } from "./release.mjs";
import { PAGELESS_FAMILY_IDS } from "./pageless-families.mjs";
import { LAYOUT, isBlock } from "./fh-tag.mjs";
import { statesSection } from "./states-section.mjs";
import { unitInterfaces, unitStory } from "./unit-page.mjs";
import { readIndex } from "./read-index.mjs";

/** release.json category keys whose families get specimen pages. Two live categories are not here yet:
 *  motion (its variants are data-fh-enter and scroll classes on site helper tiles, art and cards: the helper is the
 *  element that moves) and pro (TML-1.3, TML-1.4, CAL-2.1 and KEY-2.1 are whole site demos, on private pages). */
export const SPECIMEN_CATEGORIES = ["actions", "layout", "forms", "navigation", "overlays", "content", "data", "commerce", "design-patterns", "foundations", "theming", "motion"];

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://firehorse.design";

/** Does this family (or any ID in it) get a specimen page in some build? */
export const hasSpecimen = (id) => SPECIMEN_CATEGORIES.includes(categoryOf(String(id).slice(0, 3)));
/** A family's specimen address: its docs page plus its ID in lower case. f: { id, page }. */
// The address is the family's name, not its ID: names are unambiguous to people, search and answer engines.
export const nameSlug = (t) => t.toLowerCase().replace(/&amp;|&/g, "and").replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const specimenPath = (f) => `${f.page}${nameSlug(f.name)}/`;
/** Is this ID shown in this build (public, or everything with --all)? */
const shown = (id) => showAll || isPublic(id);

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// A root is inline only when it is one of these. Anything else (a div, a form, a list) fills the stage.
const INLINE_ROOTS = new Set(["a", "button", "span", "code", "kbd", "img", "svg", "label", "small", "strong", "b", "em", "time", "output"]);
const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
// One narrow column by nature: form fields, choices, upload, tag field, key value list, checklist.
// The stage is then at most 40rem. The component still fills that stage.
export const NARROW_STAGE = new Set(["FLD", "CHO", "UPD", "TAG", "KVL", "CKL"]);

/** The next tag, comment or null. Quotes are respected, so a ">" inside an attribute does not end the tag. */
const readTag = (s, i) => {
  if (i < 0 || i >= s.length || s[i] !== "<") return null;
  if (s.startsWith("<!--", i)) {
    const end = s.indexOf("-->", i + 4);
    return { kind: "comment", end: end < 0 ? s.length : end + 3 };
  }
  if (s.startsWith("</", i)) {
    const m = /^<\/([a-zA-Z][\w:-]*)\s*>/.exec(s.slice(i));
    return m ? { kind: "close", name: m[1].toLowerCase(), end: i + m[0].length } : null;
  }
  const name = /^<([a-zA-Z][\w:-]*)/.exec(s.slice(i));
  if (!name) return null;
  let j = i + name[0].length, quote = "";
  while (j < s.length) {
    const c = s[j];
    if (quote) { if (c === quote) quote = ""; j++; continue; }
    if (c === "\"" || c === "'") { quote = c; j++; continue; }
    if (c === ">") {
      let k = j - 1;
      while (k > i && /\s/.test(s[k])) k--;
      const tag = name[1].toLowerCase();
      return { kind: "open", name: tag, self: s[k] === "/" || VOID_TAGS.has(tag), end: j + 1 };
    }
    j++;
  }
  return null;
};

/** Tag names of the markup's root elements. A non-element root is "#text". */
export const rootTags = (markup) => {
  const tags = [];
  const s = String(markup ?? "");
  let i = 0;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (s.startsWith("<!--", i)) { const end = s.indexOf("-->", i + 4); i = end < 0 ? s.length : end + 3; continue; }
    if (i >= s.length) break;
    if (s[i] !== "<") {
      tags.push("#text");
      const next = s.indexOf("<", i);
      i = next < 0 ? s.length : next;
      continue;
    }
    const t = readTag(s, i);
    if (!t || t.kind === "close") break;
    if (t.kind !== "open") { i = t.end; continue; }
    tags.push(t.name);
    i = t.end;
    if (t.self) continue;
    let depth = 1;
    while (depth > 0 && i < s.length) {
      const lt = s.indexOf("<", i);
      if (lt < 0) { i = s.length; break; }
      const n = readTag(s, lt);
      if (!n) { i = lt + 1; continue; }
      if (n.kind === "open" && n.name === t.name && !n.self) depth++;
      else if (n.kind === "close" && n.name === t.name) depth--;
      i = n.end;
    }
  }
  return tags;
};

/** "inline" when every root is an inline tag, otherwise "fill". Written as data-stage. */
// Block roots that are a fixed-size object, not a layout: shown at their own size, centred (Motion's entrance tile, the colour menu).
const INLINE_CLASSES = /^\s*<[a-z][\w-]*\b[^>]*\bclass="[^"]*\b(?:fh-motion-tile|fh-theme-menu|fh-segment|fh-action--cue|fh-eyebrow-pill)\b/i;
export const stageMode = (markup) => {
  const tags = rootTags(markup);
  if (INLINE_CLASSES.test(String(markup))) return "inline";
  return tags.length > 0 && tags.every((tag) => INLINE_ROOTS.has(tag)) ? "inline" : "fill";
};
// The same highlighter the demo Markup panels use (../../apps/site/src/site.js), run at build time.
export const highlight = (html) => esc(html).replace(/&quot;/g, '"')
  .replace(/([a-z][a-z0-9-:]*)="([^"]*)"/g, '<span class="a">$1</span>=<span class="v">"$2"</span>')
  .replace(/(&lt;\/?)([a-z0-9-]+)/g, '$1<span class="t">$2</span>');
/** An ID as an element id fragment safe in a CSS selector: BTN-1.2 → BTN-1-2. */
const key = (id) => id.replace(/\./g, "-");
const firstSentence = (t = "") => t.split(/(?<=\.)\s/)[0];

export { readIndex };

/** A family's entries, by group: its shown variants, or a group's own markup when the group has no variants. */
export const entriesOf = (f) => f.groups.map((g) => ({
  id: g.id, name: g.name,
  items: g.variants.length
    ? g.variants.filter(shown).map((id) => f.variants.find((v) => v.id === id)).filter(Boolean)
    : g.markup && shown(g.id) ? [{ id: g.id, name: g.name, markup: g.markup, group: g.id }] : [],
})).filter((g) => g.items.length);

// Tokens: the --fh-* custom properties a family's CSS reads. Its CSS is every source file with a rule that starts
// with one of the family's component classes (button.css starts .fh-button); themes and tokens are left out.
let cssCache;
const sources = () => cssCache ??= (function walk(d) {
  return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : n.endsWith(".css") ? [p] : []; });
})(join(root, "src")).filter((p) => !/\/src\/(tokens|themes|integrations|email)\//.test(p) && !p.endsWith("firehorse.css"))
  .map((p) => ({ file: relative(root, p).replace(/\\/g, "/"), css: readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, "") }));
export const tokensOf = (classes = []) => {
  const blocks = classes.filter((c) => isBlock(c) && !LAYOUT.has(c));
  const files = sources().filter((s) => blocks.some((b) => new RegExp(`^\\s*\\.${b}(?![\\w-])`, "m").test(s.css)));
  const tokens = [...new Set(files.flatMap((s) => [...s.css.matchAll(/var\((--fh-[\w-]+)/g)].map((m) => m[1])))].sort();
  return { files: files.map((s) => s.file), tokens };
};

// Family values: the family's own public knobs (--fh-<family>-*), read from its CSS so the table never drifts.
// A knob is a --fh-* name the CSS reads that is not a system token (declared in src/tokens). Its default is the
// fallback inside var() (or the value the family declares for it); "sets" is the property it feeds, followed
// through a private --_name to the properties that read it.
let tokenNames;
const systemTokens = () => tokenNames ??= new Set(readdirSync(join(root, "src/tokens")).filter((n) => n.endsWith(".css"))
  .flatMap((n) => [...readFileSync(join(root, "src/tokens", n), "utf8").matchAll(/(--fh-[\w-]+)\s*:/g)].map((m) => m[1])));
/** The text of a var()'s fallback starting at index i (just after the comma), up to the matching ")". */
const fallbackAt = (css, i) => { let depth = 0, j = i; for (; j < css.length; j++) { const c = css[j]; if (c === "(") depth++; else if (c === ")") { if (!depth) break; depth--; } } return css.slice(i, j).trim(); };
/** The property whose value holds index i ("font-size", or a private "--_text"). */
const propAt = (css, i) => { const head = css.slice(0, i); const k = Math.max(head.lastIndexOf(";"), head.lastIndexOf("{"), head.lastIndexOf("}")); const m = /^\s*([\w-]+)\s*:/.exec(head.slice(k + 1)); return m ? m[1] : ""; };
/** The family a source file is headed for ("Firehorse — Banner (EMP-1)" → "EMP"), or "". */
const headedFor = (file) => (/\(([A-Z]{3})(?:-[\d.]+)?\)/.exec(readFileSync(join(root, file), "utf8").slice(0, 400)) ?? [])[1] ?? "";
export const familyValues = (files = [], id = "") => {
  const sys = systemTokens(), knobs = new Map();
  // Only the family's own files: a demo that places a button or a chip pulls in that family's file, not its knobs.
  const own = files.filter((x) => headedFor(x) === id);
  for (const file of (own.length ? own : files)) {
    const css = sources().find((x) => x.file === file)?.css ?? "";
    for (const m of css.matchAll(/var\((--fh-[\w-]+)\s*(,)?/g)) {
      const name = m[1];
      if (sys.has(name) || name === "--fh-tone") continue; // --fh-tone is the context data-tone sets, not a knob
      const k = knobs.get(name) ?? { name, def: "", sets: new Set() };
      if (m[2] && !k.def) k.def = fallbackAt(css, m.index + m[0].length);
      const prop = propAt(css, m.index);
      if (prop.startsWith("--_")) for (const u of css.matchAll(new RegExp(`var\\(${prop.replace(/[-]/g, "\\-")}[,)]`, "g"))) { const q = propAt(css, u.index); if (q && !q.startsWith("--")) k.sets.add(q); }
      else if (prop && !prop.startsWith("--")) k.sets.add(prop);
      knobs.set(name, k);
    }
    for (const m of css.matchAll(/(--fh-[\w-]+)\s*:\s*([^;]+);/g)) { const k = knobs.get(m[1]); if (k && !k.def) k.def = m[2].trim(); }
  }
  return [...knobs.values()].sort((a, b) => a.name.localeCompare(b.name)).map((k) => ({ name: k.name, def: /var\(--_/.test(k.def) ? "follows the family" : k.def.replace(/^var\((--fh-[\w-]+)\)$/, "$1"), sets: [...k.sets].slice(0, 4) }));
};

// Agent notes: the opening of the family's own agent file, agent/families/<id>.md (its note, states, layer and
// classes, up to its first group heading). A family with a hand-written agent doc (agent/components/<name>.md, such as
// values.md for VAL) is read there under "### ID · Name", so a held family's specimen still has its notes (the
// families folder holds public families only).
let ownDocs;
export const agentFile = (id) => `agent/families/${id.split("-")[0].toLowerCase()}.md`;
export const agentEntry = (id) => {
  const file = join(root, agentFile(id));
  if (!id.includes("-") && existsSync(file)) {
    const body = readFileSync(file, "utf8").replace(/^# [^\n]*\n+(?:> [^\n]*\n+)?/, "");
    return body.split(/^## /m)[0].trim();
  }
  ownDocs ??= existsSync(join(root, "agent/components")) ? readdirSync(join(root, "agent/components")).filter((n) => n.endsWith(".md")).map((n) => readFileSync(join(root, "agent/components", n), "utf8")) : [];
  const re = new RegExp(`^### ${id} · [^\\n]*\\n([\\s\\S]*?)(?=^##+ |(?![\\s\\S]))`, "m");
  for (const text of ownDocs) { const m = text.match(re); if (m) return m[1].trim(); }
  return "";
};
export const mdToHtml = (md) => md.split(/(```html\n[\s\S]*?\n```)/).filter((s) => s.trim()).map((s) => {
  const code = s.match(/^```html\n([\s\S]*?)\n```$/);
  if (code) return `<pre class="site-pre"><code>${highlight(code[1])}</code></pre>`;
  return s.trim().split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`).join("\n");
}).join("\n");
export const askLine = (id, label) => `Use Firehorse ${id} (${label}). Look it up in ${base}/agent/index.md and copy its markup as is.`;

const crumbsOf = (list, path) => {
  const out = [];
  for (let p = list.find((x) => x.path === path); p; p = p.meta.parent ? list.find((x) => x.path === p.meta.parent) : null) out.unshift(p);
  return out;
};

// Exploded view (XPL): every part page draws its part taken apart into five layers, top to bottom (Tokens, Classes
// and attributes, Markup, Anatomy, Rendered). The plates that change with the variant carry data-specimen-for, so
// ../../apps/site/src/specimen.js shows the picked variant's plates the same way it shows its stage. Part and field families only
// (Rascode 2026-11-19: "used by every part page"); the copy of the part on the base plate has its ids and names
// suffixed, so it never collides with the stage. exploded-view.js joins those pages' scripts (withSpecimens).
export const EXPLODED_LAYERS = new Set(["segment", "field"]);
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
/** A size row (the part five times, XS to XL, each in a data-fh-size wrapper of any tag, inside a layout row) gives
 *  its M copy; any other markup is itself. */
export const oneSize = (markup) => {
  const m = String(markup);
  if (!/^\s*<div class="fh-hcluster"/.test(m)) return m;
  const open = /<([a-z][a-z0-9-]*)\b[^>]*\sdata-fh-size="md"[^>]*>/.exec(m);
  if (!open) return m;
  const tag = open[1], start = open.index + open[0].length;
  let depth = 1, i = start;
  for (const t of m.slice(start).matchAll(new RegExp(`<(\\/?)${tag}\\b[^>]*>`, "g"))) { depth += t[1] ? -1 : 1; if (!depth) { i = start + t.index; break; } }
  return depth ? m : m.slice(start, i);
};
const classesIn = (markup) => [...String(markup).matchAll(/\sclass="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean);
/** Markup broken one element per line and indented, at most 12 lines, for the Markup plate. */
const prettyMarkup = (markup) => {
  const lines = []; // { depth, text, tag, inline }: inline lines hold an open tag and only text after it
  let depth = 0;
  for (const piece of String(markup).replace(/>\s+</g, "><").split(/(<[^>]+>)/).map((x) => x.trim()).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (!piece.startsWith("<")) { if (last?.inline) last.text += piece; else lines.push({ depth, text: piece }); continue; }
    const tag = (/^<\/?([a-z0-9-]+)/i.exec(piece) ?? [])[1]?.toLowerCase();
    if (piece.startsWith("</")) {
      depth = Math.max(0, depth - 1);
      if (last?.inline && last.tag === tag) { last.text += piece; last.inline = false; } else lines.push({ depth, text: piece });
      continue;
    }
    const selfClosing = piece.endsWith("/>") || VOID.has(tag);
    // A long tag breaks after its name, one attribute per line, so it stays on the plate.
    const attrs = piece.length > 48 ? piece.slice(1 + tag.length).replace(/\/?>$/, "").match(/[^\s=]+(?:="[^"]*")?/g) ?? [] : [];
    const text = attrs.length > 1 ? `<${tag} ${attrs[0]}\n${attrs.slice(1).map((a) => "  ".repeat(depth + 1) + a).join("\n")}${piece.endsWith("/>") ? " />" : ">"}` : piece;
    lines.push({ depth, text, tag, inline: !selfClosing });
    if (!selfClosing) depth++;
    if (last?.inline) last.inline = false;
  }
  const out = lines.map((l) => "  ".repeat(l.depth) + l.text);
  const all = out.join("\n").split("\n");
  return (all.length > 12 ? [...all.slice(0, 11), "…"] : all).join("\n");
};
export const codeHtml = (markup) => esc(prettyMarkup(markup)).replace(/&quot;/g, '"').replace(/([a-z][a-z0-9-:]*)="([^"]*)"/g, '<b>$1</b>=<em>"$2"</em>');
/** The Anatomy plate: the root's class as the frame, the pieces inside it (by first fh- class) as parts. */
const anatomyHtml = (markup, layer) => {
  const firsts = [...String(markup).matchAll(/<([a-z0-9-]+)\b[^>]*\sclass="([^"]*)"/gi)].map((m) => ({ tag: m[1].toLowerCase(), cls: m[2].split(/\s+/).find((c) => /^fh-/.test(c) && !/^fh-icon/.test(c) && !LAYOUT.has(c)) })).filter((x) => x.cls);
  const root = firsts[0];
  if (!root) return `<div class="fh-exploded__anatomy" data-label="Frame"><span class="fh-exploded__part">${esc(String(markup).replace(/<[^>]+>/g, "").trim().slice(0, 32) || "Content")}</span></div>`;
  const parts = [...new Set(firsts.slice(1).map((x) => x.cls).filter((c) => c !== root.cls && !c.startsWith(root.cls + "--")))].slice(0, 4);
  const name = (c) => (/__([\w-]+)$/.exec(c)?.[1] ?? c.replace(/^fh-/, "")).replace(/-/g, " ");
  const rail = layer ? `<span class="fh-exploded__rail">${esc(layer[0].toUpperCase() + layer.slice(1))}</span>` : "";
  const inner = parts.length ? parts.map((c) => `<span class="fh-exploded__part">${esc(name(c))} · .${esc(c)}</span>`).join("") : `<span class="fh-exploded__part">${esc(root.tag)}</span>`;
  return `<div class="fh-exploded__anatomy" data-label="Frame · .${esc(root.cls)}" data-note="Size · data-fh-size">${rail}${inner}</div>`;
};
/** The base plate's copy of the part: ids and names suffixed so they never collide with the stage's copy. */
export const renderedCopy = (markup) => {
  const ids = new Set([...String(markup).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  return String(markup)
    .replace(/\s(id|for|name|aria-controls|aria-labelledby|aria-describedby|popovertarget|list|form)="([^"]+)"/g, (m, a, v) => ` ${a}="${v.split(/\s+/).map((x) => `${x}-xpl`).join(" ")}"`)
    .replace(/\shref="#([^"]+)"/g, (m, v) => ids.has(v) ? ` href="#${v}-xpl"` : m);
};
export const explodedView = (f, all, items, tokens, values) => {
  const entries = all.map((e) => ({ ...e, markup: oneSize(e.markup) }));
  const forAttr = (e, i) => items.length ? ` data-specimen-for="${e.id}"${i ? " hidden" : ""}` : "";
  const each = (fn) => entries.map((e, i) => fn(e, i)).join("");
  const own = new Set(values.map((v) => v.name));
  const ranked = [...tokens].sort((a, b) => (own.has(b) - own.has(a)) || (/-(color|tone)-/.test(b) - /-(color|tone)-/.test(a)));
  const shownTokens = ranked.slice(0, 9);
  const tokenChips = shownTokens.map((t) => `<li class="fh-exploded__chip">${/-(color|tone)-/.test(t) ? `<i style="background: var(${t})"></i>` : ""}${esc(t)}</li>`).join("") + (tokens.length > 9 ? `<li class="fh-exploded__chip">+${tokens.length - 9} more</li>` : "");
  const familyClasses = (f.classes ?? []).filter((c) => !/^fh-icon/.test(c) && !LAYOUT.has(c)).slice(0, 10);
  const root = familyClasses[0] ?? "";
  const attrs = ["data-tone", "data-fh-size"].filter((a) => a === "data-fh-size" || entries.some((e) => e.markup?.includes(`${a}=`)));
  const classChips = (e) => {
    const on = new Set(classesIn(e.markup));
    return familyClasses.map((c) => `<li class="fh-exploded__chip"${on.has(c) ? " data-on" : ""}>${c === root || !c.startsWith(root + "--") ? "." + esc(c) : esc(c.slice(root.length))}</li>`).join("")
      + attrs.map((a) => `<li class="fh-exploded__chip"${String(e.markup).includes(`${a}=`) ? " data-on" : ""}>[${a}]</li>`).join("");
  };
  const name = (e) => e.id === f.id ? f.name : e.name;
  const layer = (key, n, label, plate, note, sub) => `      <li class="fh-exploded__layer${key === "rendered" ? " fh-exploded__layer--base" : ""}" data-layer="${key}">
        <span class="fh-exploded__pill" aria-hidden="true">${n} · ${label.split(" ")[0]}</span>
${plate}
        <span class="fh-exploded__lead" aria-hidden="true"></span>
        <button class="fh-exploded__callout" type="button" aria-pressed="${key === "markup"}"><span class="fh-exploded__num">${n}</span><span class="fh-exploded__text"><b class="fh-exploded__name">${label} <small>${sub}</small></b><span class="fh-exploded__note">${note}</span></span></button>
      </li>`;
  const plate = (n, label, inner, e, i) => `        <div class="fh-exploded__plate"${e ? forAttr(e, i) : ""}><span class="fh-exploded__plate-name">${n} · ${label}</span>${inner}</div>`;
  return `    <section class="fh-section site-specimen site-specimen__exploded" aria-label="Exploded view of the ${esc(f.name)}">
    <section class="fh-exploded" data-fh="XPL-1.1" aria-label="${esc(f.name)}, layer by layer">
      <header class="fh-exploded__head"><p class="fh-exploded__title">Exploded view</p><p class="fh-exploded__meta">${each((e, i) => `<span${forAttr(e, i)}>${esc(e.id)} ${esc(name(e))} · 1 : 1</span>`)}</p><p class="fh-exploded__count">5 layers · top to bottom</p></header>
      <ol class="fh-exploded__layers">
${layer("tokens", "05", "Tokens", plate("05", "Tokens", `<ul class="fh-exploded__chips">${tokenChips}</ul>`), `${tokens.length} custom properties its CSS reads${values.length ? `, ${values.length} of them its own knobs` : ""}. Change one and every variant follows.`, "What it reads")}
${layer("classes", "04", "Classes and attributes", each((e, i) => plate("04", "Classes and attributes", `<ul class="fh-exploded__chips">${classChips(e)}</ul>`, e, i) + "\n"), `${root ? `<code>.${esc(root)}</code> and its modifiers; the marked ones are this variant's.` : "The marked classes are this variant's."} Size by <code>data-fh-size</code>; there are no size classes.`, "How you pick it")}
${layer("markup", "03", "Markup", each((e, i) => plate("03", "Markup", `<pre class="fh-exploded__code">${codeHtml(e.markup)}</pre>`, e, i) + "\n"), `Copy it as is. <code>data-fh</code> carries the Index ID, so the audit can trace it.`, "What you write")}
${layer("anatomy", "02", "Anatomy", each((e, i) => plate("02", "Anatomy", anatomyHtml(e.markup, f.layer), e, i) + "\n"), `The root and the pieces inside it, by class.`, "What it is made of")}
${layer("rendered", "01", "Rendered", each((e, i) => plate("01", "Rendered", renderedCopy(e.markup), e, i) + "\n"), each((e, i) => `<span${forAttr(e, i)}>${esc(e.id)} ${esc(name(e))}, live, in the page's scheme.</span>`), "What people see")}
      </ol>
    </section>
    </section>
`;
};

/** One specimen page's <main>. f: the family from the full Index; ctx: { list, prev, next, category }. */
export const specimenMain = (f, { list, prev, next, category }) => {
  const tone = category.meta.tone ?? "accent";
  const status = shownStatus(f.id), tier = tierOf(f.id);
  const groups = entriesOf(f);
  const items = groups.flatMap((g) => g.items);
  const entries = items.length ? items : [{ id: f.id, name: f.name, markup: f.markup }];
  const crumbs = [`<li><a href="/">Firehorse</a></li>`, ...crumbsOf(list, category.path).map((p) => `<li><a href="${p.path}">${esc(p.meta.name)}</a></li>`), `<li><span aria-current="page">${esc(f.name)}</span></li>`].join("");
  const held = status !== "live" ? chip(status) : "";
  const label = (e) => e.id === f.id ? f.name : `${f.name} › ${groups.find((g) => g.items.includes(e))?.name ?? ""} › ${e.name}`.replace(/ › $/, "");
  const forAttr = (e) => items.length ? ` data-specimen-for="${e.id}"` : "";
  const releaseOf = (id) => (shownStatus(id) !== "live" ? ` data-fh-release="${shownStatus(id)}"` : "");
  const openFrame = (e) => {
    const narrow = NARROW_STAGE.has(f.id) ? ` data-stage-width="narrow"` : "";
    return `        <div class="site-specimen__frame">
          <p class="site-specimen__preview-bar"><span class="site-specimen__preview-label">Preview</span> <code class="site-specimen__preview-id">${e.id}</code></p>
          <div class="site-stage" data-stage="${stageMode(e.markup)}"${narrow} data-specimen-stage>`;
  };

  // 2. Stage: a figure per variant. The preview bar and frame are site chrome; the stage holds only the component markup.
  const stages = entries.map((e) => `        <figure class="site-specimen__variant"${items.length ? ` id="${e.id}"` : ""}${forAttr(e)}${releaseOf(e.id)}>
          ${items.length ? `<figcaption class="site-specimen__caption"><code>${e.id}</code> ${esc(e.name)}</figcaption>` : `<figcaption class="fh-sr-only">${esc(f.name)}</figcaption>`}
${openFrame(e)}
${e.markup}
          </div>
        </div>
        </figure>`).join("\n");

  // 3. Switcher: one labelled row per group, site-variant links per variant.
  const switcher = items.length ? `      <nav class="site-specimen__switcher" aria-label="Variants of ${esc(f.name)}" data-specimen-switcher>
${groups.map((g) => `        <div class="site-specimen__row" id="${g.id}">
          <p class="site-specimen__group"><code>${g.id}</code> ${esc(g.name)}</p>
          <div class="site-specimen__variants">
${g.items.map((e) => `            <a class="site-variant" href="#${e.id}" data-specimen-pick="${e.id}"${releaseOf(e.id)}><span class="site-variant__id">${e.id}</span><span class="site-variant__name">${esc(e.name)}</span></a>`).join("\n")}
          </div>
        </div>`).join("\n")}
      </nav>
` : "";

  // 4. Panels.
  const markupPanel = entries.map((e) => `          <div class="site-specimen__source"${forAttr(e)}>
            <div class="site-specimen__source-head">${items.length ? `<p class="site-specimen__caption"><code>${e.id}</code> ${esc(e.name)}</p>` : `<p class="site-specimen__caption"><code>${f.id}</code> ${esc(f.name)}</p>`}<button class="fh-button fh-button--ghost" type="button" data-copy="#src-${key(e.id)}">Copy</button></div>
            <pre class="site-pre"><code id="src-${key(e.id)}">${highlight(e.markup)}</code></pre>
          </div>`).join("\n");
  const { files, tokens } = tokensOf(f.classes);
  const values = familyValues(files, f.id);
  const list_ = (xs) => `<ul class="site-specimen__codes">${xs.map((x) => `<li><code>${esc(x)}</code></li>`).join("")}</ul>`;
  const notes = agentEntry(f.id);
  const exploded = EXPLODED_LAYERS.has(f.layer) && f.id !== "XPL" ? explodedView(f, entries, items, tokens, values) : "";
  const asks = [`<p class="site-specimen__ask"><code>${esc(askLine(f.id, f.name))}</code></p>`, ...items.map((e) => `<p class="site-specimen__ask"${forAttr(e)}><code>${esc(askLine(e.id, label(e)))}</code></p>`)].join("\n            ");

  // 5. Foot.
  const foot = [
    prev ? `<a class="fh-button fh-button--etched" href="${prev.path}" rel="prev"><span class="fh-roll">Previous · ${esc(prev.meta.name)}</span></a>` : "",
    `<a class="fh-action" href="${category.path}">All ${esc(category.meta.name)}</a>`,
    next ? `<a class="fh-button fh-button--etched" href="${next.path}" rel="next"><span class="fh-roll">Next · ${esc(next.meta.name)}</span></a>` : "",
  ].filter(Boolean).join("\n        ");

  return `    <!-- Specimen: generated by scripts/specimen.mjs from dist/full/index.json and release.json. Do not edit. -->
    <section id="top" class="fh-section site-specimen site-specimen__head" data-tone="${tone}" aria-labelledby="specimen-title"${status !== "live" ? ` data-fh-release="${status}"` : ""}>
      <nav class="fh-breadcrumb" aria-label="Breadcrumb" data-tone="${tone}" data-schema="breadcrumb">
        <a class="fh-breadcrumb__back" href="${category.path}" aria-label="Back to ${esc(category.meta.name)}"><span class="fh-badge fh-badge--dot fh-badge--live"></span></a>
        <ol>${crumbs}</ol>
      </nav>
      <div class="site-specimen__title">
        <h1 class="fh-display-2" id="specimen-title">${esc(f.name)}</h1>
        <p class="site-specimen__meta"><code class="fh-chip fh-chip--plain fh-code" id="${f.id}">${f.id}</code> <span class="fh-chip fh-chip--tone" data-tone="${tier === "pro" ? "fuchsia" : tone}" data-specimen-tier>${tier === "pro" ? "Pro" : "Free"}</span>${previewChip(stageOf(f.id)) ? " " + previewChip(stageOf(f.id)) : ""}${held}</p>
      </div>
      ${f.summary ? `<p class="fh-subtitle-1">${esc(f.summary)}</p>` : ""}
      <div class="site-specimen__modebar">
        <div class="fh-segment fh-segment--mode" role="group" aria-label="Colour mode of the previews" data-specimen-mode data-fh="SEG-2.3">
          <button type="button" data-mode="dark" aria-pressed="true"><i class="fh-icon fh-icon--moon" aria-hidden="true"></i>Dark</button>
          <button type="button" data-mode="light" aria-pressed="false"><i class="fh-icon fh-icon--sun" aria-hidden="true"></i>Light</button>
        </div>
        <span class="fh-body-sm fh-muted">Shows every preview below in dark or light.</span>
      </div>
    </section>

${exploded}    <section class="fh-section site-specimen site-specimen__body" data-tone="${tone}" aria-label="${esc(f.name)} specimen" data-specimen="${f.id}">
      <div class="site-specimen__stages">
${stages}
      </div>
${switcher}      <div class="site-specimen__panels">
        <section class="site-specimen__panel" aria-labelledby="panel-markup" data-specimen-panel="markup">
          <h2 class="fh-h5" id="panel-markup">Markup</h2>
${markupPanel}
        </section>
        <section class="site-specimen__panel" aria-labelledby="panel-values" data-specimen-panel="values">
          <h2 class="fh-h5" id="panel-values">Family values</h2>
          ${values.length ? `<p class="fh-body-sm fh-muted">The family's own knobs: set one on the family (or any ancestor) to retune every variant at once.</p>
          <div class="fh-table-wrap"><table class="fh-table site-specimen__values"><thead><tr><th scope="col">Knob</th><th scope="col">Default</th><th scope="col">Sets</th></tr></thead><tbody>
${values.map((v) => `            <tr><td><code>${esc(v.name)}</code></td><td><code>${esc(v.def || "—")}</code></td><td>${v.sets.map((x) => `<code>${esc(x)}</code>`).join(" ") || "—"}</td></tr>`).join("\n")}
          </tbody></table></div>` : `<p class="fh-body-sm">This family has no knobs of its own yet; it reads the system tokens directly.</p>`}
        </section>
        <section class="site-specimen__panel" aria-labelledby="panel-classes" data-specimen-panel="classes">
          <h2 class="fh-h5" id="panel-classes">Classes &amp; tokens</h2>
          <p class="fh-body-sm fh-muted">Classes from the Firehorse Index.</p>
          ${list_(f.classes ?? [])}
          <p class="fh-body-sm fh-muted">Custom properties its CSS reads${files.length ? `, from ${files.map((x) => `<code>${x}</code>`).join(", ")}` : ""}.</p>
          ${tokens.length ? list_(tokens) : `<p class="fh-body-sm">None found in <code>src</code>.</p>`}
        </section>
        <section class="site-specimen__panel" aria-labelledby="panel-agent" data-specimen-panel="agent">
          <h2 class="fh-h5" id="panel-agent">Agent notes</h2>
          <div class="fh-prose site-specimen__notes">
            ${notes ? mdToHtml(notes) : `<p>No agent file for ${f.id} in this build.</p>`}
          </div>
          <p class="fh-body-sm fh-muted">To ask an agent for it by ID:</p>
            ${asks}
        </section>
      </div>
    </section>

    <nav class="fh-section site-specimen site-specimen__foot" data-tone="${tone}" aria-label="More in ${esc(category.meta.name)}">
      <div class="fh-hcluster fh-hcluster--between">
        ${foot}
      </div>
    </nav>`;
};

/** The families of one docs page that get specimens in this build, in Index order. */
// A family with a level family page (scripts/families.mjs: /tokens/spacing/, /parts/buttons/ …) has no old specimen page.
const levelIds = new Set(JSON.parse(readFileSync(join(root, "data/levels.json"), "utf8")).levels.flatMap((l) => (l.families ?? []).map((f) => f.id)));
const familiesFor = (index, path) => index.families.filter((f) => f.page === path && hasSpecimen(f.id) && shown(f.id) && !levelIds.has(f.id) && !PAGELESS_FAMILY_IDS.has(f.id));

/** A category asset path, root-relative. A path with no leading slash gets one (`data-demo.js` → `/data-demo.js`). */
const rootRel = (href) => {
  const s = String(href);
  return s.startsWith("/") ? s : `/${s}`;
};
/** Category styles or scripts for a specimen: root-relative, order kept, no duplicates. */
const categoryAssets = (list) => [...new Set((list ?? []).map(rootRel))];

/** The page list with specimen pages after their category page. A category page whose every family has a
 *  specimen gets .specimenGrid (its specimens, in order); pages.mjs then shows the grid in place of its demos. */
export const withSpecimens = (list) => {
  const index = readIndex();
  if (!index) return list;
  const out = [];
  // An address belongs to one family (and to no docs page): two families whose names slug alike fail the build.
  const taken = new Map(list.map((p) => [p.path, `the page ${p.path}`]));
  for (const p of list) {
    out.push(p);
    const fams = familiesFor(index, p.path);
    if (!fams.length) continue;
    // Category assets, read before this page's meta gains /specimen.js below.
    const styles = categoryAssets(p.meta.styles);
    const scripts = [...categoryAssets(p.meta.scripts).filter((s) => s !== "/specimen.js"), "/specimen.js"];
    const specs = fams.map((f) => {
      const path = specimenPath(f);
      if (taken.has(path)) throw new Error(`specimen: ${f.id} (${f.name}) and ${taken.get(path)} share the address ${path}`);
      taken.set(path, `${f.id} (${f.name})`);
      return {
        file: null, rel: null, path, out: path.slice(1) + "index.html",
        meta: { path, name: f.name, parent: p.path, tone: p.meta.tone, icon: p.meta.icon, order: p.meta.order,
          title: `${f.name} (${f.id}) · ${p.meta.name} · Firehorse`,
          description: firstSentence(f.summary) || `${f.name}, a Firehorse ${p.meta.name.toLowerCase()} component (${f.id}).`,
          styles: [...styles],
          scripts: EXPLODED_LAYERS.has(f.layer) && f.id !== "XPL" ? [...scripts.filter((x) => x !== "/exploded-view.js"), "/exploded-view.js"] : [...scripts] },
        jsonld: "", after: "", release: shownStatus(f.id), specimen: f,
      };
    });
    specs.forEach((s, i) => { s.main = specimenMain(s.specimen, { list, prev: specs[i - 1], next: specs[i + 1], category: p }); });
    // The whole story (ST3, unit-page.mjs): the unit page template's ten sections, States fourth, in a levels band
    // (.sx, not .lv, so the docs chrome stays), and the page's JSON beside it.
    for (const s of specs) {
      const f = s.specimen;
      const markup = entriesOf(f).flatMap((g) => g.items)[0]?.markup ?? f.markup ?? "";
      const story = unitStory(f.id, { markup, statesHtml: statesSection(f.id, markup, { name: f.name }) });
      if (!story) continue;
      s.main += `\n<div class="sx" data-fh-type="geist" data-lv="${p.meta.tone ?? "accent"}">\n${unitInterfaces(f.id, { json: `${s.path}${f.id}.json` })}\n${story}\n</div>`;
      s.meta.styles.push("/levels.css");
      s.meta.scripts.push("/states.js", "/unit-page.js");
      s.json = { id: f.id, out: `${s.path.slice(1)}${f.id}.json` };
    }
    // Every family the page shows (held ones too) must have a specimen category before the page becomes a grid.
    const all = index.families.filter((f) => f.page === p.path);
    if (all.every((f) => hasSpecimen(f.id))) {
      p.specimenGrid = specs;
      p.meta = { ...p.meta, scripts: [...(p.meta.scripts ?? []), "/specimen.js"] };
    }
    out.push(...specs);
  }
  return out;
};

// Words that only name a state. They are dropped from a card preview, never from a family page.
const STATE_LABEL_TEXT = /^(?:states|morphs|opens|open|closed|hover|focus|disabled|with label|cross|arrow|spin|squeeze|minus|plus|dots|full-screen menu|side drawer|dropdown)$/i;

/** Remove elements whose only job is to name a state: a caption, a data-state-label, an fh-sr-only
 *  state name (it shows as plain text when it is not really a screen-reader label), or a text node
 *  sitting outside the control. */
const dropStateLabels = (markup) => String(markup)
  .replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/gi, "")
  .replace(/<([a-z][\w:-]*)\b[^>]*\bdata-state-label\b[^>]*>[\s\S]*?<\/\1>/gi, "")
  .replace(/<([a-z][\w:-]*)\b[^>]*\bfh-sr-only\b[^>]*>([\s\S]*?)<\/\1>/gi, (all, _tag, text) => STATE_LABEL_TEXT.test(text.replace(/<[^>]+>/g, "").trim()) ? "" : all)
  .replace(/(^|>)([^<]+)(?=<|$)/g, (all, edge, text) => STATE_LABEL_TEXT.test(text.trim()) ? edge : all);

/** A menu item is an entry inside an open menu, not the control that opens it. */
const isMenuItem = (btn) => /\brole="menuitem/.test(btn) || /\bfh-tile\b/.test(btn) || /\bfh-menu__/.test(btn);

/** Inner HTML of the element whose opening tag starts at `at`. */
const innerHTML = (s, at) => {
  const open = readTag(s, at);
  if (!open || open.kind !== "open" || open.self) return "";
  let i = open.end, depth = 1;
  while (depth > 0 && i < s.length) {
    const lt = s.indexOf("<", i);
    if (lt < 0) return "";
    const n = readTag(s, lt);
    if (!n) { i = lt + 1; continue; }
    if (n.kind === "open" && !n.self && n.name === open.name) depth++;
    else if (n.kind === "close" && n.name === open.name) depth--;
    if (depth === 0) return s.slice(open.end, lt);
    i = n.end;
  }
  return "";
};

/** The family's demo stage on the category page. Family markup is the first variant, so a trigger
 *  that sits beside that variant (the Dropdown "View options" button) is only here. */
const familyStage = (main, id) => {
  const s = String(main ?? "");
  const mark = s.search(new RegExp(`\\bdata-fh-id="${id}"(?![-.\\w])`));
  if (mark < 0) return "";
  const hostAt = s.lastIndexOf("<", mark);
  const host = readTag(s, hostAt);
  if (!host || host.kind !== "open") return "";
  let i = host.end, depth = 1;
  while (depth > 0 && i < s.length) {
    const lt = s.indexOf("<", i);
    if (lt < 0) return "";
    const n = readTag(s, lt);
    if (!n) { i = lt + 1; continue; }
    if (n.kind === "open" && !n.self && n.name === host.name) depth++;
    else if (n.kind === "close" && n.name === host.name) depth--;
    if (depth > 0 && n.kind === "open" && /\bsite-demo__stage\b/.test(s.slice(lt, n.end))) return innerHTML(s, lt);
    i = n.end;
  }
  return "";
};

/** The closed control: the first button that is not an open state and not a menu item, after state
 *  labels are gone. Later buttons in these families are other states or items inside an open menu.
 *  When the family markup is only that menu, the trigger is read from the category page's demo stage. */
const closedControl = (markup) => {
  const cleaned = dropStateLabels(markup);
  const buttons = [...cleaned.matchAll(/<button\b[^>]*>[\s\S]*?<\/button>/gi)];
  const closed = buttons.find((m) => !/\bfh-[\w-]*--open\b/.test(m[0]) && !/\baria-expanded="true"/.test(m[0]) && !isMenuItem(m[0]));
  return closed ? closed[0].trim() : "";
};

const previewForCard = (p, f) => {
  const fn = CARD_PREVIEW[f.id];
  if (!fn) return f.markup;
  if (fn !== closedControl) return fn(f.markup);
  return closedControl(f.markup) || closedControl(familyStage(p.main, f.id)) || f.markup;
};

/** DRW opens on :popover-open (src/components/navigation/drawer.css). A card cannot show that
 *  pseudo-class, and there is no open class. Mark the popover open and set the same open look,
 *  in the card instead of the viewport. The user agent hides a closed popover. */
const openDrawer = (markup) => markup.replace(/<(div|dialog)(\s[^>]*\bpopover\b[^>]*)>/, (full, tag, attrs) => {
  if (!/\bfh-drawer\b/.test(attrs)) return full;
  let next = /\sopen(?:[\s=]|$)/.test(attrs) ? attrs : `${attrs} open`;
  const shown = "position: relative; inset: auto; display: block; opacity: 1; translate: 0 0;";
  next = /\sstyle="/.test(next) ? next.replace(/\sstyle="/, ` style="${shown} `) : `${next} style="${shown}"`;
  return `<${tag}${next}>`;
});

/** Family code to card-preview markup. Absent codes use the family markup unchanged. */
const CARD_PREVIEW = { DRW: openDrawer, DRP: closedControl };

/** The category grid: the page's hero stays; one Explore card per specimen (the Components hub card) with ID,
 *  name, summary, a small live preview from the family's clean markup (CARD_PREVIEW when the card
 *  must differ), and the link. Old addresses (#BTN, #c-button, #BTN-1.2) go to the specimen:
 *  ../../apps/site/src/specimen.js reads the map, noscript lists the links. */
const familyCard = (p, s) => {
  const f = s.specimen, st = shownStatus(f.id);
  const n = entriesOf(f), vs = n.reduce((t, g) => t + g.items.length, 0);
  const meta = [n.length ? `${n.length} group${n.length > 1 ? "s" : ""}` : "", vs ? `${vs} variant${vs > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ") || "One component";
  const preview = previewForCard(p, f);
  const search = esc(`${f.name} ${f.id}`.toLowerCase());
  return `        <article class="site-family"${st !== "live" ? ` data-fh-release="${st}"` : ""} data-specimen-card="${f.id}" data-lv-group="" data-lv-name="${search}">
          <div class="site-family__preview site-stage site-stage--card" data-stage="${stageMode(preview)}" inert aria-hidden="true">
${preview}
          </div>
          <p class="site-family__meta">${meta}${chip(st, tierOf(f.id))}</p>
          <h3 class="site-family__name"><a href="${s.path}">${esc(f.name)}</a></h3>
          <p class="site-family__summary">${esc(firstSentence(f.summary))}</p>
          <p class="site-family__id">${f.id}</p>
        </article>`;
};

/** Filter row for a category grid: chip groups when meta.filterGroups is set, else All + search. */
export const categoryFilters = (p) => {
  const noun = p.meta.filterNoun ?? "families";
  const n = p.specimenGrid?.length ?? 0;
  const buttons = (p.meta.filterGroups ?? []).map(([g, label, count]) =>
    `<button type="button" aria-pressed="false" data-lv-group="${esc(g)}">${esc(label)} <b>${count}</b></button>`
  ).join("");
  const segment = `<div class="fh-segment" role="group" aria-label="Filter ${esc(noun)}" data-lv-filter><button type="button" aria-pressed="true" data-lv-group="">All <b>${n}</b></button>${buttons}</div>`;
  // Firehorse families only (fh-hcluster, fh-segment, fh-input, fh-sr-only): sub-landings don't load levels.css.
  return `      <div class="fh-hcluster" data-fh-region="filters" style="justify-content: space-between; align-items: center; flex-wrap: wrap">
        <div data-fh-size="md">${segment}</div>
        <label data-fh-size="sm" style="inline-size: min(100%, 300px)"><span class="fh-sr-only">Search ${esc(noun)}</span><input class="fh-input" type="search" placeholder="Search ${esc(noun)}" data-lv-search></label>
      </div>
`;
};

/** The family card grid and redirect map, for the level landing index region or the in-body category section. */
export const categoryIndex = (p, redirects) => {
  if (!p.specimenGrid?.length) return "";
  const tone = p.meta.tone ?? "accent";
  const cards = p.specimenGrid.map((s) => familyCard(p, s)).join("\n");
  const map = JSON.stringify(Object.fromEntries([...redirects].sort()));
  return `      <div class="fh-section fh-section--ruled site-anchor" data-tone="${tone}" data-fh-region="index" aria-label="${esc(p.meta.name)} ${esc(p.meta.filterNoun ?? "families")}">
        <div class="fh-grid fh-grid--ruled fh-grid--etched site-page-cards" data-cols="3" data-lv-grid>
${cards}
        </div>
        <noscript>
          <p class="fh-body-sm">Each family has its own page now. An old link to a demo on this page lands here; follow it on:</p>
          <ul class="site-specimen__codes">${p.specimenGrid.map((s) => `<li><a class="fh-link" href="${s.path}">${s.specimen.id} · ${esc(s.specimen.name)}</a></li>`).join("")}</ul>
        </noscript>
        <script type="application/json" id="site-specimen-map">${map.replace(/</g, "\\u003c")}</script>
      </div>
`;
};

export const categoryGrid = (p, redirects) => {
  const tone = p.meta.tone ?? "accent";
  const map = JSON.stringify(Object.fromEntries([...redirects].sort()));
  return `    <section id="families" class="fh-section fh-section--ruled site-anchor" data-tone="${tone}" data-fh-label="Families" aria-label="${esc(p.meta.name)} families">
      <!-- Generated by scripts/specimen.mjs: one card per family, each opening its specimen page. -->
      <div class="fh-grid fh-grid--ruled fh-grid--etched site-page-cards" data-cols="3">
${p.specimenGrid.map((s) => familyCard(p, s)).join("\n")}
      </div>
      <noscript>
        <p class="fh-body-sm">Each family has its own page now. An old link to a demo on this page lands here; follow it on:</p>
        <ul class="site-specimen__codes">${p.specimenGrid.map((s) => `<li><a class="fh-link" href="${s.path}">${s.specimen.id} · ${esc(s.specimen.name)}</a></li>`).join("")}</ul>
      </noscript>
      <script type="application/json" id="site-specimen-map">${map.replace(/</g, "\\u003c")}</script>
    </section>`;
};

/** Old addresses on a category page that now live on a specimen: the family ID, its demo anchor, every shown
 *  group and variant ID, and each group's own anchor. Values are site paths (with a #variant when there is one). */
export const redirectsFor = (p) => {
  const out = new Map();
  for (const s of p.specimenGrid ?? []) {
    const f = s.specimen;
    out.set(f.id, s.path);
    if (f.anchor) out.set(f.anchor, s.path);
    for (const g of entriesOf(f)) {
      out.set(g.id, `${s.path}#${g.items[0].id}`);
      const anchor = f.groups.find((x) => x.id === g.id)?.anchor;
      if (anchor && anchor !== g.id && !out.has(anchor)) out.set(anchor, `${s.path}#${g.items[0].id}`);
      for (const e of g.items) out.set(e.id, `${s.path}#${e.id}`);
    }
  }
  return out;
};
