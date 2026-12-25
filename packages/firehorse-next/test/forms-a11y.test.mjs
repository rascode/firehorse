// Form accessibility contracts in a real browser: errors exist only while a field is invalid, are linked and announced;
// tags and filter rows are announced when added or removed, and focus never falls to the top of the page after a removal.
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
  await page.waitForSelector("#signup[data-ready]"); await page.waitForSelector(".fh-tag-field[data-ready]");
  return { page, errors };
};

const live = (page) => page.evaluate(() => ({ alerts: [...document.querySelectorAll('#signup [role="alert"]')].map((a) => a.textContent), errors: document.querySelectorAll("#signup .fh-error").length }));
const tagStatus = (page) => page.waitForFunction(() => document.querySelector("#signup .fh-tag-field__status").textContent !== "").then(() => page.textContent("#signup .fh-tag-field__status"));
const saysEventually = (page, sel, text) => page.waitForFunction(([q, t]) => document.querySelector(q).textContent === t, [sel, text]);
const where = (page) => page.evaluate(() => { const a = document.activeElement; return { tag: a.tagName, label: a.getAttribute("aria-label") ?? a.id }; });

for (const theme of ["dark", "light"]) {
  test(`error text exists only while a field is invalid, is linked and announced, ${theme}`, { skip }, async () => {
    const { page, errors } = await open(theme);
    assert.equal((await live(page)).errors, 0, "no error text before anything is wrong");
    assert.equal(await page.getAttribute("#su-name", "aria-describedby"), "su-name-note");
    await page.click('#signup button[type="submit"]');
    let s = await live(page);
    assert.equal(s.errors, 2); assert.deepEqual(s.alerts.sort(), ["Choose an option for Area.", "Project name is required."]);
    // linked: aria-invalid and aria-describedby name the error, and the note stays in the description
    assert.equal(await page.getAttribute("#su-name", "aria-invalid"), "true");
    assert.equal(await page.getAttribute("#su-name", "aria-describedby"), "su-name-note su-name-error");
    assert.equal(await page.textContent("#su-name-error"), "Project name is required.");
    assert.match(await page.getAttribute("#signup fieldset", "aria-describedby"), /error/);
    // focus goes to the first invalid control
    assert.equal((await where(page)).tag, "INPUT"); assert.equal((await where(page)).label, "su-name");
    // fixing the value removes the error and the link at once
    await page.fill("#su-name", "Harbor View");
    assert.equal(await page.locator("#su-name-error").count(), 0);
    assert.equal(await page.getAttribute("#su-name", "aria-invalid"), null);
    assert.equal(await page.getAttribute("#su-name", "aria-describedby"), "su-name-note");
    await page.click('.fh-choice__face:text-is("Estate")');
    s = await live(page); assert.equal(s.errors, 0); assert.equal(await page.getAttribute("#signup fieldset", "aria-describedby"), null);
    // a valid form submits (the specimen form has no action, so stop the navigation and listen for the event)
    const ok = await page.evaluate(() => new Promise((r) => { const f = document.querySelector("#signup"); f.addEventListener("fh:form-valid", () => r(true)); f.addEventListener("submit", (e) => e.preventDefault()); f.requestSubmit(); }));
    assert.equal(ok, true);
    assert.deepEqual(errors, []);
  });

  test(`tags are announced and focus moves after a removal, ${theme}`, { skip }, async () => {
    const { page, errors } = await open(theme);
    await page.focus("#signup .fh-tag-field__input");
    await page.keyboard.type("billing"); await page.keyboard.press("Enter"); // duplicate
    assert.equal(await tagStatus(page), "billing is already added");
    await page.keyboard.type("ops"); await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector("#signup .fh-tag-field__status").textContent.startsWith("ops added"));
    assert.equal(await page.textContent("#signup .fh-tag-field__status"), "ops added, 3 tags");
    assert.equal(await page.locator("#signup .fh-tag-field__list .fh-chip").count(), 3);
    assert.equal((await where(page)).tag, "INPUT", "focus stays on the add input after adding");
    // keyboard remove: Tab back to the first chip's remove button, press Enter
    await page.focus('#signup [aria-label="Remove billing"]'); await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector("#signup .fh-tag-field__status").textContent.startsWith("billing removed"));
    assert.equal(await page.textContent("#signup .fh-tag-field__status"), "billing removed, 2 tags left");
    assert.deepEqual(await where(page), { tag: "BUTTON", label: "Remove design" }, "focus moves to the next chip");
    await page.keyboard.press("Enter"); // remove design; next is ops
    assert.deepEqual(await where(page), { tag: "BUTTON", label: "Remove ops" });
    await page.keyboard.press("Space"); // last chip: focus goes to the add input
    assert.equal((await where(page)).tag, "INPUT");
    await saysEventually(page, "#signup .fh-tag-field__status", "ops removed, 0 tags left");
    // the status region is in the page, polite, and empty text never shows to a sighted user
    assert.equal(await page.getAttribute("#signup .fh-tag-field__status", "role"), "status");
    assert.deepEqual(errors, []);
  });

  test(`filter rows are announced, renumbered, and focus moves after a removal, ${theme}`, { skip }, async () => {
    const { page, errors } = await open(theme);
    const status = () => page.textContent("#signup .fh-filter-row__status");
    await page.click("[data-fh-add-row]");
    await page.waitForFunction(() => document.querySelector("#signup .fh-filter-row__status").textContent.startsWith("Filter 2 added"));
    assert.equal(await status(), "Filter 2 added, 2 filters");
    assert.deepEqual(await where(page), { tag: "SELECT", label: "Field" }, "focus goes to the new row");
    assert.equal(await page.inputValue('#signup .fh-filter-row:nth-of-type(2) input'), "", "the new row starts empty");
    await page.click('[aria-label="Remove filter 1"]');
    await page.waitForFunction(() => document.querySelector("#signup .fh-filter-row__status").textContent.startsWith("Filter 1 removed"));
    assert.equal(await status(), "Filter 1 removed, 1 filter left");
    assert.equal(await page.locator("#signup .fh-filter-row").count(), 1);
    assert.equal(await page.getAttribute("#signup .fh-filter-row", "aria-label"), "Filter 1", "rows are renumbered");
    assert.deepEqual(await where(page), { tag: "SELECT", label: "Field" }, "focus moves to the next row");
    await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Enter"); // remove the last row
    assert.equal(await page.locator("#signup .fh-filter-row").count(), 0);
    assert.equal((await where(page)).tag, "BUTTON"); assert.equal(await page.evaluate(() => document.activeElement.hasAttribute("data-fh-add-row")), true);
    await saysEventually(page, "#signup .fh-filter-row__status", "Filter 1 removed, no filters left");
    assert.deepEqual(errors, []);
  });
}

test("the invalid example on the element specimen says what is wrong and is linked", { skip }, async () => {
  const page = await browser.newPage();
  await page.goto(`${base}/specimen/element.html`);
  const r = await page.evaluate(() => { const c = document.querySelector("#bad"), ids = c.getAttribute("aria-describedby").split(" "); const e = document.getElementById("bad-error");
    return { invalid: c.getAttribute("aria-invalid"), ids, text: e.textContent, role: e.getAttribute("role"), visible: e.getClientRects().length > 0, note: document.getElementById("bad-note").textContent }; });
  assert.equal(r.invalid, "true"); assert.deepEqual(r.ids, ["bad-note", "bad-error"]);
  assert.equal(r.text, "Enter an owner"); assert.equal(r.role, "alert"); assert.equal(r.visible, true);
  // every error paragraph on every specimen is named by some control (no orphan error text)
  for (const name of ["element", "group", "forms"]) {
    await page.goto(`${base}/specimen/${name}.html`);
    const orphans = await page.evaluate(() => [...document.querySelectorAll(".fh-error")].filter((e) => !document.querySelector(`[aria-describedby~="${e.id}"]`)).map((e) => e.id || e.textContent));
    assert.deepEqual(orphans, [], `${name}: error text not linked to a control`);
  }
});
