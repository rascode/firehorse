/**
 * Firehorse's probe for the RIIG check kind layout_probe: the rules a stylesheet alone cannot prove, measured in a real
 * browser (Playwright's Chromium) on every family's specimen with Firehorse's built CSS.
 *
 *   gap_within_inset   1.1  a container's gap is no larger than its own inset (padding), per axis
 *   measure            2.2  a paragraph of at least min_chars characters runs at most max_chars characters per line
 *   reflow             2.3  at 320px wide with WCAG text spacing, nothing scrolls sideways and no text is clipped
 *   pointer_anchor     4.3  a control that opens (aria-expanded, aria-haspopup) stays where it was clicked
 *
 * measureLayout() takes plain HTML and CSS, so the tests can plant a break and see it caught. One browser serves every
 * aspect of a run. Specimens are static markup (no Firehorse script runs), so pointer_anchor opens what HTML opens by
 * itself: details, popovers and controls whose markup already changes on click. A run that cannot start a browser reports that as a finding (a probe never passes what it could not run).
 */
import { chromium } from "playwright";

const TEXT_SPACING = "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}";

/** Runs inside the page: the findings for one aspect on the current document. */
function inPage({ aspect, settings }) {
  const out = [];
  const name = (el) => `<${el.tagName.toLowerCase()}${el.classList[0] ? `.${el.classList[0]}` : ""}>`;
  const px = (v) => parseFloat(v) || 0;
  const all = [...document.body.querySelectorAll("*")];
  if (aspect === "gap_within_inset") {
    for (const el of all) {
      const s = getComputedStyle(el);
      if (!/flex|grid/.test(s.display)) continue;
      const rowGap = px(s.rowGap), colGap = px(s.columnGap);
      const block = Math.min(px(s.paddingTop), px(s.paddingBottom)), inline = Math.min(px(s.paddingLeft), px(s.paddingRight));
      if (block > 0 && rowGap > block + 0.5 && el.children.length > 1) out.push(`${name(el)} gap ${rowGap}px is larger than its inset ${block}px (block)`);
      else if (inline > 0 && colGap > inline + 0.5 && el.children.length > 1) out.push(`${name(el)} gap ${colGap}px is larger than its inset ${inline}px (inline)`);
    }
  }
  if (aspect === "measure") {
    const min = settings.min_chars ?? 160, max = settings.max_chars ?? 90;
    const ctx = document.createElement("canvas").getContext("2d");
    for (const el of all.filter((e) => /^(P|LI|DD|BLOCKQUOTE|FIGCAPTION)$/.test(e.tagName))) {
      const text = el.textContent.replace(/\s+/g, " ").trim();
      if (text.length < min || !el.clientWidth) continue;
      const s = getComputedStyle(el);
      ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const per = ctx.measureText(text).width / text.length;
      const width = el.clientWidth - px(s.paddingLeft) - px(s.paddingRight);
      const chars = Math.round(width / per);
      if (chars > max) out.push(`${name(el)} runs about ${chars} characters per line (at most ${max})`);
    }
  }
  if (aspect === "reflow") {
    const root = document.scrollingElement;
    if (root.scrollWidth > root.clientWidth + 1) out.push(`the page scrolls sideways at ${root.clientWidth}px (content is ${root.scrollWidth}px wide)`);
    for (const el of all) {
      const s = getComputedStyle(el);
      if (!/hidden|clip/.test(s.overflowX + s.overflowY) || s.textOverflow === "ellipsis" || !el.textContent.trim()) continue;
      if (el.getAttribute("aria-hidden") === "true" || el.closest("[aria-hidden='true'],.fh-sr-only,.sr-only")) continue;
      if (el.clientWidth < 2 || el.clientHeight < 2) continue;
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) out.push(`${name(el)} clips its text at 320px with text spacing`);
    }
  }
  return out;
}

/**
 * @param {{ pages: { path: string, html: string }[], css: string, aspects: { aspect: string, settings?: object }[] }} input
 * @returns {Promise<Record<string, { location: string, message: string }[]>>} findings per aspect
 */
export async function measureLayout({ pages, css, aspects }) {
  const result = Object.fromEntries(aspects.map((a) => [a.aspect, []]));
  let browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    for (const a of aspects) result[a.aspect].push({ location: "(browser)", message: `the layout probe could not start a browser: ${String(e.message ?? e).split("\n")[0]}` });
    return result;
  }
  try {
    const page = await browser.newPage();
    await page.route("**/*", (route) => route.abort());
    for (const a of aspects) {
      const narrow = a.aspect === "reflow";
      await page.setViewportSize(narrow ? { width: 320, height: 640 } : { width: 1440, height: 900 });
      await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style>${narrow ? `<style>${TEXT_SPACING}</style>` : ""}</head><body></body></html>`);
      for (const p of pages) {
        await page.evaluate((html) => new Promise((done) => { document.body.innerHTML = html; requestAnimationFrame(() => requestAnimationFrame(done)); }), p.html);
        if (a.aspect === "pointer_anchor") {
          const controls = page.locator("[aria-expanded],[aria-haspopup]:not([aria-haspopup='false']),summary,[popovertarget]");
          const n = await controls.count();
          for (let i = 0; i < n; i++) {
            const control = controls.nth(i);
            if (!(await control.isVisible())) continue;
            const where = () => control.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY }; });
            await control.scrollIntoViewIfNeeded().catch(() => {});
            const before = await where();
            await control.click({ timeout: 2000 }).catch(() => {});
            await page.waitForTimeout(Number(a.settings?.settle_ms ?? 300));
            const after = await where();
            const label = await control.evaluate((el) => `<${el.tagName.toLowerCase()}${el.classList[0] ? `.${el.classList[0]}` : ""}>`);
            if (before && after && (Math.abs(before.x - after.x) > 1 || Math.abs(before.y - after.y) > 1)) {
              result.pointer_anchor.push({ location: p.path, message: `${label} moved ${Math.round(after.x - before.x)}px, ${Math.round(after.y - before.y)}px when it opened` });
            }
            await page.keyboard.press("Escape");
          }
          continue;
        }
        for (const message of await page.evaluate(inPage, { aspect: a.aspect, settings: a.settings ?? {} })) result[a.aspect].push({ location: p.path, message });
      }
    }
  } finally {
    await browser.close();
  }
  return result;
}
