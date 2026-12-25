// Firehorse searchable select. No dependencies. Behaviour follows the WAI-ARIA Authoring Practices combobox
// with list autocomplete, and Radix Select and Popover for dismissing (Escape closes, focus never leaves the input).
// Markup: see spec/component/combobox.json. A hidden input is added when the wrapper has data-name, so a form submits the value.
let uid = 0;

export class Combobox {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('input[role="combobox"]');
    this.list = el.querySelector('[role="listbox"]');
    this.status = el.querySelector('[role="status"]');
    const base = this.input.id || `fh-cbx-${++uid}`;
    this.options = [...this.list.querySelectorAll('[role="option"]')].map((li, i) => {
      li.id ||= `${base}-opt-${i}`;
      return { el: li, label: li.textContent.trim(), value: li.dataset.value ?? li.textContent.trim() };
    });
    this.selected = this.options.find((o) => o.el.getAttribute("aria-selected") === "true") ?? this.options.find((o) => o.value === el.dataset.value) ?? null;
    if (el.dataset.name) { this.hidden = document.createElement("input"); this.hidden.type = "hidden"; this.hidden.name = el.dataset.name; el.append(this.hidden); }
    this.query = ""; this.active = null;
    this.input.setAttribute("aria-expanded", "false");
    this.input.setAttribute("autocomplete", "off");
    this.commit(this.selected, false);
    this.input.addEventListener("input", () => { this.query = this.input.value.trim(); this.filter(); this.setActive(null); this.openList(); this.announce(true); });
    this.input.addEventListener("keydown", (e) => this.key(e));
    this.input.addEventListener("click", () => { if (!this.isOpen) { this.query = ""; this.filter(); this.openList(); this.announce(); } });
    this.input.addEventListener("blur", () => this.leave());
    this.list.addEventListener("pointerdown", (e) => e.preventDefault()); // keep focus in the input
    this.list.addEventListener("pointermove", (e) => { const o = this.optionOf(e.target); if (o && o !== this.active) this.setActive(o); });
    this.list.addEventListener("click", (e) => { const o = this.optionOf(e.target); if (o) this.pick(o); });
    el.dataset.ready = "true"; el.fhCombobox = this;
  }
  get isOpen() { return this.input.getAttribute("aria-expanded") === "true"; }
  get visible() { return this.options.filter((o) => !o.el.hidden); }
  optionOf(node) { const li = node.closest?.('[role="option"]'); return this.options.find((o) => o.el === li) ?? null; }
  filter() { const q = this.query.toLowerCase(); for (const o of this.options) o.el.hidden = !!q && !o.label.toLowerCase().includes(q); }
  openList() { if (this.visible.length) this.input.setAttribute("aria-expanded", "true"); else this.closeList(); }
  closeList() { this.input.setAttribute("aria-expanded", "false"); this.setActive(null); }
  setActive(o) {
    this.active = o;
    for (const x of this.options) { if (x === o) x.el.dataset.active = "true"; else delete x.el.dataset.active; }
    if (o) { this.input.setAttribute("aria-activedescendant", o.el.id); o.el.scrollIntoView({ block: "nearest" }); } else this.input.removeAttribute("aria-activedescendant");
  }
  announce(wait = false) {
    clearTimeout(this.timer);
    const say = () => { const n = this.visible.length; this.status.textContent = n ? `${n} result${n === 1 ? "" : "s"}` : "No results"; };
    if (wait) this.timer = setTimeout(say, 250); else say();
  }
  move(step) {
    const v = this.visible; if (!v.length) return;
    if (!this.isOpen) { this.query = ""; this.filter(); this.openList(); this.announce(); this.setActive(this.selected && !this.selected.el.hidden ? this.selected : step > 0 ? this.visible[0] : this.visible.at(-1)); return; }
    const i = this.active ? v.indexOf(this.active) : -1;
    this.setActive(v[Math.min(v.length - 1, Math.max(0, i === -1 ? (step > 0 ? 0 : v.length - 1) : i + step))]);
  }
  key(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); this.move(1); break;
      case "ArrowUp": e.preventDefault(); this.move(-1); break;
      case "Home": if (this.isOpen) { e.preventDefault(); this.setActive(this.visible[0] ?? null); } break;
      case "End": if (this.isOpen) { e.preventDefault(); this.setActive(this.visible.at(-1) ?? null); } break;
      case "Enter": if (this.isOpen) { e.preventDefault(); if (this.active) this.pick(this.active); } break;
      case "Escape":
        if (this.isOpen) { e.preventDefault(); this.closeList(); this.restore(); }
        else if (this.input.value !== (this.selected?.label ?? "")) { e.preventDefault(); this.restore(); }
        else if (this.input.value) { e.preventDefault(); this.commit(null, true); }
        break;
      case "Tab": if (this.isOpen) this.closeList(); break;
    }
  }
  restore() { this.input.value = this.selected?.label ?? ""; this.query = ""; this.filter(); }
  leave() { this.closeList(); this.restore(); }
  pick(o) { this.commit(o, true); this.closeList(); this.status.textContent = `${o.label} selected`; }
  commit(o, fire) {
    this.selected = o;
    for (const x of this.options) x.el.setAttribute("aria-selected", String(x === o));
    this.input.value = o?.label ?? ""; this.query = ""; this.filter();
    if (this.hidden) this.hidden.value = o?.value ?? "";
    if (fire) this.el.dispatchEvent(new CustomEvent("fh:combobox-change", { bubbles: true, detail: { value: o?.value ?? null, label: o?.label ?? null } }));
  }
}

export function boot(root = document) { for (const el of root.querySelectorAll(".fh-combobox:not([data-ready])")) new Combobox(el); }
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(), { once: true }); else boot(); }
