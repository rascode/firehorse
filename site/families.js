// Family pages (/parts/buttons/ …): pick a variant in the matrix to load it into the exploded view and the markup,
// switch the markup between HTML and the agent prompt, and copy the picked markup. Without this script every part
// still reads: the first variant shows, and the matrix shows them all.
const root = document.querySelector(".lv--fam");
if (root) {
  const picks = [...root.querySelectorAll("[data-fam-pick]")];
  const shown = () => root.querySelector("[data-fam-pick][aria-pressed='true']")?.dataset.famPick;
  let format = "html";
  const sync = () => {
    const id = shown();
    root.querySelectorAll("[data-specimen-for]").forEach((el) => {
      const src = el.dataset.famCode;
      el.hidden = el.dataset.specimenFor !== id || (src && src !== format);
    });
    root.querySelectorAll("[data-fam-code]:not([data-specimen-for])").forEach((el) => { el.hidden = el.dataset.famCode !== format; });
  };
  picks.forEach((b) => b.addEventListener("click", () => {
    picks.forEach((x) => { const on = x === b; x.setAttribute("aria-pressed", String(on)); x.classList.toggle("vx-k--on", on); });
    sync();
  }));
  root.querySelectorAll("[data-fam-format]").forEach((b, _, all) => b.addEventListener("click", () => {
    format = b.dataset.famFormat;
    all.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    sync();
  }));
  root.querySelector("[data-fam-copy]")?.addEventListener("click", (e) => {
    const pre = [...root.querySelectorAll('[data-fam-code="html"]')].find((x) => !x.hidden);
    navigator.clipboard?.writeText(pre?.textContent ?? "").then(() => {
      const b = e.currentTarget; const was = b.lastChild.textContent;
      b.lastChild.textContent = "Copied"; setTimeout(() => { b.lastChild.textContent = was; }, 1400);
    }).catch(() => {});
  });
  sync();
}

// Hero edges: an orthogonal connector from each callout's node to the nearest side of the item (redrawn on pick and resize).
const drawEdges = () => document.querySelectorAll(".fam-fig:not([hidden])").forEach((fig) => {
  const svg = fig.querySelector(".fam-edges"), item = fig.querySelector(".fam-stage > *");
  if (!svg || !item) return;
  const f = fig.getBoundingClientRect(), r = item.getBoundingClientRect();
  svg.innerHTML = [...fig.querySelectorAll(".fam-pt")].map((pt) => {
    const n = pt.querySelector(".fam-pt__node").getBoundingClientRect();
    const left = pt.classList.contains("fam-pt--l");
    const x1 = (left ? n.right : n.left) - f.left, y1 = n.top + n.height / 2 - f.top;
    const x2 = (left ? r.left - 6 : r.right + 6) - f.left;
    const y2 = Math.min(Math.max(y1, r.top + r.height * 0.25), r.top + r.height * 0.75 - 0) - f.top;
    const yy = pt.classList.contains("fam-pt--row1") ? r.top + r.height * 0.3 - f.top : r.top + r.height * 0.7 - f.top;
    // UML style: out of the node, across, one turn, then into the item's side.
    const ty = Math.abs(y2 - yy) < 1 ? y2 : yy, xm = x1 + (x2 - x1) / 2;
    return `<path d="M${x1} ${y1}H${xm}V${ty}H${x2}"/>`;
  }).join("");
});
addEventListener("resize", drawEdges);
document.addEventListener("click", (e) => { if (e.target.closest("[data-fam-pick]")) requestAnimationFrame(drawEdges); });
document.fonts?.ready.then(drawEdges);
drawEdges();
