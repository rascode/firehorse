// Home page (/): the scheme toggle and the theme colour picker in the logo's underscore.
// Both go through the site's own mechanisms, so the choice is remembered site-wide:
//   scheme → the (hidden) header scheme radios that site.js stores as "fh-scheme";
//   colour → --site-pick and data-site-root on <html>, stored as "fh-root" (as the header's root picker).
const html = document.documentElement;
const root = document.querySelector(".hv3");
if (root) {
  // Scheme: one button cycles dark → light → auto. The label names the choice ("Theme: dark").
  // Width is fixed in CSS to the widest label, so the button's left edge stays put.
  const modeBtn = root.querySelector("[data-site-mode]");
  const modes = ["dark", "light", "auto"];
  const storedMode = () => { try { return localStorage.getItem("fh-scheme"); } catch { return null; } };
  const chosenMode = () => {
    const v = document.querySelector('input[name="scheme"]:checked')?.value || storedMode();
    return modes.includes(v) ? v : "dark";
  };
  const paintMode = (v) => {
    if (!modeBtn) return;
    modeBtn.dataset.mode = v;
    modeBtn.setAttribute("aria-label", "Theme: " + v);
  };
  const applyMode = (v) => {
    const r = document.querySelector(`input[name="scheme"][value="${v}"]`);
    if (r) {
      if (!r.checked) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
    } else html.style.colorScheme = v === "auto" ? "light dark" : v;
    try { localStorage.setItem("fh-scheme", v); } catch {}
    paintMode(v);
  };
  if (modeBtn) {
    modeBtn.addEventListener("click", () => {
      const cur = modes.includes(modeBtn.dataset.mode) ? modeBtn.dataset.mode : chosenMode();
      applyMode(modes[(modes.indexOf(cur) + 1) % modes.length]);
    });
    document.querySelectorAll('input[name="scheme"]').forEach((r) => r.addEventListener("change", () => paintMode(chosenMode())));
    paintMode(chosenMode());
  }

  // Theme colour: the underscore opens bars of the root colours; a pick re-tints the page.
  const opts = [...root.querySelectorAll(".hc-opt[data-root]")];
  let saved = null;
  try { saved = localStorage.getItem("fh-root"); } catch {}
  // With no pick of their own, this page shows the house root (#ff5a1f), not the colour of the day.
  if (!saved) html.removeAttribute("data-site-day");
  const mark = (hex) => opts.forEach((o) => o.setAttribute("aria-checked", String(o.dataset.root === (hex || "#ff5a1f"))));
  const apply = (hex) => {
    html.style.setProperty("--site-pick", hex);
    html.setAttribute("data-site-root", "");
    try { localStorage.setItem("fh-root", hex); } catch {}
    mark(hex);
  };
  opts.forEach((o) => o.addEventListener("click", () => apply(o.dataset.root)));
  mark(saved);
}

// Tagline loop (wave 6C): the last word rolls up to the next every few seconds; reduced motion keeps the first word.
const loop = document.querySelector("[data-hc-loop]");
if (loop && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const words = [...loop.querySelectorAll(".hc-loop__w")];
  let i = 0;
  const fit = () => {}; // the word in flow sizes the loop (home.css), so the full stop follows it
  words[0].setAttribute("data-on", "");
  (document.fonts?.ready ?? Promise.resolve()).then(() => { fit(words[0]); siteHomeSync(); });
  loop.addEventListener("transitionend", () => siteHomeSync());
  setInterval(() => {
    const cur = words[i], next = words[(i = (i + 1) % words.length)];
    words.forEach((w) => w.removeAttribute("data-off"));
    cur.removeAttribute("data-on"); cur.setAttribute("data-off", "");
    next.setAttribute("data-on", "");
    fit(next);
    siteHomeSync();
  }, 2600);
}

// Send to an agent (wave 6C): an etched line from the end of the wordmark (its last e) to just before the button.
const lock = document.querySelector(".hc-lock"), link = document.querySelector(".hc-link"), mark = document.querySelector(".hc-mark");
if (lock && link && mark) {
  const place = () => {
    const btn = lock.querySelector(".site-agents button, .site-agents a");
    if (!btn || innerWidth <= 760) { link.removeAttribute("style"); return; }
    const L = lock.getBoundingClientRect(), m = mark.getBoundingClientRect(), b = btn.getBoundingClientRect();
    const range = document.createRange(); range.selectNodeContents(mark.lastChild);
    const e = range.getBoundingClientRect();
    const x0 = e.right + 10, x1 = b.left - 12, y = b.top + b.height / 2;
    if (x1 - x0 < 24) { link.removeAttribute("style"); return; }
    link.style.cssText = `left:${x0 - L.left}px;top:${y - L.top}px;inline-size:${x1 - x0}px`;
  };
  (document.fonts?.ready ?? Promise.resolve()).then(() => setTimeout(place, 50));
  addEventListener("resize", place, { passive: true });
  new MutationObserver(place).observe(lock, { childList: true, subtree: true });
}

// Chapter bars (wave 6C): mark a bar stuck once it pins to the top (it sits at top:-1px, so pinned means cut by 1px).
const bars = document.querySelectorAll(".hm-bar");
if (bars.length && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute("data-stuck", e.intersectionRatio < 1 && e.boundingClientRect.top < 1)), { threshold: [1] });
  bars.forEach((b) => io.observe(b));
}

// Clone it (wave 6C): the command copies to the clipboard, and a toast says so (site.js's toaster, window.fhToast).
document.querySelectorAll("[data-cq-copy]").forEach((b) => b.addEventListener("click", async () => {
  const say = (msg, tone) => (window.fhToast ? window.fhToast(msg, tone) : null);
  const text = b.dataset.cqCopy;
  // The clipboard API needs a secure page (https); on a plain-http local site fall back to a hidden text box.
  const fallback = () => { const t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0;pointer-events:none"; document.body.append(t); t.select(); const ok = document.execCommand("copy"); t.remove(); return ok; };
  let ok = false;
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); ok = true; } else ok = fallback(); } catch { ok = fallback(); }
  say(ok ? "Copied to the clipboard: " + text : "Couldn't copy. Select the command and copy it with your keyboard.", ok ? "success" : "danger");
}));

// Hero layer (2026-11-21): the etched line from the period to the underscore, the wordmark's fade
// after one viewport, and the Send button's hit target. The button stays in the fixed layer.
// Where a clear section covers it, a click in its box opens the menu.
const siteRow = document.querySelector(".hc-row");
const siteStop = document.querySelector("[data-site-stop]");
const siteBar = document.querySelector(".hc-bar");
const siteMark = document.querySelector(".hc-mark");
const siteJoin = document.querySelector(".site-join");
const siteLine = siteJoin?.querySelector("line");
const siteReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let siteDrawn = false;
let siteDrawing = false;
let siteTick = false;

const siteOff = (r) => r.width < 0.5 || r.height < 0.5 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth;

// The span's box is the line. The range box is the period glyph, which is what the line has to meet.
function siteGlyphRect(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const rect = range.getBoundingClientRect();
  return rect.width >= 0.5 && rect.height >= 0.5 ? rect : el.getBoundingClientRect();
}

function sitePlaceJoin() {
  if (!siteJoin || !siteLine || !siteStop || !siteBar || !siteRow) return;
  const a = siteGlyphRect(siteStop);
  const b = siteBar.getBoundingClientRect();
  if (siteOff(a) || siteOff(b)) {
    siteJoin.toggleAttribute("hidden", true);
    siteDrawn = false;
    siteDrawing = false;
    return;
  }
  const host = siteRow.getBoundingClientRect();
  const x1 = a.right - host.left;
  const y1 = a.top + a.height / 2 - host.top;
  const x2 = b.left - host.left;
  const y2 = b.top + b.height / 2 - host.top;
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1) { siteJoin.toggleAttribute("hidden", true); return; }
  const pad = 2;
  const left = Math.min(x1, x2) - pad;
  const top = Math.min(y1, y2) - pad;
  siteJoin.toggleAttribute("hidden", false);
  siteJoin.style.left = left + "px";
  siteJoin.style.top = top + "px";
  siteJoin.style.inlineSize = (Math.abs(x2 - x1) + pad * 2) + "px";
  siteJoin.style.blockSize = (Math.max(Math.abs(y2 - y1), 1) + pad * 2) + "px";
  siteLine.setAttribute("x1", (x1 - left).toFixed(2));
  siteLine.setAttribute("y1", (y1 - top).toFixed(2));
  siteLine.setAttribute("x2", (x2 - left).toFixed(2));
  siteLine.setAttribute("y2", (y2 - top).toFixed(2));
  if (siteReduce) {
    siteLine.style.strokeDasharray = "none";
    siteLine.style.strokeDashoffset = "0";
    return;
  }
  if (!siteDrawn) {
    siteDrawing = true;
    siteLine.style.transition = "none";
    siteLine.style.strokeDasharray = len.toFixed(2) + " " + len.toFixed(2);
    siteLine.style.strokeDashoffset = len.toFixed(2);
    requestAnimationFrame(() => {
      siteLine.style.transition = "";
      siteLine.style.strokeDashoffset = "0";
    });
    siteDrawn = true;
    return;
  }
  if (!siteDrawing) {
    siteLine.style.strokeDasharray = "none";
    siteLine.style.strokeDashoffset = "0";
  }
}

if (siteLine) siteLine.addEventListener("transitionend", (e) => {
  if (e.propertyName !== "stroke-dashoffset" || siteReduce) return;
  siteDrawing = false;
  siteLine.style.strokeDasharray = "none";
  siteLine.style.strokeDashoffset = "0";
});

function siteAgentButton() {
  return document.querySelector(".hc-lock .site-agents button, .hc .site-agents button");
}

// A section is clear when it is marked, or when the point sits in its transparent chapter gap.
function siteClear(section, y) {
  if (!section) return false;
  if (section.hasAttribute("data-site-reveal")) return true;
  const cs = getComputedStyle(section);
  const box = section.getBoundingClientRect();
  const band = parseFloat(cs.borderTopWidth) || 0;
  if (band > 0 && y >= box.top && y < box.top + band) {
    const c = cs.borderTopColor;
    if (c === "transparent" || c === "rgba(0, 0, 0, 0)") return true;
  }
  return false;
}

function sitePlaceAgent() {
  const btn = siteAgentButton();
  if (!btn) return;
  const r = btn.getBoundingClientRect();
  if (r.width < 1 || r.height < 1) return;
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const stack = document.elementsFromPoint(x, y);
  let section = null;
  for (const el of stack) {
    if (!(el instanceof Element) || el.closest(".site-agents")) continue;
    section = el.closest("section");
    if (section) break;
  }
  const show = siteClear(section, y);
  btn.dataset.siteHit = show ? "on" : "off";
  if (show) {
    btn.style.pointerEvents = "auto";
    btn.removeAttribute("tabindex");
    btn.removeAttribute("aria-hidden");
  } else {
    btn.style.pointerEvents = "none";
    btn.setAttribute("tabindex", "-1");
    btn.setAttribute("aria-hidden", "true");
  }
}

function siteHomeSync() {
  siteTick = false;
  sitePlaceJoin();
  if (siteMark) siteMark.toggleAttribute("data-site-dim", scrollY > innerHeight);
  sitePlaceAgent();
}

function siteHomeSchedule() {
  if (siteTick) return;
  siteTick = true;
  requestAnimationFrame(siteHomeSync);
}

addEventListener("scroll", siteHomeSchedule, { passive: true });
addEventListener("resize", siteHomeSchedule, { passive: true });

// The button is painted under the page. A real click on a clear section, inside the button's box, opens the menu.
document.addEventListener("click", (e) => {
  const btn = siteAgentButton();
  if (!btn || btn.dataset.siteHit !== "on") return;
  if (e.target === btn || btn.contains(e.target)) return;
  const r = btn.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
  const pop = document.getElementById(btn.getAttribute("popovertarget") || "");
  if (!pop || typeof pop.showPopover !== "function") return;
  e.preventDefault();
  e.stopPropagation();
  if (pop.matches(":popover-open")) pop.hidePopover();
  else pop.showPopover();
}, true);

const siteLock = document.querySelector(".hc-lock");
if (siteLock) new MutationObserver(() => siteHomeSchedule()).observe(siteLock, { childList: true, subtree: true });
(document.fonts?.ready ?? Promise.resolve()).then(() => siteHomeSchedule());
siteHomeSchedule();
