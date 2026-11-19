/*!
 * Firehorse table surface: dist/table-surface.js · MIT
 * ---------------------------------------------------------------
 * TBL-5, the Firehorse data tables relay (Rascode, 2026-11-18). One surface draws the same fields and rows at any
 * level: data, grid, simple, compact, list, card, sidecar. Built from parts: every value is a Values part
 * (renderValue, the data display contract), every menu is the Display menu (DRP-4.2), the column display menu is
 * column-menu.js. Nothing here restyles a part.
 *
 *   import { TableSurface } from "@rascode/firehorse/table-surface";
 *   const t = new TableSurface(el, { id: "pipeline", title: "Client pipeline", eyebrow: "Organizations",
 *     icon: "briefcase", tone: "sky", primary: "org", level: "data", fields, rows });
 *   <section data-fh-table-surface><script type="application/json">{ …the same config… }</script></section>
 *
 * State sticks: pass persist: { load() → state | Promise, save(state) } (or listen for fh:state-change { state }) and the
 * app keeps it per signed-in user, so the table comes back as the viewer left it on any device; state: {…} seeds it.
 * This browser keeps a copy too (store: false turns that off).
 * The viewer can: switch level (the level switcher), set Table options (background frost, filters placement,
 * rules, row spacing, header, editing), filter and sort from the band, resize each filter, drag a column to a new
 * place, drag the pin handle to pin columns after the primary field, set any column as the primary field, rename the
 * table (double-click the title) and edit a cell in place. All of it is kept in this browser (store: false keeps
 * nothing) and announced as events so the app can save it:
 *   fh:title-change { table, title, previous }          fh:change { table, row, key, value, previous, revert() }
 *   fh:level-change { table, level }                    fh:options-change { table, options }
 *   fh:columns-change { table, order, pinned, primary } fh:filters-change { table, filters, sort, query }
 */
import { renderValue, resolveValue, isEmpty, isReadOnly, textOf } from "./values.js";
import { menuTrigger, bindColumnMenu, presentationStore } from "./column-menu.js";

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const icon = (name) => `<i class="fh-icon fh-icon--${esc(name)}" aria-hidden="true"></i>`;
let seq = 0;

/** The levels, in the switcher's order. needs: the shape a level needs from the data, or null. */
export const LEVELS = Object.freeze([
  { id: "data", label: "Data", icon: "table-2", note: "Filters, grid, pin, select" },
  { id: "grid", label: "Grid", icon: "grid-3x3", note: "Grid lines, no toolbar" },
  { id: "simple", label: "Simple", icon: "rows-3", note: "Horizontal rules only" },
  { id: "compact", label: "Compact", icon: "align-justify", note: "Dense rows" },
  { id: "list", label: "List", icon: "list", note: "Title and description" },
  { id: "card", label: "Card", icon: "credit-card", note: "One record per row" },
  { id: "sidecar", label: "Sidecar", icon: "panel-right", note: "At a sidecar's width" },
]);

/** Each level's own defaults (Table options start here; the viewer moves from them). */
const LEVEL_DEFAULTS = {
  data: { frost: 85, filters: "band", rules: "grid", header: "toned" },
  grid: { frost: 85, filters: "hidden", rules: "grid", header: "toned" },
  simple: { frost: 60, filters: "hidden", rules: "rows", header: "flat" },
  compact: { frost: 60, filters: "hidden", rules: "rows", header: "flat" },
  list: { frost: 100, filters: "hidden", rules: "rows", header: "flat" },
  card: { frost: 100, filters: "hidden", rules: "rows", header: "flat" },
  sidecar: { frost: 100, filters: "hidden", rules: "rows", header: "flat" },
};
const OPTIONS = {
  filters: [["band", "Band"], ["head", "Head"], ["hidden", "Off"]],
  rules: [["grid", "Grid"], ["rows", "Rows"], ["none", "None"]],
  spacing: [["sm", "S"], ["md", "M"], ["lg", "L"], ["xl", "XL"]],
  header: [["toned", "Toned"], ["flat", "Flat"], ["hidden", "Off"]],
  editing: [["on", "On"], ["off", "Off"]],
  rows: [["flush", "Flush"], ["toned", "Toned"]],
};
const OPTION_NAMES = { filters: "Filters", rules: "Rules", spacing: "Row spacing", header: "Header", editing: "Editing", rows: "Rows" };

const shapeOf = (f) => resolveValue(f, "cell").shape;
const labelOf = (f) => f.label ?? f.key;
const optValue = (o) => (typeof o === "object" ? o.value ?? o.label : o);

export class TableSurface {
  constructor(el, config = {}) {
    this.el = el;
    this.cfg = config;
    this.id = config.id ?? (el.id || `fh-tbl-${++seq}`);
    this.fields = config.fields ?? [];
    this.rows = config.rows ?? [];
    this.title = config.title ?? "";
    this.levels = (config.levels ?? LEVELS.map((l) => l.id)).filter((id) => LEVELS.some((l) => l.id === id));
    this.storeKey = `fh:table:${this.id}`;
    this.keep = config.store !== false;
    const saved = { ...this.load(), ...(config.state ?? {}) };
    const level = saved.level ?? config.level ?? "data";
    this.state = {
      level,
      order: (saved.order ?? this.fields.map((f) => f.key)).filter((k) => this.fields.some((f) => f.key === k)),
      primary: saved.primary ?? config.primary ?? this.fields[0]?.key,
      pinned: saved.pinned ?? config.pinned ?? 1,
      filterWidths: saved.filterWidths ?? {},
      options: { spacing: "md", rows: "flush", editing: config.editable === false ? "off" : "on", ...LEVEL_DEFAULTS[level], ...(config.options ?? {}), ...(saved.options ?? {}) },
      filters: saved.filters ?? {},
      sort: saved.sort ?? config.sort ?? null,
      query: "",
      selected: new Set(),
    };
    if (saved.title) this.title = saved.title;
    for (const f of this.fields) if (!this.state.order.includes(f.key)) this.state.order.push(f.key);
    this.pres = presentationStore(this.id, { store: this.keep });
    this.choice = { ...(config.presentation?.initial ?? {}), ...this.pres.load(), ...(saved.choice ?? {}) };

    this.menu = el.ownerDocument.createElement("div");
    this.menu.className = "fh-menu fh-menu--rich fh-menu--display fh-tbl__menu";
    this.menu.id = `${this.id}-menu`;
    this.menu.setAttribute("popover", "auto");
    this.menu.setAttribute("role", "menu");
    this.render();
    this._ready = true;
    this._lastSaved = JSON.stringify(this.snapshot());
    this.bind();
    const later = config.persist?.load?.();
    if (later && typeof later.then === "function") later.then((st) => st && this.restore(st)).catch(() => {});
    bindColumnMenu(el, {
      context: "cell",
      field: (k) => this.field(k),
      sample: (k) => this.rows.map((r) => r[k]).find((v) => !isEmpty(v)),
      current: (k) => this.choice[k] ?? null,
      options: (k) => ({ row: this.rows.find((r) => !isEmpty(r[k])), locale: config.locale, now: config.now, currency: config.currency }),
      pick: (k, v) => { v ? (this.choice[k] = v) : delete this.choice[k]; this.pres.save(this.choice); this.emit("fh:presentation-change", { key: k, variant: v ?? null }); this.render(); },
      actions: (k) => (k === this.state.primary ? [] : [{ id: "primary", label: "Set as primary field", icon: "lock" }, { id: "pin", label: "Pin up to here", icon: "pin" }]),
      act: (k, id) => {
        if (id === "primary") return this.setPrimary(k);
        if (id === "pin") { const i = this.columns().findIndex((f) => f.key === k); if (i >= 0) { this.state.pinned = i + 1; this.save(); this.applyPins(); this.emit("fh:columns-change", this.columnsDetail()); } }
      },
    });
  }

  /** Apply a state the app loaded (e.g. from the server after sign-in). */
  restore(state = {}) {
    const st = this.state;
    if (state.level) st.level = state.level;
    if (state.order) st.order = state.order.filter((k) => this.field(k));
    for (const k of ["primary", "pinned", "filterWidths", "filters", "sort"]) if (state[k] != null) st[k] = state[k];
    if (state.options) st.options = { ...st.options, ...state.options };
    if (state.choice) this.choice = { ...this.choice, ...state.choice };
    if (state.title) this.title = state.title;
    this._lastSaved = JSON.stringify(this.snapshot());
    this.render();
  }

  /* —— state —— */
  load() { if (!this.cfg || this.cfg.store === false) return {}; try { return JSON.parse(globalThis.localStorage?.getItem(`fh:table:${this.cfg.id ?? this.el.id}`) ?? "{}") || {}; } catch { return {}; } }
  /** The table's state: everything a viewer changed, so it comes back on return, on any device. */
  snapshot() {
    const { level, order, primary, pinned, filterWidths, options, filters, sort } = this.state;
    return { title: this.title, level, order, primary, pinned, filterWidths, options, filters, sort, choice: { ...this.choice } };
  }
  save() {
    const snap = this.snapshot();
    const json = JSON.stringify(snap);
    if (json === this._lastSaved) return;
    this._lastSaved = json;
    if (this.keep) { try { globalThis.localStorage?.setItem(this.storeKey, json); } catch {} }
    // The app keeps it per user (Helm: by signed-in user and table id), so it sticks across logins and devices.
    clearTimeout(this._persistTimer);
    this._persistTimer = setTimeout(() => {
      this.cfg.persist?.save?.(snap);
      this.emit("fh:state-change", { state: snap });
    }, this.cfg.persistDelay ?? 400);
  }
  emit(type, detail) { this.el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { table: this.id, ...detail } })); }
  field(k) { return this.fields.find((f) => f.key === k); }
  get level() { return this.state.level; }
  /** The columns in order, the primary field first. */
  columns() {
    const { order, primary } = this.state;
    const keys = [primary, ...order.filter((k) => k !== primary)];
    const f = keys.map((k) => this.field(k)).filter((x) => x && x.hidden !== true && resolveValue(x, "cell").variant);
    return this.state.level === "sidecar" ? f.slice(0, 3) : f;
  }
  visibleRows() {
    const { filters, sort, query } = this.state;
    let rows = this.rows.filter((r) => Object.entries(filters).every(([k, vals]) => !vals.length || [].concat(r[k]).some((v) => vals.includes(optValue(v)) || vals.includes(textOf(this.field(k), v)))));
    if (query) { const q = query.toLowerCase(); rows = rows.filter((r) => this.fields.some((f) => String(textOf(f, r[f.key]) ?? "").toLowerCase().includes(q))); }
    if (sort?.key) {
      const f = this.field(sort.key);
      const val = (r) => { const v = r[sort.key]; return typeof v === "number" ? v : typeof v?.amount === "number" ? v.amount : String(textOf(f, v) ?? ""); };
      rows = [...rows].sort((a, b) => { const x = val(a), y = val(b); return (x > y ? 1 : x < y ? -1 : 0) * (sort.dir === "desc" ? -1 : 1); });
    }
    return rows;
  }
  cell(f, row, context = "cell") {
    return renderValue(f, row[f.key], context, { variant: this.choice[f.key], row, locale: this.cfg.locale, now: this.cfg.now, currency: this.cfg.currency });
  }

  /* —— render —— */
  render() {
    const { level, options } = this.state;
    const el = this.el;
    el.classList.add("fh-tbl");
    Object.assign(el.dataset, { level, filters: options.filters, rules: options.rules, spacing: options.spacing, header: options.header, rows: options.rows ?? "flush" });
    el.style.setProperty("--fh-tbl-frost", options.frost);
    el.dataset.fh = `TBL-5.${LEVELS.findIndex((l) => l.id === level) + 1}`;
    const rows = this.visibleRows();
    const body = level === "list" ? this.listMarkup(rows) : level === "card" ? this.cardsMarkup(rows) : this.tableMarkup(rows);
    const menus = [...el.querySelectorAll(":scope > .fh-colmenu__menu, :scope > .fh-tbl__menu")];
    el.innerHTML = `${this.headMarkup()}${options.filters === "band" ? this.filtersMarkup() : ""}${body}${this.footMarkup(rows)}`;
    for (const m of menus) el.append(m);
    if (!this.menu.isConnected) el.append(this.menu);
    requestAnimationFrame(() => { this.applyPins(); this.applyFilterWidths(); });
    if (this._ready) this.save();
  }

  headMarkup() {
    const { level, options } = this.state;
    const lv = LEVELS.find((l) => l.id === level);
    const tone = esc(this.cfg.tone ?? "accent");
    return `<header class="fh-tbl__head">
      <span class="fh-icon-tile" data-tone="${tone}" data-fh="CUB">${icon(this.cfg.icon ?? "table-2")}</span>
      <div class="fh-tbl__id">${this.cfg.eyebrow ? `<span class="fh-tbl__eyebrow">${esc(this.cfg.eyebrow)}</span>` : ""}
        <h3 class="fh-tbl__title"><span class="fh-tbl__name" tabindex="0" title="Double-click to rename" data-rename>${esc(this.title)}</span><span class="fh-tbl__count">${this.visibleRows().length}</span></h3></div>
      ${options.filters === "head" ? this.filtersMarkup() : `<span class="fh-tbl__spacer"></span>`}
      ${this.levels.length > 1 ? `<button class="fh-tbl__switch" type="button" aria-haspopup="menu" aria-expanded="false" data-open="level">${icon(lv.icon)}<span><small>Level</small> ${esc(lv.label)}</span>${icon("chevron-down")}</button>` : ""}
      <button class="fh-tbl__tool" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="Table options" data-open="options">${icon("sliders-horizontal")}</button>
    </header>`;
  }

  filterFields() { return this.columns().filter((f) => ["option", "options", "entity"].includes(shapeOf(f)) && f.key !== this.state.primary).slice(0, 4); }
  filtersMarkup() {
    const { filters, sort, query } = this.state;
    const parts = this.filterFields().map((f) => {
      const on = filters[f.key]?.length;
      return `<button class="fh-tbl__filter" type="button" data-filter="${esc(f.key)}" aria-haspopup="menu" aria-expanded="false"${on ? " data-active" : ""}><b>${esc(labelOf(f))}</b><span>${on ? esc(filters[f.key].join(", ")) : "Any"}</span>${icon("chevron-down")}</button>`;
    });
    const sf = sort?.key ? this.field(sort.key) : null;
    parts.push(`<button class="fh-tbl__filter" type="button" data-open="sort" aria-haspopup="menu" aria-expanded="false"${sf ? " data-active" : ""}><b>Sort</b><span>${sf ? `${esc(labelOf(sf))} ${sort.dir === "desc" ? "↓" : "↑"}` : "None"}</span>${icon("chevron-down")}</button>`);
    parts.push(query || this._searching
      ? `<label class="fh-tbl__filter fh-tbl__filter--search" style="grid-column: span 1"><span class="fh-sr-only">Search records</span><input class="fh-tbl__search" type="search" value="${esc(query)}" placeholder="Search" data-search></label>`
      : `<button class="fh-tbl__filter fh-tbl__filter--search" type="button" aria-label="Search records" data-open="search">${icon("search")}</button>`);
    const grips = parts.slice(0, -1).map((_, i) => `<span class="fh-tbl__grip" data-grip="${i}" aria-hidden="true"></span>`).join("");
    return `<div class="fh-tbl__filters" role="toolbar" aria-label="Filter records">${parts.join("")}${grips}</div>`;
  }

  thMarkup(f, i) {
    const primary = f.key === this.state.primary;
    return `<th scope="col" data-key="${esc(f.key)}" data-fh-colmenu-host data-col="${i}"><span class="fh-tbl__th">${primary ? "" : `<span class="fh-tbl__drag" data-drag="${esc(f.key)}">${icon("grip-vertical")}</span>`}<span class="fh-roll">${esc(labelOf(f))}</span>${primary ? `<span class="fh-tbl__primary" title="Primary field: locked left">${icon("lock")}Primary</span>` : ""}${menuTrigger(f, "cell")}</span></th>`;
  }
  tableMarkup(rows) {
    const cols = this.columns();
    const check = this.state.level === "data";
    const head = `${check ? `<th class="fh-tbl__check" scope="col"><input type="checkbox" aria-label="Select all" data-select-all></th>` : ""}${cols.map((f, i) => this.thMarkup(f, i)).join("")}`;
    const body = rows.map((r, ri) => {
      const id = esc(r.id ?? ri);
      return `<tr data-row="${id}"${this.state.selected.has(String(r.id ?? ri)) ? ' aria-selected="true"' : ""}>${check ? `<td class="fh-tbl__check"><input type="checkbox" aria-label="Select row" data-select="${id}"${this.state.selected.has(String(r.id ?? ri)) ? " checked" : ""}></td>` : ""}${cols.map((f) => `<td data-key="${esc(f.key)}">${this.cell(f, r)}</td>`).join("")}</tr>`;
    }).join("");
    const widths = `<colgroup>${check ? `<col style="inline-size: 2.75rem; width: 2.75rem">` : ""}${cols.map((f) => `<col${f.width ? ` style="width: ${esc(f.width)}"` : ""}>`).join("")}</colgroup>`;
    return `<div class="fh-tbl__scroll"><table class="fh-tbl__table" aria-label="${esc(this.title)}">${widths}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  listMarkup(rows) {
    const [lead, ...rest] = this.columns();
    const end = rest.find((f) => shapeOf(f) === "option");
    const subs = rest.filter((f) => f !== end).slice(0, 2);
    return `<ul class="fh-tbl__list">${rows.map((r, ri) => `<li class="fh-tbl__item" data-row="${esc(r.id ?? ri)}">${this.cell(lead, r)}<span style="min-inline-size: 0">${subs.length ? `<span class="fh-tbl__item-sub">${subs.map((f) => esc(textOf(f, r[f.key]) ?? "")).join(" · ")}</span>` : ""}</span>${end ? this.cell(end, r) : ""}</li>`).join("")}</ul>`;
  }
  cardsMarkup(rows) {
    const [lead, ...rest] = this.columns();
    const shown = rest.slice(0, 4);
    return `<div class="fh-tbl__cards">${rows.map((r, ri) => `<article class="fh-tbl__card" data-row="${esc(r.id ?? ri)}" style="--_n: ${shown.length}"><div class="fh-tbl__card-lead">${this.cell(lead, r, "card")}</div><dl>${shown.map((f) => `<div><dt data-fh-colmenu-host><span class="fh-roll">${esc(labelOf(f))}</span>${menuTrigger(f, "cell")}</dt><dd data-key="${esc(f.key)}">${this.cell(f, r)}</dd></div>`).join("")}</dl></article>`).join("")}</div>`;
  }
  footMarkup(rows) {
    const money = this.columns().filter((f) => shapeOf(f) === "money");
    const totals = money.map((f) => {
      const sum = rows.reduce((s, r) => s + (Number(r[f.key]?.amount ?? r[f.key]) || 0), 0);
      return `<span>${esc(labelOf(f))} <b>${renderValue(f, sum, "text", { currency: this.cfg.currency })}</b></span>`;
    }).join("");
    return `<footer class="fh-tbl__foot"><span><b>${rows.length}</b> of ${this.rows.length} records</span>${totals}<span class="fh-tbl__spacer"></span>${this.state.selected.size ? `<span><b>${this.state.selected.size}</b> selected</span>` : ""}</footer>`;
  }

  /* —— pinning and filter widths, applied after layout —— */
  applyPins() {
    const table = this.el.querySelector(".fh-tbl__table");
    if (!table) return;
    const ths = [...table.querySelectorAll("thead th")];
    const check = ths[0]?.classList.contains("fh-tbl__check") ? 1 : 0;
    const count = Math.max(1, Math.min(this.state.pinned, ths.length - check));
    let left = 0;
    ths.forEach((th, i) => {
      const pin = i < check + count;
      const cells = [th, ...table.querySelectorAll(`tbody tr > :nth-child(${i + 1})`)];
      for (const c of cells) {
        c.toggleAttribute("data-pinned", pin);
        c.toggleAttribute("data-pin-edge", pin && i === check + count - 1);
        c.style.insetInlineStart = pin ? `${left}px` : "";
      }
      if (pin) left += th.getBoundingClientRect().width;
    });
    table.querySelector(".fh-tbl__pin")?.remove();
    const edge = ths[check + count - 1];
    if (edge) edge.insertAdjacentHTML("beforeend", `<span class="fh-tbl__pin"><button class="fh-tbl__pin-knob" type="button" aria-label="Pinned columns: ${count}. Drag to pin more or fewer" data-pin>${icon("pin")}</button></span>`);
  }
  applyFilterWidths() {
    const band = this.el.querySelector(".fh-tbl__filters");
    if (!band) return;
    const parts = [...band.querySelectorAll(".fh-tbl__filter")];
    const table = this.el.querySelector(".fh-tbl__table");
    const ths = table ? [...table.querySelectorAll("thead th")] : [];
    const firstCol = ths.length && this.el.dataset.filters === "band" ? ths.slice(0, (ths[0].classList.contains("fh-tbl__check") ? 2 : 1)).reduce((s, th) => s + th.getBoundingClientRect().width, 0) - (band.getBoundingClientRect().left - this.el.getBoundingClientRect().left) : 0;
    const tracks = parts.map((p, i) => {
      const key = p.dataset.filter ?? p.dataset.open ?? "search";
      if (this.state.filterWidths[key]) return `${this.state.filterWidths[key]}px`;
      if (key === "search") return "3.25rem";
      if (i === 0 && firstCol > 80) return `${Math.round(firstCol)}px`;
      return "minmax(8rem, 1fr)";
    });
    band.style.setProperty("--fh-tbl-filter-cols", tracks.join(" "));
    let x = 0;
    const grips = [...band.querySelectorAll(".fh-tbl__grip")];
    parts.forEach((p, i) => { x += p.getBoundingClientRect().width; if (grips[i]) grips[i].style.insetInlineStart = `${x}px`; });
  }

  /* —— menus —— */
  openMenu(button, kind, key) {
    const m = this.menu;
    this.menuFor = { kind, key, button };
    m.innerHTML = kind === "level" ? this.levelMenu() : kind === "options" ? this.optionsMenu() : kind === "sort" ? this.sortMenu() : this.filterMenu(key);
    m.setAttribute("role", kind === "options" ? "dialog" : "menu");
    m.setAttribute("aria-label", kind === "level" ? "Show these records as" : kind === "options" ? "Table options" : kind === "sort" ? "Sort" : `Filter ${labelOf(this.field(key))}`);
    const anchor = `--${m.id}`;
    button.style.setProperty("anchor-name", anchor);
    m.style.setProperty("position-anchor", anchor);
    for (const b of this.el.querySelectorAll('[aria-expanded="true"][data-open], [aria-expanded="true"][data-filter]')) b.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-expanded", "true");
    if (!m.matches(":popover-open")) m.showPopover();
    m.querySelector('[aria-checked="true"], button, input')?.focus();
  }
  closeMenu() { if (this.menu.matches(":popover-open")) this.menu.hidePopover(); this.menuFor?.button?.setAttribute("aria-expanded", "false"); }
  head(title, label, hint) { return `<header class="fh-menu__head"><span class="fh-menu__title">${esc(title)}</span><span class="fh-menu__label">${esc(label)}</span><small class="fh-menu__hint">${esc(hint)}</small></header>`; }
  levelMenu() {
    const tiles = LEVELS.filter((l) => this.levels.includes(l.id)).map((l) => `<button class="fh-menu__item" type="button" role="menuitemradio" aria-checked="${l.id === this.state.level}" data-level="${l.id}"><span class="fh-menu__line"><span class="fh-icon-tile" data-tone="${esc(this.cfg.tone ?? "accent")}">${icon(l.icon)}</span></span><span class="fh-menu__name">${l.label}</span><small class="fh-menu__note">${l.note}</small></button>`).join("");
    return `${this.head("Show as", "Same data", "Switch on the fly")}<div class="fh-menu__grid">${tiles}</div>`;
  }
  optionsMenu() {
    const o = this.state.options;
    const word = o.frost < 15 ? "Clear" : o.frost < 70 ? "Frost" : o.frost < 100 ? "Frost, heavy" : "Solid";
    const seg = (name) => `<div class="fh-menu__item" role="group" aria-label="${OPTION_NAMES[name]}"><span class="fh-menu__line" style="inline-size: 100%"><fieldset class="fh-segmented fh-segmented--sm" data-fh="SEG"><legend class="fh-sr-only">${OPTION_NAMES[name]}</legend>${OPTIONS[name].map(([v, l]) => `<label><input type="radio" name="${esc(this.id)}-${name}" value="${v}" data-opt="${name}"${o[name] === v ? " checked" : ""}> ${l}</label>`).join("")}</fieldset></span><span class="fh-menu__name">${OPTION_NAMES[name]}</span></div>`;
    const frost = `<div class="fh-menu__item" role="group" aria-label="Background" style="grid-column: span 2"><span class="fh-menu__line" style="inline-size: 100%; flex-direction: column; align-items: stretch"><input type="range" min="0" max="100" step="5" value="${o.frost}" aria-label="Background frost" data-opt="frost" style="accent-color: var(--fh-color-accent)"></span><span class="fh-menu__name">Background</span><small class="fh-menu__note">${word} · ${o.frost}% · default ${LEVEL_DEFAULTS[this.state.level].frost}%</small></div>`;
    return `${this.head("Table options", LEVELS.find((l) => l.id === this.state.level).label, "Saved in this browser")}<div class="fh-menu__grid">${frost}${(this.state.level === "card" ? ["rows", "filters", "spacing", "editing"] : ["filters", "rules", "spacing", "header", "editing"]).map(seg).join("")}</div><div class="fh-menu__rail"><button type="button" role="menuitem" data-reset="options">${icon("rotate-ccw")}Reset options</button><button type="button" role="menuitem" data-reset="columns">${icon("columns-3")}Reset columns</button></div>`;
  }
  sortMenu() {
    const s = this.state.sort;
    const tiles = this.columns().map((f) => `<button class="fh-menu__item" type="button" role="menuitemradio" aria-checked="${s?.key === f.key}" data-sort="${esc(f.key)}"><span class="fh-menu__line">${icon(s?.key === f.key && s.dir === "desc" ? "arrow-down" : "arrow-up")}</span><span class="fh-menu__name">${esc(labelOf(f))}</span>${s?.key === f.key ? `<small class="fh-menu__note">${s.dir === "desc" ? "High to low" : "Low to high"} · again to flip</small>` : ""}</button>`).join("");
    return `${this.head("Sort", "By one field", "")}<div class="fh-menu__grid">${tiles}</div><div class="fh-menu__rail"><button type="button" role="menuitem" data-sort="">${icon("x")}No sort</button></div>`;
  }
  filterMenu(key) {
    const f = this.field(key);
    const picked = this.state.filters[key] ?? [];
    const values = f.options?.length ? f.options : [...new Map(this.rows.flatMap((r) => [].concat(r[key] ?? [])).map((v) => [textOf(f, v), v])).values()];
    const tiles = values.map((o) => { const v = optValue(o) ?? textOf(f, o); const sample = f.options?.length ? (shapeOf(f) === "options" ? [v] : v) : o; return `<button class="fh-menu__item" type="button" role="menuitemcheckbox" aria-checked="${picked.includes(v)}" data-pick="${esc(v)}"><span class="fh-menu__line">${renderValue(f, sample, "cell", { variant: this.choice[key] })}</span><span class="fh-menu__name">${esc(textOf(f, sample) ?? v)}</span><small class="fh-menu__note">${this.rows.filter((r) => [].concat(r[key]).some((x) => (optValue(x) ?? textOf(f, x)) === v)).length} records</small></button>`; }).join("");
    return `${this.head(labelOf(f), "Filter", `${picked.length || "No"} picked`)}<div class="fh-menu__grid">${tiles}</div><div class="fh-menu__rail"><button type="button" role="menuitem" data-clear="${esc(key)}">${icon("x")}Clear</button><button type="button" role="menuitem" data-done>${icon("check")}Done</button></div>`;
  }

  /* —— interaction —— */
  bind() {
    const el = this.el, m = this.menu;
    el.addEventListener("click", (e) => {
      const t = e.target;
      const open = t.closest("[data-open]");
      if (open && el.contains(open) && !m.contains(open)) {
        if (open.dataset.open === "search") { this._searching = true; this.render(); this.el.querySelector("[data-search]")?.focus(); return; }
        return this.menuFor?.button === open && m.matches(":popover-open") ? this.closeMenu() : this.openMenu(open, open.dataset.open);
      }
      const fb = t.closest("[data-filter]");
      if (fb && !m.contains(fb)) return this.openMenu(fb, "filter", fb.dataset.filter);
      const sel = t.closest("[data-select]");
      if (sel) { const id = sel.dataset.select; sel.checked ? this.state.selected.add(id) : this.state.selected.delete(id); return this.render(); }
      const all = t.closest("[data-select-all]");
      if (all) { this.state.selected = all.checked ? new Set(this.visibleRows().map((r, i) => String(r.id ?? i))) : new Set(); return this.render(); }
      const td = t.closest("td[data-key], dd[data-key]");
      if (td && !t.closest("a, button, input") && this.state.options.editing === "on") this.editCell(td);
    });
    el.addEventListener("dblclick", (e) => { if (e.target.closest("[data-rename]")) this.rename(); });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches?.("[data-rename]")) { e.preventDefault(); this.rename(); } });
    el.addEventListener("input", (e) => {
      if (e.target.matches("[data-search]")) { this.state.query = e.target.value; const pos = e.target.selectionStart; this.render(); const s = this.el.querySelector("[data-search]"); s?.focus(); s?.setSelectionRange(pos, pos); this.emit("fh:filters-change", this.filterDetail()); }
    });
    m.addEventListener("input", (e) => { if (e.target.dataset.opt === "frost") { this.state.options.frost = Number(e.target.value); el.style.setProperty("--fh-tbl-frost", this.state.options.frost); const note = e.target.closest(".fh-menu__item")?.querySelector(".fh-menu__note"); if (note) note.textContent = `${this.state.options.frost}% · default ${LEVEL_DEFAULTS[this.state.level].frost}%`; } });
    m.addEventListener("change", (e) => {
      const opt = e.target.dataset.opt;
      if (!opt) return;
      this.state.options[opt] = opt === "frost" ? Number(e.target.value) : e.target.value;
      this.save(); this.emit("fh:options-change", { options: { ...this.state.options } });
      if (opt !== "frost") { const b = this.menuFor; this.render(); m.innerHTML = this.optionsMenu(); if (b) this.reanchor("options"); }
    });
    m.addEventListener("click", (e) => {
      const t = e.target;
      const lv = t.closest("[data-level]");
      if (lv) return this.setLevel(lv.dataset.level);
      const so = t.closest("[data-sort]");
      if (so) { const k = so.dataset.sort; const s = this.state.sort; this.state.sort = !k ? null : s?.key === k ? { key: k, dir: s.dir === "asc" ? "desc" : "asc" } : { key: k, dir: "asc" }; this.render(); m.innerHTML = this.sortMenu(); this.reanchor("sort"); return this.emit("fh:filters-change", this.filterDetail()); }
      const pick = t.closest("[data-pick]");
      if (pick) { const k = this.menuFor.key, v = pick.dataset.pick; const cur = new Set(this.state.filters[k] ?? []); cur.has(v) ? cur.delete(v) : cur.add(v); this.state.filters[k] = [...cur]; this.render(); m.innerHTML = this.filterMenu(k); this.reanchor("filter", k); return this.emit("fh:filters-change", this.filterDetail()); }
      const clear = t.closest("[data-clear]");
      if (clear) { delete this.state.filters[clear.dataset.clear]; this.render(); this.closeMenu(); return this.emit("fh:filters-change", this.filterDetail()); }
      if (t.closest("[data-done]")) return this.closeMenu();
      const reset = t.closest("[data-reset]");
      if (reset?.dataset.reset === "options") { this.state.options = { spacing: "md", editing: "on", ...LEVEL_DEFAULTS[this.state.level] }; this.save(); this.render(); m.innerHTML = this.optionsMenu(); this.reanchor("options"); return this.emit("fh:options-change", { options: { ...this.state.options } }); }
      if (reset?.dataset.reset === "columns") { this.state.order = this.fields.map((f) => f.key); this.state.pinned = 1; this.state.primary = this.cfg.primary ?? this.fields[0]?.key; this.state.filterWidths = {}; this.save(); this.render(); this.closeMenu(); return this.emit("fh:columns-change", this.columnsDetail()); }
    });
    m.addEventListener("toggle", (e) => { if (e.newState === "closed") this.menuFor?.button?.setAttribute("aria-expanded", "false"); });
    el.addEventListener("pointerdown", (e) => this.pointer(e));
  }
  reanchor(kind, key) {
    const sel = kind === "filter" ? `[data-filter="${CSS.escape(key)}"]` : `[data-open="${kind}"]`;
    const b = this.el.querySelector(sel);
    if (!b) return;
    this.menuFor = { kind, key, button: b };
    b.style.setProperty("anchor-name", `--${this.menu.id}`);
    b.setAttribute("aria-expanded", "true");
  }
  filterDetail() { return { filters: { ...this.state.filters }, sort: this.state.sort, query: this.state.query }; }
  columnsDetail() { return { order: [...this.state.order], pinned: this.state.pinned, primary: this.state.primary }; }

  /** Pointer drags: a column to a new place, the pin handle, a filter separator. */
  pointer(e) {
    const drag = e.target.closest("[data-drag]"), pin = e.target.closest("[data-pin]"), grip = e.target.closest("[data-grip]");
    if (!drag && !pin && !grip) return;
    e.preventDefault();
    const scroll = this.el.querySelector(".fh-tbl__scroll");
    const ths = scroll ? [...scroll.querySelectorAll("thead th[data-key]")] : [];
    const box = scroll?.getBoundingClientRect();
    let line = null, target = null;
    const move = (ev) => {
      if (drag) {
        const key = drag.dataset.drag;
        ths.find((t) => t.dataset.key === key)?.setAttribute("data-dragging", "");
        const i = ths.findIndex((t) => ev.clientX < t.getBoundingClientRect().left + t.getBoundingClientRect().width / 2);
        target = Math.max(1, i === -1 ? ths.length : i);
        const ref = ths[target]?.getBoundingClientRect().left ?? ths.at(-1).getBoundingClientRect().right;
        line ??= scroll.appendChild(Object.assign(document.createElement("span"), { className: "fh-tbl__insert" }));
        line.style.insetInlineStart = `${ref - box.left + scroll.scrollLeft}px`;
      } else if (pin) {
        const i = ths.reduce((best, t, idx) => Math.abs(ev.clientX - t.getBoundingClientRect().right) < Math.abs(ev.clientX - ths[best].getBoundingClientRect().right) ? idx : best, 0);
        if (i + 1 !== this.state.pinned) { this.state.pinned = i + 1; this.applyPins(); }
      } else if (grip) {
        const parts = [...this.el.querySelectorAll(".fh-tbl__filter")];
        const p = parts[Number(grip.dataset.grip)];
        const w = Math.max(64, Math.round(ev.clientX - p.getBoundingClientRect().left));
        this.state.filterWidths[p.dataset.filter ?? p.dataset.open] = w;
        grip.setAttribute("data-dragging", "");
        this.applyFilterWidths();
      }
    };
    const up = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      line?.remove();
      if (drag && target != null) {
        const keys = this.columns().map((f) => f.key);
        const key = drag.dataset.drag;
        const from = keys.indexOf(key);
        keys.splice(from, 1);
        keys.splice(target > from ? target - 1 : target, 0, key);
        this.state.order = [...keys, ...this.state.order.filter((k) => !keys.includes(k))];
        this.render();
      }
      if (pin || drag) this.emit("fh:columns-change", this.columnsDetail());
      if (grip) this.emit("fh:filters-change", { ...this.filterDetail(), widths: { ...this.state.filterWidths } });
      this.save();
      this.el.querySelectorAll("[data-dragging]").forEach((n) => n.removeAttribute("data-dragging"));
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
  }

  /* —— editing in place —— */
  rename() {
    const name = this.el.querySelector("[data-rename]");
    if (!name) return;
    const prev = this.title;
    name.outerHTML = `<input class="fh-tbl__rename" value="${esc(prev)}" aria-label="Table title" data-renaming><span class="fh-tbl__hint">Enter saves · Esc cancels</span>`;
    const input = this.el.querySelector("[data-renaming]");
    input.focus(); input.select();
    let done = false;
    const finish = (keep) => {
      if (done) return; done = true;
      const next = input.value.trim();
      if (keep && next && next !== prev) { this.title = next; this.emit("fh:title-change", { title: next, previous: prev }); }
      this.render();
    };
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") finish(true); if (e.key === "Escape") finish(false); });
    input.addEventListener("blur", () => finish(true));
  }
  editCell(td) {
    if (td.hasAttribute("data-editing")) return;
    const f = this.field(td.dataset.key);
    const tr = td.closest("[data-row]");
    const row = this.rows.find((r, i) => String(r.id ?? i) === tr?.dataset.row);
    if (!f || !row || f.readOnly || isReadOnly(f.semanticType) || f.key === "id") return;
    const shape = shapeOf(f);
    if (["option", "options"].includes(shape) && f.options?.length) return this.pickCell(td, f, row);
    if (!["text", "prose", "number", "money", "temporal", "link", "code"].includes(shape)) return;
    const prev = row[f.key];
    const type = shape === "number" || shape === "money" ? "number" : shape === "temporal" ? "date" : shape === "link" ? "url" : "text";
    const val = shape === "money" ? (prev?.amount ?? prev) : shape === "temporal" ? String(prev ?? "").slice(0, 10) : prev;
    td.setAttribute("data-editing", "");
    td.innerHTML = `<input class="fh-tbl__edit" type="${type}" value="${esc(val ?? "")}" aria-label="${esc(labelOf(f))}"${type === "number" ? ' step="any"' : ""}>`;
    const input = td.firstElementChild;
    input.focus();
    let done = false;
    const finish = (keep) => {
      if (done) return; done = true;
      let next = input.value;
      if (type === "number") next = next === "" ? null : Number(next);
      if (shape === "money" && prev && typeof prev === "object") next = { ...prev, amount: next };
      if (keep && JSON.stringify(next) !== JSON.stringify(prev)) this.commit(row, f, next, prev);
      else this.render();
    };
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") finish(true); if (e.key === "Escape") finish(false); });
    input.addEventListener("blur", () => finish(true));
  }
  pickCell(td, f, row) {
    const m = this.menu;
    const prev = row[f.key];
    this.menuFor = { kind: "cell", key: f.key, button: td };
    td.style.setProperty("anchor-name", `--${m.id}`);
    m.style.setProperty("position-anchor", `--${m.id}`);
    m.innerHTML = `${this.head(labelOf(f), "Change to", textOf(f, prev) ?? "")}<div class="fh-menu__grid">${f.options.map((o) => { const v = optValue(o); return `<button class="fh-menu__item" type="button" role="menuitemradio" aria-checked="${[].concat(prev).includes(v)}" data-set="${esc(v)}"><span class="fh-menu__line">${renderValue(f, shapeOf(f) === "options" ? [v] : v, "cell", { variant: this.choice[f.key] })}</span><span class="fh-menu__name">${esc(o.label ?? v)}</span></button>`; }).join("")}</div>`;
    const onPick = (e) => {
      const b = e.target.closest("[data-set]");
      if (!b) return;
      m.removeEventListener("click", onPick);
      const v = b.dataset.set;
      const next = shapeOf(f) === "options" ? ([].concat(prev ?? []).includes(v) ? [].concat(prev).filter((x) => x !== v) : [...[].concat(prev ?? []), v]) : v;
      this.closeMenu();
      this.commit(row, f, next, prev);
    };
    m.addEventListener("click", onPick);
    if (!m.matches(":popover-open")) m.showPopover();
  }
  commit(row, f, value, previous) {
    row[f.key] = value;
    const id = String(row.id ?? this.rows.indexOf(row));
    this.render();
    const td = () => this.el.querySelector(`[data-row="${CSS.escape(id)}"] [data-key="${CSS.escape(f.key)}"]`);
    td()?.setAttribute("data-saved", "");
    this.emit("fh:change", { row, key: f.key, value, previous, revert: () => { row[f.key] = previous; this.render(); td()?.setAttribute("data-failed", ""); } });
  }

  /* —— public —— */
  setLevel(id) {
    if (!LEVELS.some((l) => l.id === id)) return;
    this.state.level = id;
    this.state.options = { ...this.state.options, ...LEVEL_DEFAULTS[id], spacing: this.state.options.spacing, editing: this.state.options.editing };
    this.closeMenu(); this.save(); this.render();
    this.emit("fh:level-change", { level: id });
  }
  setPrimary(key) { if (!this.field(key)) return; this.state.primary = key; this.save(); this.render(); this.emit("fh:columns-change", this.columnsDetail()); }
  setRows(rows) { this.rows = rows; this.render(); }
  setTitle(title) { this.title = title; this.render(); }
}

/** Levels the data can fill: every level here works for any fields (board and timeline come with their wave). */
export const levelsFor = () => LEVELS.map((l) => l.id);

function boot() {
  for (const el of document.querySelectorAll("[data-fh-table-surface]:not([data-fh-ready])")) {
    const src = el.querySelector(':scope > script[type="application/json"]');
    try { el.dataset.fhReady = ""; el.fhTable = new TableSurface(el, src ? JSON.parse(src.textContent) : {}); } catch (err) { console.error("Firehorse table surface:", err); }
  }
}
if (typeof document !== "undefined") {
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
  (globalThis.Firehorse ??= {}).TableSurface = TableSurface;
}
