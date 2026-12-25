import { test } from "node:test";
import assert from "node:assert/strict";
import { check, generate, ratio, loadSpec } from "../tools/firehorse.mjs";

test("the spec passes its own check", () => {
  const r = check();
  assert.deepEqual(r.errors, []);
});

test("contrast math matches known values", () => {
  assert.equal(ratio("#000000", "#ffffff").toFixed(1), "21.0");
  assert.equal(ratio("#777777", "#ffffff").toFixed(2), "4.48");
});

test("generate is stable: the committed CSS equals a fresh run", () => {
  assert.equal(generate(false), generate(false));
});

test("six levels, and only three are published for V1", () => {
  const { index } = loadSpec();
  assert.deepEqual(index.levels.map((l) => l.name), ["Setting", "Element", "Group", "Component", "Section", "Page"]);
  assert.deepEqual(index.published, ["setting", "element", "group"]);
});

test("a spec entry without accessibility text fails the check", () => {
  const { families, index } = loadSpec();
  const lines = index.accessibility.perLevel.setting;
  for (const f of families) for (const l of lines) assert.ok(f.a11y[l], `${f.id} says nothing for ${l}`);
});
