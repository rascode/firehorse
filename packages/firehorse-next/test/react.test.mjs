// The ready-made pieces may only use what the library defines, and a page may only use the pieces.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const css = read("src/firehorse.css");

test("every class the ready-made pieces use is drawn by the library", () => {
  for (const file of ["react/index.tsx", "react/interactive.tsx", "react/layouts.tsx"]) {
    for (const [, name] of read(file).matchAll(/["'` ](fh-[a-z0-9_-]+)["'` ]/g)) {
      if (name === "fh-sr-only") continue; // checked below: it must exist too
      assert.ok(css.includes("." + name), `${file} uses .${name}, which no family defines`);
    }
  }
  assert.ok(css.includes(".fh-sr-only"), "the hidden-text helper is missing");
});

test("no piece accepts a class or a style from a page", () => {
  assert.doesNotMatch(read("react/index.tsx") + read("react/interactive.tsx") + read("react/layouts.tsx"), /className\?:|style\?:|className: string|style: CSS/);
});

for (const name of ["client-page", "today-page", "record-page"]) test(`${name} holds only library pieces: no class, no style, no raw markup`, () => {
  const page = read(`specimen/${name}.tsx`).replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(page, /className|style=/);
  assert.deepEqual([...page.matchAll(/<([a-z][a-z0-9]*)[\s>]/g)].map((m) => m[1]).filter((t) => t !== "strong"), []);
});

test("a page starts from a layout and never builds its own frame", () => {
  for (const [name, layout] of [["client-page", "Overview"], ["today-page", "Overview"], ["record-page", "Record"]]) {
    const page = read(`specimen/${name}.tsx`);
    assert.match(page, new RegExp(`<${layout}\\b`), `${name} does not use the ${layout} layout`);
    assert.doesNotMatch(page, /<F\.(AppShell|PageStack|PageHeader|TopBar|Rail|Tabs)\b/, `${name} draws a part the layout already draws`);
  }
});
