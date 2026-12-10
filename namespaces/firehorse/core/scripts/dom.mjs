// Firehorse's HTML reader: parse(html) gives a small DOM (querySelector, getAttribute, text, outerHTML, source
// positions) built on the fb55 libraries every major HTML tool uses: htmlparser2 to parse, css-select for
// selectors, dom-serializer to write HTML back. The audit, the draft check, the Schema.org writer and the build all
// read HTML through it, so there is one parser and one set of rules.
//
// Text and attribute values keep their source form in the tree (entities undecoded), so outerHTML and innerHTML give
// back what the page holds; .text, .textContent and getAttribute() decode them. range is [start, end) in the source.
import { parseDocument } from "htmlparser2";
import { is, selectAll, selectOne } from "css-select";
import render from "dom-serializer";
import { decodeHTML, decodeHTMLAttribute, escapeAttribute } from "entities";

const ELEMENT = 1, TEXT = 3, COMMENT = 8, DOCTYPE = 10;
// Tag and attribute names keep their case (viewBox, linearGradient), so outerHTML gives back valid SVG.
const OPTS = { decodeEntities: false, withStartIndices: true, withEndIndices: true, lowerCaseTags: false, lowerCaseAttributeNames: false };
const wrapped = new WeakMap();
/** The wrapper of a raw node, one per node. */
const wrap = (n) => {
  if (!n) return null;
  let w = wrapped.get(n);
  if (!w) {
    w = n.type === "tag" || n.type === "script" || n.type === "style" || n.type === "root" ? new HTMLElement(n) : new Node(n);
    wrapped.set(n, w);
  }
  return w;
};
const isElement = (n) => n.type === "tag" || n.type === "script" || n.type === "style";
const serialize = (nodes) => render(nodes, { decodeEntities: false, encodeEntities: false, selfClosingTags: false });
// A line break reads as a new line, as it does on screen and to a screen reader.
const rawTextOf = (n) => (n.type === "text" ? n.data : n.type === "comment" ? "" : n.name === "br" ? "\n" : (n.children ?? []).map(rawTextOf).join(""));
/** Elements that hold no content: a node appended to one would be lost (a browser moves it out). */
export const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/** Raw nodes for a replacement: wrappers, raw nodes or HTML strings. */
const toRaw = (items) => items.flatMap((x) => (typeof x === "string" ? parseRaw(x).children : x instanceof Node ? [x.raw] : Array.isArray(x) ? toRaw(x) : [x]));
const parseRaw = (html, comment = true) => {
  const doc = parseDocument(html, OPTS);
  if (!comment) dropComments(doc);
  return doc;
};
const dropComments = (n) => { n.children = (n.children ?? []).filter((c) => c.type !== "comment"); for (const c of n.children) c.prev = c.next = null; link(n); n.children.forEach(dropComments); };
/** Fixes parent, prev and next after the children list changed. */
const link = (parent) => {
  const kids = parent.children;
  kids.forEach((c, i) => { c.parent = parent; c.prev = kids[i - 1] ?? null; c.next = kids[i + 1] ?? null; });
};

export class Node {
  constructor(raw) { this.raw = raw; }
  get nodeType() { return { text: TEXT, comment: COMMENT, directive: DOCTYPE }[this.raw.type] ?? ELEMENT; }
  get parentNode() { const p = this.raw.parent; return p ? wrap(p) : null; }
  get range() { return [this.raw.startIndex ?? 0, (this.raw.endIndex ?? -1) + 1]; }
  /** The text as written (entities undecoded). A text node's can be set. */
  get rawText() { return rawTextOf(this.raw); }
  set rawText(v) { if (this.raw.type === "text") this.raw.data = v; }
  get text() { return decodeHTML(this.rawText); }
  get textContent() { return this.text; }
  toString() { return serialize([this.raw]); }
  get outerHTML() { return this.toString(); }
  remove() {
    const p = this.raw.parent;
    if (p) { p.children = p.children.filter((c) => c !== this.raw); link(p); }
    this.raw.parent = null;
    return this;
  }
  /** Inserts nodes or HTML right after this node. */
  after(...items) {
    const p = this.raw.parent;
    if (!p) return this;
    p.children.splice(p.children.indexOf(this.raw) + 1, 0, ...toRaw(items));
    link(p);
    return this;
  }
  replaceWith(...items) {
    const p = this.raw.parent;
    if (!p) return this;
    const at = p.children.indexOf(this.raw);
    p.children.splice(at, 1, ...toRaw(items));
    link(p);
    this.raw.parent = null;
    return this;
  }
}

class ClassList {
  constructor(el) { this.el = el; }
  get value() { return (this.el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean); }
  contains(c) { return this.value.includes(c); }
  add(c) { if (!this.contains(c)) this.el.setAttribute("class", [...this.value, c].join(" ")); }
  remove(c) { this.el.setAttribute("class", this.value.filter((x) => x !== c).join(" ")); }
  toString() { return this.value.join(" "); }
}

export class HTMLElement extends Node {
  get isRoot() { return this.raw.type === "root"; }
  /** The tag as written; tagName is upper case, as in the browser. */
  get rawTagName() { return this.isRoot ? null : this.raw.name; }
  get tagName() { return this.isRoot ? null : this.raw.name.toUpperCase(); }
  get localName() { return this.rawTagName; }
  get id() { return this.getAttribute("id") ?? ""; }
  get classList() { return new ClassList(this); }
  get childNodes() { return (this.raw.children ?? []).map(wrap); }
  get children() { return (this.raw.children ?? []).filter(isElement).map(wrap); }
  get firstChild() { return wrap(this.raw.children?.[0]); }
  get lastChild() { return wrap(this.raw.children?.at(-1)); }
  get firstElementChild() { return wrap((this.raw.children ?? []).find(isElement)); }
  /** Every attribute, decoded. */
  get attributes() { return Object.fromEntries(Object.entries(this.raw.attribs ?? {}).map(([k, v]) => [k, decodeHTMLAttribute(v)])); }
  /** The attribute's key as written: HTML attribute names match in any case. */
  keyOf(name) {
    const a = this.raw.attribs ?? {};
    if (name in a) return name;
    const lower = name.toLowerCase();
    return Object.keys(a).find((k) => k.toLowerCase() === lower);
  }
  getAttribute(name) {
    const k = this.keyOf(name);
    return k === undefined ? undefined : decodeHTMLAttribute(this.raw.attribs[k]);
  }
  hasAttribute(name) { return this.keyOf(name) !== undefined; }
  setAttribute(name, value) { (this.raw.attribs ??= {})[this.keyOf(name) ?? name] = escapeAttribute(String(value)); return this; }
  removeAttribute(name) { const k = this.keyOf(name); if (k !== undefined) delete this.raw.attribs[k]; return this; }
  // Descendants only, as in the browser; :scope is this element.
  querySelector(selector) { return wrap(selectOne(selector, this.raw.children ?? [], { context: [this.raw] })); }
  querySelectorAll(selector) { return selectAll(selector, this.raw.children ?? [], { context: [this.raw] }).map(wrap); }
  matches(selector) { return !this.isRoot && is(this.raw, selector); }
  /** This element or its nearest ancestor that matches. */
  closest(selector) {
    for (let n = this.raw; n && isElement(n); n = n.parent) if (is(n, selector)) return wrap(n);
    return null;
  }
  get innerHTML() { return serialize(this.raw.children ?? []); }
  set innerHTML(html) { this.set_content(html); }
  toString() { return this.isRoot ? this.innerHTML : super.toString(); }
  /** Replaces the children with HTML, a node or a list of nodes. */
  set_content(content) {
    for (const c of this.raw.children ?? []) c.parent = null;
    this.raw.children = toRaw([content]);
    link(this.raw);
    return this;
  }
  appendChild(node) {
    if (VOID.has(this.raw.name?.toLowerCase())) throw new Error(`<${this.raw.name}> cannot hold content; insert after it instead`);
    const [raw] = toRaw([node]);
    if (raw.parent) wrap(raw).remove();
    (this.raw.children ??= []).push(raw);
    link(this.raw);
    return node;
  }
}

/**
 * Parses an HTML page or fragment. Comments are kept with { comment: true }, and dropped otherwise.
 * Returns the root: an element with no tag whose children are the top-level nodes.
 */
export const parse = (html, { comment = false } = {}) => wrap(parseRaw(html, comment));
