/*!
 * Firehorse table surface: dist/table-surface.js · MIT
 * ---------------------------------------------------------------
 * TBL-5, the Firehorse data tables relay (Rascode, 2026-11-18). One surface draws the same fields and rows at any
 * level: data, grid, simple, compact, list, card, sidecar (wave 1), and tree, timeline, gallery, board and matrix
 * (wave 2). A level is offered only when the data can fill it (levelsFor). Built from parts: every value is a Values
 * part (renderValue, the data display contract), every menu is the Display menu (DRP-4.2), the column display menu
 * is column-menu.js. Nothing here restyles a part.
 *
 *   import { TableSurface } from "firehorse/table-surface";
 *   const t = new TableSurface(el, { id: "pipeline", title: "Client pipeline", eyebrow: "Organizations",
 *     icon: "briefcase", tone: "sky", primary: "org", level: "data", fields, rows });
 *   <section data-fh-table-surface><script type="application/json">{ …the same config… }</script></section>
 *
 * Config beyond fields and rows: parent (the key of the field that holds a row's parent, for the tree), line and
 * badges (the fields under the title in Title and line), timeline ({ start, end, duration, progress, milestone,
 * depends }), matrix ({ rows, cols, figure }), board (the lane field), group (the group field), cardFields, hidden,
 * frozen (row => true for rows the app locks, e.g. a signed invoice), rowActions ([{ id, label, icon }]),
 * loading (a skeleton until setRows), now (a Date, for the timeline's today), levels (to narrow the switcher).
 *
 * State sticks: pass persist: { load() → state | Promise, save(state) } (or listen for fh:state-change { state }) and the
 * app keeps it per signed-in user, so the table comes back as the viewer left it on any device; state: {…} seeds it.
 * This browser keeps a copy too (store: false turns that off).
 * Events (each bubbles, detail carries table):
 *   fh:title-change { title, previous }                 fh:change { row, key, value, previous, revert() }
 *   fh:level-change { level }                           fh:options-change { options }
 *   fh:columns-change { order, pinned, primary, hidden } fh:filters-change { filters, sort, query }
 *   fh:fields-change { hidden, cardFields }             fh:freeze-change { row, frozen }
 *   fh:row-open { row, choice }                         fh:row-action { row, action }
 *   fh:bulk-action { rows, action }                     fh:state-change { state }
 */
import { renderValue, resolveValue, isEmpty, isReadOnly, textOf, initialsOf } from "./values.js";
import { menuTrigger, bindColumnMenu, presentationStore } from "./column-menu.js";

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const icon = (name) => `<i class="fh-icon fh-icon--${esc(name)}" aria-hidden="true"></i>`;
const DAY = 864e5;
let seq = 0;

/** The levels, in the switcher's order. needs: what the data must hold for the level to be offered. */
export const LEVELS = Object.freeze([
  { id: "data", label: "Data", icon: "table-2", note: "Filters, grid, pin, select" },
  { id: "grid", label: "Grid", icon: "columns-3", note: "Grid lines, no toolbar" },
  { id: "simple", label: "Simple", icon: "rows-3", note: "Horizontal rules only" },
  { id: "compact", label: "Compact", icon: "menu", note: "Dense rows" },
  { id: "list", label: "List", icon: "list", note: "Title and description" },
  { id: "card", label: "Card", icon: "credit-card", note: "One record per row" },
  { id: "sidecar", label: "Sidecar", icon: "panel-right", note: "At a sidecar's width" },
  { id: "tree", label: "Tree", icon: "workflow", note: "Rows under their parents", needs: "a parent field" },
  { id: "timeline", label: "Timeline", icon: "calendar-days", note: "Bars on a date axis", needs: "a date field" },
  { id: "gallery", label: "Gallery", icon: "layout-grid", note: "Records as tiles", needs: "an image or a logo" },
  { id: "board", label: "Board", icon: "kanban", note: "Cards in lanes", needs: "a single-choice field" },
  { id: "matrix", label: "Matrix", icon: "panels-top-left", note: "Two fields and a figure", needs: "two choice fields and a figure" },
]);
const TABLE_LEVELS = new Set(["data", "grid", "simple", "compact", "sidecar", "tree"]);
const CARDISH = new Set(["card", "list", "gallery", "board"]);

/** Each level's own defaults (Table options start here; the viewer moves from them). */
const LEVEL_DEFAULTS = {
  data: { frost: 85, filters: "band", rules: "grid", header: "toned" },
  grid: { frost: 85, filters: "hidden", rules: "grid", header: "toned" },
  simple: { frost: 60, filters: "hidden", rules: "rows", header: "flat" },
  compact: { frost: 60, filters: "hidden", rules: "rows", header: "flat" },
  list: { frost: 100, filters: "hidden", rules: "rows", header: "flat" },
  card: { frost: 100, filters: "hidden", rules: "rows", header: "flat" },
  sidecar: { frost: 100, filters: "hidden", rules: "rows", header: "flat" },
  tree: { frost: 85, filters: "hidden", rules: "grid", header: "toned" },
  timeline: { frost: 100, filters: "hidden", rules: "rows", header: "toned" },
  gallery: { frost: 100, filters: "hidden", rules: "rows", header: "flat" },
  board: { frost: 100, filters: "hidden", rules: "rows", header: "flat" },
  matrix: { frost: 85, filters: "hidden", rules: "grid", header: "toned" },
};
const OPTIONS = {
  filters: [["band", "Band"], ["head", "Head"], ["hidden", "Off"]],
  rules: [["grid", "Grid"], ["rows", "Rows"], ["none", "None"]],
  spacing: [["sm", "S"], ["md", "M"], ["lg", "L"], ["xl", "XL"]],
  header: [["toned", "Toned"], ["flat", "Flat"], ["hidden", "Off"]],
  editing: [["on", "On"], ["off", "Off"]],
  rows: [["flush", "Flush"], ["toned", "Toned"]],
  records: [["row", "Rows"], ["collapse", "Collapsed"]],
  inner: [["etch", "Soft etch"], ["none", "No line"]],
  zoom: [["day", "Day"], ["week", "Week"], ["month", "Month"]],
};
const OPTION_NAMES = { filters: "Filters", rules: "Rules", spacing: "Row spacing", header: "Header", editing: "Editing", rows: "Rows", records: "Records", inner: "Lines inside a record", zoom: "Zoom" };
/** The Table options tiles per level, after Background. "@x" is a field picker or a setup button. */
const OPTION_TILES = {
  data: ["filters", "rules", "spacing", "header", "editing"],
  grid: ["filters", "rules", "spacing", "header", "editing"],
  simple: ["filters", "rules", "spacing", "header", "editing"],
  compact: ["filters", "rules", "spacing", "header", "editing"],
  sidecar: ["spacing", "editing"],
  tree: ["rules", "spacing", "header", "editing"],
  list: ["@group", "spacing", "editing", "@fields"],
  card: ["rows", "records", "inner", "@group", "spacing", "editing", "@fields"],
  gallery: ["@group", "editing", "@fields"],
  board: ["@board", "editing", "@fields"],
  timeline: ["zoom", "@timeline"],
  matrix: ["rules", "@matrix"],
};
/** The day width per zoom, and how the axis is labelled. */
const ZOOM = { day: { w: 4.5, top: "week", bottom: "day" }, week: { w: 2.25, top: "week", bottom: "day" }, month: { w: 0.65, top: "month", bottom: "week" } };

const shapeOf = (f) => resolveValue(f, "cell").shape;
const kindOf = (f) => resolveValue(f, "cell").kind;
const labelOf = (f) => f?.label ?? f?.key ?? "";
const optValue = (o) => (o && typeof o === "object" ? o.value ?? o.label ?? o.id : o);
const isChoice = (f) => shapeOf(f) === "option";
const isFigure = (f) => ["money", "number"].includes(shapeOf(f)) && !["id", "duration"].includes(kindOf(f));
const isDate = (f) => shapeOf(f) === "temporal" && kindOf(f) !== "time";
const isImage = (f) => shapeOf(f) === "file" && ["image", "photo", "logo", "cover", "screenshot"].includes(kindOf(f)) && !f.multiple;
const isFace = (f) => ["avatar-ref", "avatar-name"].includes(resolveValue(f, "card").variant) || ["avatar-ref", "avatar-name"].includes(resolveValue(f, "cell").variant);
const isParent = (f) => f.parent === true || f.relation === "parent" || /^parent(_id|_key)?$/i.test(f.key);
const isSingleEntity = (f) => shapeOf(f) === "entity" && !resolveValue(f, "cell").multiple && !isParent(f);
const idOf = (r, i) => String(r?.id ?? i);
const refId = (v) => (v && typeof v === "object" ? v.id ?? v.key ?? v.value : v);
const asDate = (v) => {
  if (v == null || v === "") return null;
  const d = v instanceof Date ? v : /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? new Date(`${v}T00:00:00`) : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysBetween = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY);
const weekOf = (d) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / DAY + 1) / 7); };

/** Levels the data can fill: a tree needs a parent field, a timeline a date, a gallery an image or a logo, a board a
 *  single-choice field with its options, a matrix two fields to cross and a figure. */
export function levelsFor(fields = [], opts = {}) {
  const parent = opts.parent ? fields.some((f) => f.key === opts.parent) : fields.some(isParent);
  const crossable = fields.filter((f) => (isChoice(f) || isSingleEntity(f)) && !isParent(f));
  return LEVELS.filter((l) => {
    if (l.id === "tree") return parent;
    if (l.id === "timeline") return fields.some(isDate);
    if (l.id === "gallery") return fields.some((f) => isImage(f) || isFace(f));
    if (l.id === "board") return fields.some((f) => isChoice(f) && f.options?.length);
    if (l.id === "matrix") return crossable.length >= 2 && crossable.some((f) => isChoice(f) && f.options?.length) && fields.some(isFigure);
    return true;
  }).map((l) => l.id);
}

export class TableSurface {
  constructor(el, config = {}) {
    this.el = el;
    this.cfg = config;
    this.id = config.id ?? (el.id || `fh-tbl-${++seq}`);
    this.fields = config.fields ?? [];
    this.rows = config.rows ?? [];
    this.title = config.title ?? "";
    this.loading = config.loading === true;
    const fits = levelsFor(this.fields, config);
    this.levels = (config.levels ?? LEVELS.map((l) => l.id)).filter((id) => fits.includes(id));
    this.storeKey = `fh:table:${this.id}`;
    this.keep = config.store !== false;
    const saved = { ...this.load(), ...(config.state ?? {}) };
    let level = saved.level ?? config.level ?? "data";
    if (!this.levels.includes(level)) level = this.levels.includes(config.level) ? config.level : this.levels[0] ?? "data";
    this.state = {
      level,
      order: (saved.order ?? this.fields.map((f) => f.key)).filter((k) => this.fields.some((f) => f.key === k)),
      primary: saved.primary ?? config.primary ?? this.fields[0]?.key,
      pinned: saved.pinned ?? config.pinned ?? 1,
      filterWidths: saved.filterWidths ?? {},
      options: { spacing: "md", rows: "flush", records: "row", inner: "etch", zoom: "week", editing: config.editable === false ? "off" : "on", ...LEVEL_DEFAULTS[level], ...(config.options ?? {}), ...(saved.options ?? {}) },
      filters: saved.filters ?? {},
      sort: saved.sort ?? config.sort ?? null,
      hidden: saved.hidden ?? config.hidden ?? this.fields.filter((f) => f.hidden === true).map((f) => f.key),
      cardFields: saved.cardFields ?? config.cardFields ?? null,
      group: saved.group ?? config.group ?? null,
      board: saved.board ?? config.board ?? null,
      folded: saved.folded ?? [],
      tiers: saved.tiers ?? {},
      timeline: saved.timeline ?? config.timeline ?? {},
      matrix: saved.matrix ?? config.matrix ?? {},
      query: "",
      selected: new Set(),
      open: new Set(),
      frozen: new Set(saved.frozen ?? []),
    };
    if (saved.title) this.title = saved.title;
    for (const f of this.fields) if (!this.state.order.includes(f.key)) this.state.order.push(f.key);
    this.parentKey = config.parent ?? this.fields.find(isParent)?.key ?? null;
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
      options: (k) => ({ row: this.rows.find((r) => !isEmpty(r[k])), locale: config.locale, now: config.now, currency: config.currency, ...this.tierOpts(k, this.rows.find((r) => !isEmpty(r[k])) ?? {}) }),
      pick: (k, v) => { v ? (this.choice[k] = v) : delete this.choice[k]; this.pres.save(this.choice); this.emit("fh:presentation-change", { key: k, variant: v ?? null }); this.render(); },
      actions: (k) => [
        ...(k === this.state.primary ? [] : [{ id: "primary", label: "Set as primary field", icon: "lock" }, ...(TABLE_LEVELS.has(this.state.level) ? [{ id: "pin", label: "Pin up to here", icon: "pin" }] : [])]),
        ...(k === this.state.primary ? [] : [{ id: "hide", label: "Hide field", icon: "eye-off" }]),
      ],
      act: (k, id) => {
        if (id === "primary") return this.setPrimary(k);
        if (id === "hide") return this.toggleField(k, false);
        if (id === "pin") { const i = this.columns().findIndex((f) => f.key === k); if (i >= 0) { this.state.pinned = i + 1; this.save(); this.applyPins(); this.emit("fh:columns-change", this.columnsDetail()); } }
      },
      // Title and line: the Tiers section, each tier from any field and shown its own way (Rascode, 2026-11-19).
      section: (k) => (shapeOf(this.field(k)) === "text" ? this.tiersMarkup(k) : ""),
      sectionChange: (k, name, value) => this.setTier(k, name, value),
    });
  }

  /** Apply a state the app loaded (e.g. from the server after sign-in). */
  restore(state = {}) {
    const st = this.state;
    if (state.level && this.levels.includes(state.level)) st.level = state.level;
    if (state.order) st.order = state.order.filter((k) => this.field(k));
    for (const k of ["primary", "pinned", "filterWidths", "filters", "sort", "hidden", "cardFields", "group", "board", "folded", "tiers", "timeline", "matrix"]) if (state[k] != null) st[k] = state[k];
    if (state.frozen) st.frozen = new Set(state.frozen);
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
    const { level, order, primary, pinned, filterWidths, options, filters, sort, hidden, cardFields, group, board, folded, tiers, timeline, matrix, frozen } = this.state;
    return { title: this.title, level, order, primary, pinned, filterWidths, options, filters, sort, hidden, cardFields, group, board, folded, tiers, timeline, matrix, frozen: [...frozen], choice: { ...this.choice } };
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
  rowById(id) { return this.rows.find((r, i) => idOf(r, i) === String(id)); }
  rid(r) { return idOf(r, this.rows.indexOf(r)); }
  /** The columns in order, the primary field first, hidden fields left out. */
  columns() {
    const { order, primary, hidden } = this.state;
    const keys = [primary, ...order.filter((k) => k !== primary && !hidden.includes(k))];
    const f = keys.map((k) => this.field(k)).filter((x) => x && resolveValue(x, "cell").variant);
    return this.state.level === "sidecar" ? f.slice(0, 3) : f;
  }
  /** The fields a card shows after its lead, in order: the card's own pick (Table options › Fields), or the first columns. */
  cardColumns(n = 4) {
    const own = this.state.cardFields;
    const list = own ? own.map((k) => this.field(k)).filter((f) => f && f.key !== this.state.primary) : this.columns().slice(1, n + 1);
    return list.filter((f) => resolveValue(f, "card").variant);
  }
  /** The summary line: the primary field, the status and the key figure (Rascode, 2026-11-18). */
  summary() {
    const pool = [...this.columns().slice(1), ...this.fields.filter((f) => !this.state.hidden.includes(f.key))];
    return { status: pool.find((f) => isChoice(f) && f.key !== this.state.primary), figure: pool.find(isFigure) };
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
  filtering() { return Boolean(this.state.query) || Object.values(this.state.filters).some((v) => v?.length); }

  /* —— Title and line: tiers per field —— */
  tiers(k) {
    const t = this.state.tiers[k] ?? {};
    const others = this.fields.filter((f) => f.key !== k && !isParent(f));
    const line = "line" in t ? t.line : (this.cfg.line ?? others.find((f) => shapeOf(f) === "prose")?.key ?? others.find((f) => shapeOf(f) === "link")?.key ?? null);
    const badges = "badges" in t ? t.badges : (this.cfg.badges ?? others.find((f) => shapeOf(f) === "options")?.key ?? null);
    return { line, lineAs: t.lineAs ?? "quiet", badges, badgesAs: t.badgesAs ?? "chips" };
  }
  tierOpts(k, row) {
    if (shapeOf(this.field(k)) !== "text") return {};
    const t = this.tiers(k), out = {};
    if (t.line && this.field(t.line)) out.line = { field: this.field(t.line), value: row?.[t.line], as: t.lineAs };
    if (t.badges && this.field(t.badges)) out.badges = { field: this.field(t.badges), value: row?.[t.badges], as: t.badgesAs };
    return out;
  }
  setTier(k, name, value) {
    this.state.tiers[k] = { ...this.tiers(k), [name]: value === "" ? null : value };
    // Picking a tier's field shows the tiers display that carries it.
    if ((name === "badges" || name === "badgesAs") && value) this.choice[k] = "title-tiers";
    else if ((name === "line" || name === "lineAs") && value && !this.choice[k]?.startsWith?.("title")) this.choice[k] = "title-line";
    this.pres.save(this.choice);
    this.save(); this.render();
  }
  tiersMarkup(k) {
    const t = this.tiers(k);
    const pick = (name, cur, allow) => `<span class="fh-select-wrap"><select class="fh-select" data-tier="${name}" aria-label="${name === "line" ? "Second line from" : "Badges from"}"><option value="">None</option>${this.fields.filter((f) => f.key !== k && allow(f)).map((f) => `<option value="${esc(f.key)}"${f.key === cur ? " selected" : ""}>${esc(labelOf(f))}</option>`).join("")}</select></span>`;
    const seg = (name, cur, opts) => `<fieldset class="fh-segment fh-segment--mode" data-fh-size="sm" data-fh="SEG"><legend class="fh-sr-only">Shown as</legend>${opts.map(([v, l]) => `<label><input type="radio" name="${esc(this.id)}-${k}-${name}" value="${v}" data-tier="${name}"${cur === v ? " checked" : ""}> ${l}</label>`).join("")}</fieldset>`;
    const row = (n, label, what, how) => `<div class="fh-tbl__tier"><span class="fh-tbl__tier-n">Tier ${n}</span><span class="fh-tbl__tier-what">${what}</span><span class="fh-tbl__tier-how">${how ?? `<small class="fh-menu__note">${esc(label)}</small>`}</span></div>`;
    return `<section class="fh-tbl__tiers" aria-label="Tiers"><header class="fh-menu__head"><span class="fh-menu__title">Tiers</span><span class="fh-menu__label">Each from any field</span><small class="fh-menu__hint">Shown its own way</small></header>
      ${row(1, "This field, the title", `<span class="fh-eyebrow-pill" data-tone="accent" data-fh="EYE-5.2"><span class="fh-eyebrow-pill__seg"><strong>${esc(labelOf(this.field(k)))}</strong></span><span class="fh-eyebrow-pill__seg">text</span></span>`)}
      ${row(2, "", pick("line", t.line, (f) => ["text", "prose", "link", "entity", "temporal", "code"].includes(shapeOf(f))), seg("lineAs", t.lineAs, [["quiet", "Quiet line"], ["two", "Two lines"], ["mono", "Mono"]]))}
      ${row(3, "", pick("badges", t.badges, (f) => ["options", "option", "entity"].includes(shapeOf(f))), seg("badgesAs", t.badgesAs, [["chips", "Toned chips"], ["outline", "Outlined chips"], ["dots", "Dots"], ["count", "Count"]]))}</section>`;
  }

  /** A value as its Values part. Narrow slots (cards, sidecar, gallery, board) take a link's short form. */
  cell(f, row, context = "cell", slot = "wide") {
    let variant = this.choice[f.key];
    const shape = shapeOf(f);
    if (!variant && f.key === this.state.primary && shape === "text" && this.tiers(f.key).line) variant = "title-line";
    if (slot === "narrow" && shape === "link" && kindOf(f) !== "email" && kindOf(f) !== "phone" && (!variant || ["link-pill", "link-chip"].includes(variant))) variant = "link-pill-short";
    return renderValue(f, row[f.key], context, { variant, row, locale: this.cfg.locale, now: this.cfg.now, currency: this.cfg.currency, ...this.tierOpts(f.key, row) });
  }
  isFrozen(row) { return row?.frozen === true || this.cfg.frozen?.(row) === true || this.state.frozen.has(this.rid(row)); }
  frozenMark(row) { return this.isFrozen(row) ? `<span class="fh-tbl__frozen" title="Frozen: no edits">${icon("lock")}<span class="fh-sr-only">Frozen</span></span>` : ""; }
  pickBox(row) { const id = esc(this.rid(row)); return `<label class="fh-tbl__pick"><input type="checkbox" aria-label="Select record" data-select="${id}"${this.state.selected.has(this.rid(row)) ? " checked" : ""}></label>`; }
  moreButton(row) { return `<button class="fh-tbl__more" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="More actions" data-row-menu="${esc(this.rid(row))}">${icon("ellipsis")}</button>`; }

  /* —— render —— */
  render() {
    const { level, options } = this.state;
    const el = this.el;
    el.classList.add("fh-tbl");
    Object.assign(el.dataset, { level, filters: options.filters, rules: options.rules, spacing: options.spacing, header: options.header, rows: options.rows ?? "flush", records: options.records ?? "row", inner: options.inner ?? "etch" });
    el.toggleAttribute("data-selecting", this.state.selected.size > 0);
    el.toggleAttribute("aria-busy", this.loading);
    el.style.setProperty("--fh-tbl-frost", options.frost);
    el.dataset.fh = `TBL-5.${LEVELS.findIndex((l) => l.id === level) + 1}`;
    const rows = this.visibleRows();
    const body = this.loading ? this.loadingMarkup() : !rows.length && !["timeline", "matrix"].includes(level) ? this.emptyMarkup() : this.bodyMarkup(level, rows);
    const menus = [...el.querySelectorAll(":scope > .fh-colmenu__menu, :scope > .fh-tbl__menu")];
    el.innerHTML = `${this.headMarkup()}${options.filters === "band" ? this.filtersMarkup() : ""}${this.bulkMarkup()}${body}${this.footMarkup(rows)}`;
    for (const m of menus) el.append(m);
    if (!this.menu.isConnected) el.append(this.menu);
    requestAnimationFrame(() => { this.applyPins(); this.applyFilterWidths(); this.applyBars(); });
    if (this._ready) this.save();
  }
  bodyMarkup(level, rows) {
    if (level === "list") return this.grouped(rows, (rs) => this.listMarkup(rs));
    if (level === "card") return this.grouped(rows, (rs) => this.cardsMarkup(rs));
    if (level === "gallery") return this.grouped(rows, (rs) => this.galleryMarkup(rs));
    if (level === "board") return this.boardMarkup(rows);
    if (level === "tree") return this.treeMarkup(rows);
    if (level === "timeline") return this.timelineMarkup(rows);
    if (level === "matrix") return this.matrixMarkup(rows);
    return this.tableMarkup(rows);
  }

  headMarkup() {
    const { level, options } = this.state;
    const lv = LEVELS.find((l) => l.id === level);
    const tone = esc(this.cfg.tone ?? "accent");
    const all = this.fields.filter((f) => f.key !== this.state.primary && !isParent(f));
    const shown = CARDISH.has(level) && this.state.cardFields ? this.cardColumns().length : all.filter((f) => !this.state.hidden.includes(f.key)).length;
    const zoom = level === "timeline" ? `<fieldset class="fh-segment fh-segment--mode" data-fh-size="sm" data-fh="SEG"><legend class="fh-sr-only">Zoom</legend>${OPTIONS.zoom.map(([v, l]) => `<label><input type="radio" name="${esc(this.id)}-zoom-head" value="${v}" data-zoom${options.zoom === v ? " checked" : ""}> ${l}</label>`).join("")}</fieldset><button class="fh-tbl__switch" type="button" data-today>${icon("target")}<span>Today</span></button>` : "";
    return `<header class="fh-head fh-head--ruled" data-fh="HGR-2.4" data-fh-size="sm">
      <span class="fh-icon-tile" data-tone="${tone}" data-fh="CUB">${icon(this.cfg.icon ?? "table-2")}</span>
      <div class="fh-head__text">${this.cfg.eyebrow ? `<p class="fh-head__eyebrow">${esc(this.cfg.eyebrow)}</p>` : ""}
        <h3 class="fh-head__title"><span class="fh-tbl__name" tabindex="0" title="Double-click to rename" data-rename>${esc(this.title)}</span><span class="fh-badge fh-badge--count" data-fh="BDG">${this.visibleRows().length}</span></h3></div>
      ${options.filters === "head" ? this.filtersMarkup() : `<span class="fh-tbl__spacer"></span>`}
      ${zoom}
      ${["timeline", "matrix"].includes(level) ? "" : `<button class="fh-tbl__switch" type="button" aria-haspopup="menu" aria-expanded="false" data-open="fields">${icon("eye")}<span><small>Fields</small> ${shown} of ${all.length}</span>${icon("chevron-down")}</button>`}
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
    const grips = parts.slice(0, -1).map((_, i) => `<span class="fh-handle fh-handle--resize fh-tbl__grip" data-grip="${i}" aria-hidden="true"></span>`).join("");
    return `<div class="fh-tbl__filters" data-fh="TBL-6.1" role="toolbar" aria-label="Filter records">${parts.join("")}${grips}</div>`;
  }
  /** Selected records act together: a quiet bar over the records (cards bulk-act like data rows). */
  bulkMarkup() {
    const n = this.state.selected.size;
    if (!n) return "";
    return `<div class="fh-tbl__bulk" role="toolbar" aria-label="Selected records"><span><b>${n}</b> selected</span><span class="fh-tbl__spacer"></span><button type="button" data-bulk="freeze">${icon("lock")}Freeze</button><button type="button" data-bulk="archive">${icon("package")}Archive</button><button type="button" data-bulk="clear">${icon("x")}Clear</button></div>`;
  }
  emptyMarkup() {
    const filtered = this.filtering();
    return `<div class="fh-tbl__state"><div class="fh-notice fh-notice--hatched" data-tone="${esc(this.cfg.tone ?? "sky")}" data-fh="EMP-2.1"><span class="fh-cube fh-cube--icon fh-cube--outline" data-fh="CUB">${icon(filtered ? "filter" : "mailbox")}</span><h4 class="fh-notice__title">${filtered ? "No records match these filters" : "No records yet"}</h4><p class="fh-notice__text">${filtered ? "Clear a filter or the search to see more." : "Records appear here as they are added."}</p>${filtered ? `<button class="fh-button fh-button--etched" type="button" data-clear-all>Clear filters</button>` : ""}</div></div>`;
  }
  loadingMarkup() {
    const line = `<div class="fh-tbl__skeleton"><span class="fh-skeleton fh-skeleton--block" data-fh="IND"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND"></span><span class="fh-skeleton" style="--fh-lines: 1" data-fh="IND"></span></div>`;
    return `<div class="fh-tbl__loading" data-fh="TBL-6.6" role="status" aria-label="Loading records">${line.repeat(5)}</div>`;
  }

  thMarkup(f, i) {
    const primary = f.key === this.state.primary;
    return `<th scope="col" data-key="${esc(f.key)}" data-fh-colmenu-host data-col="${i}"><span class="fh-tbl__th">${primary ? "" : `<span class="fh-handle fh-handle--grip fh-tbl__drag" data-drag="${esc(f.key)}">${icon("grip-vertical")}</span>`}<span class="fh-roll">${esc(labelOf(f))}</span>${primary ? `<span class="fh-badge fh-badge--label" data-fh="BDG" title="Primary field: locked left">${icon("lock")}Primary</span>` : ""}${menuTrigger(f, "cell")}</span></th>`;
  }
  /** The end column: the quiet plus in the header (show a hidden field), a more-actions button per row. */
  endTh() { return `<th class="fh-tbl__end" scope="col"><button class="fh-tbl__plus" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Show a hidden field" data-open="fields">${icon("plus")}</button></th>`; }
  /**
   * One row's cells.
   * @param {object} r the row
   * @param {object[]} cols the fields shown
   * @param {{ tree?: object }} [opts] the row's tree node, at the tree level
   */
  rowCells(r, cols, { tree } = {}) {
    return cols.map((f, ci) => `<td data-key="${esc(f.key)}">${ci === 0 ? `${tree ?? ""}${this.frozenMark(r)}` : ""}${this.cell(f, r, "cell", this.state.level === "sidecar" ? "narrow" : "wide")}</td>`).join("");
  }
  tableMarkup(rows) {
    const cols = this.columns();
    const check = this.state.level === "data";
    const end = this.state.level !== "sidecar";
    const head = `${check ? `<th class="fh-tbl__check" scope="col"><input type="checkbox" aria-label="Select all" data-select-all></th>` : ""}${cols.map((f, i) => this.thMarkup(f, i)).join("")}${end ? this.endTh() : ""}`;
    const body = rows.map((r) => {
      const id = esc(this.rid(r)), sel = this.state.selected.has(this.rid(r));
      return `<tr data-row="${id}"${sel ? ' aria-selected="true"' : ""}${this.isFrozen(r) ? " data-frozen" : ""}>${check ? `<td class="fh-tbl__check"><input type="checkbox" aria-label="Select row" data-select="${id}"${sel ? " checked" : ""}></td>` : ""}${this.rowCells(r, cols)}${end ? `<td class="fh-tbl__end">${this.moreButton(r)}</td>` : ""}</tr>`;
    }).join("");
    const widths = `<colgroup>${check ? `<col style="inline-size: 2.75rem; width: 2.75rem">` : ""}${cols.map((f) => `<col${f.width ? ` style="width: ${esc(f.width)}"` : ""}>`).join("")}${end ? `<col style="width: 2.75rem">` : ""}</colgroup>`;
    return `<div class="fh-tbl__scroll"><table class="fh-tbl__table" aria-label="${esc(this.title)}">${widths}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }

  /* —— Group headers: records under a mono header with a count, each group foldable —— */
  groupField() { const f = this.field(this.state.group); return f && (isChoice(f) || isSingleEntity(f)) ? f : null; }
  groupsOf(rows, f) {
    const opts = (f.options ?? []).map((o) => String(optValue(o)));
    const map = new Map(opts.map((v) => [v, []]));
    const none = [];
    for (const r of rows) { const v = r[f.key]; if (isEmpty(v)) none.push(r); else { const k = String(optValue(v) ?? refId(v) ?? textOf(f, v)); if (!map.has(k)) map.set(k, []); map.get(k).push(r); } }
    const out = [...map.entries()].filter(([, rs]) => rs.length).map(([k, rs]) => ({ key: k, sample: rs[0][f.key], rows: rs }));
    if (none.length) out.push({ key: "", sample: null, rows: none });
    return out;
  }
  grouped(rows, draw) {
    const f = this.groupField();
    if (!f) return draw(rows);
    return `<div class="fh-tbl__groups">${this.groupsOf(rows, f).map((g) => {
      const fold = this.state.folded.includes(`g:${g.key}`);
      const label = g.sample == null ? `<span class="fh-value" data-empty>No ${esc(labelOf(f).toLowerCase())}</span>` : renderValue(f, g.sample, "cell", { variant: this.choice[f.key] });
      return `<section class="fh-tbl__group"${fold ? " data-folded" : ""}><h4 class="fh-tbl__group-head"><button type="button" aria-expanded="${!fold}" data-fold="g:${esc(g.key)}">${icon("chevron-down")}<span class="fh-tbl__group-label">${label}</span><span class="fh-tbl__group-count">${g.rows.length}</span></button></h4>${fold ? "" : draw(g.rows)}</section>`;
    }).join("")}</div>`;
  }

  listMarkup(rows) {
    const [lead, ...rest] = this.columns();
    const end = rest.find((f) => shapeOf(f) === "option");
    const subs = (this.state.cardFields ? this.cardColumns() : rest).filter((f) => f !== end).slice(0, 2);
    return `<ul class="fh-rows fh-tbl__list">${rows.map((r) => `<li class="fh-row" data-fh="LST-1.5" data-row="${esc(this.rid(r))}"${this.isFrozen(r) ? " data-frozen" : ""}${this.state.selected.has(this.rid(r)) ? ' aria-selected="true"' : ""}>${this.pickBox(r)}<div class="fh-row__text"><span class="fh-row__title">${this.cell(lead, r)}</span>${subs.length ? `<span class="fh-row__sub">${subs.map((f) => esc(textOf(f, r[f.key]) ?? "")).join(" · ")}</span>` : ""}</div><div class="fh-row__end">${this.frozenMark(r)}${end ? this.cell(end, r) : ""}${this.moreButton(r)}</div></li>`).join("")}</ul>`;
  }
  /** Card: one record per row. It collapses to its summary line (the primary field, the status and the key figure,
   *  aligned as a grid from one record to the next) when Records is Collapsed, and always on a phone; it opens to its
   *  fields, one line each, with the soft etch at half strength between them (or no line). */
  cardsMarkup(rows) {
    const lead = this.columns()[0];
    const shown = this.cardColumns();
    const { status, figure } = this.summary();
    const lines = [...shown];
    for (const f of [status, figure]) if (f && !lines.includes(f)) lines.push(f);
    return `<div class="fh-tbl__cards">${rows.map((r) => {
      const id = this.rid(r), open = this.state.open.has(id);
      const dl = lines.map((f) => {
        const sum = f === status ? "status" : f === figure ? "figure" : null;
        const only = !shown.includes(f);
        return `<div data-key="${esc(f.key)}"${sum ? ` data-sum="${sum}"` : ""}${only ? " data-only" : ""}><dt data-fh-colmenu-host><span class="fh-roll">${esc(labelOf(f))}</span>${menuTrigger(f, "cell")}</dt><dd data-key="${esc(f.key)}">${this.cell(f, r, sum === "figure" ? "card" : "cell", "narrow")}</dd></div>`;
      }).join("");
      return `<article class="fh-tbl__card" data-row="${esc(id)}" style="--_n: ${shown.length}"${open ? " data-open" : ""}${this.isFrozen(r) ? " data-frozen" : ""}${this.state.selected.has(id) ? ' aria-selected="true"' : ""}>${this.pickBox(r)}<div class="fh-tbl__card-lead">${this.cell(lead, r, "card", "narrow")}${this.frozenMark(r)}</div><dl>${dl}</dl><button class="fh-tbl__toggle" type="button" aria-expanded="${open}" aria-label="${open ? "Close" : "Open"} ${esc(textOf(lead, r[lead.key]) ?? "record")}" data-toggle-row="${esc(id)}">${icon("chevron-down")}</button>${this.moreButton(r)}</article>`;
    }).join("")}</div>`;
  }

  /* —— Tree: rows under their parents, etched elbows, each branch folds —— */
  treeMarkup(rows) {
    const pk = this.parentKey;
    const cols = this.columns().filter((f) => f.key !== pk);
    const keep = new Set(rows.map((r) => this.rid(r)));
    if (this.filtering()) for (const r of rows) { let p = this.rowById(refId(r[pk])); while (p && !keep.has(this.rid(p))) { keep.add(this.rid(p)); p = this.rowById(refId(p[pk])); } }
    const all = this.rows.filter((r) => keep.has(this.rid(r)));
    const order = new Map(rows.map((r, i) => [this.rid(r), i]));
    const kids = new Map();
    for (const r of all) { const p = refId(r[pk]); const k = p != null && keep.has(String(p)) ? String(p) : ""; if (!kids.has(k)) kids.set(k, []); kids.get(k).push(r); }
    for (const list of kids.values()) list.sort((a, b) => (order.get(this.rid(a)) ?? 1e9) - (order.get(this.rid(b)) ?? 1e9));
    const out = [];
    const walk = (parent, depth) => {
      for (const r of kids.get(parent) ?? []) {
        const id = this.rid(r), has = kids.has(id), fold = this.state.folded.includes(`t:${id}`);
        out.push({ r, depth, has, fold });
        if (has && !fold) walk(id, depth + 1);
      }
    };
    walk("", 0);
    const head = `${cols.map((f, i) => this.thMarkup(f, i)).join("")}${this.endTh()}`;
    const body = out.map(({ r, depth, has, fold }) => {
      const id = esc(this.rid(r));
      const node = `<span class="fh-tbl__node" style="--_depth: ${depth}">${depth ? `<span class="fh-tbl__elbow" aria-hidden="true"></span>` : ""}${has ? `<button class="fh-tbl__twist" type="button" aria-label="${fold ? "Open" : "Fold"} branch" data-fold="t:${id}">${icon(fold ? "chevron-right" : "chevron-down")}</button>` : `<span class="fh-tbl__twist" aria-hidden="true"></span>`}</span>`;
      return `<tr data-row="${id}" aria-level="${depth + 1}"${has ? ` aria-expanded="${!fold}"` : ""}${this.isFrozen(r) ? " data-frozen" : ""}>${this.rowCells(r, cols, { tree: node })}<td class="fh-tbl__end">${this.moreButton(r)}</td></tr>`;
    }).join("");
    return `<div class="fh-tbl__scroll"><table class="fh-tbl__table fh-tbl__table--tree" role="treegrid" aria-label="${esc(this.title)}"><colgroup>${cols.map((f, i) => `<col${i === 0 ? ' style="width: 40%"' : f.width ? ` style="width: ${esc(f.width)}"` : ""}>`).join("")}<col style="width: 2.75rem"></colgroup><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }

  /* —— Timeline: rows on a date axis as chip-card bars, the blue today marker, an Unscheduled tray —— */
  /** Where the timeline's values come from: the viewer's setup, else the semantic types (start date, due date,
   *  duration, percent), else nothing (then the Timeline setup panel asks). */
  timelineSetup() {
    const dates = this.fields.filter(isDate);
    const by = (re, list) => list.find((f) => re.test(`${f.key} ${f.semanticType ?? ""} ${f.label ?? ""}`));
    const start = by(/start|begin|from|kick/i, dates) ?? (dates.length > 1 ? dates[0] : null);
    const end = by(/end|due|finish|until|deadline|ship/i, dates.filter((f) => f !== start));
    const auto = {
      start: start?.key ?? null,
      end: end?.key ?? null,
      duration: this.fields.find((f) => shapeOf(f) === "number" && kindOf(f) === "duration")?.key ?? null,
      progress: this.fields.find((f) => shapeOf(f) === "ratio")?.key ?? null,
      milestone: this.fields.find((f) => shapeOf(f) === "flag" && /milestone/i.test(f.key + (f.label ?? "")))?.key ?? null,
      depends: this.fields.find((f) => shapeOf(f) === "entity" && /depend|after|blocked/i.test(f.key + (f.label ?? "")))?.key ?? null,
      owner: this.fields.find((f) => shapeOf(f) === "entity" && f.key !== this.state.primary && !/depend|after|blocked/i.test(f.key) && !isParent(f))?.key ?? null,
    };
    const t = { ...auto, ...Object.fromEntries(Object.entries(this.state.timeline).filter(([, v]) => v !== undefined)) };
    t.ready = Boolean(t.start && (t.end || t.duration));
    return t;
  }
  spanOf(r, t) {
    const s = asDate(r[t.start]);
    let e = t.end ? asDate(r[t.end]) : null;
    if (!e && s && t.duration) { const sec = Number(r[t.duration]); if (Number.isFinite(sec)) e = new Date(s.getTime() + sec * 1000); }
    if (t.milestone && r[t.milestone] && s) e = s;
    return { s, e };
  }
  progressOf(r, t, status) {
    const pf = this.field(t.progress);
    if (pf && isChoice(pf)) status = pf;
    else if (t.progress && r[t.progress] != null) { const f = pf; const n = Number(r[t.progress]?.value ?? r[t.progress]); return Math.max(0, Math.min(100, f?.scale === 1 ? n * 100 : n)); }
    const st = status ? String(optValue(r[status.key]) ?? "").toLowerCase() : "";
    return /done|complete|merged|shipped|won|live/.test(st) ? 100 : 0;
  }
  timelineMarkup(rows) {
    const t = this.timelineSetup();
    if (!t.ready) return `<div class="fh-tbl__state"><div class="fh-notice fh-notice--hatched" data-tone="sky" data-fh="EMP-2.1"><span class="fh-cube fh-cube--icon fh-cube--outline" data-fh="CUB">${icon("calendar-days")}</span><h4 class="fh-notice__title">Where do the dates come from?</h4><p class="fh-notice__text">Pick the field each bar starts on and the one it ends on (or a duration).</p><button class="fh-button fh-button--etched" type="button" data-open="timeline">Timeline setup</button></div></div>`;
    const lead = this.columns()[0];
    const { status } = this.summary();
    const owner = this.field(t.owner);
    const placed = [], tray = [];
    for (const r of rows) {
      const { s, e } = this.spanOf(r, t);
      if (!s || !e) tray.push({ r, why: "No dates" });
      else if (e < s) tray.push({ r, why: "Ends before it starts", flag: true });
      else placed.push({ r, s: dayStart(s), e: dayStart(e), milestone: daysBetween(s, e) === 0 && Boolean(t.milestone ? r[t.milestone] : true) });
    }
    const now = dayStart(asDate(this.cfg.now) ?? new Date());
    const zoom = ZOOM[this.state.options.zoom] ?? ZOOM.week;
    const lo = placed.length ? new Date(Math.min(...placed.map((p) => p.s), now)) : now;
    const hi = placed.length ? new Date(Math.max(...placed.map((p) => p.e), now)) : now;
    const pad = zoom === ZOOM.month ? 14 : 2;
    let from = addDays(lo, -pad), to = addDays(hi, pad + 1);
    if (zoom === ZOOM.month) { from = new Date(from.getFullYear(), from.getMonth(), 1); to = new Date(to.getFullYear(), to.getMonth() + 1, 1); }
    else { from = addDays(from, -((from.getDay() + 6) % 7)); while (daysBetween(from, to) < 14) to = addDays(to, 7); }
    const days = daysBetween(from, to);
    this._tl = { from, days, t, placed, zoom };
    const loc = this.cfg.locale ?? "en-US";
    const md = (d) => d.toLocaleDateString(loc, { month: "short", day: "numeric" });
    // The axis: a top row (weeks, or months) and a bottom row (days, or weeks).
    const spans = (unit) => {
      const out = [];
      let d = from;
      while (d < to) {
        const next = unit === "month" ? new Date(d.getFullYear(), d.getMonth() + 1, 1) : unit === "week" ? addDays(d, 7 - ((d.getDay() + 6) % 7)) : addDays(d, 1);
        const end = next > to ? to : next;
        out.push({ d, n: daysBetween(d, end), end });
        d = end;
      }
      return out;
    };
    const top = spans(zoom.top).map(({ d, n, end }) => `<span style="grid-column: span ${n}">${zoom.top === "month" ? `<b>${esc(d.toLocaleDateString(loc, { month: "long" }))}</b> ${d.getFullYear()}` : `<b>W${weekOf(d)}</b> ${esc(md(d))} to ${esc(addDays(end, -1).getDate())}`}</span>`).join("");
    const bottom = spans(zoom.bottom).map(({ d, n }) => `<span style="grid-column: span ${n}"${zoom.bottom === "day" && daysBetween(d, now) === 0 ? " data-today" : ""}>${zoom.bottom === "day" ? `<b>${d.getDate()}</b>${zoom === ZOOM.day ? esc(d.toLocaleDateString(loc, { weekday: "short" })) : ""}` : `W${weekOf(d)}`}</span>`).join("");
    const cols = zoom.bottom === "day" ? Array.from({ length: days }, (_, i) => { const d = addDays(from, i); return `<span${[0, 6].includes(d.getDay()) ? " data-weekend" : ""}${daysBetween(d, now) === 0 ? " data-today" : ""}></span>`; }).join("") : "";
    const at = (d) => `calc(var(--_day) * ${daysBetween(from, d)})`;
    const laneIndex = new Map(placed.map((p, i) => [this.rid(p.r), i]));
    const names = placed.map(({ r }) => `<div class="fh-tbl__lane-name" data-row="${esc(this.rid(r))}">${this.cell(lead, r, "cell", "narrow")}<span class="fh-tbl__lane-meta">${status ? this.cell(status, r) : ""}${owner && !isEmpty(r[owner.key]) ? `<span class="fh-tbl__lane-owner">${esc(textOf(owner, r[owner.key]))}</span>` : ""}</span></div>`).join("");
    const lanes = placed.map(({ r, s, e, milestone }) => {
      const id = esc(this.rid(r));
      const title = esc(textOf(lead, r[lead.key]) ?? "");
      const tone = esc((status && this.toneOf(status, r[status.key])) ?? "accent");
      const stamp = `${esc(md(s))} <i>→</i> ${esc(s.getMonth() === e.getMonth() ? e.getDate() : md(e))}${status && !isEmpty(r[status.key]) ? ` <i>·</i> ${esc(textOf(status, r[status.key]))}` : ""}`;
      if (milestone) return `<div class="fh-tbl__lane" data-row="${id}"><span class="fh-tbl__milestone" data-tone="${tone}" style="inset-inline-start: calc(${at(s)} + var(--_day) / 2)" title="${title}"></span><span class="fh-tbl__milestone-label" style="inset-inline-start: calc(${at(s)} + var(--_day) / 2)"><span class="fh-chip fh-chip--sm fh-chip--solid" data-tone="${tone}" data-fh="CHP">${title}</span></span></div>`;
      const p = this.progressOf(r, t, status);
      const done = p >= 100;
      const who = owner && !isEmpty(r[owner.key]) ? textOf(owner, r[owner.key]) : textOf(lead, r[lead.key]);
      const live = status && /moving|running|progress|building|review|open/i.test(String(optValue(r[status.key])));
      const deps = t.depends ? [].concat(r[t.depends] ?? []).map(refId).filter((d) => laneIndex.has(String(d)) && laneIndex.get(String(d)) < laneIndex.get(this.rid(r))) : [];
      const links = deps.map((d) => {
        const from_ = placed[laneIndex.get(String(d))], a = laneIndex.get(String(d)), b = laneIndex.get(this.rid(r));
        return `<span class="fh-tbl__link" aria-hidden="true" style="inset-inline-start: calc(${at(addDays(from_.e, 1))} - 4px); inline-size: calc(var(--_day) * ${Math.max(0, daysBetween(addDays(from_.e, 1), s))} + 14px); inset-block-start: calc(var(--_lane) * ${a - b} + var(--_lane) / 2); block-size: calc(var(--_lane) * ${b - a} - var(--_lane) / 2 + 0.875rem)"></span>`;
      }).join("");
      return `<div class="fh-tbl__lane" data-row="${id}">${links}<span class="fh-tbl__bar${done ?" is-done" : ""}${p === 0 ? " is-planned" : ""}" data-tone="${tone}" data-bar="${id}" style="inset-inline-start: calc(${at(s)} + 4px); inline-size: calc(var(--_day) * ${daysBetween(s, e) + 1} - 8px)"${this.isFrozen(r) ? " data-frozen" : ""} tabindex="0" aria-label="${title}, ${esc(md(s))} to ${esc(md(e))}${done ? ", done" : `, ${Math.round(p)}%`}">
        <span class="fh-tbl__bar-done" style="inline-size: ${done ? 100 : p}%"></span>
        <span class="fh-tbl__bar-block">${esc(initialsOf(who ?? "").slice(0, 2) || "·")}${live ? `<span class="fh-badge fh-badge--dot fh-badge--live" aria-hidden="true" data-fh="MRK"></span>` : ""}</span>
        <span class="fh-tbl__bar-seg"><b>${title}${done ? ` ${icon("check")}` : ""}</b><span class="fh-tbl__stamp">${stamp}</span></span>
        ${done ? "" : `<span class="fh-tbl__bar-prog"><b>${Math.round(p)}%</b><progress class="fh-progress" value="${Math.round(p)}" max="100" data-fh="MET">${Math.round(p)}%</progress></span>`}
        <span class="fh-tbl__bar-out" aria-hidden="true"><b>${title}${done ? ` ${icon("check")}` : ""}</b><span class="fh-tbl__stamp">${stamp}${done ? "" : ` <i>·</i> ${Math.round(p)}%`}</span></span>
        <span class="fh-tbl__bar-grip" data-grip-end="start"></span><span class="fh-tbl__bar-grip" data-grip-end="end"></span>
      </span></div>`;
    }).join("");
    const today = daysBetween(from, now) >= 0 && daysBetween(now, to) > 0 ? `<span class="fh-tbl__today" style="inset-inline-start: calc(${at(now)} + var(--_day) / 2)" aria-label="Today"><i></i><i></i><i></i></span>` : "";
    const trayMarkup = tray.length ? `<section class="fh-tbl__tray" aria-label="Unscheduled"><h4 class="fh-tbl__tray-head">Unscheduled <span class="fh-tbl__group-count">${tray.length}</span><small>Drag a record onto a date</small></h4><div class="fh-tbl__tray-items">${tray.map(({ r, why, flag }) => `<button class="fh-tbl__tray-item" type="button" data-unscheduled="${esc(this.rid(r))}"${flag ? " data-flag" : ""}${this.isFrozen(r) ? " data-frozen" : ""}>${icon("grip-vertical")}<span>${esc(textOf(lead, r[lead.key]) ?? "")}</span>${status && !isEmpty(r[status.key]) ? this.cell(status, r) : ""}<small>${esc(why)}</small></button>`).join("")}</div></section>` : "";
    return `<div class="fh-tbl__timeline" style="--_day: ${zoom.w}rem; --_days: ${days}; --_lanes: ${placed.length}" data-zoom="${esc(this.state.options.zoom)}">
      <div class="fh-tbl__tl-names"><div class="fh-tbl__tl-corner"><span>${esc(labelOf(lead))}</span><span class="fh-badge fh-badge--label" data-fh="BDG">${icon("lock")}Primary</span></div>${names || `<div class="fh-tbl__lane-name"><span class="fh-value" data-empty>Nothing scheduled</span></div>`}</div>
      <div class="fh-tbl__tl-scroll"><div class="fh-tbl__tl-track">
        <div class="fh-tbl__axis"><div class="fh-tbl__axis-top" style="grid-template-columns: repeat(${days}, var(--_day))">${top}</div><div class="fh-tbl__axis-bottom" style="grid-template-columns: repeat(${days}, var(--_day))">${bottom}</div></div>
        <div class="fh-tbl__tl-body" data-tl-body><div class="fh-tbl__tl-cols" style="grid-template-columns: repeat(${days}, var(--_day))">${cols}</div>${today}${lanes || `<div class="fh-tbl__lane"></div>`}</div>
      </div></div>
    </div>${trayMarkup}`;
  }
  toneOf(f, v) {
    const val = optValue(v);
    const o = (f.options ?? []).find((x) => String(optValue(x)) === String(val));
    if (o?.tone) return o.tone;
    const m = /data-tone="([a-z-]+)"/.exec(renderValue(f, v, "cell", { variant: "dot" }));
    return m?.[1] ?? null;
  }
  /** Bars too short for their label: the label sits just outside on the right, clearing a milestone. */
  applyBars() {
    for (const bar of this.el.querySelectorAll(".fh-tbl__bar")) {
      const seg = bar.querySelector(".fh-tbl__bar-seg");
      const need = (seg?.scrollWidth ?? 0) + 56 + (bar.querySelector(".fh-tbl__bar-prog") ? 72 : 0);
      const narrow = bar.getBoundingClientRect().width < need;
      bar.classList.toggle("is-narrow", narrow);
      if (narrow) {
        const ms = bar.parentElement.querySelector(".fh-tbl__milestone");
        const gap = ms ? ms.getBoundingClientRect().left - bar.getBoundingClientRect().right : Infinity;
        bar.style.setProperty("--_out", gap >= 0 && gap < 40 ? `${gap + 36}px` : "12px");
      }
    }
  }

  /* —— Gallery: records as tiles —— */
  galleryMarkup(rows) {
    const lead = this.columns()[0];
    const img = this.fields.find((f) => isImage(f) && !this.state.hidden.includes(f.key));
    const { status } = this.summary();
    const shown = this.cardColumns(3).filter((f) => f !== status && f !== img);
    return `<div class="fh-tbl__gallery">${rows.map((r) => {
      const id = esc(this.rid(r));
      const tone = esc((status && this.toneOf(status, r[status.key])) ?? lead.tone ?? r[lead.key]?.tone ?? this.cfg.tone ?? "accent");
      const cover = img && !isEmpty(r[img.key]) ? renderValue(img, r[img.key], "card", { variant: "media" }) : `<b class="fh-cube" data-fh-size="xl" data-tone="${tone}" data-fh="CUB">${esc(initialsOf(textOf(lead, r[lead.key]) ?? "").slice(0, 2))}</b>`;
      return `<article class="fh-tbl__tile" data-row="${id}"${this.isFrozen(r) ? " data-frozen" : ""}${this.state.selected.has(this.rid(r)) ? ' aria-selected="true"' : ""}><div class="fh-tbl__cover" data-tone="${tone}">${cover}${status && !isEmpty(r[status.key]) ? `<span class="fh-tbl__cover-status">${renderValue(status, r[status.key], "card", { variant: this.choice[status.key] })}</span>` : ""}${this.pickBox(r)}</div><div class="fh-tbl__tile-body"><div class="fh-tbl__tile-lead">${this.cell(lead, r, "card", "narrow")}${this.frozenMark(r)}${this.moreButton(r)}</div>${shown.map((f) => `<div class="fh-tbl__tile-row"><span class="fh-tbl__key" data-fh-colmenu-host><span class="fh-roll">${esc(labelOf(f))}</span>${menuTrigger(f, "card")}</span><span data-key="${esc(f.key)}">${this.cell(f, r, "card", "narrow")}</span></div>`).join("")}</div></article>`;
    }).join("")}</div>`;
  }

  /* —— Board: cards in lanes by a single-choice field; drag a card to another lane —— */
  boardField() {
    const f = this.field(this.state.board);
    if (f && isChoice(f) && f.options?.length) return f;
    return this.fields.find((x) => isChoice(x) && x.options?.length && /status|stage|state/i.test(x.key)) ?? this.fields.find((x) => isChoice(x) && x.options?.length);
  }
  boardMarkup(rows) {
    const bf = this.boardField();
    const lead = this.columns()[0];
    const { figure } = this.summary();
    const shown = this.cardColumns(2).filter((f) => f !== bf && f !== figure).slice(0, 2);
    const lanes = (bf.options ?? []).map((o) => ({ key: String(optValue(o)), sample: optValue(o), rows: rows.filter((r) => String(optValue(r[bf.key])) === String(optValue(o))) }));
    const none = rows.filter((r) => isEmpty(r[bf.key]));
    if (none.length) lanes.push({ key: "", sample: null, rows: none });
    return `<div class="fh-tbl__board">${lanes.map((l) => {
      const total = figure ? l.rows.reduce((s, r) => s + (Number(r[figure.key]?.amount ?? r[figure.key]) || 0), 0) : null;
      return `<section class="fh-tbl__lane-col" data-lane="${esc(l.key)}" aria-label="${esc(l.sample == null ? "No value" : textOf(bf, l.sample))}"><header class="fh-tbl__lane-head">${l.sample == null ? `<span class="fh-value" data-empty>No ${esc(labelOf(bf).toLowerCase())}</span>` : renderValue(bf, l.sample, "cell", { variant: "dot" })}<span class="fh-tbl__group-count">${l.rows.length}</span>${figure && l.rows.length ? `<span class="fh-tbl__lane-total">${renderValue(figure, figure && shapeOf(figure) === "money" ? { amount: total, currency: l.rows[0][figure.key]?.currency } : total, "card", { variant: "figure-sm", currency: this.cfg.currency })}</span>` : ""}</header><div class="fh-tbl__lane-cards">${l.rows.map((r) => `<article class="fh-tbl__bcard" data-row="${esc(this.rid(r))}"${this.isFrozen(r) ? " data-frozen" : ' draggable="true"'}${this.state.selected.has(this.rid(r)) ? ' aria-selected="true"' : ""}><div class="fh-tbl__tile-lead">${this.pickBox(r)}${this.cell(lead, r, "card", "narrow")}${this.frozenMark(r)}${this.moreButton(r)}</div>${shown.map((f) => `<div class="fh-tbl__tile-row"><span class="fh-tbl__key">${esc(labelOf(f))}</span><span data-key="${esc(f.key)}">${this.cell(f, r, "card", "narrow")}</span></div>`).join("")}${figure && !isEmpty(r[figure.key]) ? `<div class="fh-tbl__bcard-fig">${this.cell(figure, r, "card", "narrow")}</div>` : ""}</article>`).join("")}</div></section>`;
    }).join("")}</div>`;
  }

  /* —— Matrix: rows by one field, columns by another, a figure in each cell —— */
  matrixSetup() {
    const choices = this.fields.filter((f) => isChoice(f) && f.options?.length);
    const crossable = this.fields.filter((f) => (isChoice(f) || isSingleEntity(f)) && !isParent(f));
    const m = this.state.matrix;
    const cols = this.field(m.cols) ?? choices.find((f) => /stage|status|state/i.test(f.key)) ?? choices[0];
    const rest = crossable.filter((f) => f !== cols && f.key !== this.state.primary);
    const rows = this.field(m.rows) ?? rest.find((f) => isSingleEntity(f) && /owner|assignee/i.test(f.key)) ?? rest.find(isSingleEntity) ?? rest[0] ?? crossable.find((f) => f !== cols);
    const figure = m.figure === "" ? null : this.field(m.figure) ?? this.fields.find((f) => shapeOf(f) === "money") ?? this.fields.find(isFigure);
    return { rows, cols, figure };
  }
  matrixMarkup(rows) {
    const { rows: rf, cols: cf, figure } = this.matrixSetup();
    if (!rf || !cf) return this.emptyMarkup();
    const val = (r) => (figure ? Number(r[figure.key]?.amount ?? r[figure.key]?.value ?? r[figure.key]) || 0 : 1);
    const keyOf = (f, v) => String(optValue(v) ?? refId(v) ?? textOf(f, v) ?? "");
    const colKeys = (cf.options ?? []).map((o) => String(optValue(o)));
    const rowMap = new Map();
    for (const r of rows) { const k = keyOf(rf, r[rf.key]); if (!rowMap.has(k)) rowMap.set(k, { sample: r[rf.key], rows: [] }); rowMap.get(k).rows.push(r); }
    const money = figure && shapeOf(figure) === "money";
    const cur = money ? rows.find((r) => r[figure.key]?.currency)?.[figure.key]?.currency : null;
    const show = (n, count) => (count ? (figure ? renderValue(figure, money ? { amount: n, currency: cur } : n, "cell", { variant: money ? "compact" : "plain", currency: this.cfg.currency }) : `<span class="fh-value fh-value--tabular">${n}</span>`) : `<span class="fh-value" data-empty><span aria-hidden="true">—</span><span class="fh-sr-only">Empty</span></span>`);
    const sum = (list) => list.reduce((s, r) => s + val(r), 0);
    const head = `<th scope="col" class="fh-tbl__corner"><span>${esc(labelOf(rf))}</span><span>${esc(labelOf(cf))}${figure ? ` · ${esc(labelOf(figure))}` : " · count"}</span></th>${colKeys.map((k) => `<th scope="col">${renderValue(cf, k, "cell", { variant: "dot" })}</th>`).join("")}<th scope="col">Total</th>`;
    const body = [...rowMap.values()].map(({ sample, rows: rs }) => `<tr><th scope="row">${isEmpty(sample) ? `<span class="fh-value" data-empty>No ${esc(labelOf(rf).toLowerCase())}</span>` : renderValue(rf, sample, "cell", { variant: this.choice[rf.key] })}</th>${colKeys.map((k) => { const c = rs.filter((r) => keyOf(cf, r[cf.key]) === k); return `<td data-count="${c.length}">${show(sum(c), c.length)}</td>`; }).join("")}<td class="fh-tbl__total">${show(sum(rs), rs.length)}</td></tr>`).join("");
    const foot = `<tr><th scope="row">Total</th>${colKeys.map((k) => { const c = rows.filter((r) => keyOf(cf, r[cf.key]) === k); return `<td>${show(sum(c), c.length)}</td>`; }).join("")}<td class="fh-tbl__total">${show(sum(rows), rows.length)}</td></tr>`;
    return `<div class="fh-tbl__scroll"><table class="fh-tbl__table fh-tbl__table--matrix" aria-label="${esc(this.title)}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody><tfoot>${foot}</tfoot></table></div>`;
  }

  footMarkup(rows) {
    const money = this.columns().filter((f) => shapeOf(f) === "money");
    const totals = money.map((f) => {
      const sum = rows.reduce((s, r) => s + (Number(r[f.key]?.amount ?? r[f.key]) || 0), 0);
      return `<span>${esc(labelOf(f))} <b>${renderValue(f, sum, "text", { currency: this.cfg.currency })}</b></span>`;
    }).join("");
    return `<footer class="fh-tbl__foot" data-fh="TBL-6.4"><span><b>${rows.length}</b> of ${this.rows.length} records</span>${totals}<span class="fh-tbl__spacer"></span>${this.state.selected.size ? `<span><b>${this.state.selected.size}</b> selected</span>` : ""}</footer>`;
  }

  /* —— pinning and filter widths, applied after layout —— */
  applyPins() {
    const table = this.el.querySelector(".fh-tbl__table:not(.fh-tbl__table--matrix)");
    if (!table) return;
    const ths = [...table.querySelectorAll("thead th:not(.fh-tbl__end)")];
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
    if (edge && this.state.level !== "sidecar") edge.insertAdjacentHTML("beforeend", `<span class="fh-tbl__pin"><button class="fh-tbl__pin-knob" type="button" aria-label="Pinned columns: ${count}. Drag to pin more or fewer" data-pin>${icon("pin")}</button></span>`);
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
    m.innerHTML = this.menuMarkup(kind, key);
    m.setAttribute("role", ["options", "timeline", "matrix"].includes(kind) ? "dialog" : "menu");
    m.setAttribute("aria-label", { level: "Show these records as", options: "Table options", sort: "Sort", fields: "Show and hide fields", timeline: "Timeline setup", matrix: "Matrix setup", row: "Record actions" }[kind] ?? `Filter ${labelOf(this.field(key))}`);
    m.toggleAttribute("data-compact", kind === "row");
    const anchor = `--${m.id}`;
    button.style.setProperty("anchor-name", anchor);
    m.style.setProperty("position-anchor", anchor);
    for (const b of this.el.querySelectorAll('[aria-expanded="true"][data-open], [aria-expanded="true"][data-filter], [aria-expanded="true"][data-row-menu]')) b.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-expanded", "true");
    if (!m.matches(":popover-open")) m.showPopover();
    m.querySelector('[aria-checked="true"], button, input, select')?.focus();
  }
  menuMarkup(kind, key) {
    return kind === "level" ? this.levelMenu() : kind === "options" ? this.optionsMenu() : kind === "sort" ? this.sortMenu() : kind === "fields" ? this.fieldsMenu() : kind === "timeline" ? this.timelineMenu() : kind === "matrix" ? this.matrixMenu() : kind === "row" ? this.rowMenu(key) : this.filterMenu(key);
  }
  refreshMenu() { const f = this.menuFor; if (!f || !this.menu.matches(":popover-open")) return; this.menu.innerHTML = this.menuMarkup(f.kind, f.key); this.reanchor(f.kind, f.key); }
  closeMenu() { if (this.menu.matches(":popover-open")) this.menu.hidePopover(); this.menuFor?.button?.setAttribute("aria-expanded", "false"); }
  head(title, label, hint) { return `<header class="fh-menu__head"><span class="fh-menu__title">${esc(title)}</span><span class="fh-menu__label">${esc(label)}</span><small class="fh-menu__hint">${esc(hint)}</small></header>`; }
  levelMenu() {
    const fits = levelsFor(this.fields, this.cfg);
    const tiles = LEVELS.filter((l) => this.levels.includes(l.id) || (l.needs && !fits.includes(l.id) && (this.cfg.levels ?? LEVELS.map((x) => x.id)).includes(l.id))).map((l) => {
      const off = !fits.includes(l.id);
      return `<button class="fh-option" type="button" data-fh="OPT" data-fh-slot="items" role="menuitemradio" aria-checked="${l.id === this.state.level}" data-level="${l.id}"${off ? ' aria-disabled="true" disabled' : ""}><span class="fh-cube fh-cube--icon fh-cube--soft" data-fh="CUB"${this.cfg.tone ? ` data-tone="${esc(this.cfg.tone)}"` : ""}>${icon(l.icon)}</span><span class="fh-option__name">${l.label}</span><small class="fh-option__note">${off ? `Needs ${l.needs}` : l.note}</small></button>`;
    }).join("");
    return `${this.head("Show as", "Same data", "Switch on the fly")}<div class="fh-menu__grid">${tiles}</div>`;
  }
  segTile(name) {
    const o = this.state.options;
    return `<div class="fh-menu__item" role="group" aria-label="${OPTION_NAMES[name]}"><span class="fh-menu__line"><fieldset class="fh-segment fh-segment--mode" data-fh-size="sm" data-fh="SEG"><legend class="fh-sr-only">${OPTION_NAMES[name]}</legend>${OPTIONS[name].map(([v, l]) => `<label><input type="radio" name="${esc(this.id)}-${name}" value="${v}" data-opt="${name}"${o[name] === v ? " checked" : ""}> ${l}</label>`).join("")}</fieldset></span><span class="fh-menu__name">${OPTION_NAMES[name]}</span></div>`;
  }
  /** A field picker tile: a select of the fields that fit, writing to a state path (group, board, timeline.start…). */
  selectTile(path, name, list, current, { none = "None", note = "" } = {}) {
    return `<div class="fh-menu__item" role="group" aria-label="${esc(name)}"><span class="fh-menu__line"><span class="fh-select-wrap"><select class="fh-select" data-set="${esc(path)}" aria-label="${esc(name)}">${none ? `<option value="">${esc(none)}</option>` : ""}${list.map((f) => `<option value="${esc(f.key)}"${f.key === current ? " selected" : ""}>${esc(labelOf(f))}</option>`).join("")}</select></span></span><span class="fh-menu__name">${esc(name)}</span>${note ? `<small class="fh-menu__note">${esc(note)}</small>` : ""}</div>`;
  }
  optionsMenu() {
    const o = this.state.options, level = this.state.level;
    const word = o.frost < 15 ? "Clear" : o.frost < 70 ? "Frost" : o.frost < 100 ? "Frost, heavy" : "Solid";
    const frost = `<div class="fh-menu__item" role="group" aria-label="Background"><span class="fh-menu__line"><input class="fh-range" type="range" min="0" max="100" step="5" value="${o.frost}" aria-label="Background frost" data-opt="frost"></span><span class="fh-menu__name">Background</span><small class="fh-menu__note">${word} · ${o.frost}% · default ${LEVEL_DEFAULTS[level].frost}%</small></div>`;
    const choices = this.fields.filter((f) => isChoice(f) || isSingleEntity(f));
    const tile = (name) => {
      if (!name.startsWith("@")) return this.segTile(name);
      if (name === "@group") return this.selectTile("group", "Group by", choices, this.state.group, { note: "Each group folds" });
      if (name === "@board") return this.selectTile("board", "Lanes by", this.fields.filter((f) => isChoice(f) && f.options?.length), this.boardField()?.key, { none: "" });
      if (name === "@fields") return `<button class="fh-menu__item" type="button" data-open-menu="fields"><span class="fh-menu__line">${icon("eye")}</span><span class="fh-menu__name">Fields</span><small class="fh-menu__note">${this.cardColumns().length} in each ${level === "list" ? "row" : "card"}</small></button>`;
      if (name === "@timeline") { const t = this.timelineSetup(); return `<button class="fh-menu__item" type="button" data-open-menu="timeline"><span class="fh-menu__line">${icon("calendar-days")}</span><span class="fh-menu__name">Timeline setup</span><small class="fh-menu__note">${t.ready ? `${esc(labelOf(this.field(t.start)))} to ${esc(labelOf(this.field(t.end ?? t.duration)))}` : "Not set"}</small></button>`; }
      if (name === "@matrix") return `<button class="fh-menu__item" type="button" data-open-menu="matrix"><span class="fh-menu__line">${icon("panels-top-left")}</span><span class="fh-menu__name">Matrix setup</span><small class="fh-menu__note">${esc(labelOf(this.matrixSetup().rows))} by ${esc(labelOf(this.matrixSetup().cols))}</small></button>`;
      return "";
    };
    return `${this.head("Table options", LEVELS.find((l) => l.id === level).label, "Saved in this browser")}<div class="fh-menu__grid">${frost}${(OPTION_TILES[level] ?? []).map(tile).join("")}</div><div class="fh-action-rail fh-action-rail--fill" data-fh="ACR-1.1" data-fh-slot="actions"><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-reset="options">${icon("rotate-ccw")}Reset options</button><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-reset="columns">${icon("columns-3")}Reset columns</button><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-open-menu="fields">${icon("eye")}Fields</button></div>`;
  }
  /** Show and hide fields: the table's columns, or (card, list, gallery, board) the fields each card shows, in order. */
  fieldsMenu() {
    const cardish = CARDISH.has(this.state.level);
    const all = this.fields.filter((f) => f.key !== this.state.primary && !isParent(f));
    const on = (f) => (cardish ? this.cardColumns().includes(f) : !this.state.hidden.includes(f.key));
    const order = cardish ? this.cardColumns().map((f) => f.key) : [];
    const tiles = all.map((f) => `<button class="fh-option" type="button" data-fh="OPT" data-fh-slot="items" role="menuitemcheckbox" aria-checked="${on(f)}" data-field="${esc(f.key)}">${icon(on(f) ? "eye" : "eye-off")}<span class="fh-option__name">${esc(labelOf(f))}</span><small class="fh-option__note">${cardish && on(f) ? `${order.indexOf(f.key) + 1} in the card` : esc(shapeOf(f))}</small></button>`).join("");
    const n = all.filter(on).length;
    return `${this.head("Fields", cardish ? `In each ${this.state.level === "list" ? "row" : "card"}` : "Show and hide", `${n} of ${all.length} shown${cardish ? " · in the order picked" : ""}`)}<div class="fh-menu__grid">${tiles}</div><div class="fh-action-rail fh-action-rail--fill" data-fh="ACR-1.1" data-fh-slot="actions"><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-fields="all">${icon("eye")}Show all</button><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-fields="none">${icon("eye-off")}Hide all</button><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-fields="reset">${icon("rotate-ccw")}Reset</button></div>`;
  }
  timelineMenu() {
    const t = this.timelineSetup();
    const dates = this.fields.filter(isDate);
    const pick = (path, name, list, cur, opts) => this.selectTile(`timeline.${path}`, name, list, cur, opts);
    return `${this.head("Timeline setup", "Where the values come from", "Saved with the table")}<div class="fh-menu__grid">
      ${pick("start", "Starts", dates, t.start, { none: "Pick a date field", note: "Required" })}
      ${pick("end", "Ends", dates.filter((f) => f.key !== t.start), t.end, { none: "Use the duration", note: "Or a duration" })}
      ${pick("duration", "Duration", this.fields.filter((f) => shapeOf(f) === "number"), t.duration, { note: "Added to the start" })}
      ${pick("progress", "Progress", this.fields.filter((f) => shapeOf(f) === "ratio" || isChoice(f)), t.progress, { note: "A percent, or done as 100%" })}
      ${pick("milestone", "Milestones", this.fields.filter((f) => shapeOf(f) === "flag"), t.milestone, { note: "Or start equal to end" })}
      ${pick("depends", "Depends on", this.fields.filter((f) => shapeOf(f) === "entity"), t.depends, { note: "Drawn as etched links" })}
      ${pick("owner", "Owner", this.fields.filter((f) => shapeOf(f) === "entity"), t.owner, { note: "The bar's block" })}
    </div><div class="fh-action-rail fh-action-rail--fill" data-fh="ACR-1.1" data-fh-slot="actions"><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-reset="timeline">${icon("rotate-ccw")}From the field types</button><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-done>${icon("check")}Done</button></div>`;
  }
  matrixMenu() {
    const m = this.matrixSetup();
    const crossable = this.fields.filter((f) => (isChoice(f) || isSingleEntity(f)) && !isParent(f));
    return `${this.head("Matrix setup", "Two fields and a figure", "Saved with the table")}<div class="fh-menu__grid">
      ${this.selectTile("matrix.rows", "Rows by", crossable, m.rows?.key, { none: "" })}
      ${this.selectTile("matrix.cols", "Columns by", this.fields.filter((f) => isChoice(f) && f.options?.length), m.cols?.key, { none: "" })}
      ${this.selectTile("matrix.figure", "Figure", this.fields.filter(isFigure), m.figure?.key, { none: "Count records" })}
    </div><div class="fh-action-rail fh-action-rail--fill" data-fh="ACR-1.1" data-fh-slot="actions"><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-done>${icon("check")}Done</button></div>`;
  }
  rowMenu(id) {
    const row = this.rowById(id);
    const frozen = this.isFrozen(row);
    const locked = row?.frozen === true || this.cfg.frozen?.(row) === true;
    const items = [
      { id: "open", label: "Open", icon: "panel-right", note: "In the sidecar" },
      { id: "copy", label: "Copy link", icon: "link", note: "To this record" },
      { id: "freeze", label: frozen ? "Unfreeze" : "Freeze", icon: frozen ? "lock-open" : "lock", note: locked ? "Locked by the app" : frozen ? "Edits allowed again" : "No edits until unfrozen", off: locked },
      { id: "archive", label: "Archive", icon: "package", note: "The app decides" },
      ...(this.cfg.rowActions ?? []),
    ];
    return `${this.head("Record", textOf(this.columns()[0], row?.[this.state.primary]) ?? "", frozen ? "Frozen" : "")}<div class="fh-menu__grid">${items.map((a) => `<button class="fh-menu__item" type="button" role="menuitem" data-row-action="${esc(a.id)}"${a.off ? ' aria-disabled="true" disabled' : ""}><span class="fh-menu__line">${icon(a.icon ?? "circle-dot")}</span><span class="fh-menu__name">${esc(a.label)}</span>${a.note ? `<small class="fh-menu__note">${esc(a.note)}</small>` : ""}</button>`).join("")}</div>`;
  }
  sortMenu() {
    const s = this.state.sort;
    const tiles = this.columns().map((f) => `<button class="fh-option" type="button" data-fh="OPT" data-fh-slot="items" role="menuitemradio" aria-checked="${s?.key === f.key}" data-sort="${esc(f.key)}">${icon(s?.key === f.key && s.dir === "desc" ? "chevron-down" : "chevron-up")}<span class="fh-option__name">${esc(labelOf(f))}</span>${s?.key === f.key ? `<small class="fh-option__note">${s.dir === "desc" ? "High to low" : "Low to high"} · again to flip</small>` : ""}</button>`).join("");
    return `${this.head("Sort", "By one field", "")}<div class="fh-menu__grid">${tiles}</div><div class="fh-action-rail fh-action-rail--fill" data-fh="ACR-1.1" data-fh-slot="actions"><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-sort="">${icon("x")}No sort</button></div>`;
  }
  filterMenu(key) {
    const f = this.field(key);
    const picked = this.state.filters[key] ?? [];
    const values = f.options?.length ? f.options : [...new Map(this.rows.flatMap((r) => [].concat(r[key] ?? [])).map((v) => [textOf(f, v), v])).values()];
    const tiles = values.map((o) => { const v = optValue(o) ?? textOf(f, o); const sample = f.options?.length ? (shapeOf(f) === "options" ? [v] : v) : o; return `<button class="fh-option" type="button" data-fh="OPT" data-fh-slot="items" role="menuitemcheckbox" aria-checked="${picked.includes(v)}" data-pick="${esc(v)}"><span class="fh-option__preview">${renderValue(f, sample, "cell", { variant: this.choice[key] })}</span><span class="fh-option__name">${esc(textOf(f, sample) ?? v)}</span><small class="fh-option__note">${this.rows.filter((r) => [].concat(r[key]).some((x) => (optValue(x) ?? textOf(f, x)) === v)).length} records</small></button>`; }).join("");
    return `${this.head(labelOf(f), "Filter", `${picked.length || "No"} picked`)}<div class="fh-menu__grid">${tiles}</div><div class="fh-action-rail fh-action-rail--fill" data-fh="ACR-1.1" data-fh-slot="actions"><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-clear="${esc(key)}">${icon("x")}Clear</button><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem" data-done>${icon("check")}Done</button></div>`;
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
      const rm = t.closest("[data-row-menu]");
      if (rm && !m.contains(rm)) return this.menuFor?.button === rm && m.matches(":popover-open") ? this.closeMenu() : this.openMenu(rm, "row", rm.dataset.rowMenu);
      const sel = t.closest("[data-select]");
      if (sel) { const id = sel.dataset.select; sel.checked ? this.state.selected.add(id) : this.state.selected.delete(id); return this.render(); }
      const all = t.closest("[data-select-all]");
      if (all) { this.state.selected = all.checked ? new Set(this.visibleRows().map((r) => this.rid(r))) : new Set(); return this.render(); }
      const bulk = t.closest("[data-bulk]");
      if (bulk) return this.bulk(bulk.dataset.bulk);
      const fold = t.closest("[data-fold]");
      if (fold) { const k = fold.dataset.fold; const f = new Set(this.state.folded); f.has(k) ? f.delete(k) : f.add(k); this.state.folded = [...f]; this.save(); return this.render(); }
      const tog = t.closest("[data-toggle-row]");
      if (tog) { const id = tog.dataset.toggleRow; this.state.open.has(id) ? this.state.open.delete(id) : this.state.open.add(id); return this.render(); }
      if (t.closest("[data-clear-all]")) { this.state.filters = {}; this.state.query = ""; this._searching = false; this.render(); return this.emit("fh:filters-change", this.filterDetail()); }
      if (t.closest("[data-today]")) return this.scrollToToday();
      // A collapsed card opens from anywhere on its summary line that is not a control.
      const card = t.closest(".fh-tbl__card");
      if (card && !t.closest("a, button, input, label, dd, .fh-colmenu__button") && getComputedStyle(card.querySelector(".fh-tbl__toggle")).display !== "none") { const id = card.dataset.row; this.state.open.has(id) ? this.state.open.delete(id) : this.state.open.add(id); return this.render(); }
      const td = t.closest("td[data-key], dd[data-key]");
      if (td && !t.closest("a, button, input") && this.state.options.editing === "on") this.editCell(td);
    });
    el.addEventListener("change", (e) => { if (e.target.matches("[data-zoom]")) { this.state.options.zoom = e.target.value; this.save(); this.render(); this.emit("fh:options-change", { options: { ...this.state.options } }); } });
    el.addEventListener("dblclick", (e) => { if (e.target.closest("[data-rename]")) this.rename(); });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches?.("[data-rename]")) { e.preventDefault(); this.rename(); }
      const bar = e.target.closest?.("[data-bar]");
      if (bar && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); this.shiftBar(bar.dataset.bar, e.key === "ArrowRight" ? 1 : -1, e.shiftKey ? "end" : "move"); }
    });
    el.addEventListener("input", (e) => {
      if (e.target.matches("[data-search]")) { this.state.query = e.target.value; const pos = e.target.selectionStart; this.render(); const s = this.el.querySelector("[data-search]"); s?.focus(); s?.setSelectionRange(pos, pos); this.emit("fh:filters-change", this.filterDetail()); }
    });
    m.addEventListener("input", (e) => { if (e.target.dataset.opt === "frost") { this.state.options.frost = Number(e.target.value); el.style.setProperty("--fh-tbl-frost", this.state.options.frost); const note = e.target.closest(".fh-menu__item")?.querySelector(".fh-menu__note"); if (note) note.textContent = `${this.state.options.frost}% · default ${LEVEL_DEFAULTS[this.state.level].frost}%`; } });
    m.addEventListener("change", (e) => {
      const opt = e.target.dataset.opt, path = e.target.dataset.set;
      if (path) {
        const [a, b] = path.split(".");
        const v = e.target.value === "" ? (a === "matrix" && b === "figure" ? "" : null) : e.target.value;
        if (b) this.state[a] = { ...this.state[a], [b]: v }; else this.state[a] = v;
        this.save(); this.render(); this.refreshMenu();
        return this.emit("fh:options-change", { options: { ...this.state.options }, [a]: this.state[a] });
      }
      if (!opt) return;
      this.state.options[opt] = opt === "frost" ? Number(e.target.value) : e.target.value;
      this.save(); this.emit("fh:options-change", { options: { ...this.state.options } });
      if (opt !== "frost") { this.render(); this.refreshMenu(); }
    });
    m.addEventListener("click", (e) => {
      const t = e.target;
      const lv = t.closest("[data-level]");
      if (lv && !lv.disabled) return this.setLevel(lv.dataset.level);
      const om = t.closest("[data-open-menu]");
      if (om) { const b = this.menuFor?.button ?? this.el.querySelector('[data-open="options"]'); this.menuFor = { ...this.menuFor, kind: om.dataset.openMenu }; this.menu.innerHTML = this.menuMarkup(om.dataset.openMenu); this.menu.setAttribute("aria-label", om.dataset.openMenu === "fields" ? "Show and hide fields" : `${om.dataset.openMenu === "timeline" ? "Timeline" : "Matrix"} setup`); if (b) b.setAttribute("aria-expanded", "true"); return this.menu.querySelector("button, select")?.focus(); }
      const fd = t.closest("[data-field]");
      if (fd) { const k = fd.dataset.field; this.toggleField(k, fd.getAttribute("aria-checked") !== "true"); return this.refreshMenu(); }
      const fa = t.closest("[data-fields]");
      if (fa) { this.fieldsAll(fa.dataset.fields); return this.refreshMenu(); }
      const ra = t.closest("[data-row-action]");
      if (ra && !ra.disabled) { const id = this.menuFor?.key; this.closeMenu(); return this.rowAction(id, ra.dataset.rowAction); }
      const so = t.closest("[data-sort]");
      if (so) { const k = so.dataset.sort; const s = this.state.sort; this.state.sort = !k ? null : s?.key === k ? { key: k, dir: s.dir === "asc" ? "desc" : "asc" } : { key: k, dir: "asc" }; this.render(); this.refreshMenu(); return this.emit("fh:filters-change", this.filterDetail()); }
      const pick = t.closest("[data-pick]");
      if (pick) { const k = this.menuFor.key, v = pick.dataset.pick; const cur = new Set(this.state.filters[k] ?? []); cur.has(v) ? cur.delete(v) : cur.add(v); this.state.filters[k] = [...cur]; this.render(); this.refreshMenu(); return this.emit("fh:filters-change", this.filterDetail()); }
      const clear = t.closest("[data-clear]");
      if (clear) { delete this.state.filters[clear.dataset.clear]; this.render(); this.closeMenu(); return this.emit("fh:filters-change", this.filterDetail()); }
      if (t.closest("[data-done]")) return this.closeMenu();
      const reset = t.closest("[data-reset]");
      if (reset?.dataset.reset === "options") { this.state.options = { spacing: "md", editing: "on", rows: "flush", records: "row", inner: "etch", zoom: "week", ...LEVEL_DEFAULTS[this.state.level] }; this.save(); this.render(); this.refreshMenu(); return this.emit("fh:options-change", { options: { ...this.state.options } }); }
      if (reset?.dataset.reset === "columns") { this.state.order = this.fields.map((f) => f.key); this.state.pinned = 1; this.state.primary = this.cfg.primary ?? this.fields[0]?.key; this.state.filterWidths = {}; this.state.hidden = this.fields.filter((f) => f.hidden === true).map((f) => f.key); this.save(); this.render(); this.closeMenu(); return this.emit("fh:columns-change", this.columnsDetail()); }
      if (reset?.dataset.reset === "timeline") { this.state.timeline = {}; this.save(); this.render(); return this.refreshMenu(); }
    });
    m.addEventListener("toggle", (e) => { if (e.newState === "closed") this.menuFor?.button?.setAttribute("aria-expanded", "false"); });
    el.addEventListener("pointerdown", (e) => this.pointer(e));
    // Board: drag a card to another lane (the choice field changes, fh:change saves it).
    el.addEventListener("dragstart", (e) => { const c = e.target.closest?.(".fh-tbl__bcard"); if (!c) return; this._drag = c.dataset.row; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", c.dataset.row); c.setAttribute("data-dragging", ""); });
    el.addEventListener("dragend", () => { this._drag = null; el.querySelectorAll("[data-dragging], [data-drop]").forEach((n) => { n.removeAttribute("data-dragging"); n.removeAttribute("data-drop"); }); });
    el.addEventListener("dragover", (e) => { const lane = e.target.closest?.("[data-lane]"); if (!lane || !this._drag) return; e.preventDefault(); el.querySelectorAll("[data-drop]").forEach((n) => n !== lane && n.removeAttribute("data-drop")); lane.setAttribute("data-drop", ""); });
    el.addEventListener("drop", (e) => {
      const lane = e.target.closest?.("[data-lane]");
      if (!lane || !this._drag) return;
      e.preventDefault();
      const row = this.rowById(this._drag), bf = this.boardField();
      const v = lane.dataset.lane === "" ? null : (bf.options ?? []).map(optValue).find((x) => String(x) === lane.dataset.lane);
      if (row && String(optValue(row[bf.key]) ?? "") !== lane.dataset.lane && !this.isFrozen(row)) this.commit(row, bf, v, row[bf.key]);
    });
  }
  reanchor(kind, key) {
    const sel = kind === "filter" ? `[data-filter="${CSS.escape(key)}"]` : kind === "row" ? `[data-row-menu="${CSS.escape(key)}"]` : `[data-open="${["timeline", "matrix"].includes(kind) && !this.el.querySelector(`[data-open="${kind}"]`) ? "options" : kind}"]`;
    const b = this.el.querySelector(sel) ?? this.el.querySelector('[data-open="options"]');
    if (!b) return;
    this.menuFor = { kind, key, button: b };
    b.style.setProperty("anchor-name", `--${this.menu.id}`);
    b.setAttribute("aria-expanded", "true");
  }
  filterDetail() { return { filters: { ...this.state.filters }, sort: this.state.sort, query: this.state.query }; }
  columnsDetail() { return { order: [...this.state.order], pinned: this.state.pinned, primary: this.state.primary, hidden: [...this.state.hidden] }; }

  /* —— fields, rows and bulk actions —— */
  /** Show or hide a field: a table column, or (card, list, gallery, board) a field in each card, appended in order. */
  toggleField(k, show) {
    if (k === this.state.primary) return;
    if (CARDISH.has(this.state.level)) {
      const cur = this.cardColumns().map((f) => f.key).filter((x) => x !== k);
      this.state.cardFields = show ? [...cur, k] : cur;
    } else {
      const h = new Set(this.state.hidden);
      show ? h.delete(k) : h.add(k);
      this.state.hidden = [...h];
    }
    this.save(); this.render();
    this.emit("fh:fields-change", { hidden: [...this.state.hidden], cardFields: this.state.cardFields });
  }
  fieldsAll(which) {
    const keys = this.fields.filter((f) => f.key !== this.state.primary && !isParent(f)).map((f) => f.key);
    if (CARDISH.has(this.state.level)) this.state.cardFields = which === "all" ? keys : which === "none" ? [] : this.cfg.cardFields ?? null;
    else this.state.hidden = which === "all" ? [] : which === "none" ? keys : this.fields.filter((f) => f.hidden === true).map((f) => f.key);
    this.save(); this.render();
    this.emit("fh:fields-change", { hidden: [...this.state.hidden], cardFields: this.state.cardFields });
  }
  rowAction(id, action) {
    const row = this.rowById(id);
    if (!row) return;
    if (action === "open") this.emit("fh:row-open", { row, choice: { ...this.choice } });
    if (action === "copy") { const href = row.href ?? `${globalThis.location?.href?.split("#")[0] ?? ""}#${encodeURIComponent(id)}`; globalThis.navigator?.clipboard?.writeText?.(href)?.catch?.(() => {}); }
    if (action === "freeze") this.freeze([row], !this.isFrozen(row));
    this.emit("fh:row-action", { row, action });
  }
  /** Freeze rows against editing: a lock mark, no in-place edits; fh:freeze-change so the app saves it. */
  freeze(rows, on) {
    for (const row of rows) {
      if (row.frozen === true || this.cfg.frozen?.(row) === true) continue;
      const id = this.rid(row);
      on ? this.state.frozen.add(id) : this.state.frozen.delete(id);
      this.emit("fh:freeze-change", { row, frozen: on });
    }
    this.save(); this.render();
  }
  bulk(action) {
    const rows = [...this.state.selected].map((id) => this.rowById(id)).filter(Boolean);
    if (action === "clear") { this.state.selected = new Set(); return this.render(); }
    if (action === "freeze") this.freeze(rows, true);
    this.emit("fh:bulk-action", { rows, action });
  }

  /* —— timeline editing: move or stretch a bar, schedule from the tray —— */
  dayAt(clientX) {
    const body = this.el.querySelector("[data-tl-body]");
    if (!body || !this._tl) return null;
    const dayPx = body.getBoundingClientRect().width / this._tl.days;
    return addDays(this._tl.from, Math.floor((clientX - body.getBoundingClientRect().left) / dayPx));
  }
  setSpan(row, s, e) {
    const t = this.timelineSetup();
    const sf = this.field(t.start), ef = this.field(t.end);
    const ps = row[t.start];
    row[t.start] = isoDay(s);
    this.emit("fh:change", { row, key: sf.key, value: row[t.start], previous: ps, revert: () => { row[t.start] = ps; this.render(); } });
    if (ef) { const pe = row[t.end]; row[t.end] = isoDay(e); this.emit("fh:change", { row, key: ef.key, value: row[t.end], previous: pe, revert: () => { row[t.end] = pe; this.render(); } }); }
    this.render();
  }
  shiftBar(id, by, mode) {
    const row = this.rowById(id);
    if (!row || this.isFrozen(row) || this.state.options.editing === "off") return;
    const { s, e } = this.spanOf(row, this.timelineSetup());
    if (!s || !e) return;
    this.setSpan(row, mode === "end" ? s : addDays(s, by), addDays(e, by) < s ? s : addDays(e, by));
    this.el.querySelector(`[data-bar="${CSS.escape(id)}"]`)?.focus();
  }
  scrollToToday() {
    const today = this.el.querySelector(".fh-tbl__today"), scroll = this.el.querySelector(".fh-tbl__tl-scroll");
    if (today && scroll) scroll.scrollTo({ left: Math.max(0, today.offsetLeft - scroll.clientWidth / 3), behavior: "smooth" });
  }

  /** Pointer drags: a column to a new place, the pin handle, a filter separator, a timeline bar, a tray record. */
  pointer(e) {
    const drag = e.target.closest("[data-drag]"), pin = e.target.closest("[data-pin]"), grip = e.target.closest("[data-grip]");
    const bar = e.target.closest("[data-bar]"), tray = e.target.closest("[data-unscheduled]");
    if (bar || tray) return this.timelineDrag(e, bar, tray);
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
  timelineDrag(e, bar, tray) {
    const id = bar?.dataset.bar ?? tray?.dataset.unscheduled;
    const row = this.rowById(id);
    if (!row || this.isFrozen(row) || this.state.options.editing === "off") return;
    const t = this.timelineSetup();
    const end = e.target.closest("[data-grip-end]")?.dataset.gripEnd;
    const { s, e: en } = this.spanOf(row, t);
    const x0 = e.clientX, d0 = this.dayAt(x0);
    let moved = false, ghost = null;
    const move = (ev) => {
      if (Math.abs(ev.clientX - x0) < 4 && !moved) return;
      moved = true;
      if (tray) { ghost ??= Object.assign(document.createElement("span"), { className: "fh-tbl__ghost", textContent: tray.textContent.trim() }); if (!ghost.isConnected) this.el.append(ghost); ghost.style.insetInlineStart = `${ev.clientX - this.el.getBoundingClientRect().left + 8}px`; ghost.style.insetBlockStart = `${ev.clientY - this.el.getBoundingClientRect().top + 8}px`; return; }
      const days = daysBetween(d0, this.dayAt(ev.clientX));
      const dayPx = this.el.querySelector("[data-tl-body]").getBoundingClientRect().width / this._tl.days;
      bar.setAttribute("data-dragging", "");
      if (end === "end") bar.style.inlineSize = `calc(var(--_day) * ${Math.max(1, daysBetween(s, en) + 1 + days)} - 8px)`;
      else if (end === "start") { const n = Math.min(days, daysBetween(s, en)); bar.style.insetInlineStart = `calc(var(--_day) * ${daysBetween(this._tl.from, s) + n} + 4px)`; bar.style.inlineSize = `calc(var(--_day) * ${daysBetween(s, en) + 1 - n} - 8px)`; }
      else bar.style.translate = `${days * dayPx}px 0`;
    };
    const up = (ev) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      ghost?.remove();
      if (!moved) return;
      const day = this.dayAt(ev.clientX);
      if (tray) {
        if (!day || !this.el.querySelector("[data-tl-body]").contains(document.elementFromPoint(ev.clientX, ev.clientY))) return;
        const len = s && en && en >= s ? daysBetween(s, en) : t.duration ? Math.max(0, Math.round(Number(row[t.duration]) / 86400) - 1) : 0;
        return this.setSpan(row, day, addDays(day, len));
      }
      const days = daysBetween(d0, day);
      if (!days) return this.render();
      if (end === "end") this.setSpan(row, s, addDays(en, days) < s ? s : addDays(en, days));
      else if (end === "start") this.setSpan(row, addDays(s, days) > en ? en : addDays(s, days), en);
      else this.setSpan(row, addDays(s, days), addDays(en, days));
    };
    e.preventDefault();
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
    const row = this.rowById(tr?.dataset.row);
    if (!f || !row || f.readOnly || isReadOnly(f.semanticType) || f.key === "id") return;
    // A frozen row refuses in-place edits; the lock says why.
    if (this.isFrozen(row)) { tr.setAttribute("data-refused", ""); setTimeout(() => tr.removeAttribute("data-refused"), 700); return; }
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
    m.innerHTML = `${this.head(labelOf(f), "Change to", textOf(f, prev) ?? "")}<div class="fh-menu__grid">${f.options.map((o) => { const v = optValue(o); return `<button class="fh-option" type="button" data-fh="OPT" data-fh-slot="items" role="menuitemradio" aria-checked="${[].concat(prev).includes(v)}" data-set-value="${esc(v)}"><span class="fh-option__preview">${renderValue(f, shapeOf(f) === "options" ? [v] : v, "cell", { variant: this.choice[f.key] })}</span><span class="fh-option__name">${esc(o.label ?? v)}</span></button>`; }).join("")}</div>`;
    const onPick = (e) => {
      const b = e.target.closest("[data-set-value]");
      if (!b) return;
      m.removeEventListener("click", onPick);
      const v = b.dataset.setValue;
      const next = shapeOf(f) === "options" ? ([].concat(prev ?? []).includes(v) ? [].concat(prev).filter((x) => x !== v) : [...[].concat(prev ?? []), v]) : v;
      this.closeMenu();
      this.commit(row, f, next, prev);
    };
    m.addEventListener("click", onPick);
    if (!m.matches(":popover-open")) m.showPopover();
  }
  commit(row, f, value, previous) {
    row[f.key] = value;
    const id = this.rid(row);
    this.render();
    const td = () => this.el.querySelector(`[data-row="${CSS.escape(id)}"] [data-key="${CSS.escape(f.key)}"]`);
    td()?.setAttribute("data-saved", "");
    this.emit("fh:change", { row, key: f.key, value, previous, revert: () => { row[f.key] = previous; this.render(); td()?.setAttribute("data-failed", ""); } });
  }

  /* —— public —— */
  setLevel(id) {
    if (!this.levels.includes(id)) return;
    this.state.level = id;
    this.state.options = { ...this.state.options, ...LEVEL_DEFAULTS[id], spacing: this.state.options.spacing, editing: this.state.options.editing };
    this.closeMenu(); this.save(); this.render();
    this.emit("fh:level-change", { level: id });
    // The timeline asks where its dates come from the first time it cannot tell.
    if (id === "timeline" && !this.timelineSetup().ready) requestAnimationFrame(() => { const b = this.el.querySelector('[data-open="options"]'); if (b) this.openMenu(b, "timeline"); });
  }
  setPrimary(key) { if (!this.field(key)) return; this.state.primary = key; this.state.hidden = this.state.hidden.filter((k) => k !== key); this.save(); this.render(); this.emit("fh:columns-change", this.columnsDetail()); }
  setRows(rows) { this.rows = rows; this.loading = false; this.render(); }
  setLoading(on = true) { this.loading = on; this.render(); }
  setTitle(title) { this.title = title; this.render(); }
}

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
