/*!
 * Firehorse short codes — dist/short-codes.js · MIT
 * ---------------------------------------------------------------
 * Trial of the short-code standard (draft, protocol version 0.1) on three
 * families: Button (BTN), Chip (CHP) and Masthead (MST). Optional, and nothing
 * else depends on it: every fh- class name and every old Index ID (BTN-2.2)
 * keeps working as before.
 *
 * A code is an ID, then a class list, separated by spaces:
 *
 *   <button class="fh-button" data-code="BTN-GH-L">Save</button>
 *   <button class="fh-button" data-code="BTN-SO-L ET PIL T1">Save</button>
 *
 * The ID is UNIT[-VERSION][-SIZE]. The class list holds shape, tone, options and
 * states, and may hold a version or size code too: that code replaces the ID's
 * (BTN-SO-L ET is BTN-ET-L). An fh- class already on the element wins over the
 * ID's version, so BTN-SO-L on a button with fh-button--etched stays etched.
 * One shared list: a code means one thing everywhere, and its plain name is
 * accepted when typed ("solid" is SO). An unknown code is an error that lists
 * the codes that fit, and the agent asks. It never guesses.
 *
 * The classes are added only when applyCodes() runs. Without the script a page
 * shows what its fh- classes show: data-code is then just a label, nothing is
 * expanded, and the class-beats-ID rule does not happen (a button with only
 * data-code="BTN-GH-L" looks like a plain solid button). Write the fh- classes
 * beside data-code when the page must not depend on the script.
 *
 *   import "firehorse/short-codes";               // nothing runs until you call it
 *   import { applyCodes, parseCode, listCodes } from "firehorse/short-codes";
 *   applyCodes(document);                          // every [data-code] gets its classes and attributes
 */

/** The shared list. Each code: kind, plain name and extra words accepted when typed. */
export const CODES = {
  // Styles
  SO: { kind: "style", name: "solid" },
  SF: { kind: "style", name: "soft" },
  ET: { kind: "style", name: "etched" },
  GH: { kind: "style", name: "ghost" },
  NO: { kind: "style", name: "none", aliases: ["plain"] },
  // Layouts
  PG: { kind: "layout", name: "page" },
  BR: { kind: "layout", name: "bar" },
  SP: { kind: "layout", name: "split" },
  // Sizes (Firehorse's data-fh-size scale)
  XS: { kind: "size", name: "extra small" },
  S: { kind: "size", name: "small" },
  M: { kind: "size", name: "medium" },
  L: { kind: "size", name: "large" },
  XL: { kind: "size", name: "extra large" },
  // Shape
  PIL: { kind: "shape", name: "pill" },
  // Tone and intent
  T1: { kind: "tone", name: "accent" },
  DNG: { kind: "intent", name: "danger" },
  // Options
  IDX: { kind: "option", name: "indexed" },
  // States
  BSY: { kind: "state", name: "busy" },
  DIS: { kind: "state", name: "disabled" },
  PRS: { kind: "state", name: "pressed" },
  LIV: { kind: "state", name: "live" },
};

/**
 * The units. `main` is the kind that goes in the ID, `size` says whether a size goes
 * there. `use` maps each accepted code to what it adds: `class` (space-separated)
 * or `attr` (name and value). The first code of the main kind is the default.
 */
export const UNITS = {
  BTN: {
    name: "Button",
    base: "fh-button",
    main: "style",
    sizeAttr: "data-fh-size",
    use: {
      SO: {},
      SF: { class: "fh-button--soft" },
      ET: { class: "fh-button--etched" },
      GH: { class: "fh-button--ghost" },
      XS: { attr: ["data-fh-size", "xs"] },
      S: { attr: ["data-fh-size", "sm"] },
      M: { attr: ["data-fh-size", "md"] },
      L: { attr: ["data-fh-size", "lg"] },
      XL: { attr: ["data-fh-size", "xl"] },
      PIL: { class: "fh-button--pill" },
      T1: { attr: ["data-tone", "accent"] },
      DNG: { attr: ["data-tone", "danger"] },
      BSY: { attr: ["aria-busy", "true"] },
      DIS: { attr: ["disabled", ""] },
      PRS: { attr: ["aria-pressed", "true"] },
    },
  },
  CHP: {
    name: "Chip",
    base: "fh-chip",
    main: "style",
    use: {
      ET: {},
      SO: { class: "fh-chip--solid" },
      NO: { class: "fh-chip--plain" },
      S: { class: "fh-chip--sm" },
      M: {},
      L: { class: "fh-chip--lg" },
      T1: { attr: ["data-tone", "accent"] },
      DNG: { attr: ["data-tone", "danger"] },
      IDX: { class: "fh-chip--indexed" },
      LIV: { class: "fh-chip--live" },
      PRS: { attr: ["aria-pressed", "true"] },
    },
  },
  MST: {
    name: "Masthead",
    base: "fh-masthead",
    main: "layout",
    use: {
      PG: {},
      BR: { class: "fh-masthead--bar" },
      SP: { class: "fh-masthead--bar fh-masthead--split" },
      T1: { attr: ["data-tone", "accent"] },
    },
  },
};

/** An old Index code: unit, dash, digits, dot, digits (BTN-2.2). New codes never match. */
const OLD_CODE = /^[A-Z]{3,4}-\d+(\.\d+)?$/;

const norm = (s) => String(s).trim().toLowerCase().replace(/[\s_]+/g, " ");
const WORDS = new Map();
for (const [code, c] of Object.entries(CODES)) {
  for (const w of [c.name, ...(c.aliases ?? [])]) WORDS.set(norm(w), code);
}
const UNIT_WORDS = new Map(Object.entries(UNITS).map(([u, d]) => [norm(d.name), u]));

/** A code or its plain name, to the code. Returns "" when it is in no list. */
export function lookup(token) {
  const up = String(token).trim().toUpperCase();
  if (CODES[up] || UNITS[up]) return up;
  return WORDS.get(norm(token)) ?? UNIT_WORDS.get(norm(token)) ?? "";
}

/** Every code a unit accepts, with its kind and plain name. */
export function listCodes(unit) {
  const u = UNITS[String(unit).toUpperCase()];
  if (!u) return Object.keys(UNITS).map((k) => ({ code: k, kind: "unit", name: UNITS[k].name }));
  return Object.keys(u.use).map((code) => ({ code, kind: CODES[code].kind, name: CODES[code].name }));
}

const fmt = (list) => list.map((c) => `${c.code} ${c.name}`).join(", ");

/**
 * Reads a code. Returns { ok, unit, effective, effectiveCode, classes, attrs, errors, status }.
 * It never throws and never guesses: a code in no list, or in the wrong place, is an error
 * that says what fits. An old Index code (BTN-2.2) gets status "old" and is not interpreted.
 */
export function parseCode(text) {
  const out = { ok: false, input: String(text ?? ""), status: "new", unit: "", effective: {}, effectiveCode: "", classes: [], attrs: {}, errors: [] };
  const parts = out.input.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) { out.errors.push("Empty code."); return out; }
  if (OLD_CODE.test(parts[0])) {
    out.status = "old";
    out.errors.push(`${parts[0]} is an old Index code, so it is not read as a short code. Look it up in data/index-ledger.json (issued, retired, moved).`);
    return out;
  }
  const idParts = parts[0].split("-");
  const unit = lookup(idParts[0]);
  if (!unit || !UNITS[unit]) {
    out.errors.push(`${idParts[0]} is in no list of units. Units in this trial: ${fmt(listCodes(""))}.`);
    return out;
  }
  out.unit = unit;
  const u = UNITS[unit];
  const accepted = (code) => Object.prototype.hasOwnProperty.call(u.use, code);
  const slotName = (slot) => (slot === "version" ? u.main : slot);
  const slotOf = (code) => (CODES[code].kind === u.main ? "version" : CODES[code].kind === "size" ? "size" : "");
  const slots = {}; // version, size, from the ID then replaced by the class list
  const rest = []; // class-list codes that are not a slot
  const fromList = {};

  const resolve = (token, where) => {
    const code = lookup(token);
    if (!code || !CODES[code]) {
      out.errors.push(`${token} is in no list. ${unit} accepts: ${fmt(listCodes(unit))}.`);
      return "";
    }
    if (!accepted(code)) {
      out.errors.push(`${code} (${CODES[code].name}) exists but ${unit} does not accept it. ${unit} accepts: ${fmt(listCodes(unit))}.`);
      return "";
    }
    if (where === "id" && !slotOf(code)) {
      out.errors.push(`${code} (${CODES[code].name}) is a ${CODES[code].kind}, and a ${CODES[code].kind} goes in the class list, not the ID. Write ${unit} ${code}.`);
      return "";
    }
    return code;
  };

  for (const t of idParts.slice(1)) {
    const code = resolve(t, "id");
    if (!code) continue;
    const slot = slotOf(code);
    if (slots[slot]) out.errors.push(`${unit} has two ${slotName(slot)} codes in the ID (${slots[slot]} and ${code}). The ID holds one.`);
    else slots[slot] = code;
  }
  for (const t of parts.slice(1)) {
    const code = resolve(t, "list");
    if (!code) continue;
    const slot = slotOf(code);
    if (slot) {
      if (fromList[slot]) out.errors.push(`The class list has two ${slotName(slot)} codes (${fromList[slot]} and ${code}). Use one.`);
      else { fromList[slot] = code; slots[slot] = code; }
    } else if (!rest.includes(code)) rest.push(code);
  }
  if (out.errors.length) return out;

  out.effective = { version: slots.version ?? "", size: slots.size ?? "", extras: rest };
  out.effectiveCode = [unit, slots.version, slots.size].filter(Boolean).join("-") + (rest.length ? " " + rest.join(" ") : "");
  const used = [slots.version, slots.size, ...rest].filter(Boolean);
  out.classes = [u.base];
  for (const code of used) {
    const use = u.use[code];
    if (use.class) out.classes.push(...use.class.split(" "));
    if (use.attr) out.attrs[use.attr[0]] = use.attr[1];
  }
  out.classes = [...new Set(out.classes)];
  out.ok = true;
  return out;
}

/**
 * Puts a parsed code on an element. An fh- class already on the element in the unit's
 * main kind wins over the ID's version (and over a default), so nothing that works today
 * changes. Sets data-code-effective to the code as it stands. Returns the parsed result;
 * on an error it leaves the element as it is and sets data-code-error.
 */
export function applyCode(el, text = el.getAttribute("data-code")) {
  const p = parseCode(text);
  if (!p.ok) {
    if (p.status === "old") el.setAttribute("data-code-status", "old");
    else el.setAttribute("data-code-error", p.errors.join(" "));
    return p;
  }
  const u = UNITS[p.unit];
  const mainCodes = Object.keys(u.use).filter((c) => CODES[c].kind === u.main && u.use[c].class);
  const present = mainCodes.find((c) => u.use[c].class.split(" ").every((k) => el.classList.contains(k)));
  let effective = p.effectiveCode;
  if (present && p.effective.version && present !== p.effective.version) {
    // The class already on the element beats the ID.
    for (const k of (u.use[p.effective.version].class ?? "").split(" ").filter(Boolean)) if (!u.use[present].class.split(" ").includes(k)) p.classes = p.classes.filter((c) => c !== k);
    effective = effective.replace(`${p.unit}-${p.effective.version}`, `${p.unit}-${present}`);
  } else if (present && !p.effective.version) {
    effective = effective.replace(p.unit, `${p.unit}-${present}`);
  }
  for (const k of p.classes) el.classList.add(k);
  for (const [name, value] of Object.entries(p.attrs)) {
    if (name === "data-fh-size" && el.hasAttribute(name)) continue; // a size already set stays
    el.setAttribute(name, value);
  }
  el.setAttribute("data-code-effective", effective);
  el.removeAttribute("data-code-error");
  return p;
}

/** Applies every [data-code] under root. Returns the parsed results. */
export function applyCodes(root = document) {
  return [...root.querySelectorAll("[data-code]")].map((el) => applyCode(el));
}
