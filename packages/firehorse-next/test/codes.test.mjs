import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCode, checkCodes, CodeError } from "../src/js/codes.js";
import { loadSpec } from "../tools/firehorse.mjs";

test("ID and class list parse; case and plain names do not matter", () => {
  assert.deepEqual(parseCode("BTN-SF").attributes, { "data-fh-look": "soft" });
  assert.deepEqual(parseCode("btn-soft").attributes, parseCode("BTN-SF").attributes);
  assert.deepEqual(parseCode("AVT-L").attributes, { "data-fh-size": "lg" });
});
test("a class-list code replaces the ID slot", () => {
  assert.equal(parseCode("BTN-SO QT").slots.version, "QT");
  assert.equal(parseCode("CRD-PT SK").slots.tone, "SK");
});
test("unknown codes list the valid ones", () => {
  assert.throws(() => parseCode("BTN-ZZ"), (e) => e instanceof CodeError && /SO, SF, QT/.test(e.message));
  assert.throws(() => parseCode("ZZZ"), /Valid units/);
  assert.throws(() => parseCode("BTN-SK"), /goes after a space/);
  assert.throws(() => parseCode("BTN-2.2"), /old numbered code/);
});
test("the code list agrees with the specs and the CSS", () => {
  const { families } = loadSpec();
  const css = Object.fromEntries(families.filter((f) => f.css).map((f) => [f.id, readFileSync(new URL(`../${f.css}`, import.meta.url), "utf8")]));
  assert.deepEqual(checkCodes(families, css), []);
});
