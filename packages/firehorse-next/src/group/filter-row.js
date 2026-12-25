// Firehorse filter rows. No dependencies. A container with data-fh-rows holds the rows, one button with data-fh-add-row and one
// status line. Adding or removing a row is announced, rows are renumbered so every name stays true, and after a removal focus
// goes to the next row (or the previous one, or the add button) so it never falls to the top of the page.
export class FilterRows {
  constructor(el) {
    this.el = el;
    this.addButton = el.querySelector("[data-fh-add-row]");
    this.status = el.querySelector(".fh-filter-row__status");
    if (!this.status) { this.status = document.createElement("p"); this.status.className = "fh-filter-row__status"; this.status.setAttribute("role", "status"); el.append(this.status); }
    this.template = this.rows[0].cloneNode(true);
    el.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-fh-remove-row]"); if (rm && el.contains(rm)) return this.remove(rm.closest(".fh-filter-row"));
      if (e.target.closest("[data-fh-add-row]")) this.add();
    });
    el.dataset.ready = "true"; el.fhFilterRows = this;
  }
  get rows() { return [...this.el.querySelectorAll(".fh-filter-row")]; }
  say(text) { this.status.textContent = ""; requestAnimationFrame(() => { this.status.textContent = text; }); }
  count() { const n = this.rows.length; return `${n} filter${n === 1 ? "" : "s"}`; }
  number() { this.rows.forEach((r, i) => { r.setAttribute("aria-label", `Filter ${i + 1}`); r.querySelector("[data-fh-remove-row]")?.setAttribute("aria-label", `Remove filter ${i + 1}`); }); }
  add() {
    const row = this.template.cloneNode(true);
    for (const c of row.querySelectorAll("input")) c.value = "";
    for (const s of row.querySelectorAll("select")) s.selectedIndex = 0;
    (this.rows.at(-1) ?? this.el).after(row);
    this.number(); row.querySelector("select, input").focus();
    this.say(`Filter ${this.rows.length} added, ${this.count()}`);
    this.el.dispatchEvent(new CustomEvent("fh:rows-change", { bubbles: true, detail: { rows: this.rows.length } }));
  }
  remove(row) {
    const rows = this.rows, i = rows.indexOf(row), keep = rows[i + 1] ?? rows[i - 1];
    row.remove(); this.number();
    (keep?.querySelector("select, input") ?? this.addButton).focus();
    this.say(`Filter ${i + 1} removed, ${this.rows.length ? `${this.count()} left` : "no filters left"}`);
    this.el.dispatchEvent(new CustomEvent("fh:rows-change", { bubbles: true, detail: { rows: this.rows.length } }));
  }
}
export function boot(root = document) { for (const el of root.querySelectorAll("[data-fh-rows]:not([data-ready])")) new FilterRows(el); }
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(), { once: true }); else boot(); }
