// Firehorse tag field. No dependencies. Adds and removes tags, announces each change in one polite status region, and moves
// focus after a removal so keyboard focus never falls to the top of the page (WCAG 2.4.3, 4.1.3; WAI-ARIA Authoring Practices).
export class TagField {
  constructor(el) {
    this.el = el;
    this.list = el.querySelector(".fh-tag-field__list");
    this.input = el.querySelector(".fh-tag-field__input");
    this.addItem = this.input.closest("li");
    this.status = el.querySelector(".fh-tag-field__status");
    if (!this.status) { this.status = document.createElement("p"); this.status.className = "fh-tag-field__status"; this.status.setAttribute("role", "status"); el.append(this.status); }
    el.addEventListener("click", (e) => { const b = e.target.closest(".fh-chip__remove"); if (b && el.contains(b)) this.remove(b.closest("li")); });
    this.input.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); this.add(this.input.value); } });
    el.dataset.ready = "true"; el.fhTagField = this;
  }
  get items() { return [...this.list.children].filter((li) => li !== this.addItem); }
  get names() { return this.items.map((li) => li.querySelector(".fh-chip").firstChild.textContent.trim()); }
  say(text) { this.status.textContent = ""; requestAnimationFrame(() => { this.status.textContent = text; }); }
  count() { const n = this.items.length; return `${n} tag${n === 1 ? "" : "s"}`; }
  add(raw) {
    const name = raw.trim().replace(/,$/, "");
    if (!name) return;
    if (this.names.some((n) => n.toLowerCase() === name.toLowerCase())) { this.input.value = ""; this.say(`${name} is already added`); return; }
    const li = document.createElement("li"), chip = document.createElement("span"), x = document.createElement("button");
    chip.className = "fh-chip"; chip.append(document.createTextNode(name));
    x.type = "button"; x.className = "fh-chip__remove"; x.setAttribute("aria-label", `Remove ${name}`);
    chip.append(x); li.append(chip); this.list.insertBefore(li, this.addItem);
    this.input.value = ""; this.say(`${name} added, ${this.count()}`);
    this.el.dispatchEvent(new CustomEvent("fh:tags-change", { bubbles: true, detail: { tags: this.names } }));
  }
  remove(li) {
    const items = this.items, i = items.indexOf(li), name = this.names[i];
    const next = items[i + 1]?.querySelector(".fh-chip__remove");
    li.remove();
    (next ?? this.input).focus();
    this.say(`${name} removed, ${this.count()} left`);
    this.el.dispatchEvent(new CustomEvent("fh:tags-change", { bubbles: true, detail: { tags: this.names } }));
  }
}
export function boot(root = document) { for (const el of root.querySelectorAll(".fh-tag-field:not([data-ready])")) new TagField(el); }
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(), { once: true }); else boot(); }
