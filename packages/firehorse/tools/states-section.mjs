// states-section — the States section of every unit page (ST2, idea #227), generated from Helm's unit states
// (data/unit-states.json, written by export-states.mjs from firehorse.unit_state_coverage and the ST1 chain).
// Part of the component page template: the family (families.mjs), group (catalog-group.mjs) and item
// (catalog-item.mjs) pages call statesSection(); a unit with only `default` gets nothing.
//
// Each state is a stage: the unit's default markup with the state switched on the way the catalog says it is
// expressed (an attribute, a data-state value, content, or a pseudo-class, which ../../apps/site/src/states.js forces with
// data-st-force), then the ARIA contract its facets bring for that state (facet_state_aria, through
// unit_effective_facets). A required state no CSS draws (coverage missing) is a marked gap, never hidden.
// Every stage sits in one lever host, so the section's lever controls (size, density, radius, type, width) reach
// every state at once.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, VOID } from "./dom.mjs";
import { oneSize } from "./specimen.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (s = "") => String(s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const inert = (markup) => String(markup).replace(/<(a|button)\b(?![^>]*\stabindex=)/g, '<$1 tabindex="-1"');
const ID_ATTRS = "id|for|name|aria-controls|aria-labelledby|aria-describedby|aria-errormessage|popovertarget|list|form";
const suffix = (markup, k) => String(markup).replace(new RegExp(`\\s(${ID_ATTRS})="([^"]+)"`, "g"), (m, a, v) => ` ${a}="${v.split(/\s+/).map((x) => `${x}-${k}`).join(" ")}"`);

let cache;
/** The export, read once; null when it has not been written yet. */
export function stateData() {
  if (cache !== undefined) return cache;
  const file = join(root, "data/unit-states.json");
  cache = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  if (cache) cache.byKey = new Map(cache.catalog.map((s) => [s.key, s]));
  return cache;
}

/** The levers every state inherits from its unit (ST1 STATE_LEVERS): attribute, steps, default. */
export const STATE_LEVERS = [
  ["size", "Size", "data-fh-size", ["xs", "sm", "md", "lg", "xl"], "md"],
  ["density", "Density", "data-fh-density", ["compress", "standard", "spacious"], "standard"],
  ["radius", "Radius", "data-fh-radius", ["sharp", "soft", "round"], "soft"],
  ["type", "Type", "data-fh-type", ["geist", "inter", "hanken", "archivo"], "geist"],
  ["width", "Width", null, ["narrow", "medium", "wide"], "wide"],
];

// Pseudo-classes ../../apps/site/src/states.js forces: each rule that names one is copied with [data-st-force~="<state>"].
const FORCED = { ":hover": "hover", ":focus-visible": "focus-visible", ":focus-within": "focus-visible", ":active": "pressed" };
const NATIVE = new Set(["button", "input", "select", "textarea", "fieldset", "optgroup", "option"]);
const CONTROL = "input:not([type=hidden]), textarea, select, button, a[href], summary, [role=button], [role=switch], [role=tab], [role=option], [role=menuitem], [role=checkbox], [role=radio], [tabindex]";
const PART = {
  root: (r) => r,
  input: (r) => r.querySelector("input:not([type=hidden]), textarea, select") ?? PART.control(r),
  control: (r) => (r.matches?.(CONTROL) ? r : r.querySelector(CONTROL)) ?? r,
  trigger: (r) => r.querySelector("[aria-expanded], [aria-controls], summary") ?? PART.control(r),
  help: (r) => r.querySelector("[class*='__hint'], [class*='__help']"),
  message: (r) => r.querySelector("[class*='__error'], [class*='__message'], [role=alert]"),
  label: (r) => r.querySelector("label, [class*='__label'], legend"),
};
// Help and message: the unit's own (fh-field__error), before any part of a nested unit (fh-dictate__error).
const OWN = { help: ["hint", "help"], message: ["error", "message"] };
const blockOf = (r) => (r.getAttribute("class") ?? "").split(/\s+/).find((c) => /^fh-[a-z-]+$/.test(c));
const partOf = (r, part, roles = {}) => {
  if (roles[part]) return r.querySelector(roles[part]);
  const block = blockOf(r);
  if (block && OWN[part]) {
    for (const s of OWN[part]) { const el = r.querySelector(`.${block}__${s}`); if (el) return el; }
    // A block whose own part is absent: a nested unit's message is not this unit's (a missing message is created).
    if (r.querySelector(`[class*="__${OWN[part][0]}"]:not([class^="${block}__"])`)) return part === "message" ? r.querySelector(`.${block} > [role=alert]`) : null;
  }
  return (PART[part] ?? ((x) => x.querySelector(`[data-fh-slot="${part}"], [class*="__${part}"]`)))(r);
};
// Where WAI-ARIA 1.2 allows a state attribute: it goes on such an element (one that already carries it first), or
// nowhere, and the stage says the markup cannot express the state.
const FIELDS = "input, textarea, select, [role=textbox], [role=combobox], [role=listbox], [role=searchbox], [role=spinbutton], [role=slider], [role=checkbox], [role=radiogroup], [role=switch], [role=gridcell], [role=group]";
const CARRIERS = {
  "aria-pressed": "button:not([role]), [role=button]",
  "aria-checked": "input[type=checkbox], input[type=radio], [role=checkbox], [role=radio], [role=switch], [role=menuitemcheckbox], [role=menuitemradio], [role=option], [role=treeitem]",
  "aria-selected": "[role=option], [role=tab], [role=row], [role=gridcell], [role=treeitem], [role=columnheader], [role=rowheader]",
  "aria-expanded": "button:not([role]), a[href]:not([role]), summary, [role=button], [role=combobox], [role=link], [role=tab], [role=menuitem], [role=row], [role=treeitem], [role=checkbox], [role=switch]",
  "aria-invalid": FIELDS,
  "aria-required": FIELDS,
  "aria-errormessage": FIELDS,
};
const find = (r, sel) => (r.matches(sel) ? r : r.querySelector(sel));
function carrier(r, attr, el) {
  const sel = CARRIERS[attr];
  if (!sel) return el ?? r;
  if (el && el.matches(sel)) return el;
  return find(r, sel.split(",").map((s) => `${s.trim()}[${attr}]`).join(", ")) ?? find(r, sel);
}

/** A unit's states, resolved: catalog entry, the row that draws it, and the ARIA contract its facets bring. */
export function unitStates(id) {
  const data = stateData();
  const unit = data?.units?.[id];
  if (!unit) return [];
  return unit.states.map(([key, requirement, coverage, from, facets]) => {
    const row = (from && data.rows[`${from}.${key}`]) || {};
    const seen = new Set();
    const aria = unit.facets.flatMap(([facet, at]) => (data.aria[facet] ?? []).filter((a) => a.state === key).map((a) => ({ ...a, facet, at })))
      .concat((row.aria_overrides ?? []).map((a) => ({ ...a, facet: "own", at: from })))
      .filter((a) => { const k = `${a.part}|${a.attribute}|${a.value}`; if (seen.has(k)) return false; seen.add(k); return true; });
    return { key, requirement: requirement ?? "drawn", coverage, from, facets, row, aria, cat: data.byKey.get(key) ?? { key, label: key, mechanisms: [], expressed_by: [] }, index_id: `${id}.${key}`, anchor: `state-${key}` };
  });
}

/** What switches a state on, in the words a page author uses: the first mechanism the stage can set. */
function setMechanism(r, s, done, unmet) {
  const control = partOf(r, s.key === "focus-visible" || s.key === "hover" || s.key === "pressed" ? "control" : "input", s.row.part_roles);
  for (const m of s.cat.mechanisms ?? []) {
    if (FORCED[m]) { const t = control ?? r; t.setAttribute("data-st-force", [t.getAttribute("data-st-force"), FORCED[m]].filter(Boolean).join(" ")); return m; }
    if (m === ":user-invalid" || m === ":dir(rtl)") continue;
    if (m === ":disabled" || m === "[disabled]") {
      const t = control ?? r;
      if (NATIVE.has(t.tagName?.toLowerCase())) { if (!done.has("disabled")) t.setAttribute("disabled", ""); return "disabled"; }
      continue;
    }
    if (m === ":checked") { const t = r.querySelector("input[type=checkbox], input[type=radio]"); if (t) { t.setAttribute("checked", ""); return m; } continue; }
    if (m === ":indeterminate") continue;
    const a = /^\[([a-z-]+)(?:="([^"]*)")?\]$/.exec(m);
    if (!a) continue;
    const [, attr, value = ""] = a;
    if (done.has(attr)) return m;
    if (attr === "open" && !/^(details|dialog)$/i.test(r.tagName)) continue;
    const onControl = /^aria-(pressed|expanded|selected|checked|current|invalid|disabled)$/.test(attr);
    const t = CARRIERS[attr] ? carrier(r, attr, attr === "aria-expanded" ? partOf(r, "trigger") : control) : onControl ? control ?? r : r;
    if (!t) { unmet.push(attr); continue; }
    t.setAttribute(attr, value);
    return m;
  }
  return null;
}

const LONG = " and a much longer line of text than the sample, so it has to wrap or truncate without breaking the layout";

/** The unit's markup in one state, plus what was set (for the stage's ARIA readout). */
export function stateMarkup(markup, s) {
  const doc = parse(`<div>${oneSize(markup)}</div>`);
  const r = doc.firstChild.childNodes.find((n) => n.nodeType === 1);
  if (!r) return { html: oneSize(markup), set: [], trigger: null };
  const roles = s.row.part_roles ?? {};
  const set = [];
  const unmet = [];
  const done = new Set();
  let messageAfter = null;
  const marks = new Map();
  const note = (el, row) => { const m = marks.get(el) ?? new Set(); const k = `${row.attribute}=${row.value}`; if (m.has(k)) return; m.add(k); marks.set(el, m); set.push(row); };
  const label = plain(partOf(r, "label")?.text ?? "") || plain(r.getAttribute("aria-label") ?? "");
  // The ARIA contract first: it names the part and the attribute.
  for (const a of s.aria) {
    let el = partOf(r, a.part, roles);
    if (!el) continue;
    let attr = a.attribute;
    if (attr === "aria-disabled" && NATIVE.has(el.tagName.toLowerCase())) attr = "disabled";
    if (CARRIERS[attr]) {
      const c = carrier(r, attr, el);
      if (!c) { unmet.push(attr); continue; }
      el = c;
    }
    if (attr === "aria-describedby" && a.linked_part && !a.value) {
      const help = partOf(r, a.linked_part, roles);
      if (!help) continue;
    } else if (attr === "disabled" || attr === "hidden" || attr === "inert" || attr === "open" || attr === "checked") {
      el.setAttribute(attr, "");
      done.add(attr);
      note(el, { part: a.part, attribute: attr, value: null, facet: a.facet, citation: a.citation });
    } else if (a.value !== null) {
      el.setAttribute(attr, a.value);
      done.add(attr);
      note(el, { part: a.part, attribute: attr, value: a.value, facet: a.facet, citation: a.citation });
    }
    if (!a.linked_part) continue;
    let linked = partOf(r, a.linked_part, roles);
    if (!linked && a.linked_part === "message") {
      const block = (r.getAttribute("class") ?? "").split(/\s+/).find((c) => /^fh-[a-z-]+$/.test(c));
      const p = parse(`<p${block ? ` class="${block}__error"` : ""}>Enter a valid ${esc((label || "value").toLowerCase())}.</p>`).firstChild;
      // A control such as <input> holds no content, so its message follows it.
      if (VOID.has(r.rawTagName?.toLowerCase())) { r.after(p); messageAfter = p; } else r.appendChild(p);
      linked = p;
    }
    if (!linked) continue;
    const base = el.getAttribute("id") || "st";
    if (!linked.getAttribute("id")) linked.setAttribute("id", `${base}-${a.linked_part}`);
    const lid = linked.getAttribute("id");
    const attrs = [a.linked_attribute ?? "aria-describedby"];
    // Spec (Justin, 2026-11-25): a message is linked by aria-describedby too, so every reader hears it.
    if (attrs[0] === "aria-errormessage") attrs.push("aria-describedby");
    for (const la of attrs) {
      const list = (el.getAttribute(la) ?? "").split(/\s+/).filter(Boolean);
      if (!list.includes(lid)) list.push(lid);
      el.setAttribute(la, la === "aria-errormessage" ? lid : list.join(" "));
      done.add(la);
      note(el, { part: a.part, attribute: la, value: lid, linked: a.linked_part, facet: a.facet, citation: a.citation });
    }
    if (a.announced && !linked.getAttribute("role") && !linked.getAttribute("aria-live")) {
      linked.setAttribute("role", "alert");
      note(linked, { part: a.linked_part, attribute: "role", value: "alert", facet: a.facet, citation: a.citation, announced: true });
    }
  }
  // Then the catalog's mechanism, where the contract did not already switch the state on.
  let trigger = s.key === "default" ? null : setMechanism(r, s, done, unmet);
  if (s.key === "long-text") {
    const lab = partOf(r, "label");
    if (lab) { const first = lab.childNodes.find((n) => n.nodeType === 3 && n.text.trim()); if (first) first.rawText = first.rawText.trim() + LONG; }
    for (const el of r.querySelectorAll("input, textarea")) {
      if (el.getAttribute("placeholder")) el.setAttribute("placeholder", el.getAttribute("placeholder") + LONG);
      else if (el.getAttribute("value")) el.setAttribute("value", el.getAttribute("value") + LONG);
    }
    if (!lab) { const t = r.childNodes.find((n) => n.nodeType === 3 && n.text.trim()) ?? r.querySelectorAll("*").flatMap((e) => e.childNodes).find((n) => n.nodeType === 3 && n.text.trim()); if (t) t.rawText = t.rawText.trim() + LONG; }
    trigger = "content";
  }
  if (s.key === "rtl" && !r.getAttribute("dir")) { r.setAttribute("dir", "rtl"); trigger = '[dir="rtl"]'; }
  if (trigger === null && s.key !== "default" && (s.cat.expressed_by ?? []).includes("content")) trigger = "content";
  r.setAttribute("data-st-state", s.key);
  // A message placed after a control that holds no content (<input>) ships with it: the stage shows both, and the
  // readout finds the message the control points at.
  return { html: messageAfter ? r.outerHTML + messageAfter.outerHTML : r.outerHTML, set, trigger, dom: messageAfter ? r.parentNode : r, unmet: [...new Set(unmet)].filter((x) => !done.has(x)) };
}

const ROLE = (el) => {
  const tag = el.tagName.toLowerCase(), type = (el.getAttribute("type") ?? "text").toLowerCase();
  if (el.getAttribute("role")) return el.getAttribute("role");
  if (tag === "textarea") return "edit text, multi-line";
  if (tag === "select") return "pop-up button";
  if (tag === "button") return "button";
  if (tag === "a") return "link";
  if (tag === "input") return { checkbox: "checkbox", radio: "radio button", range: "slider", button: "button", submit: "button", search: "search text field", password: "secure edit text" }[type] ?? "edit text";
  return null;
};

/** What a screen reader says on reaching the unit's control in this state (approximate, from the markup). */
export function announces(dom) {
  const c = dom.matches?.(CONTROL) ? dom : dom.querySelector(CONTROL);
  if (!c) return "";
  const byId = (id) => dom.querySelector(`[id="${id}"]`);
  const id = c.getAttribute("id");
  const name = plain(c.getAttribute("aria-label") ?? "") || plain((id && dom.querySelector(`label[for="${id}"]`)?.text) ?? "") || plain(c.text ?? "");
  const bits = [name, ROLE(c)];
  if (c.hasAttribute("required") || c.getAttribute("aria-required") === "true") bits.push("required");
  if (c.hasAttribute("disabled") || c.getAttribute("aria-disabled") === "true") bits.push("dimmed");
  if (c.hasAttribute("readonly")) bits.push("read-only");
  if (c.getAttribute("aria-invalid") === "true") bits.push("invalid data");
  if (c.getAttribute("aria-pressed") === "true") bits.push("pressed");
  if (c.getAttribute("aria-expanded")) bits.push(c.getAttribute("aria-expanded") === "true" ? "expanded" : "collapsed");
  if (c.getAttribute("aria-busy") === "true" || dom.getAttribute("aria-busy") === "true") bits.push("busy");
  const desc = (c.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean).map((x) => plain(byId(x)?.text ?? "")).filter(Boolean);
  const alert = dom.querySelector("[role=alert]");
  const said = bits.filter(Boolean).join(", ") + (desc.length ? `. ${desc.join(" ")}` : "");
  return alert && plain(alert.text) ? `${said}${said ? " · " : ""}when it appears: “${plain(alert.text)}” (alert)` : said;
}

const LABEL = { present: ["Drawn", "lime"], missing: ["Missing", "rose"], optional: ["Optional", ""], not_applicable: ["Not applicable", ""] };

/**
 * The States section for one unit, or "" when it has only `default`.
 * markup: the unit's Index markup. name: what the page calls it. links: { [unit id]: page path } for "drawn by".
 */
export function statesSection(id, markup, { name, links = {} } = {}) {
  const states = unitStates(id);
  if (states.length <= 1 || !markup) return "";
  const key = id.replace(/\./g, "-");
  const count = (c) => states.filter((s) => s.coverage === c).length;
  const levers = STATE_LEVERS.map(([k, label, , steps, def]) => `<div class="cat-lever" data-fh-size="sm"><span class="sx-mono cat-lever__k" id="st-lever-${k}-${key}">${label}</span>
<div class="fh-chips fh-chips--wrap" role="group" aria-labelledby="st-lever-${k}-${key}">${steps.map((v) => `<button type="button" class="fh-chip" data-st-lever="${k}" data-st-value="${v}" aria-pressed="${v === def}">${v[0].toUpperCase() + v.slice(1)}</button>`).join("")}</div></div>`).join("");
  const cards = states.map((s) => {
    const [cov, tone] = LABEL[s.coverage] ?? [s.coverage, ""];
    const badges = `<span class="sx-badges" data-fh-size="sm"><span class="fh-badge fh-badge--label"${tone ? ` data-tone="${tone}"` : ""}>${cov}</span><span class="fh-badge fh-badge--label">${esc(s.requirement)}</span>${s.cat.group ? `<span class="fh-badge fh-badge--label">${esc(s.cat.group)}</span>` : ""}</span>`;
    const drawn = s.from ? (s.from === id ? `defined here` : `inherited from ${links[s.from] ? `<a href="${links[s.from]}#${s.anchor}">${s.from}</a>` : `<code>${s.from}</code>`}`) : "no row draws it";
    const why = s.facets?.length ? `asked by ${s.facets.map((f) => `<code>${esc(f)}</code>`).join(" ")}` : "";
    if (s.coverage === "missing" || s.coverage === "not_applicable") {
      const gap = s.coverage === "missing" ? `Missing: no Firehorse CSS draws ${esc(s.cat.label.toLowerCase())} for ${esc(name ?? id)} yet.` : `Not applicable: ${esc(s.row.reason ?? "")}`;
      return `<article class="vp-cell st-cell" id="${s.anchor}" data-st-state="${s.key}" data-st-coverage="${s.coverage}" data-index-id="${s.index_id}">
<div class="vp-cell-stage vx-c--off st-gap" role="note"><span class="sx-mono">${gap}</span></div>
<div class="vp-cell-h"><b>${esc(s.cat.label)}</b><code>${s.index_id}</code>${badges}<span class="sx-mono">Trigger · ${(s.cat.mechanisms ?? []).map((m) => `<code>${esc(m)}</code>`).join(" ") || "content"}</span><small>${why}</small></div></article>`;
    }
    const st = stateMarkup(markup, s);
    const said = announces(st.dom);
    const html = inert(suffix(st.html, `st-${s.key}-${key}`));
    const aria = st.set.length ? `<div class="sx-tbl st-aria"><div class="sx-tbl-r"><span>ARIA · part</span><span>Attribute and value</span></div>${st.set.map((a) => `<div class="sx-tbl-r"><span>${esc(a.part)}</span><span>${esc(a.attribute)}${a.linked ? ` → ${esc(a.linked)}` : a.value !== null ? `="${esc(a.value)}"` : ""} <small>${esc(a.facet)}</small></span></div>`).join("")}</div>` : "";
    return `<article class="vp-cell st-cell" id="${s.anchor}" data-st-state="${s.key}" data-st-coverage="${s.coverage}" data-index-id="${s.index_id}">
<div class="vp-cell-stage st-stage"><div class="st-host" data-st-host data-fh-size="md">${html}</div></div>
<div class="vp-cell-h"><b>${esc(s.cat.label)}</b><code>${s.index_id}</code>${badges}<span class="sx-mono">Trigger · ${st.trigger ? `<code>${esc(st.trigger)}</code>` : "the resting render"}</span><small>${drawn}${why ? ` · ${why}` : ""}</small>${aria}${said ? `<p class="sx-p st-says"><b>Screen reader</b> ${esc(said)}</p>` : ""}${st.unmet.length ? `<p class="sx-p st-says" data-st-unmet="${st.unmet.join(" ")}"><b>Not expressible on this markup</b> No element here may carry ${st.unmet.map((x) => `<code>${esc(x)}</code>`).join(", ")} (WAI-ARIA 1.2), so the stage shows the resting render. A gap for the fill work.</p>` : ""}</div></article>`;
  }).join("\n");
  return `<section class="sx-sec fam-states sx-bp" id="states" aria-labelledby="st-title-${key}" data-st-section data-st-unit="${id}">
<div class="sx-sec-h"><div><span class="sx-mono">States · ${states.length}</span><h2 class="sx-h3" id="st-title-${key}">Every state of ${esc(name ?? id)}</h2><p class="sx-p">From Helm, through the unit's facets: ${count("present")} drawn, ${count("missing")} missing (marked gaps), ${count("optional")} optional. Each stage is the same markup in one state, so it inherits every lever: change one below and every state follows.</p></div></div>
<div class="st-levers" data-st-levers>${levers}</div>
<div class="vp-row st-row">${cards}</div>
</section>`;
}

/** The states a unit page shows, for the agent docs and match data: key, sub-ID, anchor, coverage, trigger, ARIA. */
export function statesShown(id) {
  const states = unitStates(id);
  if (states.length <= 1) return [];
  return states.map((s) => ({ key: s.key, index_id: s.index_id, anchor: `#${s.anchor}`, coverage: s.coverage, requirement: s.requirement, from: s.from, trigger: s.cat.mechanisms ?? [], aria: s.aria.map((a) => ({ part: a.part, attribute: a.attribute, value: a.value, linked_part: a.linked_part, linked_attribute: a.linked_attribute, announced: a.announced })) }));
}
