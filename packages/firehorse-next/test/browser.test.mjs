// Opens the specimen in a real browser, in dark and light, and checks what a person would feel:
// every control has a name, is big enough, shows a focus ring, and its text and edges have enough contrast.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { /* no playwright here */ }
const url = (name, theme) => "file://" + join(dirname(fileURLToPath(import.meta.url)), "..", "specimen", name) + `?t=${theme}`;

const inPage = () => {
  const dot = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  // a mixed color comes back as oklab(), so let the browser paint it and read the pixel
  const paint = (c) => { dot.clearRect(0, 0, 1, 1); dot.fillStyle = c; dot.fillRect(0, 0, 1, 1); const [r, g, b, a] = dot.getImageData(0, 0, 1, 1).data; return { r, g, b, a: a / 255 }; };
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return paint(c); const [r, g, b, a = 1] = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const L = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const bgOf = (el) => { for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0.99) return c; } return parse(getComputedStyle(document.body).backgroundColor); };
  const out = { unnamed: [], small: [], lowText: [], lowEdge: [], noLabel: [], noLegend: [] };
  document.querySelectorAll("fieldset").forEach((f) => { const l = f.querySelector(":scope > legend"); if (!l || !l.textContent.trim()) out.noLegend.push(f.className); });
  const name = (el) => (el.getAttribute("aria-label") || el.textContent || "").trim();
  document.querySelectorAll("button").forEach((b) => { if (!name(b)) out.unnamed.push(b.outerHTML.slice(0, 60)); });
  document.querySelectorAll("input,select,textarea").forEach((i) => { if ((!i.labels || !i.labels.length) && !(i.getAttribute("aria-label") || "").trim() && !i.getAttribute("aria-labelledby")) out.noLabel.push(i.outerHTML.slice(0, 60)); });
  const targets = document.querySelectorAll("button, input:not([type=radio]):not([type=checkbox]):not(.fh-tag-field__input), select, textarea, .fh-choice__face, .fh-tag-field__add");
  targets.forEach((t) => { if (!t.checkVisibility()) return; const r = t.getBoundingClientRect(); if (r.width < 24 || r.height < 24) out.small.push(t.className + " " + Math.round(r.width) + "x" + Math.round(r.height)); });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement; if (!n.textContent.trim() || el.closest("[disabled], style, script, .fh-sr-only")) continue;
    // words on a picture sit on its dark fade, which a background color cannot tell us
    if (el.closest(".fh-photo, .fh-gallery") && !el.closest(".fh-gallery__add")) continue;
    const fg = parse(getComputedStyle(el).color); const r = ratio(fg, bgOf(el));
    const big = parseFloat(getComputedStyle(el).fontSize) >= 24;
    if (r < (big ? 3 : 4.5)) out.lowText.push(el.className + " " + r.toFixed(2));
  }
  document.querySelectorAll(".fh-input, .fh-choice__face").forEach((e) => { const c = parse(getComputedStyle(e).borderTopColor); if (c && c.a > 0.5) { const r = ratio(c, bgOf(e.parentElement)); if (r < 3) out.lowEdge.push(e.className + " " + r.toFixed(2)); } });
  return out;
};

for (const [specimen, theme] of ["element", "group", "shell", "proof", "forms", "structure", "proof-goal", "new-project", "page-landing", "proof-dataset", "proof-cells", "proof-invoice", "proof-editor", "client-page", "today-page", "record-page", "record-edit", "list-page", "list-cards", "list-lanes", "list-timeline", "workspace-page", "focus-page", "focus-first", "website-parts", "opening-page", "asking-page", "site-page", "reading-page", "agents-page", "today-page-rascode"].flatMap((s) => ["dark", "light"].map((t) => [s, t]))) {
  test(`${specimen} specimen in a real browser, ${theme} theme`, { skip: !chromium && "playwright is not installed" }, async () => {
    const browser = await chromium.launch(); 
    try {
      const page = await browser.newPage({ colorScheme: theme });
      await page.goto(url(`${specimen}.html`, theme));
      await page.evaluate((t) => document.documentElement.setAttribute("data-fh-theme", t), theme);
      await page.waitForTimeout(250); // let color transitions from the theme switch finish before measuring
      const picker = page.locator(".fh-profile-picker__button");
      if (await picker.count()) { await picker.click(); assert.equal(await picker.getAttribute("aria-expanded"), "true"); }
      await page.setViewportSize({ width: 320, height: 800 });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(wide <= 0, `scrolls sideways at 320px by ${wide}px`);
      await page.setViewportSize({ width: 1280, height: 800 });
      const r = await page.evaluate(inPage);
      assert.deepEqual(r, { unnamed: [], small: [], lowText: [], lowEdge: [], noLabel: [], noLegend: [] });
      // every focusable thing shows a ring when reached by keyboard
      const count = await page.evaluate(() => document.querySelectorAll("button:not(:disabled), input, select, textarea").length);
      const missing = [];
      for (let i = 0; i < count + 2; i++) {
        await page.keyboard.press("Tab");
        const ring = await page.evaluate(() => {
          const a = document.activeElement; if (!a || a === document.body) return null;
          // a radio button or a checkbox may show the ring on the part it draws: its neighbor, its label or its row
          const drawn = a.matches("input[type=radio],input[type=checkbox]") ? [a.nextElementSibling, a.closest("label"), a.closest("li"), a].filter(Boolean) : [a];
          const t = drawn.find((e) => getComputedStyle(e).outlineStyle === "solid") ?? drawn[0];
          const s = getComputedStyle(t); return { el: a.tagName + (a.id ? "#" + a.id : ""), style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
        });
        if (ring && !(ring.style === "solid" && ring.width >= 2)) missing.push(ring.el);
      }
      assert.deepEqual([...new Set(missing)], []);
      // reduced motion switches every duration to zero
      await page.emulateMedia({ reducedMotion: "reduce" });
      const d = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--fh-duration-base").trim());
      assert.equal(d, "0ms");
    } finally { await browser.close(); }
  });
}
