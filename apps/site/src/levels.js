// Firehorse level landings: the family filter, search and the preview size. The Light / Dark segment lives in the
// site header now (site.js, wave 6). Without this script the page still reads: every family shows.
const root = document.querySelector(".lv");
if (root) {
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
  const stages = tiles.map((t) => t.querySelector(".sx-stage")).filter(Boolean);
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
