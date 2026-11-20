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
