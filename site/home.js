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
  (document.fonts?.ready ?? Promise.resolve()).then(() => fit(words[0]));
  setInterval(() => {
    const cur = words[i], next = words[(i = (i + 1) % words.length)];
    words.forEach((w) => w.removeAttribute("data-off"));
    cur.removeAttribute("data-on"); cur.setAttribute("data-off", "");
    next.setAttribute("data-on", "");
    fit(next);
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
