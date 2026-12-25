// Firehorse calendar and date picker. No dependencies. Behaviour follows the WAI-ARIA Authoring Practices
// date picker dialog and grid, and Radix Popover for focus (Escape closes and returns focus to the trigger).
// Native inputs stay the values that submit, so a form works without this file.
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const m = typeof s === "string" && s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => { const t = new Date(d.getFullYear(), d.getMonth() + n, 1); t.setDate(Math.min(d.getDate(), new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); return t; };
const same = (a, b) => !!a && !!b && a.getTime() === b.getTime();
let uid = 0;

/** First weekday for a locale, 0 = Sunday. */
const weekStartOf = (locale) => { try { const i = new Intl.Locale(locale); const w = (i.getWeekInfo?.() ?? i.weekInfo)?.firstDay; if (w) return w % 7; } catch { /* default */ } return 0; };

export class Calendar {
  constructor(el, opts = {}) {
    const d = el.dataset;
    this.el = el;
    this.mode = opts.mode ?? d.mode ?? "single"; // single | range
    this.locale = opts.locale ?? d.locale ?? navigator.language ?? "en-US";
    this.weekStart = Number(opts.weekStart ?? d.weekStart ?? weekStartOf(this.locale));
    this.min = parse(opts.min ?? d.min); this.max = parse(opts.max ?? d.max);
    this.off = new Set((opts.disabled ?? d.disabled ?? "").toString().split(/[\s,]+/).filter(Boolean));
    this.start = parse(opts.start ?? d.start ?? d.value); this.end = parse(opts.end ?? d.end);
    this.onChange = opts.onChange;
    this.label = opts.label ?? d.label ?? "Calendar";
    this.focus = this.start ?? day0(new Date());
    this.id = `fh-cal-${++uid}`;
    this.fmtDay = new Intl.DateTimeFormat(this.locale, { dateStyle: "full" });
    this.fmtShort = new Intl.DateTimeFormat(this.locale, { month: "long", day: "numeric", year: "numeric" });
    this.build();
    el.addEventListener("click", (e) => this.click(e));
    el.addEventListener("keydown", (e) => this.key(e));
    el.addEventListener("change", (e) => this.jump(e));
    el.addEventListener("pointerover", (e) => this.hover(e));
    el.dataset.ready = "true"; el.fhCalendar = this;
  }
  isOff(d) { return (this.min && d < this.min) || (this.max && d > this.max) || this.off.has(iso(d)); }
  value() { return { start: this.start ? iso(this.start) : null, end: this.end ? iso(this.end) : null }; }
  setValue(start, end = null) { this.start = start ? day0(start) : null; this.end = end ? day0(end) : null; this.picking = false; if (this.start) this.focus = this.start; this.render(); }
  build() {
    const months = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(this.locale, { month: "long" }).format(new Date(2026, i, 1)));
    const y = this.focus.getFullYear();
    const lo = this.min?.getFullYear() ?? y - 100, hi = this.max?.getFullYear() ?? y + 20;
    const years = []; for (let v = lo; v <= hi; v++) years.push(v);
    this.el.classList.add("fh-calendar");
    this.el.setAttribute("role", "group"); this.el.setAttribute("aria-label", this.label);
    this.el.innerHTML = `
      <div class="fh-calendar__head">
        <button type="button" class="fh-calendar__nav" data-step="-1" aria-label="Previous month"><span aria-hidden="true" data-dir="prev"></span></button>
        <select class="fh-calendar__select" data-part="month" aria-label="Month">${months.map((m, i) => `<option value="${i}">${m}</option>`).join("")}</select>
        <select class="fh-calendar__select" data-part="year" aria-label="Year">${years.map((v) => `<option value="${v}">${v}</option>`).join("")}</select>
        <button type="button" class="fh-calendar__nav" data-step="1" aria-label="Next month"><span aria-hidden="true" data-dir="next"></span></button>
      </div>
      <table class="fh-calendar__grid" role="grid" aria-labelledby="${this.id}-title">
        <caption class="fh-calendar__title" id="${this.id}-title" aria-live="polite"></caption>
        <thead><tr></tr></thead><tbody></tbody>
      </table>
      <p class="fh-calendar__status" role="status"></p>`;
    this.grid = this.el.querySelector("tbody"); this.title = this.el.querySelector("caption");
    this.monthSel = this.el.querySelector('[data-part="month"]'); this.yearSel = this.el.querySelector('[data-part="year"]');
    this.status = this.el.querySelector(".fh-calendar__status");
    const head = this.el.querySelector("thead tr");
    const wd = new Intl.DateTimeFormat(this.locale, { weekday: "short" }), wdl = new Intl.DateTimeFormat(this.locale, { weekday: "long" });
    for (let i = 0; i < 7; i++) { const d = new Date(2026, 0, 4 + ((this.weekStart + i) % 7)); head.insertAdjacentHTML("beforeend", `<th scope="col" abbr="${wdl.format(d)}">${wd.format(d)}</th>`); }
    this.render();
  }
  render(focusDay = false) {
    const f = this.focus, first = new Date(f.getFullYear(), f.getMonth(), 1);
    this.title.textContent = new Intl.DateTimeFormat(this.locale, { month: "long", year: "numeric" }).format(first);
    this.monthSel.value = String(f.getMonth()); this.yearSel.value = String(f.getFullYear());
    const lead = (first.getDay() - this.weekStart + 7) % 7; let cur = addDays(first, -lead); const today = day0(new Date()); let html = "";
    for (let r = 0; r < 6; r++) {
      html += "<tr>";
      for (let c = 0; c < 7; c++, cur = addDays(cur, 1)) {
        const out = cur.getMonth() !== f.getMonth(), off = this.isOff(cur);
        const sel = same(cur, this.start) || same(cur, this.end) || (this.start && this.end && cur > this.start && cur < this.end);
        const edge = same(cur, this.start) ? (this.end ? "start" : "single") : same(cur, this.end) ? "end" : sel ? "middle" : "";
        const focusable = same(cur, this.focus);
        html += `<td role="gridcell" aria-selected="${sel ? "true" : "false"}"${edge ? ` data-range="${edge}"` : ""}><button type="button" class="fh-calendar__day" data-date="${iso(cur)}" tabindex="${focusable ? 0 : -1}" aria-label="${this.fmtDay.format(cur)}"${same(cur, today) ? ' aria-current="date"' : ""}${off ? ' aria-disabled="true"' : ""}${out ? ' data-outside=""' : ""}>${cur.getDate()}</button></td>`;
      }
      html += "</tr>";
    }
    this.grid.innerHTML = html;
    if (focusDay) this.grid.querySelector('[tabindex="0"]')?.focus();
  }
  announce(text) { this.status.textContent = text; }
  pick(d) {
    if (this.isOff(d)) { this.announce(`${this.fmtShort.format(d)} is not available`); return; }
    if (this.mode === "range") {
      if (!this.picking || d < this.start) { this.start = d; this.end = null; this.picking = true; this.announce(`Start ${this.fmtShort.format(d)}. Choose an end date.`); }
      else { this.end = d; this.picking = false; this.announce(`${this.fmtShort.format(this.start)} to ${this.fmtShort.format(d)} selected`); }
    } else { this.start = d; this.end = null; this.announce(`${this.fmtShort.format(d)} selected`); }
    this.focus = d; this.render(true);
    const done = this.mode !== "range" || !this.picking;
    this.el.dispatchEvent(new CustomEvent("fh:calendar-change", { bubbles: true, detail: { ...this.value(), complete: done } }));
    this.onChange?.({ ...this.value(), complete: done });
  }
  click(e) {
    const nav = e.target.closest(".fh-calendar__nav"); if (nav) { this.focus = addMonths(this.focus, +nav.dataset.step); this.render(); return; }
    const b = e.target.closest(".fh-calendar__day"); if (b) this.pick(parse(b.dataset.date));
  }
  jump(e) {
    const s = e.target.closest(".fh-calendar__select"); if (!s) return;
    const y = +this.yearSel.value, m = +this.monthSel.value;
    this.focus = new Date(y, m, Math.min(this.focus.getDate(), new Date(y, m + 1, 0).getDate())); this.render();
  }
  hover(e) {
    if (this.mode !== "range" || !this.picking) return;
    const b = e.target.closest(".fh-calendar__day"); if (!b) return; const h = parse(b.dataset.date);
    this.grid.querySelectorAll("td").forEach((td) => { const d = parse(td.firstChild.dataset.date); td.toggleAttribute("data-preview", d > this.start && d <= h); });
  }
  key(e) {
    if (e.key === "Escape" && this.picking) { this.picking = false; this.start = null; this.end = null; this.render(true); this.announce("Selection cleared"); e.stopPropagation(); return; }
    if (!e.target.closest(".fh-calendar__day")) return;
    const f = this.focus; const col = (f.getDay() - this.weekStart + 7) % 7;
    const next = { ArrowLeft: addDays(f, -1), ArrowRight: addDays(f, 1), ArrowUp: addDays(f, -7), ArrowDown: addDays(f, 7), Home: addDays(f, -col), End: addDays(f, 6 - col),
      PageUp: addMonths(f, e.shiftKey ? -12 : -1), PageDown: addMonths(f, e.shiftKey ? 12 : 1) }[e.key];
    if (!next) return;
    e.preventDefault(); this.focus = next; this.render(true);
  }
}

const trigIcon = '<span aria-hidden="true" class="fh-datepicker__icon"></span>';
export class DatePicker {
  constructor(el) {
    this.el = el; this.mode = el.dataset.mode ?? "single";
    this.inputs = [...el.querySelectorAll('input[type="date"], input[type="datetime-local"]')];
    if (!this.inputs.length) return;
    this.id = `fh-dp-${++uid}`;
    const first = this.inputs[0], label = first.labels?.[0]?.textContent.trim() || "Date";
    this.trigger = document.createElement("button");
    Object.assign(this.trigger, { type: "button", className: "fh-btn fh-datepicker__trigger" });
    this.trigger.dataset.fhLook = "soft";
    this.trigger.setAttribute("aria-haspopup", "dialog"); this.trigger.setAttribute("aria-expanded", "false"); this.trigger.setAttribute("aria-controls", `${this.id}-panel`);
    this.trigger.setAttribute("aria-label", `Choose ${label.toLowerCase()}`); this.trigger.innerHTML = trigIcon;
    this.panel = document.createElement("div");
    this.panel.className = "fh-datepicker__panel"; this.panel.id = `${this.id}-panel`; this.panel.popover = "auto";
    this.panel.setAttribute("role", "dialog"); this.panel.setAttribute("aria-label", `Choose ${label.toLowerCase()}`);
    this.trigger.style.anchorName = `--${this.id}`; this.panel.style.positionAnchor = `--${this.id}`;
    const cal = document.createElement("div"); this.panel.append(cal);
    const wrap = document.createElement("div"); wrap.className = "fh-datepicker__row";
    first.before(wrap); wrap.append(...this.inputs.length === 1 ? [first] : [first], this.trigger);
    el.append(this.panel);
    this.timeInput = null;
    if (this.mode === "datetime") {
      const t = document.createElement("div"); t.className = "fh-field";
      t.innerHTML = `<label class="fh-field__label" for="${this.id}-time">Time</label><input class="fh-input" type="time" id="${this.id}-time" value="09:00">`;
      this.panel.append(t); this.timeInput = t.querySelector("input");
      this.timeInput.addEventListener("change", () => this.write());
    }
    if (this.mode !== "single") { const done = document.createElement("button"); Object.assign(done, { type: "button", className: "fh-btn", textContent: "Done" }); done.addEventListener("click", () => this.panel.hidePopover()); this.panel.append(done); }
    const startVal = parse(first.value);
    this.cal = new Calendar(cal, { mode: this.mode === "range" ? "range" : "single", label: label, min: first.min || undefined, max: first.max || undefined, start: startVal ? iso(startVal) : undefined, end: this.inputs[1] ? iso(parse(this.inputs[1].value) ?? new Date(NaN)) : undefined });
    cal.addEventListener("fh:calendar-change", (e) => { this.write(); if (this.mode === "single" && e.detail.complete) { this.panel.hidePopover(); } else if (this.mode === "range" && e.detail.complete) { this.panel.hidePopover(); } });
    // Tab out of the open panel closes it, so it never hangs open over the next field.
    this.panel.addEventListener("focusout", (e) => { if (e.relatedTarget && !this.panel.contains(e.relatedTarget) && e.relatedTarget !== this.trigger) { this.leaving = true; this.panel.hidePopover(); this.leaving = false; } });
    this.trigger.addEventListener("click", () => { this.panel.togglePopover({ source: this.trigger }); });
    this.panel.addEventListener("toggle", (e) => {
      const open = e.newState === "open"; this.trigger.setAttribute("aria-expanded", String(open));
      if (open) { this.sync(); this.cal.render(true); } else if (!this.leaving && (!this.el.contains(document.activeElement) || this.panel.contains(document.activeElement))) this.trigger.focus();
    });
    first.addEventListener("change", () => this.sync()); this.inputs[1]?.addEventListener("change", () => this.sync());
    el.dataset.ready = "true"; el.fhPicker = this;
  }
  sync() { if (this.writing) return; const s = parse(this.inputs[0].value); const e = this.inputs[1] ? parse(this.inputs[1].value) : null; this.cal.setValue(s, e); if (this.timeInput && this.inputs[0].value.includes("T")) this.timeInput.value = this.inputs[0].value.slice(11, 16); }
  write() {
    const { start, end } = this.cal.value(); const first = this.inputs[0];
    first.value = start ? (first.type === "datetime-local" ? `${start}T${this.timeInput?.value || "09:00"}` : start) : "";
    if (this.inputs[1]) this.inputs[1].value = end ?? "";
    this.writing = true;
    for (const i of this.inputs) i.dispatchEvent(new Event("change", { bubbles: true }));
    this.writing = false;
  }
}

export function boot(root = document) {
  for (const el of root.querySelectorAll(".fh-calendar[data-mode]:not([data-ready])")) new Calendar(el);
  for (const el of root.querySelectorAll(".fh-datepicker:not([data-ready])")) new DatePicker(el);
}
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(), { once: true }); else boot(); }
