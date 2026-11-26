// states — the States section of a unit page (ST2, idea #227; markup from scripts/states-section.mjs).
// The server markup already carries every state it can (attributes, data-state, content). This does the two things
// HTML cannot:
//   1. :hover, :focus-visible, :active and :focus-within have no attribute. Each CSS rule that names one is copied
//      once, in place, with [data-st-force~="<state>"] instead, and the stage's control carries that attribute, so
//      the stage draws the state with the library's own CSS (no CSS of the page's own).
//   2. The section's lever controls: size, density, radius and type set their data-fh-* attribute on every stage
//      host, width sets its inline size. The setting travels in the query (?size=xl&density=compress), the same
//      names the item page's lever rail uses, so the page and its states agree.
(function () {
  const sections = [...document.querySelectorAll("[data-st-section]")];
  if (!sections.length) return;

  const FORCE = [
    [/:hover(?![\w-])/g, '[data-st-force~="hover"]'],
    [/:focus-visible(?![\w-])/g, '[data-st-force~="focus-visible"]'],
    [/:active(?![\w-])/g, '[data-st-force~="pressed"]'],
    [/:focus-within(?![\w-])/g, ':has([data-st-force~="focus-visible"])'],
  ];
  const NAMES = /:(hover|focus-visible|active|focus-within)(?![\w-])/;
  const forced = (sel) => FORCE.reduce((s, [re, to]) => s.replace(re, to), sel);

  function rewrite(list) {
    for (let i = 0; i < list.cssRules.length; i++) {
      const r = list.cssRules[i];
      if (!(r instanceof CSSStyleRule)) {
        if (r.cssRules) rewrite(r); // @layer, @media, @container, @supports
        continue;
      }
      if (r.cssRules && r.cssRules.length) rewrite(r); // nested rules
      if (!NAMES.test(r.selectorText)) continue;
      const text = r.cssText;
      try {
        list.insertRule(forced(r.selectorText) + " " + text.slice(text.indexOf("{")), i + 1);
        i++;
      } catch (e) { /* a copy the browser refuses (a :has inside :has) is left out */ }
    }
  }
  function forceAll() {
    for (const sheet of document.styleSheets) {
      try { rewrite(sheet); } catch (e) { /* another origin's sheet (fonts) has no rules to read */ }
    }
    document.documentElement.setAttribute("data-st-forced", "");
  }
  if (document.readyState === "complete") forceAll();
  else window.addEventListener("load", forceAll, { once: true });

  const ATTR = { size: "data-fh-size", density: "data-fh-density", radius: "data-fh-radius", type: "data-fh-type" };
  const WIDTH = { narrow: "20rem", medium: "36rem", wide: "100%" };
  const STEPS = {};
  for (const b of document.querySelectorAll("[data-st-lever]")) (STEPS[b.dataset.stLever] ??= new Set()).add(b.dataset.stValue);

  function apply(key, value) {
    for (const sec of sections) {
      for (const b of sec.querySelectorAll(`[data-st-lever="${key}"]`)) b.setAttribute("aria-pressed", String(b.dataset.stValue === value));
      for (const h of sec.querySelectorAll("[data-st-host]")) {
        if (key === "width") h.style.inlineSize = WIDTH[value] ?? "";
        else h.setAttribute(ATTR[key], value);
      }
    }
  }
  const q = new URLSearchParams(location.search);
  const SIZE_ALIASES = { s: "sm", m: "md", l: "lg" };
  for (const key of Object.keys(STEPS)) {
    let v = q.get(key);
    if (key === "size" && v) v = SIZE_ALIASES[v] ?? v;
    if (v && STEPS[key].has(v)) apply(key, v);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-st-lever]");
    if (!b) return;
    apply(b.dataset.stLever, b.dataset.stValue);
    const u = new URL(location.href);
    u.searchParams.set(b.dataset.stLever, b.dataset.stValue);
    history.replaceState(null, "", u);
  });
})();
