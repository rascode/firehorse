// Unit page template (canvas, Helm #237): the behaviour the boards drew with radios, on the real component.
// Levers set the real attributes (data-fh-size, data-tone, the style modifier) on every live specimen of the unit;
// the hero's pills open their options; the cascade's tone picker recolours its four steps; copy buttons copy;
// the hero's two connectors are drawn from the eyebrow and the title to the unit, measured from the real layout.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** The unit's root element inside a specimen (the first element child). */
const rootOf = (host) => host.querySelector("[data-cv-target] > *") ?? host.firstElementChild;

function setLever(page, key, value) {
  const lever = page.querySelector(`[data-cv-lever="${CSS.escape(key)}"]`);
  const attr = lever?.dataset.cvAttr;
  for (const host of $$("[data-cv-specimen]", page)) {
    const el = rootOf(host);
    if (!el) continue;
    if (key === "style") {
      const base = page.dataset.cvRoot;
      for (const c of [...el.classList]) if (c.startsWith(`${base}--`)) el.classList.remove(c);
      if (value) el.classList.add(`${base}--${value}`);
    } else if (key === "tone") {
      el.setAttribute("data-tone", value);
    } else if (attr) {
      // Settings levers read from the nearest ancestor (data-fh-size on the stage), as on a real page.
      host.setAttribute(attr, value);
    }
  }
  for (const l of $$(`[data-cv-lever="${CSS.escape(key)}"]`, page)) {
    for (const b of $$("[data-cv-set]", l)) b.toggleAttribute("data-on", b.dataset.cvSet === value);
    const on = l.querySelector(`[data-cv-set="${CSS.escape(value)}"]`);
    const now = l.querySelector("[data-cv-now]");
    if (now && on) now.textContent = on.textContent.trim();
  }
}

// The settings travel in the address (?size=xl&density=compress), the names the States section has always used.
const IN_ADDRESS = new Set(["size", "density", "radius", "type"]);
// A setting set holds every example and shows one: the one whose attributes match the levers' current steps
// (tone → data-tone, size → data-fh-size…). An example without that attribute matches any step.
function pickSet(page) {
  const want = {};
  for (const l of $$("[data-cv-lever]", page)) {
    const attr = l.dataset.cvLever === "tone" ? "data-tone" : l.dataset.cvAttr;
    const on = l.querySelector("[data-cv-set][data-on]");
    if (attr && on) want[attr] = on.dataset.cvSet;
  }
  for (const set of $$("[data-cv-pick]", page)) {
    const items = $$(":scope > [data-cv-item]", set);
    const fits = (el) => Object.entries(want).every(([a, v]) => !el.hasAttribute(a) || el.getAttribute(a) === v);
    const pick = items.find(fits) ?? items.find((el) => !el.hidden) ?? items[0];
    for (const el of items) el.hidden = el !== pick;
  }
}

function wireLevers(page) {
  page.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cv-set]");
    if (!b) return;
    const l = b.closest("[data-cv-lever]");
    setLever(page, l.dataset.cvLever, b.dataset.cvSet);
    pickSet(page);
    b.closest(".cv-sgc")?.blur();
    if (IN_ADDRESS.has(l.dataset.cvLever)) {
      const url = new URL(location.href);
      url.searchParams.set(l.dataset.cvLever, b.dataset.cvSet);
      history.replaceState(null, "", url);
    }
  });
  const q = new URLSearchParams(location.search);
  for (const key of IN_ADDRESS) {
    const v = q.get(key);
    if (v && page.querySelector(`[data-cv-lever="${CSS.escape(key)}"] [data-cv-set="${CSS.escape(v)}"]`)) setLever(page, key, v);
  }
  pickSet(page);
}

function wireCascade(page) {
  const flow = page.querySelector("[data-cv-cascade]");
  if (!flow) return;
  flow.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cv-tone]");
    if (!b) return;
    const t = b.dataset.cvTone;
    flow.dataset.tone = t;
    flow.style.setProperty("--t", b.querySelector("s").style.background);
    for (const x of $$("[data-cv-tone]", flow)) x.toggleAttribute("data-on", x === b);
    for (const el of $$(".cv-ccstep__stage [data-tone]", flow)) el.setAttribute("data-tone", t);
    const name = flow.querySelector("[data-cv-tone-name]"); if (name) name.textContent = t;
    const code = flow.querySelector("[data-cv-tone-hex]"); if (code) code.textContent = b.querySelector("s").style.background;
  });
}

function wireCopy(page) {
  page.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-cv-copy], [data-cv-copy-text], [data-cv-copy-markup]");
    if (!b) return;
    let text = b.dataset.cvCopyText;
    if (b.hasAttribute("data-cv-copy")) {
      const box = b.closest(".cv-cb");
      const shown = [...box.querySelectorAll(".cv-cb__p")].find((p) => getComputedStyle(p).display !== "none");
      text = [...(shown?.querySelectorAll(".cv-cl") ?? [])].map((l) => l.textContent.replace(/ /g, " ")).join("\n");
    }
    if (b.hasAttribute("data-cv-copy-markup")) text = [...(document.querySelector("[data-cv-unit-body] .cv-code-sec .cv-cb__p--1")?.querySelectorAll(".cv-cl") ?? [])].map((l) => l.textContent.replace(/\u00a0/g, " ")).join("\n");
    try { await navigator.clipboard.writeText(text ?? ""); b.dataset.cvCopied = ""; setTimeout(() => delete b.dataset.cvCopied, 1200); } catch {}
  });
}

/** The two dashed connectors on the hero, eyebrow → unit top and title → unit bottom (board 1 of 2, .in-ln). */
function drawLinks(page) {
  const hero = page.querySelector(".cv-hero");
  const svg = hero?.querySelector("[data-cv-links]");
  const unit = hero?.querySelector(".cv-hunit");
  if (!svg || !unit) return;
  const box = hero.getBoundingClientRect();
  if (getComputedStyle(svg).display === "none") return;
  const u = unit.getBoundingClientRect();
  const at = (el, side) => { const r = el.getBoundingClientRect(); return { x: (side === "r" ? r.right + 14 : r.left) - box.left, y: r.top + r.height / 2 - box.top }; };
  const eye = hero.querySelector(".cv-hero__eye span"), title = hero.querySelector(".cv-hero__dot");
  const cx = u.left + u.width / 2 - box.left, top = u.top - box.top - 18, bottom = u.bottom - box.top + 18;
  const a = at(eye, "r"), b = at(title, "r");
  const d1 = `M${a.x} ${a.y}H${cx}V${top}`, d2 = `M${b.x} ${b.y}H${cx}V${bottom}`;
  svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  svg.setAttribute("width", box.width); svg.setAttribute("height", box.height);
  svg.innerHTML = [d1, d2].map((d, k) => `<g class="cv-in-ln" style="--d:${(1.05 + k * 0.1).toFixed(2)}s"><path d="${d}" style="fill:none;stroke:rgba(242,240,234,.24);stroke-width:.8;stroke-dasharray:3 4"></path></g><circle cx="${k ? b.x : a.x}" cy="${k ? b.y : a.y}" r="2.6" style="fill:var(--lv)"></circle>`).join("")
    + [d1, d2].map((d) => `<circle r="2.6" style="fill:var(--lv)"><animateMotion dur="6s" begin="${1.9}s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.4;1" calcMode="linear" path="${d}"/></circle>`).join("");
}

// Wider units (composites and up): lay the real unit out at its own width, then scale it to fit the hero slot.
function fit(inner, maxW, maxH) {
  if (!inner) return;
  inner.style.setProperty("--hz", "1");
  const w = inner.scrollWidth, h = inner.scrollHeight;
  if (w && h) inner.style.setProperty("--hz", Math.min(1, maxW / w, maxH / h).toFixed(3));
}
function fitUnit(page) {
  fit(page.querySelector(".cv-hunit--wide .cv-hunit__in"), Math.min(330, innerWidth - 80), 270);
  // The levers stage (section 01) for the same wider units: the unit at its own width, scaled into the stage.
  const body = document.querySelector(`[data-cv-unit-body="${CSS.escape(page.dataset.cvUnit)}"]`);
  const stage = body?.querySelector(".cv-lvstage--wide");
  if (stage) fit(stage.querySelector(".cv-lvstage__in"), stage.clientWidth - 64, Math.max(stage.clientHeight, 380) - 64);
}

function init() {
  for (const page of $$("[data-cv-unit]")) {
    const body = document.querySelector(`[data-cv-unit-body="${CSS.escape(page.dataset.cvUnit)}"]`);
    const scope = page.parentElement?.closest("main") ?? document;
    scope.dataset.cvRoot = page.dataset.cvRoot;
    wireLevers(scope);
    wireCopy(scope);
    if (body) wireCascade(body);
    const lay = () => { fitUnit(page); drawLinks(page); };
    lay();
    addEventListener("resize", lay);
    scope.addEventListener("click", (e) => { if (e.target.closest("[data-cv-set]")) requestAnimationFrame(() => fitUnit(page)); });
    document.fonts?.ready.then(lay);
  }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
