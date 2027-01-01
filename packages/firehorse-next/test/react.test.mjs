// The ready-made pieces may only use what the library defines, and a page may only use the pieces.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkPage } from "../tools/check-pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const css = read("src/firehorse.css");

test("every class the ready-made pieces use is drawn by the library", () => {
  for (const file of readdirSync(join(root, "react")).filter((f) => f.endsWith(".tsx")).map((f) => `react/${f}`)) {
    for (const [, name] of read(file).matchAll(/["'` ](fh-[a-z0-9_-]+)["'` ]/g)) {
      if (name === "fh-sr-only") continue; // checked below: it must exist too
      assert.ok(css.includes("." + name), `${file} uses .${name}, which no family defines`);
    }
  }
  assert.ok(css.includes(".fh-sr-only"), "the hidden-text helper is missing");
});

test("no piece accepts a class or a style from a page", () => {
  assert.doesNotMatch(readdirSync(join(root, "react")).filter((f) => f.endsWith(".tsx")).map((f) => read(`react/${f}`)).join("\n"), /className\?:|style\?:|className: string|style: CSS/);
});

const pages = ["client-page", "today-page", "record-page", "list-page", "workspace-page", "focus-page", "asking-page", "site-page", "selling-pages", "agents-page"];
for (const name of pages) test(`${name} starts from a layout and holds only library pieces`, () => assert.deepEqual(checkPage(read(`specimen/${name}.tsx`)), []));

test("the page check catches what a page may not do", () => {
  const says = (body) => checkPage(body).map(([, words]) => words).join(" ");
  const ok = `export const P = () => <ListPage {...x}><F.Card>Hello</F.Card></ListPage>;`;
  assert.equal(says(ok), "");
  assert.equal(says(`// <div className="a"> in a comment is fine\nconst a: Map<string, number> = new Map(); const b = useState<string>(); const c = n <max;\n${ok}`), "");
  assert.match(says(ok.replace("<F.Card>", `<F.Card className="x">`)), /sets a class/);
  assert.match(says(ok.replace("<F.Card>", "<F.Card style={{ color: 1 }}>")), /sets a style/);
  assert.match(says(ok.replace("Hello", "<div>Hello</div>")), /raw <div>/);
  assert.match(says(`import "./page.css";\n${ok}`), /its own styles/);
  assert.match(says(ok.replace("<F.Card>", "<F.Tabs /><F.Card>")), /draws Tabs itself/);
  assert.equal(says(`import { View } from "./view";\nexport default async function Page() { return <View people={await list()} />; }`), "", "a page may load data and hand it to its view");
  assert.match(says("export const P = () => <F.Card>Hello</F.Card>;"), /does not start from a layout/);
});

test("the email uses the library's light colors, and nothing a reader typed becomes markup", async () => {
  const { stripTypeScriptTypes } = await import("node:module");
  const { letterHtml, mailColors } = await import("data:text/javascript," + encodeURIComponent(stripTypeScriptTypes(read("react/email.ts"))));
  const tokens = JSON.parse(read("spec/setting/color.json")).tokens, light = (n) => tokens[`--fh-color-${n}`].light;
  assert.deepEqual(mailColors, { page: light("surface"), card: light("raised"), row: light("surface"), text: light("text"), muted: light("muted") });
  const base = { from: "Ava", subject: "Hi", title: "<b>Dana</b>", text: "Paid", foot: "Why" };
  const html = letterHtml({ ...base, rows: [{ title: "$1,495 paid" }], action: { name: "Open", href: "https://example.com/?a=1&b=2" } });
  assert.match(html, /&lt;b&gt;Dana/);
  assert.match(html, /href="https:\/\/example\.com\/\?a=1&amp;b=2"/);
  assert.doesNotMatch(html, /var\(|<script|class=/);
  assert.throws(() => letterHtml({ ...base, action: { name: "Open", href: "javascript:alert(1)" } }));
});
