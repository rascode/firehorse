// Opens the forms specimen in a real browser (over http, because the scripts are ES modules) and uses the form pieces
// the way a person would: keyboard only, then mouse. A form piece passes only if it works, not if it looks right.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, extname } from "node:path";

const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { /* no playwright here */ }
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
let server, base, browser;
before(async () => {
  if (!chromium) return;
  server = createServer(async (req, res) => { if (req.url === "/favicon.ico") { res.writeHead(204); res.end(); return; } let body, f; try { f = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)); body = await readFile(f); } catch { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": types[extname(f)] ?? "text/plain" }); res.end(body); });
  await new Promise((r) => server.listen(0, r)); base = `http://localhost:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });
const skip = !chromium && "playwright is not installed";
const open = async (theme = "light") => {
  const page = await browser.newPage({ colorScheme: theme, viewport: { width: 700, height: 1200 } });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${base}/specimen/forms.html`);
  await page.evaluate((t) => document.documentElement.setAttribute("data-fh-theme", t), theme);
  await page.waitForSelector(".fh-combobox[data-ready]");
  return { page, errors };
};
const cbx = (page) => page.evaluate(() => {
  const i = document.querySelector("#mkt"), a = document.activeElement;
  return { value: i.value, open: i.getAttribute("aria-expanded"), active: i.getAttribute("aria-activedescendant"), focused: a === i,
    shown: [...document.querySelectorAll("#mkt-list [role=option]")].filter((o) => o.getClientRects().length).map((o) => o.textContent),
    status: document.querySelector(".fh-combobox__status").textContent,
    hidden: document.querySelector('input[name="market"]').value,
    activeText: document.querySelector("#mkt-list [data-active]")?.textContent ?? null };
});

for (const theme of ["dark", "light"]) {
  test(`searchable select works by keyboard only, ${theme}`, { skip }, async () => {
    const { page, errors } = await open(theme);
    await page.keyboard.press("Tab"); // walk to the field by focus, then use #mkt directly
    await page.focus("#mkt");
    await page.keyboard.type("tam");
    let s = await cbx(page);
    assert.equal(s.open, "true"); assert.deepEqual(s.shown, ["Tampa Bay", "Tampa Heights"]);
    await page.waitForFunction(() => document.querySelector(".fh-combobox__status").textContent === "2 results");
    assert.equal(s.active, null);
    await page.keyboard.press("ArrowDown"); s = await cbx(page); assert.equal(s.activeText, "Tampa Bay"); assert.ok(s.active);
    await page.keyboard.press("ArrowDown"); assert.equal((await cbx(page)).activeText, "Tampa Heights");
    await page.keyboard.press("ArrowDown"); assert.equal((await cbx(page)).activeText, "Tampa Heights", "stops at the last result");
    await page.keyboard.press("ArrowUp"); assert.equal((await cbx(page)).activeText, "Tampa Bay");
    await page.keyboard.press("End"); assert.equal((await cbx(page)).activeText, "Tampa Heights");
    await page.keyboard.press("Home"); assert.equal((await cbx(page)).activeText, "Tampa Bay");
    await page.keyboard.press("Enter"); s = await cbx(page);
    assert.equal(s.value, "Tampa Bay"); assert.equal(s.open, "false"); assert.equal(s.focused, true, "focus stays on the input"); assert.equal(s.hidden, "tpa");
    assert.equal(await page.evaluate(() => document.querySelector('#mkt-list [aria-selected="true"]').textContent), "Tampa Bay");
    // Down reopens with everything and the chosen one highlighted; Escape closes and puts the chosen name back
    await page.keyboard.press("ArrowDown"); s = await cbx(page);
    assert.equal(s.open, "true"); assert.equal(s.shown.length, 5); assert.equal(s.activeText, "Tampa Bay");
    await page.keyboard.type("x"); await page.keyboard.press("Escape"); s = await cbx(page);
    assert.equal(s.open, "false"); assert.equal(s.value, "Tampa Bay"); assert.equal(s.focused, true);
    // no match: the status says so and the list closes
    await page.keyboard.press("Control+A"); await page.keyboard.type("zzz");
    await page.waitForFunction(() => document.querySelector(".fh-combobox__status").textContent === "No results");
    assert.equal((await cbx(page)).open, "false");
    // a second Escape clears the choice
    await page.keyboard.press("Control+A"); await page.keyboard.press("Backspace"); await page.keyboard.press("Escape");
    await page.keyboard.press("Escape"); s = await cbx(page); assert.equal(s.value, ""); assert.equal(s.hidden, "");
    // Tab leaves and closes
    await page.keyboard.press("ArrowDown"); assert.equal((await cbx(page)).open, "true");
    await page.keyboard.press("Tab"); s = await cbx(page); assert.equal(s.open, "false"); assert.equal(s.focused, false);
    assert.deepEqual(errors, []);
  });
}

test("searchable select works with a mouse", { skip }, async () => {
  const { page, errors } = await open();
  await page.click("#mkt");
  let s = await cbx(page); assert.equal(s.open, "true"); assert.equal(s.shown.length, 5);
  await page.hover("text=Orlando"); assert.equal((await cbx(page)).activeText, "Orlando");
  await page.click("text=Miami"); s = await cbx(page);
  assert.equal(s.value, "Miami"); assert.equal(s.open, "false"); assert.equal(s.focused, true, "focus stays on the input after a click"); assert.equal(s.hidden, "mia");
  assert.equal(s.status, "Miami selected");
  // typing something that is not a choice and clicking away puts the chosen name back
  await page.fill("#mkt", "jack"); assert.equal((await cbx(page)).open, "true");
  await page.click("h1"); s = await cbx(page); assert.equal(s.value, "Miami"); assert.equal(s.open, "false");
  // the change event carries the value
  const got = await page.evaluate(() => new Promise((res) => { document.addEventListener("fh:combobox-change", (e) => res(e.detail), { once: true }); const el = document.querySelector(".fh-combobox").fhCombobox; el.pick(el.options[2]); }));
  assert.deepEqual(got, { value: "orl", label: "Orlando" });
  assert.deepEqual(errors, []);
});

test("upload shows the file, marks the drag and checks the size limit", { skip }, async () => {
  const { page, errors } = await open();
  const zone = page.locator(".fh-upload__zone").first(), name = page.locator(".fh-upload__name").first();
  await page.locator(".fh-upload__input").first().setInputFiles({ name: "note.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
  assert.equal(await name.textContent(), "note.txt, 5 B");
  await page.locator(".fh-upload__input").first().evaluate((i) => { i.multiple = true; });
  await page.locator(".fh-upload__input").first().setInputFiles([{ name: "a.txt", mimeType: "text/plain", buffer: Buffer.alloc(2048) }, { name: "b.txt", mimeType: "text/plain", buffer: Buffer.alloc(2048) }]);
  assert.equal(await name.textContent(), "2 files, 4 KB");
  await page.locator(".fh-upload__input").first().setInputFiles([]);
  assert.equal(await name.textContent(), "harbor-view.jpg, 240 KB");
  await zone.dispatchEvent("dragenter"); assert.equal(await zone.getAttribute("data-dragging"), "");
  await zone.dispatchEvent("dragleave"); assert.equal(await zone.getAttribute("data-dragging"), null);
  await zone.dispatchEvent("dragover"); await zone.dispatchEvent("drop"); assert.equal(await zone.getAttribute("data-dragging"), null);
  await page.evaluate(() => { document.querySelector(".fh-upload").dataset.maxSize = "1000"; document.querySelector(".fh-upload").fhUpload.max = 1000; });
  await page.locator(".fh-upload__input").first().setInputFiles({ name: "big.bin", mimeType: "application/octet-stream", buffer: Buffer.alloc(5000) });
  assert.match(await name.textContent(), /Each file must be under/);
  assert.equal(await page.locator(".fh-upload__input").first().evaluate((i) => i.validity.customError), true);
  // keyboard: the input is a tab stop and shows the ring on its zone
  await page.locator(".fh-upload__input").first().focus();
  assert.equal(await zone.evaluate((z) => getComputedStyle(z).outlineStyle), "solid");
  assert.deepEqual(errors, []);
});

test("segmented control moves and picks by keyboard and mouse", { skip }, async () => {
  const { page } = await open();
  const checked = () => page.evaluate(() => document.querySelector('input[name="view"]:checked').nextElementSibling.textContent);
  assert.equal(await checked(), "Week");
  await page.click('.fh-segmented__face:text-is("Day")'); assert.equal(await checked(), "Day");
  await page.focus('input[name="view"]:checked');
  await page.keyboard.press("ArrowRight"); assert.equal(await checked(), "Week");
  await page.keyboard.press("ArrowRight"); assert.equal(await checked(), "Month");
  await page.keyboard.press("ArrowRight"); assert.equal(await checked(), "Day", "wraps like a native radio set");
  await page.keyboard.press("ArrowLeft"); assert.equal(await checked(), "Month");
});

test("range, number, time and duration inputs take real input", { skip }, async () => {
  const { page } = await open();
  await page.focus("#ret");
  await page.keyboard.press("ArrowRight"); assert.equal(await page.inputValue("#ret"), "31");
  await page.keyboard.press("End"); assert.equal(await page.inputValue("#ret"), "90");
  await page.keyboard.press("Home"); assert.equal(await page.inputValue("#ret"), "1");
  await page.focus("#seats"); await page.keyboard.press("ArrowUp"); assert.equal(await page.inputValue("#seats"), "13");
  const v = (sel) => page.evaluate((s) => { const v = document.querySelector(s).validity; return { ok: v.valid, over: v.rangeOverflow, step: v.stepMismatch }; }, sel);
  await page.fill("#seats", "700"); assert.equal((await v("#seats")).over, true);
  await page.fill("#seats", "12.5"); assert.equal((await v("#seats")).step, true);
  await page.fill("#seats", "40"); assert.equal((await v("#seats")).ok, true);
  await page.focus("#start"); await page.keyboard.type("1045P"); assert.equal(await page.inputValue("#start"), "22:45");
  await page.fill("#eff", "1h 30m"); assert.equal((await v("#eff")).ok, true);
  await page.fill("#eff", "45m"); assert.equal((await v("#eff")).ok, true);
  await page.fill("#eff", "soon"); assert.equal(await page.evaluate(() => document.querySelector("#eff").validity.patternMismatch), true);
});
