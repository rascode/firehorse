// unit-page — the live controls of a unit page's Levers and tokens section (ST3, idea #227; markup from
// scripts/unit-page.mjs). Each control drives the section's preview host with the library's own hooks, never CSS of
// the page's own:
//   data-up-attr   a chip that sets a data-fh-* attribute (size, density, radius, type) on the host;
//   data-up-var    a colour or range input that sets the lever's CSS variable on the host (with data-up-unit).
// A colour input starts at the value the host resolves for its variable, so the first change is the only change.
(function () {
  const sections = [...document.querySelectorAll("[data-up-section='levers']")];
  if (!sections.length) return;

  const hex = (css) => {
    const probe = document.createElement("i");
    probe.style.color = css;
    document.body.appendChild(probe);
    const m = getComputedStyle(probe).color.match(/[\d.]+/g) ?? [];
    probe.remove();
    return m.length >= 3 ? "#" + m.slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, "0")).join("") : "#888888";
  };

  for (const sec of sections) {
    const host = sec.querySelector("[data-up-host]");
    if (!host) continue;
    for (const input of sec.querySelectorAll("[data-up-var]")) {
      const name = input.dataset.upVar;
      const now = getComputedStyle(host).getPropertyValue(name).trim();
      if (input.type === "color") input.value = hex(now || "currentColor");
      else if (input.type === "range" && now) { const n = parseFloat(now); if (!Number.isNaN(n)) input.value = String(n); }
      input.addEventListener("input", () => host.style.setProperty(name, input.value + (input.type === "range" ? input.dataset.upUnit ?? "" : "")));
    }
    sec.addEventListener("click", (e) => {
      const b = e.target.closest("[data-up-attr]");
      if (!b) return;
      for (const o of sec.querySelectorAll(`[data-up-attr="${b.dataset.upAttr}"]`)) o.setAttribute("aria-pressed", String(o === b));
      host.setAttribute(b.dataset.upAttr, b.dataset.upValue);
    });
  }
})();
