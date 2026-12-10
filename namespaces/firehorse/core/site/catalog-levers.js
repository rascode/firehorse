// catalog-levers — read/write query params; apply show-state on the item specimen.
// Path stays the item; query only changes how it is shown (item-address-plan.md).
// Absent query params leave the Index markup as authored — defaults only drive chip UI.
// Size accepts short aliases in the query: s→sm, m→md, l→lg (written back as canonical).
(function () {
  const root = document.querySelector("[data-catalog-item]");
  const bar = document.querySelector("[data-catalog-levers]");
  if (!root || !bar) return;

  const family = bar.dataset.leverFamily || "";
  const specimen = root.querySelector("[data-catalog-specimen]");
  const sizeHost = root.querySelector("[data-lever-size-host]");
  const avatar = () => specimen?.querySelector(".fh-avatar");

  const SIZE_ALIASES = { s: "sm", m: "md", l: "lg" };
  const SIZE_VALUES = ["xs", "sm", "md", "lg", "xl"];
  function normalizeSize(v) {
    if (v == null || v === "") return "";
    const raw = String(v).toLowerCase();
    const canon = SIZE_ALIASES[raw] ?? raw;
    return SIZE_VALUES.includes(canon) ? canon : "";
  }

  /** Provisional faces for kind lever demos (local Unsplash samples). */
  const KIND_FACES = {
    person: { src: "/img/avatars/ava.webp", alt: "Person" },
    org: { src: "/img/avatars/kinds/org.webp", alt: "Organisation" },
    agent: { src: "/img/avatars/kinds/agent.webp", alt: "Agent" },
    record: { src: "/img/avatars/kinds/record.webp", alt: "Record" },
    image: { src: "/img/avatars/kinds/image.webp", alt: "Image" },
  };

  /** Snapshot Index markup before any lever mutates it. */
  function snapshot() {
    const el = avatar();
    const img = el?.querySelector(":scope > img");
    return {
      className: el?.className ?? "",
      tone: el?.getAttribute("data-tone") ?? null,
      status: el?.getAttribute("data-status") ?? null,
      kind: el?.getAttribute("data-kind") ?? null,
      size: el?.getAttribute("data-fh-size") ?? null,
      hostSize: sizeHost?.getAttribute("data-fh-size") || "md",
      html: el ? el.innerHTML : "",
      face: el?.hasAttribute("data-face") ?? false,
      role: el?.getAttribute("role") ?? null,
      ariaLabel: el?.getAttribute("aria-label") ?? null,
      imgSrc: img?.getAttribute("src") || "",
      imgAlt: img?.getAttribute("alt") || "",
      hasAvatar: !!el,
    };
  }
  const original = snapshot();

  function restoreBase() {
    if (sizeHost) sizeHost.setAttribute("data-fh-size", original.hostSize || "md");
    const el = avatar();
    if (!el || !original.hasAvatar) return;
    el.className = original.className;
    for (const [attr, key] of [["data-tone", "tone"], ["data-status", "status"], ["data-kind", "kind"], ["data-fh-size", "size"]]) {
      const v = original[key];
      if (v == null || v === "") el.removeAttribute(attr);
      else el.setAttribute(attr, v);
    }
    if (original.face) el.setAttribute("data-face", "");
    else el.removeAttribute("data-face");
    if (original.role == null || original.role === "") el.removeAttribute("role");
    else el.setAttribute("role", original.role);
    if (original.ariaLabel == null || original.ariaLabel === "") el.removeAttribute("aria-label");
    else el.setAttribute("aria-label", original.ariaLabel);
    el.innerHTML = original.html;
  }

  function applyKindFace(el, kind) {
    if (!kind) return; // restoreBase already put Index face back
    const face = KIND_FACES[kind];
    if (!face) return;
    const src = kind === "person" && original?.imgSrc ? original.imgSrc : face.src;
    const alt = kind === "person" && original?.imgAlt ? original.imgAlt : face.alt;
    el.innerHTML = `<img src="${src}" alt="${alt}">`;
    el.setAttribute("data-face", "");
    el.removeAttribute("role");
    el.removeAttribute("aria-label");
  }

  function applySize(v, { explicit }) {
    if (!explicit) return;
    const size = v || "md";
    if (sizeHost) sizeHost.setAttribute("data-fh-size", size);
    const el = avatar();
    if (el) {
      if (v) el.setAttribute("data-fh-size", v);
      else el.removeAttribute("data-fh-size");
    }
  }

  /** Avatar apply map (AVATAR_LEVERS). Size is shared by every family. */
  const APPLY = {
    AVT: {
      line(v, { explicit }) {
        const el = avatar();
        if (!el) return;
        if (!explicit) return; // keep Index line classes
        el.classList.remove("fh-avatar--solid", "fh-avatar--plain");
        if (v === "solid") el.classList.add("fh-avatar--solid");
        else if (v === "plain") el.classList.add("fh-avatar--plain");
        // etched = no modifier (already removed)
      },
      color(v, { explicit }) {
        const el = avatar();
        if (!el) return;
        if (!explicit) return;
        if (v) el.setAttribute("data-tone", v);
        else el.removeAttribute("data-tone");
      },
      size: applySize,
      status(v, { explicit }) {
        const el = avatar();
        if (!el) return;
        if (!explicit) return;
        if (v) el.setAttribute("data-status", v);
        else el.removeAttribute("data-status");
      },
      kind(v, { explicit }) {
        const el = avatar();
        if (!el) return;
        if (!explicit) return;
        if (v) el.setAttribute("data-kind", v);
        else el.removeAttribute("data-kind");
        applyKindFace(el, v || "");
      },
    },
  };

  const applyFn = APPLY[family] || { size: applySize };
  const keys = [...new Set([...bar.querySelectorAll("[data-lever]")].map((b) => b.dataset.lever))];

  const defaults = Object.fromEntries(keys.map((k) => {
    const on = bar.querySelector(`[data-lever="${k}"][aria-pressed="true"]`);
    return [k, on ? on.dataset.leverValue : ""];
  }));

  function queryParams() {
    return new URLSearchParams(location.search);
  }

  function readQuery() {
    const q = queryParams();
    const state = { ...defaults };
    for (const k of keys) {
      if (!q.has(k)) continue;
      let v = q.get(k);
      if (k === "size") v = normalizeSize(v);
      const legal = [...bar.querySelectorAll(`[data-lever="${k}"]`)].map((b) => b.dataset.leverValue);
      if (legal.includes(v)) state[k] = v;
    }
    return state;
  }

  function writeQuery(state) {
    const clean = new URLSearchParams();
    for (const k of keys) {
      const v = state[k] ?? "";
      const def = defaults[k] ?? "";
      if (v !== def) clean.set(k, v);
    }
    const qs = clean.toString();
    history.replaceState(null, "", location.pathname + (qs ? `?${qs}` : "") + location.hash);
  }

  function syncPressed(state) {
    bar.querySelectorAll("[data-lever]").forEach((b) => {
      const on = (state[b.dataset.lever] ?? "") === (b.dataset.leverValue ?? "");
      b.setAttribute("aria-pressed", String(on));
    });
  }

  /** Apply levers. Only params present in the URL (or just clicked) mutate the specimen. */
  function apply(state, explicitKeys) {
    restoreBase();
    const q = queryParams();
    // Treat aliased size keys (size=s) as explicit even before canonicalize.
    const explicit = explicitKeys || new Set(
      [...q.keys()].map((k) => k),
    );
    if (q.has("size") && normalizeSize(q.get("size"))) explicit.add("size");
    for (const k of keys) {
      if (!explicit.has(k)) continue;
      (applyFn[k] || (k === "size" ? applySize : null))?.(state[k] ?? "", { explicit: true });
    }
    syncPressed(state);
  }

  bar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lever]");
    if (!b || !bar.contains(b)) return;
    const state = readQuery();
    const key = b.dataset.lever;
    state[key] = b.dataset.leverValue ?? "";
    writeQuery(state);
    // After a click, every non-default (or explicitly chosen default) in the URL is explicit;
    // also treat the clicked key as explicit even when it writes back to the default (clears override).
    const explicit = new Set([...queryParams().keys(), key]);
    apply(state, explicit);
  });

  root.querySelector("[data-fam-copy]")?.addEventListener("click", (e) => {
    const pre = root.querySelector('[data-fam-code="html"]');
    navigator.clipboard?.writeText(pre?.textContent ?? "").then(() => {
      const b = e.currentTarget;
      const was = b.lastChild?.textContent;
      if (was != null) {
        b.lastChild.textContent = "Copied";
        setTimeout(() => { b.lastChild.textContent = was; }, 1400);
      }
    }).catch(() => {});
  });

  const initial = readQuery();
  apply(initial); // only URL keys mutate; chips reflect defaults for the rest
  // Canonicalize aliases in the address bar (size=s → size=sm) without a navigation.
  if (queryParams().has("size") && normalizeSize(queryParams().get("size")) && queryParams().get("size") !== initial.size) {
    writeQuery(initial);
  }
})();
