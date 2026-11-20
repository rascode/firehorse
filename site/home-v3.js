// Home page V3 (/home/v3/): the scheme toggle and the theme colour picker in the logo's underscore.
// Both go through the site's own mechanisms, so the choice is remembered site-wide:
//   scheme → the (hidden) header scheme radios that site.js stores as "fh-scheme";
//   colour → --site-pick and data-site-root on <html>, stored as "fh-root" (as the header's root picker).
const html = document.documentElement;
const root = document.querySelector(".hv3");
if (root) {
  // Scheme: Light / Dark, the Mode toggle (SEG-2.2).
  const btns = [...root.querySelectorAll("[data-hv3-scheme]")];
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const current = () => {
    const v = document.querySelector('input[name="scheme"]:checked')?.value || "auto";
    return v === "auto" ? (mq.matches ? "dark" : "light") : v;
  };
  const sync = () => btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.hv3Scheme === current())));
  btns.forEach((b) => b.addEventListener("click", () => {
    const r = document.querySelector(`input[name="scheme"][value="${b.dataset.hv3Scheme}"]`);
    if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
    else html.style.colorScheme = b.dataset.hv3Scheme;
    sync();
  }));
  mq.addEventListener?.("change", sync);
  sync();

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
