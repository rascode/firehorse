// Short-code trial (BTN, CHP, MST): parse, override, errors, old codes, and the generated agent list.
// Run: node test/short-codes.test.mjs   (part of npm test)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCode, applyCode, lookup, listCodes, CODES, UNITS } from "../src/js/short-codes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const el = (classes = [], attrs = {}) => {
  const set = new Set(classes); const a = { ...attrs };
  return { classList: { add: (...k) => k.forEach((x) => set.add(x)), contains: (k) => set.has(k) }, getAttribute: (n) => a[n] ?? null, setAttribute: (n, v) => { a[n] = String(v); }, removeAttribute: (n) => { delete a[n]; }, hasAttribute: (n) => n in a, _set: set, _a: a };
};

// The ID: unit, version, size.
let p = parseCode("BTN-GH-L");
assert.ok(p.ok); assert.equal(p.effectiveCode, "BTN-GH-L");
assert.deepEqual(p.classes, ["fh-button", "fh-button--ghost"]); assert.equal(p.attrs["data-fh-size"], "lg");

// Solid is SO, and the word works in any case.
assert.equal(lookup("solid"), "SO"); assert.equal(lookup("Solid"), "SO"); assert.equal(parseCode("BTN-solid-L").effectiveCode, "BTN-SO-L");
assert.equal(parseCode("button-ghost-large").effectiveCode, "BTN-GH-L"); // unit names and plain names work too

// A code in the class list replaces the ID's slot.
p = parseCode("BTN-SO-L ET PIL T1");
assert.equal(p.effectiveCode, "BTN-ET-L PIL T1"); assert.ok(p.classes.includes("fh-button--etched") && p.classes.includes("fh-button--pill"));

// An fh- class already on the element wins over the ID.
const b = el(["fh-button", "fh-button--etched"], { "data-code": "BTN-SO-L" });
applyCode(b);
assert.equal(b._a["data-code-effective"], "BTN-ET-L"); assert.ok(b._set.has("fh-button--etched"));
const g = el(["fh-button"], { "data-code": "BTN-GH-L" }); applyCode(g);
assert.ok(g._set.has("fh-button--ghost") && g._a["data-fh-size"] === "lg");

// Unknown and misplaced codes: an error that lists the valid ones, never a guess.
p = parseCode("BTN-XX"); assert.ok(!p.ok && /BTN accepts: .*SO solid/.test(p.errors[0]));
p = parseCode("BTN-SLD"); assert.ok(!p.ok && /in no list/.test(p.errors[0]));
p = parseCode("BTN-PIL"); assert.ok(!p.ok && /goes in the class list/.test(p.errors[0]) && /BTN PIL/.test(p.errors[0]));
p = parseCode("ZZZ-SO"); assert.ok(!p.ok && /BTN Button/.test(p.errors[0]));
p = parseCode("BTN-SO-GH"); assert.ok(!p.ok);
p = parseCode("BTN-GH ET SF"); assert.ok(!p.ok && /two style codes/.test(p.errors[0]));
p = parseCode("MST-GH"); assert.ok(!p.ok && /MST does not accept/.test(p.errors[0]));
const bad = el(["fh-button"], { "data-code": "BTN-XX" }); applyCode(bad);
assert.ok(bad._a["data-code-error"] && !bad._set.has("fh-button--ghost"));

// Old codes keep working: recognised, not interpreted, the element is untouched.
p = parseCode("BTN-2.2"); assert.equal(p.status, "old"); assert.ok(!p.ok);
const old = el(["fh-button"], { "data-code": "BTN-2.2" }); applyCode(old);
assert.equal(old._a["data-code-status"], "old"); assert.ok(!old._a["data-code-error"]);

// Chip and masthead.
assert.deepEqual(parseCode("CHP-SO-S IDX").classes, ["fh-chip", "fh-chip--solid", "fh-chip--sm", "fh-chip--indexed"]);
assert.deepEqual(parseCode("MST-SP").classes, ["fh-masthead", "fh-masthead--bar", "fh-masthead--split"]);

// One shared list: every code means one thing, every unit maps only codes in it, every class exists in the CSS.
const css = ["actions/button.css", "actions/chips.css", "content/masthead.css"].map((f) => readFileSync(join(root, "src/components", f), "utf8")).join("\n");
const names = new Set();
for (const [code, c] of Object.entries(CODES)) { assert.ok(!UNITS[code], `${code} is both a unit and a code`); for (const w of [c.name, ...(c.aliases ?? [])]) { assert.ok(!names.has(w), `name ${w} used twice`); names.add(w); } }
for (const [unit, u] of Object.entries(UNITS)) {
  for (const [code, use] of Object.entries(u.use)) {
    assert.ok(CODES[code], `${unit} maps ${code}, which is in no list`);
    for (const k of (use.class ?? "").split(" ").filter(Boolean)) assert.ok(css.includes(`.${k}`), `${k} is in no CSS file`);
  }
  assert.equal(Object.values(u.use)[0] && Object.keys(u.use)[0] && CODES[Object.keys(u.use)[0]].kind, u.main, `${unit}: the first code is the default of its main kind`);
  assert.ok(listCodes(unit).length > 0);
}

// The list an agent reads ships with the library and matches the code.
const doc = readFileSync(join(root, "agent/short-codes.md"), "utf8");
for (const [unit, u] of Object.entries(UNITS)) for (const code of Object.keys(u.use)) assert.ok(doc.includes(`\`${code}\``) && doc.includes(CODES[code].name), `agent/short-codes.md misses ${unit} ${code}`);
console.log("short-codes: ok");
