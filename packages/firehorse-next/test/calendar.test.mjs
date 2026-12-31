// Opens the component specimen in a real browser (served over http, because the script is an ES module)
// and uses the calendar and date picker the way a person would: mouse, keyboard only and a phone screen, in dark and light.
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
const open = async (theme, viewport = { width: 900, height: 900 }) => {
  const page = await browser.newPage({ colorScheme: theme, viewport });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${base}/specimen/component.html`);
  await page.evaluate((t) => document.documentElement.setAttribute("data-fh-theme", t), theme);
  await page.waitForSelector("#dp-single[data-ready]");
  // the theme just changed: measure colors only once their fade has ended
  await page.evaluate(async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); await Promise.allSettled(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished)); });
  return { page, errors };
};
const active = (page) => page.evaluate(() => ({ tag: document.activeElement.tagName, cls: document.activeElement.className, label: document.activeElement.getAttribute("aria-label"), id: document.activeElement.id }));

for (const theme of ["dark", "light"]) {
  test(`calendar and date picker are named, big enough and readable, ${theme}`, { skip }, async () => {
    const { page, errors } = await open(theme);
    const measure = (scope) => page.evaluate((scope) => {
      const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); const [r, g, b, a = 1] = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
      const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const L = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const bgOf = (el) => { for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c.a > 0.99) return c; } return parse("rgb(0,0,0)"); };
      const out = { unnamed: [], noLabel: [], small: [], lowText: [] };
      const $ = (q) => [...document.querySelectorAll(q)].filter((e) => scope === "all" ? e.getClientRects().length : e.closest(scope));
      $("button").forEach((b) => { if (!(b.getAttribute("aria-label") || b.textContent).trim()) out.unnamed.push(b.className); });
      $("input,select").forEach((i) => { if (!i.labels?.length && !i.getAttribute("aria-label")) out.noLabel.push(i.id || i.className); });
      $(".fh-calendar button, .fh-calendar select, .fh-datepicker__trigger").forEach((t) => { const q = t.getBoundingClientRect(); if (q.width < 24 || q.height < 24) out.small.push(t.className + " " + Math.round(q.width) + "x" + Math.round(q.height)); });
      $(".fh-calendar__day:not([aria-disabled]), .fh-calendar__grid th, .fh-calendar__select, .fh-calendar__status, .fh-field__label").forEach((el) => {
        if (!el.textContent.trim() && el.className !== "fh-calendar__status") return;
        const q = ratio(parse(getComputedStyle(el).color), bgOf(el)); if (q < 4.5) out.lowText.push(el.className + " " + q.toFixed(2));
      });
      return out;
    }, scope);
    const none = { unnamed: [], noLabel: [], small: [], lowText: [] };
    assert.deepEqual(await measure("all"), none);
    for (const id of ["dp-single", "dp-time", "dp-range"]) {
      await page.click(`#${id} .fh-datepicker__trigger`); await page.waitForSelector(`#${id} .fh-datepicker__panel:popover-open`);
      assert.deepEqual(await measure(`#${id} .fh-datepicker__panel`), none, id);
      await page.keyboard.press("Escape");
    }
    assert.deepEqual(errors, []);
    await page.close();
  });

  test(`keyboard only: open, move, pick, close, focus returns, ${theme}`, { skip }, async () => {
    const { page } = await open(theme);
    await page.focus("#dp-single .fh-datepicker__trigger");
    await page.keyboard.press("Enter");
    await page.waitForSelector('#dp-single .fh-datepicker__trigger[aria-expanded="true"]');
    assert.match((await active(page)).label, /December 10, 2026/);
    await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowDown");
    assert.match((await active(page)).label, /December 18, 2026/);
    await page.keyboard.press("PageDown");
    assert.match((await active(page)).label, /January 18, 2027/);
    await page.keyboard.press("Home");
    assert.match((await active(page)).label, /January 17, 2027/); // week starts on Sunday in en-US
    await page.keyboard.press("Enter");
    assert.equal(await page.inputValue("#due"), "2027-01-17");
    await page.waitForSelector('#dp-single .fh-datepicker__trigger[aria-expanded="false"]');
    assert.equal((await active(page)).label, "Choose due date");
    // Escape closes and returns focus to the button
    await page.keyboard.press("Enter"); await page.waitForSelector('#dp-single .fh-datepicker__trigger[aria-expanded="true"]'); await page.keyboard.press("Escape");
    await page.waitForSelector('#dp-single .fh-datepicker__trigger[aria-expanded="false"]');
    assert.equal((await active(page)).label, "Choose due date");
    // only one day is in the tab order
    assert.equal(await page.locator("#cal-single .fh-calendar__day[tabindex='0']").count(), 1);
    await page.close();
  });

  test(`range and unavailable days, ${theme}`, { skip }, async () => {
    const { page } = await open(theme);
    const d = (id, n) => page.locator(`#${id} .fh-calendar__day[data-date="${n}"]`);
    await d("cal-range", "2026-12-20").click(); await d("cal-range", "2026-12-23").click();
    assert.equal(await page.locator("#cal-range td[aria-selected='true']").count(), 4);
    assert.match(await page.textContent("#cal-range .fh-calendar__status"), /December 20, 2026 to December 23, 2026 selected/);
    // an unavailable day announces itself and does not select
    await d("cal-single", "2026-12-25").click({ force: true });
    assert.match(await page.textContent("#cal-single .fh-calendar__status"), /not available/);
    assert.equal(await page.locator("#cal-single td[aria-selected='true']").count(), 1);
    assert.equal(await d("cal-single", "2026-12-25").getAttribute("aria-disabled"), "true");
    // month and year jumps
    await page.selectOption("#cal-single [data-part='month']", "5"); await page.selectOption("#cal-single [data-part='year']", "2027");
    assert.equal(await page.textContent("#cal-single caption"), "June 2027");
    // range picker fills both native inputs and closes
    await page.click("#dp-range .fh-datepicker__trigger");
    await page.locator("#dp-range .fh-calendar__day:not([data-outside])").nth(4).click();
    await page.locator("#dp-range .fh-calendar__day:not([data-outside])").nth(8).click();
    const [a, b] = [await page.inputValue("#from"), await page.inputValue("#to")];
    assert.ok(a && b && a < b, `${a} ${b}`);
    // date and time writes one datetime-local value
    await page.click("#dp-time .fh-datepicker__trigger"); await page.locator("#dp-time .fh-calendar__day:not([data-outside])").nth(3).click();
    assert.match(await page.inputValue("#kick"), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    await page.close();
  });
}

test("a phone screen: the picker stays inside the window and scrolls", { skip }, async () => {
  const { page } = await open("dark", { width: 360, height: 640 });
  await page.click("#dp-range .fh-datepicker__trigger"); await page.waitForTimeout(150);
  const box = await page.locator("#dp-range .fh-datepicker__panel").boundingBox();
  assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 360 && box.y + box.height <= 640, JSON.stringify(box));
  await page.close();
});

for (const theme of ["dark", "light"]) {
  for (const [name, viewport, zoom] of [["320 px", { width: 320, height: 640 }, 1], ["200% zoom (160 CSS px)", { width: 160, height: 640 }, 1]]) {
    test(`calendar never scrolls sideways at ${name}, ${theme}`, { skip }, async () => {
      const { page } = await open(theme, viewport);
      const out = await page.evaluate(() => {
        const w = document.documentElement.clientWidth, bad = [];
        document.querySelectorAll("#cal-single, #cal-range").forEach((c) => { const r = c.getBoundingClientRect(); if (r.right > w + 0.5 || c.scrollWidth > c.clientWidth + 0.5) bad.push(c.id + " " + Math.round(r.width) + " in " + w); });
        return { bad, scroll: document.documentElement.scrollWidth - w };
      });
      assert.deepEqual(out.bad, []);
      assert.ok(out.scroll <= 0, "page scrolls sideways by " + out.scroll);
      const cell = await page.evaluate(() => document.querySelector("#cal-single .fh-calendar__day").getBoundingClientRect().width);
      // Seven columns cannot each reach 24 px in 160 CSS px, so the floor there is 14 px; the grid still never scrolls sideways.
      assert.ok(cell >= (viewport.width < 200 ? 14 : 24), "day cell " + cell);
      await page.close();
    });
  }
  test(`Tab out of the open date picker closes the panel, ${theme}`, { skip }, async () => {
    const { page } = await open(theme);
    await page.click("#dp-single .fh-datepicker__trigger"); await page.waitForTimeout(150);
    await page.keyboard.press("Tab");
    await page.waitForFunction(() => !document.querySelector("#dp-single .fh-datepicker__panel").matches(":popover-open"), null, { timeout: 2000 });
    await page.close();
  });
}

test("reduced motion removes the day transition", { skip }, async () => {
  const { page } = await open("dark"); await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--fh-duration-fast").trim()), "0ms");
  await page.close();
});
