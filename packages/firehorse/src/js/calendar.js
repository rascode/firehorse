// Firehorse — calendar.js
// Inline calendar (CAL-2.1) and date pickers (CAL-1.1 single, CAL-1.3 range,
// CAL-1.2 date and time). No dependencies. Progressive: pickers start as
// native <input type="date|datetime-local">, which keep working without this
// file and stay the submitted values with it.
//
//   import { boot, FirehorseCalendar, bindDatePicker } from "./calendar.js";
//   boot();                                  // upgrades [data-fh-calendar], [data-fh-datepicker]
//   new FirehorseCalendar(el, { mode: "range", onChange(v) {} });
//
// Events: "fh:change" on the calendar (detail: { mode, start, end, time, complete }),
// and a native "change" on each upgraded input.

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => (d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : null);
const parse = (s) => {
  const m = typeof s === "string" && s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const monthStart = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const monthEnd = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
const same = (a, b) => Boolean(a && b) && a.getTime() === b.getTime();
const between = (d, a, b) => Boolean(a && b) && d > a && d < b;
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** First day of the week for a locale (0 = Sunday), from Intl when it knows. */
function weekStartFor(locale) {
  try {
    const l = new Intl.Locale(locale);
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    if (info?.firstDay) return info.firstDay % 7;
  } catch { /* fall through */ }
  return 0;
}

const PRESETS = [
  ["7d", "Last 7 days", () => [addDays(today(), -6), today()]],
  ["30d", "Last 30 days", () => [addDays(today(), -29), today()]],
  ["month", "This month", () => [monthStart(today()), monthEnd(today())]],
  ["last-month", "Last month", () => { const s = addMonths(today(), -1); return [s, monthEnd(s)]; }],
  ["quarter", "This quarter", () => { const t = today(); const s = new Date(t.getFullYear(), Math.floor(t.getMonth() / 3) * 3, 1); return [s, new Date(s.getFullYear(), s.getMonth() + 3, 0)]; }],
  ["next-30", "Next 30 days", () => [today(), addDays(today(), 29)]],
];

export class FirehorseCalendar {
  constructor(el, opts = {}) {
    const d = el.dataset;
    this.el = el;
    this.mode = opts.mode ?? d.mode ?? "single"; // single | range | datetime
    this.locale = opts.locale ?? d.locale ?? (typeof navigator !== "undefined" ? navigator.language : "en-US");
    this.weekStart = Number(opts.weekStart ?? d.weekStart ?? weekStartFor(this.locale));
    this.months = Number(opts.months ?? d.months ?? (this.mode === "range" ? 2 : 1));
    this.min = parse(opts.min ?? d.min);
    this.max = parse(opts.max ?? d.max);
    this.start = parse(opts.start ?? d.start ?? d.value);
    this.end = parse(opts.end ?? d.end);
    this.time = opts.time ?? d.time ?? "09:00";
    this.presets = this.mode === "range" && (opts.presets ?? d.presets !== "false");
    this.done = opts.done ?? false; // show a Done button (pickers)
    this.onChange = opts.onChange;
    this.onDone = opts.onDone;
    this.picking = false; // range: start chosen, waiting for the end
    this.preset = null;
    this.focus = this.start ?? today();
    this.view = monthStart(this.focus);
    this.fmtMonth = new Intl.DateTimeFormat(this.locale, { month: "long", year: "numeric" });
    this.fmtDay = new Intl.DateTimeFormat(this.locale, { dateStyle: "full" });
    this.fmtShort = new Intl.DateTimeFormat(this.locale, { dateStyle: "medium" });
    el.classList.add("fh-calendar");
    el.addEventListener("click", (e) => this.#click(e));
    el.addEventListener("keydown", (e) => this.#key(e));
    el.addEventListener("pointerover", (e) => this.#preview(e));
    el.addEventListener("input", (e) => {
      if (e.target.matches("[data-time]")) { this.time = e.target.value; this.#emit(); }
    });
    this.render();
  }

  value() {
    const complete = this.mode === "range" ? Boolean(this.start && this.end) : Boolean(this.start);
    return { mode: this.mode, start: iso(this.start), end: iso(this.end), time: this.mode === "datetime" ? this.time : null, complete };
  }

  set({ start, end, time } = {}) {
    if (start !== undefined) this.start = parse(start);
    if (end !== undefined) this.end = parse(end);
    if (time) this.time = time;
    this.picking = false;
    this.focus = this.start ?? today();
    this.view = monthStart(this.focus);
    this.render();
  }

  clear() {
    this.start = this.end = null;
    this.picking = false;
    this.preset = null;
    this.render();
    this.#emit();
  }

  #disabled(d) {
    return (this.min && d < this.min) || (this.max && d > this.max);
  }

  #dows() {
    const fmt = new Intl.DateTimeFormat(this.locale, { weekday: "short" });
    const sunday = new Date(2023, 0, 1); // a Sunday
    return Array.from({ length: 7 }, (_, i) => fmt.format(addDays(sunday, (this.weekStart + i) % 7)).slice(0, 2));
  }

  #month(first, index) {
    const multi = this.months > 1;
    const offset = (first.getDay() - this.weekStart + 7) % 7;
    const days = monthEnd(first).getDate();
    const cells = Math.ceil((offset + days) / 7) * 7;
    const now = today();
    const out = [];
    for (let i = 0; i < cells; i++) {
      const d = addDays(first, i - offset);
      const outside = d.getMonth() !== first.getMonth();
      if (outside && multi) { out.push('<span class="fh-calendar__blank"></span>'); continue; }
      const a = [`class="fh-calendar__day"`, `type="button"`, `data-date="${iso(d)}"`, `aria-label="${esc(this.fmtDay.format(d))}"`];
      a.push(`tabindex="${same(d, this.focus) ? 0 : -1}"`);
      if (outside) a.push("data-outside");
      if (same(d, now)) a.push('aria-current="date"');
      if (this.mode === "range") {
        if (same(d, this.start)) a.push("data-range-start");
        if (same(d, this.end)) a.push("data-range-end");
        if (between(d, this.start, this.end)) a.push("data-in-range");
        a.push(`aria-pressed="${same(d, this.start) || same(d, this.end) || between(d, this.start, this.end)}"`);
      } else {
        a.push(`aria-pressed="${same(d, this.start)}"`);
      }
      if (this.#disabled(d)) a.push("disabled");
      out.push(`<button ${a.join(" ")}>${d.getDate()}</button>`);
    }
    const prev = index === 0 ? `<button class="fh-calendar__nav" type="button" data-step="-1" aria-label="Previous month"></button>` : "";
    const next = index === this.months - 1 ? `<button class="fh-calendar__nav" type="button" data-step="1" aria-label="Next month"></button>` : "";
    const title = this.fmtMonth.format(first);
    return `<div class="fh-calendar__month">
      <div class="fh-calendar__head">${prev}<p class="fh-calendar__title" aria-live="polite">${esc(title)}</p>${next}</div>
      <div class="fh-calendar__grid" role="group" aria-label="${esc(title)}">
        ${this.#dows().map((n) => `<span class="fh-calendar__dow" aria-hidden="true">${esc(n)}</span>`).join("")}
        ${out.join("")}
      </div>
    </div>`;
  }

  #summary() {
    if (this.mode === "range") {
      if (this.start && this.end) {
        const n = Math.round((this.end - this.start) / 864e5) + 1;
        return `${this.fmtShort.formatRange?.(this.start, this.end) ?? `${this.fmtShort.format(this.start)} – ${this.fmtShort.format(this.end)}`} · ${n} day${n === 1 ? "" : "s"}`;
      }
      return this.start ? "Pick an end date" : "Pick a start date";
    }
    return this.start ? this.fmtShort.format(this.start) + (this.mode === "datetime" ? ` · ${this.time}` : "") : "No date selected";
  }

  render() {
    const months = Array.from({ length: this.months }, (_, i) => this.#month(addMonths(this.view, i), i)).join("");
    const presets = this.presets
      ? `<div class="fh-calendar__presets" role="group" aria-label="Quick ranges">${PRESETS.map(([k, label]) => `<button type="button" data-preset="${k}" aria-pressed="${this.preset === k}">${esc(label)}</button>`).join("")}</div>`
      : "";
    const time = this.mode === "datetime"
      ? `<label class="fh-calendar__time">Time <input class="fh-input" type="time" step="900" data-time value="${esc(this.time)}"></label>`
      : "";
    const foot = this.mode !== "single" || this.done
      ? `<div class="fh-calendar__foot"><p class="fh-calendar__summary">${esc(this.#summary())}</p><span class="fh-hcluster" style="--fh-gap: var(--fh-space-4)">
          <button class="fh-button fh-button--ghost" type="button" data-clear>Clear</button>
          ${this.done ? `<button class="fh-button" type="button" data-done>Done</button>` : ""}
        </span></div>`
      : "";
    this.el.innerHTML = `${presets}<div class="fh-calendar__main"><div class="fh-calendar__months">${months}</div>${time}${foot}</div>`;
  }

  focusDay() {
    this.el.querySelector(`[data-date="${iso(this.focus)}"]`)?.focus();
  }

  #select(d) {
    if (this.#disabled(d)) return;
    this.preset = null;
    if (this.mode === "range") {
      if (!this.start || !this.picking || d < this.start) {
        this.start = d; this.end = null; this.picking = true;
      } else {
        this.end = d; this.picking = false;
      }
    } else {
      this.start = d;
    }
    this.focus = d;
    this.render();
    this.focusDay();
    this.#emit();
  }

  #emit() {
    const v = this.value();
    this.onChange?.(v);
    this.el.dispatchEvent(new CustomEvent("fh:change", { detail: v, bubbles: true }));
  }

  #click(e) {
    const t = e.target.closest("button");
    if (!t || !this.el.contains(t)) return;
    if (t.dataset.date) return this.#select(parse(t.dataset.date));
    if (t.dataset.step) { this.view = addMonths(this.view, Number(t.dataset.step)); this.focus = this.view; return this.render(); }
    if (t.dataset.preset) {
      const p = PRESETS.find(([k]) => k === t.dataset.preset);
      [this.start, this.end] = p[2]();
      this.picking = false;
      this.preset = p[0];
      this.focus = this.start;
      this.view = monthStart(this.start);
      this.render();
      return this.#emit();
    }
    if ("clear" in t.dataset) return this.clear();
    if ("done" in t.dataset) return this.onDone?.(this.value());
  }

  #key(e) {
    const day = e.target.closest?.(".fh-calendar__day");
    if (!day) return;
    const d = parse(day.dataset.date);
    const moves = {
      ArrowLeft: () => addDays(d, -1), ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7), ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -((d.getDay() - this.weekStart + 7) % 7)),
      End: () => addDays(d, 6 - ((d.getDay() - this.weekStart + 7) % 7)),
      PageUp: () => new Date(d.getFullYear() - (e.shiftKey ? 1 : 0), d.getMonth() - (e.shiftKey ? 0 : 1), Math.min(d.getDate(), 28)),
      PageDown: () => new Date(d.getFullYear() + (e.shiftKey ? 1 : 0), d.getMonth() + (e.shiftKey ? 0 : 1), Math.min(d.getDate(), 28)),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    this.focus = move();
    const last = addMonths(this.view, this.months - 1);
    if (this.focus < this.view || this.focus > monthEnd(last)) this.view = monthStart(this.focus);
    this.render();
    this.focusDay();
  }

  #preview(e) {
    if (this.mode !== "range" || !this.picking || !this.start) return;
    const over = e.target.closest?.(".fh-calendar__day");
    const to = over ? parse(over.dataset.date) : null;
    for (const b of this.el.querySelectorAll(".fh-calendar__day")) {
      const d = parse(b.dataset.date);
      b.toggleAttribute("data-preview", Boolean(to && to > this.start && d > this.start && d <= to));
    }
  }
}

let pickers = 0;

/** Upgrade a .fh-datepicker holding native date inputs into the Firehorse picker. */
export function bindDatePicker(root, opts = {}) {
  if (root.dataset.ready) return root.fhPicker;
  const mode = opts.mode ?? root.dataset.mode ?? "single";
  const natives = [...root.querySelectorAll('input[type="date"], input[type="datetime-local"]')];
  if (!natives.length) return null;
  const n = ++pickers;
  const locale = opts.locale ?? root.dataset.locale ?? navigator.language;
  const required = natives.some((i) => i.required);
  const field = root.closest(".fh-field");
  const label = field?.querySelector(`label[for="${natives[0].id}"]`) ?? field?.querySelector("label");

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "fh-input fh-datepicker__trigger";
  trigger.id = `${natives[0].id || `fh-datepicker-${n}`}-trigger`;
  trigger.setAttribute("aria-haspopup", "dialog");
  if (required) trigger.setAttribute("aria-required", "true");
  if (label) label.htmlFor = trigger.id;

  const panel = document.createElement("div");
  panel.className = "fh-datepicker__panel";
  panel.id = `fh-datepicker-panel-${n}`;
  panel.popover = "auto";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", label?.textContent?.trim() || "Choose a date");
  trigger.setAttribute("popovertarget", panel.id);
  trigger.style.setProperty("anchor-name", `--fh-dp-${n}`);
  panel.style.setProperty("position-anchor", `--fh-dp-${n}`);

  const host = document.createElement("div");
  panel.append(host);
  for (const i of natives) { i.hidden = true; i.required = false; i.classList.add("fh-datepicker__native"); }
  root.prepend(trigger);
  root.append(panel);

  const [startInput, endInput] = natives;
  const initial = startInput.value;
  const fmtDate = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const fmtTime = new Intl.DateTimeFormat(locale, { timeStyle: "short" });
  const placeholder = root.dataset.placeholder ?? (mode === "range" ? "Select dates" : "Select a date");

  const cal = new FirehorseCalendar(host, {
    mode,
    locale,
    start: initial ? initial.slice(0, 10) : undefined,
    end: endInput?.value || undefined,
    time: mode === "datetime" && initial.length > 10 ? initial.slice(11, 16) : undefined,
    min: startInput.min || undefined,
    max: startInput.max || undefined,
    done: mode === "datetime",
    onChange: (v) => {
      write(v);
      if (mode === "single" && v.complete) panel.hidePopover();
      if (mode === "range" && v.complete) panel.hidePopover();
    },
    onDone: () => panel.hidePopover(),
  });

  function show(v) {
    const s = parse(v.start), e = parse(v.end);
    let text = placeholder;
    if (mode === "range" && s) text = e ? (fmtDate.formatRange?.(s, e) ?? `${fmtDate.format(s)} – ${fmtDate.format(e)}`) : `${fmtDate.format(s)} – …`;
    else if (mode === "datetime" && s) {
      const [h, m] = (v.time || "09:00").split(":").map(Number);
      text = `${fmtDate.format(s)}, ${fmtTime.format(new Date(s.getFullYear(), s.getMonth(), s.getDate(), h, m))}`;
    } else if (s) text = fmtDate.format(s);
    trigger.textContent = text;
    trigger.toggleAttribute("data-empty", !s);
  }

  function write(v) {
    const set = (input, value) => {
      if (!input || input.value === value) return;
      input.value = value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };
    if (mode === "datetime") set(startInput, v.start ? `${v.start}T${v.time}` : "");
    else set(startInput, v.start ?? "");
    if (mode === "range") set(endInput, v.end ?? "");
    root.removeAttribute("data-invalid");
    show(v);
  }

  panel.addEventListener("toggle", (e) => {
    if (e.newState === "open") requestAnimationFrame(() => cal.focusDay());
    else trigger.focus({ preventScroll: true });
  });

  // Required: block submit until there's a value (the native inputs are hidden).
  startInput.form?.addEventListener("submit", (e) => {
    if (!required) return;
    const v = cal.value();
    if (v.complete) return;
    e.preventDefault();
    root.setAttribute("data-invalid", "");
    trigger.focus();
    panel.showPopover();
  }, true);

  show(cal.value());
  root.dataset.ready = "true";
  root.fhPicker = { calendar: cal, trigger, panel, clear: () => cal.clear() };
  return root.fhPicker;
}

/** Upgrade everything under root. Safe to call again after adding markup. */
export function boot(root = document) {
  for (const el of root.querySelectorAll("[data-fh-calendar]:not([data-ready])")) {
    el.fhCalendar = new FirehorseCalendar(el);
    el.dataset.ready = "true";
  }
  for (const el of root.querySelectorAll("[data-fh-datepicker]:not([data-ready])")) bindDatePicker(el);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(), { once: true });
  else boot();
}

export default FirehorseCalendar;
