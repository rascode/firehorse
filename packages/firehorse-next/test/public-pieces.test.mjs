// Button and input sizes, the screen-reader-only class, the swatch and the code box with its working Copy button.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, extname } from "node:path";
import { loadSpec } from "../tools/firehorse.mjs";

const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { /* no playwright here */ }
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skip = !chromium && "playwright is not installed";
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
let server, base, browser;
before(async () => {
  if (!chromium) return;
  server = createServer(async (req, res) => { if (req.url === "/favicon.ico") { res.writeHead(204); res.end(); return; } let body, f; try { f = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)); body = await readFile(f); } catch { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": types[extname(f)] ?? "text/plain" }); res.end(body); });
  await new Promise((r) => server.listen(0, r)); base = `http://localhost:${server.address().port}`;
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
});
after(async () => { await browser?.close(); server?.close(); });

const rem = (v) => parseFloat(v) * 16;
test("every button size is at least the 24px target floor and grows with the name", () => {
  const { families } = loadSpec();
  const t = families.find((f) => f.id === "button").tokens;
  const px = ["xs", "sm", "md", "lg", "xl"].map((s) => rem(t[s === "md" ? "--fh-btn-height" : `--fh-btn-height-${s}`].value));
  assert.deepEqual(px, [24, 28, 34, 40, 48]);
  assert.ok(px.every((n) => n >= 24));
  const i = families.find((f) => f.id === "input").tokens;
  assert.ok(rem(i["--fh-input-height-sm"].value) >= 24 && rem(i["--fh-input-height-lg"].value) > rem(i["--fh-input-height"].value));
});

const open = async (name, ctxOpts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 900 }, ...ctxOpts });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${base}/specimen/${name}.html`);
  return { ctx, page, errors };
};

for (const theme of ["dark", "light"]) {
  test(`button and input sizes draw at their token heights, ${theme}`, { skip }, async () => {
    const { ctx, page } = await open("element", { colorScheme: theme });
    await page.evaluate((t) => document.documentElement.setAttribute("data-fh-theme", t), theme);
    const h = await page.evaluate(() => Object.fromEntries(["xs", "sm", "lg", "xl"].map((s) => [s, document.querySelector(`.fh-btn[data-fh-size="${s}"]`).getBoundingClientRect().height]).concat([["md", [...document.querySelectorAll(".fh-btn:not([data-fh-size]):not([data-fh-look])")].find((b) => b.textContent === "Medium").getBoundingClientRect().height]])));
    assert.deepEqual(h, { xs: 24, sm: 28, lg: 40, xl: 48, md: 34 });
    const inp = await page.evaluate(() => ["sm", "md", "lg"].map((s) => document.querySelector(`input[aria-label="${s === "sm" ? "Small" : s === "md" ? "Medium" : "Large"} input"]`).getBoundingClientRect().height));
    assert.deepEqual(inp, [32, 38, 44]);
    await ctx.close();
  });

  test(`the screen-reader-only caption takes no room but names the table, ${theme}`, { skip }, async () => {
    const { ctx, page } = await open("element", { colorScheme: theme });
    const box = await page.locator("caption.fh-sr-only").boundingBox();
    assert.ok(box.width <= 1 && box.height <= 1, `caption is ${box.width}x${box.height}`);
    assert.equal(await page.getByRole("table", { name: "Screen reader only caption" }).count(), 1);
    await ctx.close();
  });

  test(`a swatch says its color in words and hides the chip from screen readers, ${theme}`, { skip }, async () => {
    const { ctx, page } = await open("element", { colorScheme: theme });
    const fig = page.locator(".fh-swatch").first();
    assert.equal(await fig.locator(".fh-swatch__chip").getAttribute("aria-hidden"), "true");
    assert.match(await fig.locator("figcaption").innerText(), /sky\s+#38bdf8/i);
    const bg = await fig.locator(".fh-swatch__chip").evaluate((e) => getComputedStyle(e).backgroundColor);
    assert.notEqual(bg, "rgba(0, 0, 0, 0)");
    await ctx.close();
  });

  test(`the code box copies by mouse and by keyboard, and says so out loud, ${theme}`, { skip }, async () => {
    const { ctx, page, errors } = await open("group", { colorScheme: theme, permissions: ["clipboard-read", "clipboard-write"] });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
    const code = await page.locator(".fh-code-box__code code").innerText();
    const btn = page.locator("[data-fh-copy]");
    await btn.click();
    await page.waitForFunction(() => document.querySelector(".fh-code-box__status").textContent === "Copied");
    assert.equal(await page.locator(".fh-code-box__status").innerText(), "Copied");
    assert.equal(await btn.innerText(), "Copied");
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), code);
    await page.waitForTimeout(2200);
    assert.equal(await btn.innerText(), "Copy");
    assert.equal(await page.locator(".fh-code-box__status").innerText(), "");
    // keyboard: Tab to Copy, Enter
    await page.evaluate(() => navigator.clipboard.writeText("x"));
    await btn.focus(); await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector(".fh-code-box__status").textContent === "Copied");
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), code);
    // order: Copy first, then the code region
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.className), "fh-code-box__code");
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`when the clipboard is blocked, the code is selected and the status says what to press, ${theme}`, { skip }, async () => {
    const { ctx, page } = await open("group", { colorScheme: theme });
    await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("blocked")) }, configurable: true }); });
    await page.locator("[data-fh-copy]").click();
    await page.waitForFunction(() => document.querySelector(".fh-code-box__status").textContent !== "");
    assert.match(await page.locator(".fh-code-box__status").innerText(), /^Press (Ctrl|Cmd)\+C to copy$/);
    const selected = await page.evaluate(() => getSelection().toString());
    assert.equal(selected, await page.locator(".fh-code-box__code code").innerText());
    await ctx.close();
  });
}
