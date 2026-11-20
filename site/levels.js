// Firehorse level landings: the Light / Dark Mode toggle (SEG-2.2), the family filter, search and the preview size.
// The scheme goes through the site's own (hidden) header scheme radios, so the choice is remembered site-wide,
// as on Home V3. Without this script the page still reads: every family shows, in the visitor's own scheme.
const html = document.documentElement;
const root = document.querySelector(".lv");
if (root) {
  const btns = [...root.querySelectorAll("[data-lv-scheme]")];
  const name = root.querySelector("[data-lv-scheme-name]");
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const current = () => {
    const v = document.querySelector('input[name="scheme"]:checked')?.value || html.style.colorScheme || "auto";
    return v === "auto" || v === "" ? (mq.matches ? "dark" : "light") : v;
  };
  const sync = () => {
    const c = current();
    btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lvScheme === c)));
    if (name) name.textContent = `${c === "dark" ? "Dark" : "Light"} scheme`;
  };
  btns.forEach((b) => b.addEventListener("click", () => {
    const r = document.querySelector(`input[name="scheme"][value="${b.dataset.lvScheme}"]`);
    if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
    else html.style.colorScheme = b.dataset.lvScheme;
    sync();
  }));
  mq.addEventListener?.("change", sync);
  sync();

  // Filter and search: a tile shows when it is in the chosen group and its name, ID or slug holds the query.
  const tiles = [...root.querySelectorAll("[data-lv-grid] > [data-lv-group]")];
  const groups = [...root.querySelectorAll("[data-lv-filter] [data-lv-group]")];
  const search = root.querySelector("[data-lv-search]");
  const empty = root.querySelector("[data-lv-empty]");
  let group = "";
  const apply = () => {
    const q = (search?.value || "").trim().toLowerCase();
    let shown = 0;
    tiles.forEach((t) => {
      const on = (!group || t.dataset.lvGroup === group) && (!q || t.dataset.lvName.includes(q));
      t.hidden = !on;
      if (on) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  };
  groups.forEach((b) => b.addEventListener("click", () => {
    group = b.dataset.lvGroup;
    groups.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    apply();
  }));
  search?.addEventListener("input", apply);

  // Preview size (Parts): every stage takes the size picked, XS to XL; none picked keeps each stage's own.
  const sizes = [...root.querySelectorAll("[data-lv-size] [data-lv-size]")];
  const stages = tiles.map((t) => t.querySelector(".sx-stage"));
  stages.forEach((s) => { s.dataset.lvOwn = s.dataset.fhSize; });
  sizes.forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    sizes.forEach((x) => x.setAttribute("aria-pressed", String(on && x === b)));
    stages.forEach((s) => { s.dataset.fhSize = on ? b.dataset.lvSize : s.dataset.lvOwn; });
  }));
}

// Send to an agent: the cards panel. Open from any [data-lv-agents-open]; a card sends (site-features.js
// handles data-agent-send) and the panel closes; Escape, the close button or a click outside the cards close it.
const agents = document.querySelector("[data-lv-agents]");
if (agents) {
  document.querySelectorAll("[data-lv-agents-open]").forEach((b) => b.addEventListener("click", () => agents.showModal()));
  agents.querySelector("[data-lv-agents-close]")?.addEventListener("click", () => agents.close());
  agents.addEventListener("click", (e) => {
    if (e.target === agents) agents.close();
    else if (e.target.closest("[data-agent-send]")) setTimeout(() => agents.close(), 50);
  });
}
