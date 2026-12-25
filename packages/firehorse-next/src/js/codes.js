// Firehorse short codes. A reference is an ID plus a class list: "BTN-SF-L PL".
// ID = UNIT[-VERSION][-SIZE]. The class list holds shape, tone and option codes.
// A class-list code of the same kind as an ID slot replaces that slot.
// Codes ignore case. Plain names (aliases) are accepted. The list is spec/codes.json.
import list from "../../spec/codes.json" with { type: "json" };

const OLD = /^[A-Za-z]{3}-\d/;
const lookup = new Map();
for (const [code, c] of Object.entries(list.codes)) {
  for (const key of [code, c.name, ...(c.aliases ?? [])]) lookup.set(key.toLowerCase(), code);
}

export class CodeError extends Error {}

const valid = (u, slot) => (u.accepts[slot]?.codes ?? []).join(", ") || "none";

/** Parse "BTN-SF-L PL" into { unit, slots, attributes, className }. Throws CodeError with the valid codes. */
export function parseCode(text) {
  const [id, ...rest] = String(text).trim().split(/\s+/);
  if (OLD.test(id)) throw new CodeError(`"${id}" is an old numbered code. Use a short code such as BTN-SF-L.`);
  const [unitText, ...idParts] = id.split("-");
  const unit = lookup.get(unitText.toLowerCase());
  if (!unit || list.codes[unit].kind !== "unit") throw new CodeError(`Unknown unit "${unitText}". Valid units: ${Object.keys(list.units).join(", ")}.`);
  const u = list.units[unit];
  const slots = {};
  const place = (part, fromId) => {
    const code = lookup.get(part.toLowerCase());
    const c = code && list.codes[code];
    if (!c || c.kind === "unit") throw new CodeError(`Unknown code "${part}" for ${unit}. Valid versions: ${valid(u, "version")}. Sizes: ${valid(u, "size")}. Shapes: ${valid(u, "shape")}. Tones: ${valid(u, "tone")}. Options: ${valid(u, "option")}.`);
    if (fromId && !["version", "size"].includes(c.kind)) throw new CodeError(`${code} is a ${c.kind}, so it goes after a space, not in the ID. Write "${unit} ${code}".`);
    if (!u.accepts[c.kind]?.codes.includes(code)) throw new CodeError(`${unit} does not take ${code} (${c.name}). Valid ${c.kind} codes for ${unit}: ${valid(u, c.kind)}.`);
    if (fromId && slots[c.kind]) throw new CodeError(`${unit} has two ${c.kind} codes in the ID.`);
    slots[c.kind] = code; // a class-list code replaces the ID's slot
  };
  idParts.forEach((p) => place(p, true));
  rest.forEach((p) => place(p, false));
  const attributes = {};
  for (const [kind, code] of Object.entries(slots)) {
    const a = u.accepts[kind];
    attributes[a.attr] = a.boolean ? "" : list.codes[code].name;
  }
  return { unit, slots, attributes, className: u.class };
}

/** Add the class and data-fh-* attributes for every [data-code] under root. Existing attributes win. */
export function applyCodes(root = document) {
  for (const el of root.querySelectorAll("[data-code]")) {
    const { attributes, className } = parseCode(el.dataset.code);
    el.classList.add(className);
    for (const [k, v] of Object.entries(attributes)) if (!el.hasAttribute(k)) el.setAttribute(k, v);
  }
}

/** One readable table per unit, for agents. */
export function unitTables() {
  const rows = [];
  for (const [code, u] of Object.entries(list.units)) {
    const c = list.codes[code];
    rows.push(`## ${code} ${c.plain} (${u.level}, class ${u.class})`);
    const slots = Object.entries(u.accepts);
    if (!slots.length) { rows.push("No version, size, shape, tone or option codes. Write `data-code=\"" + code + "\"`.\n"); continue; }
    rows.push("| Slot | Code | Name | Attribute | Default |", "|---|---|---|---|---|");
    for (const [kind, a] of slots) for (const x of a.codes) rows.push(`| ${kind} | ${x} | ${list.codes[x].name} | ${a.attr}${a.boolean ? "" : `="${list.codes[x].name}"`} | ${a.default === x ? "yes" : ""} |`);
    rows.push("");
  }
  return rows.join("\n");
}

/** Used by `check`. Returns a list of error strings. */
export function checkCodes(families, css) {
  const errors = [];
  const keys = new Map();
  for (const [code, c] of Object.entries(list.codes)) {
    if (code !== code.toUpperCase()) errors.push(`codes: ${code} must be uppercase`);
    for (const k of [code, c.name, ...(c.aliases ?? [])]) {
      const kk = k.toLowerCase();
      if (keys.has(kk) && keys.get(kk) !== code) errors.push(`codes: "${k}" means both ${keys.get(kk)} and ${code}`);
      keys.set(kk, code);
    }
  }
  for (const f of families.filter((x) => x.level !== "setting")) {
    const u = list.units[(f.code ?? "").toUpperCase()];
    if (!u || u.family !== f.id) errors.push(`codes: ${f.file} has no unit code ${f.code} in spec/codes.json`);
    else if (!(f.classes ?? []).includes(u.class)) errors.push(`codes: ${f.code} class ${u.class} is not in ${f.file}`);
  }
  for (const [code, u] of Object.entries(list.units)) for (const [kind, a] of Object.entries(u.accepts)) for (const x of a.codes) {
    if (list.codes[x]?.kind !== kind) errors.push(`codes: ${code} lists ${x} as ${kind}`);
    const css1 = css?.[u.family] ?? "";
    const sel = a.boolean ? `[${a.attr}]` : `[${a.attr}="${list.codes[x]?.name}"]`;
    if (css && a.default !== x && !css1.includes(sel)) errors.push(`codes: ${code} accepts ${x}, but no CSS styles ${sel}`);
  }
  return errors;
}
