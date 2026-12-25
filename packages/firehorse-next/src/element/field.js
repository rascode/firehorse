// Firehorse field errors. No dependencies. The error contract: error text exists only while a control is invalid,
// the control carries aria-invalid="true" and aria-describedby naming the text, and the text is announced (role="alert" when a
// form is submitted). Put data-fh-validate on a form to get it for free; or call showError and clearError yourself.
// Follows WCAG 3.3.1 and 4.1.3 and the WAI-ARIA Authoring Practices form validation guidance.
const ids = (el) => (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
const labelOf = (c) => (c.labels?.[0]?.textContent ?? c.getAttribute("aria-label") ?? c.name ?? "This field").trim();
const holderOf = (c) => c.closest("fieldset.fh-choice-group, .fh-field, .fh-tag-field") ?? c.parentElement;
const targetOf = (c) => (c.type === "radio" ? c.closest("fieldset") ?? c : c);

export function showError(control, message, { announce = false } = {}) {
  const target = targetOf(control), holder = holderOf(control);
  clearError(control);
  const p = document.createElement("p");
  p.className = "fh-error"; p.id = `${target.id || control.name || "fh"}-error`; p.textContent = message;
  if (announce) p.setAttribute("role", "alert");
  holder.append(p);
  if (target.tagName !== "FIELDSET") target.setAttribute("aria-invalid", "true");
  target.setAttribute("aria-describedby", [...ids(target), p.id].join(" "));
  return p;
}

export function clearError(control) {
  const target = targetOf(control), holder = holderOf(control);
  const p = holder.querySelector(":scope > .fh-error"); if (!p) return;
  const rest = ids(target).filter((i) => i !== p.id);
  rest.length ? target.setAttribute("aria-describedby", rest.join(" ")) : target.removeAttribute("aria-describedby");
  target.removeAttribute("aria-invalid"); p.remove();
}

const messageFor = (c) => {
  const v = c.validity;
  if (c.dataset.error) return c.dataset.error;
  if (v.valueMissing) return c.type === "radio" || c.type === "checkbox" ? `Choose an option for ${labelOf(targetOf(c)) || "this field"}.` : `${labelOf(c)} is required.`;
  return `${labelOf(c)}: ${c.validationMessage}`;
};
// a radio set is one control: the first radio carries the validity, the fieldset legend names it
const groupLabel = (c) => c.closest("fieldset")?.querySelector(":scope > legend")?.textContent.trim();

export function validate(form, { announce = true } = {}) {
  let first = null;
  const seen = new Set();
  for (const c of form.querySelectorAll("input, select, textarea")) {
    if (c.type === "radio") { if (seen.has(c.name)) continue; seen.add(c.name); }
    if (!c.willValidate) continue;
    if (c.checkValidity()) { clearError(c); continue; }
    const msg = c.type === "radio" ? (c.dataset.error ?? `Choose an option for ${groupLabel(c) ?? "this field"}.`) : messageFor(c);
    showError(c, msg, { announce }); first ??= targetOf(c).tagName === "FIELDSET" ? c : c;
  }
  first?.focus();
  return !first;
}

export function boot(root = document) {
  for (const form of root.querySelectorAll("form[data-fh-validate]:not([data-ready])")) {
    form.noValidate = true;
    form.addEventListener("submit", (e) => { if (!validate(form)) e.preventDefault(); else form.dispatchEvent(new CustomEvent("fh:form-valid", { bubbles: true })); });
    // once a control shows an error, fix it as soon as the person fixes the value, with no new announcement
    const recheck = (e) => { const c = e.target; if (!c.matches?.("input, select, textarea") || !targetOf(c).hasAttribute("aria-describedby")) return; if (c.checkValidity()) clearError(c); };
    form.addEventListener("input", recheck); form.addEventListener("change", recheck);
    form.dataset.ready = "true";
  }
}
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => boot(), { once: true }); else boot(); }
