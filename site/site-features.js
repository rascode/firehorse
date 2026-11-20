// Firehorse site features: send-to-agent menus, themes, catalog,
// icon browser, adaptive color picker, Pro profile finder, small demos.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const toast = (m, t) => window.fhToast?.(m, t);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };

/* —— Send to agent ————————————————————————————————————————
 * Opens the agent with the prompt filled in where the agent supports a
 * prompt link; otherwise copies the prompt and opens the app. Every
 * choice also copies the prompt, so it's never lost. */
export const AGENTS = [
  { id: "claude", name: "Claude", note: "Anthropic", tone: "accent", icon: "sparkles", url: (p) => `https://claude.ai/new?q=${encodeURIComponent(p)}` },
  { id: "chatgpt", name: "ChatGPT", note: "OpenAI", tone: "teal", icon: "bot", url: (p) => `https://chatgpt.com/?q=${encodeURIComponent(p)}` },
  { id: "cursor", name: "Cursor", note: "Agent in your editor", tone: "neutral", icon: "terminal", url: (p) => `https://cursor.com/link/prompt?text=${encodeURIComponent(p.slice(0, 7000))}` },
  { id: "v0", name: "v0", note: "Vercel", tone: "neutral", icon: "layout-grid", url: (p) => `https://v0.app/chat?q=${encodeURIComponent(p)}` },
  { id: "lovable", name: "Lovable", note: "Builds the app", tone: "rose", icon: "heart", url: (p) => `https://lovable.dev/#prompt=${encodeURIComponent(p)}` },
  { id: "bolt", name: "Bolt", note: "StackBlitz", tone: "sky", icon: "zap", url: (p) => `https://bolt.new/?prompt=${encodeURIComponent(p)}` },
  { id: "copilot", name: "GitHub Copilot", note: "Copies, then opens", tone: "violet", icon: "github", url: () => "https://github.com/copilot" },
  { id: "gemini", name: "Gemini", note: "Copies, then opens", tone: "sky", icon: "sparkles", url: () => "https://gemini.google.com/app" },
  { id: "perplexity", name: "Perplexity", note: "Research the brief", tone: "teal", icon: "search", url: (p) => `https://www.perplexity.ai/search?q=${encodeURIComponent(p)}` },
  { id: "grok", name: "Grok", note: "xAI", tone: "neutral", icon: "bot", url: (p) => `https://grok.com/?q=${encodeURIComponent(p)}` },
  { id: "claude-code", name: "Claude Code", note: "Copies a terminal command", tone: "accent", icon: "terminal", command: (p) => `claude ${JSON.stringify(p)}` },
  { id: "codex", name: "Codex CLI", note: "Copies a terminal command", tone: "teal", icon: "terminal", command: (p) => `codex ${JSON.stringify(p)}` },
  { id: "gemini-cli", name: "Gemini CLI", note: "Copies a terminal command", tone: "sky", icon: "terminal", command: (p) => `gemini -p ${JSON.stringify(p)}` },
];

export const basePrompt = () =>
  ($("#agent-prompt")?.textContent.trim()) ||
  "Build this page with the Firehorse design system. Read https://firehorse.rascode.dev/llms.txt first and use only fh-* classes and --fh-* tokens.";

async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }

export async function sendTo(agent, prompt, clip = prompt) {
  const copied = await copyText(agent.command ? agent.command(clip) : clip);
  if (agent.command) { toast(copied ? `${agent.name} command copied. Paste it in your terminal.` : `Couldn't copy. Open ${agent.name} and paste the prompt.`, copied ? "success" : "danger"); return; }
  window.open(agent.url(prompt), "_blank", "noopener");
  toast(copied ? `Opening ${agent.name}. The prompt is also on your clipboard.` : `Opening ${agent.name}.`);
}

let menuSeq = 0;
export function agentMenu(host, getPrompt = basePrompt, { label = "Send to an agent", size = "lg" } = {}) {
  const id = `agents-${++menuSeq}`;
  // The agents as Tiles: compact (TIL-2.2) by default; data-agent-tiles="launch" on the host gives the
  // stacked launch tiles (TIL-2.1). The terminal agents are command tiles (TIL-2.3) either way.
  const launch = host.dataset.agentTiles === "launch";
  // data-agent-button="etched" on the host gives the etched pill (BTN-5.1), which draws its own ↑.
  const trigger = host.dataset.agentButton === "etched"
    ? `<button class="fh-button fh-button--etched fh-button--pill" type="button" popovertarget="${id}" style="anchor-name: --${id}" data-fh="BTN-5.1">${label}</button>`
    : `<button class="fh-button fh-button--${host.classList.contains("site-agents--sm") ? "sm" : size} fh-button--etched" type="button" popovertarget="${id}" style="anchor-name: --${id}"><i class="fh-icon fh-icon--send" aria-hidden="true"></i>${label}<i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></button>`;
  host.innerHTML = `${trigger}
    <div class="fh-menu fh-menu--tiles site-agents__menu" id="${id}" popover style="position-anchor: --${id}" aria-label="Choose an agent" data-fh="DRP-2.1">
      <header class="fh-menu__head"><span class="fh-menu__title">Send to an agent</span><span class="fh-menu__status" data-tone="lime"><i class="fh-icon fh-icon--check" aria-hidden="true"></i>Prompt copied on every pick</span></header>
      <p class="fh-menu__label">Open with the prompt</p>
      <div class="fh-tiles fh-tiles--launch">${AGENTS.filter((a) => !a.command).map((a, i) => `<button class="fh-tile${launch ? "" : " fh-tile--compact"}" type="button" data-agent="${a.id}" data-tone="${a.tone}" style="--_i:${i}"><span class="fh-tile__cube"><i class="fh-icon fh-icon--${a.icon}" aria-hidden="true"></i></span>${launch ? `` : ""}<b class="fh-tile__title">${a.name}</b><span class="fh-tile__note">${a.note}</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true"></i></button>`).join("")}</div>
      <p class="fh-menu__label">From your terminal</p>
      <div class="fh-tiles fh-tiles--launch">${AGENTS.filter((a) => a.command).map((a, i) => `<button class="fh-tile fh-tile--command" type="button" data-agent="${a.id}" data-tone="${a.tone}" style="--_i:${i + 10}"><b class="fh-tile__title">${a.name}</b><code>${a.command("…").replace(/"/g, "&quot;")}</code><i class="fh-icon fh-icon--copy fh-tile__go" aria-hidden="true"></i></button>`).join("")}</div>
      <div class="fh-menu__foot"><button type="button" class="fh-menu__pill" data-agent="copy"><i class="fh-icon fh-icon--copy" aria-hidden="true"></i>Copy the prompt only</button></div>
      <details class="fh-menu__ask">
        <summary><span class="fh-menu__ask-q"><b>Don't see your agent?</b><small>Tell us and we'll add it</small></span><span class="fh-menu__ask-go">Request it<i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></span></summary>
        <form class="site-agents__ask-form" novalidate data-placement="agent-menu">
          <div class="fh-field"><label for="${id}-agent">Agent</label><input class="fh-input" id="${id}-agent" name="agent" required maxlength="120" placeholder="Its name" autocomplete="off"></div>
          <div class="fh-field fh-field--optional"><label for="${id}-link">Link</label><input class="fh-input" id="${id}-link" name="link" type="url" maxlength="300" placeholder="https://"></div>
          <div class="fh-field fh-field--optional"><label for="${id}-email">Your email</label><input class="fh-input" id="${id}-email" name="email" type="email" maxlength="200" placeholder="you@company.com" autocomplete="email"><p class="fh-field__hint">To hear when it's in.</p></div>
          <input class="site-agents__ask-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button type="submit" class="fh-button"><span>Send request</span></button>
          <p class="site-agents__ask-status" role="status" aria-live="polite"></p>
        </form>
      </details>
    </div>`;
  // Open on whichever side of the button has more room; never scroll the page.
  // The menu fits that room and scrolls inside itself if it has to.
  $(`#${id}`).addEventListener("beforetoggle", (e) => {
    if (e.newState !== "open") return;
    const r = host.getBoundingClientRect();
    e.target.toggleAttribute("data-up", r.top > innerHeight - r.bottom);
  });
  // "Don't see your agent?": posts to /api/agent-request with the page's campaign attribution;
  // the team adds it to AGENTS and opens a PR.
  const askForm = host.querySelector(".site-agents__ask-form");
  askForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = askForm.querySelector(".site-agents__ask-status"), send = askForm.querySelector("button[type=submit]");
    const fd = new FormData(askForm), data = Object.fromEntries(fd);
    if (!String(data.agent || "").trim()) { status.textContent = "Tell us which agent."; askForm.agent.focus(); return; }
    if (data.email && !askForm.email.checkValidity()) { status.textContent = "That email doesn't look right."; askForm.email.focus(); return; }
    send.setAttribute("aria-busy", "true"); status.textContent = "Sending…";
    let ok = false, preview = false;
    try {
      const r = await fetch("/api/agent-request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, page: location.href, attribution: window.fhAttribution?.fields(askForm) ?? {} }) });
      ok = r.ok; preview = !r.ok && r.status !== 422 && location.hostname !== "firehorse.rascode.dev";
      if (!ok && r.status === 422) { status.textContent = (await r.json().catch(() => ({}))).error || "Check the form."; send.removeAttribute("aria-busy"); return; }
    } catch { preview = location.hostname !== "firehorse.rascode.dev"; }
    send.removeAttribute("aria-busy");
    if (!ok && !preview) { status.textContent = "That didn't go through. Try again in a minute."; return; }
    askForm.reset();
    status.textContent = preview ? "Preview: the form isn't connected here, so nothing was sent." : "Thanks. We'll look at adding it.";
    toast(preview ? "Preview: request not sent" : "Agent request sent", preview ? "amber" : "success");
  });
  host.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-agent]");
    if (!b) return;
    $(`#${id}`).hidePopover?.();
    const got = await getPrompt();
    const { prompt, clip } = typeof got === "string" ? { prompt: got, clip: got } : got;
    if (b.dataset.agent === "copy") { toast((await copyText(clip)) ? "Prompt copied" : "Couldn't copy", "success"); return; }
    sendTo(AGENTS.find((a) => a.id === b.dataset.agent), prompt, clip);
  });
}
$$("[data-agent-menu]:not([data-agent-menu=\"manual\"])").forEach((h) => agentMenu(h));
// Any element with data-agent-send="<agent id>" sends the page's prompt to that agent, outside a
// menu: the home page's agent cards use it (/home/v3/).
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-agent-send]");
  if (!b) return;
  const a = AGENTS.find((x) => x.id === b.dataset.agentSend);
  if (a) { e.preventDefault(); sendTo(a, basePrompt()); }
});

/* —— Themes ——————————————————————————————————————————————
 * A theme is the whole look: colour, type and component shapes. The list comes from
 * themes.json, which the theme compiler writes from src/themes/*.json.
 * Firehorse's enhancer (firehorse.js) does the switching: any
 * [data-fh-theme-select] control sets data-fh-theme on <html> and
 * remembers it. This file only draws the pickers. */
const ORDER = ["mustang", "friesian", "akhal-teke"];
let manifest = [];
try { manifest = (await (await fetch(new URL("/themes.json", document.baseURI))).json()).themes ?? []; } catch {}
manifest.sort((a, b) => (ORDER.indexOf(a.name) + 1 || 99) - (ORDER.indexOf(b.name) + 1 || 99));
// The base theme is "no theme" in the picker (value ""); its CSS only scopes the preview card.
const base = manifest.find((t) => t.base);
export const BASE_THEME = { ...(base ?? { label: "Firehorse", tagline: "The base system.", config: {} }), name: "", scope: base?.name ?? "" };
export const THEMES = [BASE_THEME, ...manifest.filter((t) => !t.base)];
const themeOf = (name) => THEMES.find((t) => t.name === (name || "")) ?? BASE_THEME;
const LABELS = { avatar: "Avatar", avatarPerson: "Avatar (person)", avatarEntity: "Avatar (entity)", card: "Card", cardMedia: "Card media", cardContent: "Card content", button: "Button", shadow: "Shadow", chip: "Chip", radius: "Radius", density: "Density", table: "Table", type: "Type preset" };
const escHtml = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const themeSelect = (attrs = "") =>
  `<select class="fh-select" data-fh-theme-select aria-label="Theme" ${attrs}>${THEMES.map((t) => `<option value="${t.name}">${escHtml(t.label)}</option>`).join("")}</select>`;
// One radio card per theme. Each card renders inside its own theme, so it previews itself.
let pickSeq = 0;
export const themeCards = () => {
  const group = `theme-pick-${++pickSeq}`;
  return `<div class="site-themes" role="radiogroup" aria-label="Themes">${THEMES.map((t) => `
    <label class="site-theme"${(t.scope ?? t.name) ? ` data-fh-theme="${t.scope ?? t.name}"` : ""}>
      <input class="fh-sr-only" type="radio" name="${group}" value="${t.name}" data-fh-theme-select>
      <span class="site-theme__head"><b>${escHtml(t.label)}</b><span class="site-theme__swatches" aria-hidden="true"><i style="background: var(--fh-color-canvas)"></i><i style="background: var(--fh-color-surface-raised)"></i><i style="background: var(--fh-color-text)"></i><i style="background: var(--fh-color-accent)"></i></span></span>
      <span class="site-theme__tagline">${escHtml(t.horse?.line || t.tagline)}</span>
      <span class="site-theme__sample" aria-hidden="true"><span class="fh-button">Button</span><span class="fh-chip" data-tone="sky">Chip</span><span class="fh-avatar" data-fh-size="sm">${t.label.slice(0, 2)}</span></span>
    </label>`).join("")}</div>`;
};
const decisions = (t) => Object.entries(LABELS).map(([k, label]) => `<div><dt>${label}</dt><dd>${escHtml(t.config?.[k] ?? "default")}</dd></div>`).join("");
const paintTheme = () => {
  const t = themeOf(document.documentElement.getAttribute("data-fh-theme"));
  $$("[data-theme-decisions]").forEach((d) => (d.innerHTML = decisions(t)));
  $$("[data-theme-name]").forEach((n) => (n.textContent = t.label));
  $$("[data-theme-tagline]").forEach((n) => (n.textContent = t.tagline));
  $$("[data-theme-code]").forEach((c) => (c.textContent = t.name ? `<html data-fh-theme="${t.name}">` : `<html>  <!-- Firehorse base -->`));
};
$$("[data-theme-panel]").forEach((p) => (p.innerHTML = `<div class="fh-field"><label for="theme-select-page">Theme</label>${themeSelect('id="theme-select-page"')}</div>${themeCards()}`));
// Theme drawer: opened from the theme picker (bottom right) and [data-opens='themes']
const drawer = document.createElement("dialog");
drawer.className = "fh-dialog fh-dialog--float fh-detail"; // slides in from the right, over the theme picker
drawer.id = "themes-drawer";
drawer.dataset.tone = "fuchsia";
drawer.setAttribute("aria-labelledby", "themes-drawer-title");
drawer.style.setProperty("--fh-dialog-size", "24rem");
drawer.innerHTML = `<header class="fh-detail__header"><div class="fh-detail__bar"><span>Themes</span><button class="fh-close" type="button" aria-label="Close" onclick="this.closest('dialog').close()"></button></div>
  <div class="fh-detail__identity"><div><h2 id="themes-drawer-title">Theme this site</h2><p>A theme is the whole look: colour, type and component shapes.</p></div></div></header>
  <div class="fh-detail__body">
    ${themeCards()}
    <section class="fh-detail__section"><h3>What <span data-theme-name></span> decides</h3><dl class="fh-detail__fields" data-theme-decisions></dl></section>
    <pre class="site-pre site-config-code" data-theme-code></pre>
  </div>
  <footer class="fh-detail__footer"><p class="fh-meta-line fh-meta-line--caps" data-fh="MLN-1.2"><span>Saved in this browser</span></p><a class="fh-button fh-button--etched" href="#themes">Make your own</a></footer>`;
document.body.append(drawer);
drawer.addEventListener("click", (e) => { if (e.target.closest('a[href^="#"]')) drawer.close(); });
$$("[data-opens='themes']").forEach((b) => b.addEventListener("click", () => drawer.showModal()));
// Header theme picker: one etched round button left of the scheme pill opens a list of themes.
// Each row renders inside its own theme (data-fh-theme on the row), so its framed horse avatar
// and swatches wear that theme's colours. Rows are radios; firehorse.js does the switching.
/* —— Page guides (GDS): designer overlays, from the theme panel or the Layout demo ——
   data-fh-guides on <html> is all it takes; the overlays are CSS. Remembered in this browser. */
const GUIDES = [["cols-12", "12 columns"], ["cols-16", "16 columns"], ["golden", "Golden sections"], ["thirds", "Thirds"], ["baseline", "Baseline"], ["modular", "Modular"], ["safe", "Safe areas"]];
const guidesNow = () => new Set((document.documentElement.getAttribute("data-fh-guides") || "").split(/\s+/).filter(Boolean));
const syncGuides = () => { const s = guidesNow(); $$("[data-guide]").forEach((b) => b.setAttribute("aria-pressed", String(s.has(b.dataset.guide)))); };
const setGuides = (s) => {
  const v = [...s].join(" ");
  if (v) document.documentElement.setAttribute("data-fh-guides", v); else document.documentElement.removeAttribute("data-fh-guides");
  store.set("fh-guides", v || null);
  syncGuides();
};
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-guide]");
  if (!b) return;
  const s = guidesNow(), g = b.dataset.guide;
  if (s.has(g)) s.delete(g); else { s.add(g); if (g === "cols-12") s.delete("cols-16"); if (g === "cols-16") s.delete("cols-12"); }
  setGuides(s);
});
if (store.get("fh-guides")) setGuides(new Set(store.get("fh-guides").split(/\s+/)));

const tpBtn = $(".site-theme-btn");
if (tpBtn) {
  const horse = (t) => `/img/theme-horses/${t.scope || t.name || "firehorse"}.webp`;
  const pop = document.createElement("div");
  pop.className = "site-tp2";
  pop.id = "theme-picker";
  pop.setAttribute("popover", "");
  pop.setAttribute("aria-label", "Themes");
  pop.innerHTML = `<header class="site-tp2__head"><b>Themes</b><small><i class="fh-icon fh-icon--check" aria-hidden="true"></i>Saved in this browser</small></header>
    <div class="site-tp2__list" role="radiogroup" aria-label="Theme">
      ${THEMES.map((t, i) => `<label class="site-tp2__item"${(t.scope ?? t.name) ? ` data-fh-theme="${t.scope ?? t.name}"` : ""} style="--_i:${i}">
        <input class="fh-sr-only" type="radio" name="theme-picker" value="${t.name}" data-fh-theme-select>
        <span class="site-tp2__avatar" style="--_horse: url('${horse(t)}')" aria-hidden="true"></span>
        <span class="site-tp2__text"><b>${escHtml(t.label)}</b><small>${escHtml(t.horse?.line || t.tagline)}</small></span>
        <span class="site-tp2__swatches" aria-hidden="true"><i style="background: var(--fh-color-canvas)"></i><i style="background: var(--fh-color-text)"></i><i style="background: var(--fh-color-accent)"></i></span>
        <i class="fh-icon fh-icon--check site-tp2__check" aria-hidden="true"></i>
      </label>`).join("")}
    </div>
    <div class="site-tp2__guides"><p class="fh-label">Guides</p><div class="fh-cluster">${GUIDES.map(([g, label]) => `<button class="fh-chip fh-chip--sm" type="button" aria-pressed="false" data-guide="${g}">${label}</button>`).join("")}</div></div>
    <footer class="site-tp2__foot"><button class="fh-button fh-button--plain" type="button" data-tp-more>All theme options</button></footer>`;
  tpBtn.after(pop);
  syncGuides();
  $("[data-tp-more]", pop).addEventListener("click", () => { pop.hidePopover?.(); drawer.showModal(); });
}
// Forms demo: the sample sign-in/up forms post nowhere on this site; confirm in place instead.
$$(".site-auth .fh-auth__form").forEach((f) => f.addEventListener("submit", (e) => {
  e.preventDefault();
  const b = f.querySelector('[type="submit"]'), was = b.textContent;
  b.textContent = f.dataset.fhAuth === "up" ? "Account created (demo)" : "Signed in (demo)";
  setTimeout(() => (b.textContent = was), 1800);
}));
$$("[data-opens='cart']").forEach((b) => b.addEventListener("click", () => document.getElementById("cart")?.showModal()));
document.addEventListener("fh:theme", paintTheme);
// Also catch themes set without the enhancer (a direct setAttribute).
new MutationObserver(paintTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-fh-theme"] });
// The old per-decision settings now live in themes; clear what earlier visits saved.
for (const k of ["avatar", "card", "button", "chip", "radius", "density", "table"]) store.set(`fh-config-${k}`, null);
window.Firehorse?.syncThemes?.();
paintTheme();

/* —— Card catalog filter + arrows —— */
const cat = $(".site-catalog");
if (cat) {
  const track = $(".fh-carousel__track", cat);
  $$("[data-cat]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-cat]").forEach((x) => { x.setAttribute("aria-pressed", String(x === b)); x.classList.toggle("fh-chip--solid", x === b); });
    for (const s of $$(".site-cat", track)) s.hidden = b.dataset.cat !== "All" && s.dataset.group !== b.dataset.cat;
    track.scrollTo({ left: 0 });
  }));
  const step = (d) => track.scrollBy({ left: d * track.clientWidth * 0.9, behavior: "smooth" });
  // Card content: plain or frost, as the config attribute on the catalog.
  for (const r of $$(".site-cat-content input", cat.parentElement)) r.addEventListener("change", () => {
    if (r.checked) cat.setAttribute("data-fh-card-content", r.value);
  });
  $(".site-cat-prev")?.addEventListener("click", () => step(-1));
  $(".site-cat-next")?.addEventListener("click", () => step(1));
}

/* —— Icon browser —— */
const iconWrap = $(".site-icons");
if (iconWrap) {
  const q = $("[data-icon-search]");
  let group = "all";
  const filter = () => {
    const term = q.value.trim().toLowerCase();
    for (const b of $$(".site-icon", iconWrap)) b.hidden = (group !== "all" && b.dataset.group !== group) || (term && !b.dataset.icon.includes(term));
  };
  q.addEventListener("input", filter);
  $$("[data-icon-group]").forEach((b) => b.addEventListener("click", () => {
    group = b.dataset.iconGroup;
    $$("[data-icon-group]").forEach((x) => { x.setAttribute("aria-pressed", String(x === b)); x.classList.toggle("fh-chip--solid", x === b); });
    filter();
  }));
  iconWrap.addEventListener("click", async (e) => {
    const b = e.target.closest(".site-icon");
    if (!b) return;
    const ok = await copyText(`<i class="fh-icon fh-icon--${b.dataset.icon}" aria-hidden="true"></i>`);
    toast(ok ? `Copied fh-icon--${b.dataset.icon}` : "Couldn't copy", ok ? "success" : "danger");
  });
}

/* —— Adaptive color: live picker + measured contrast —— */
const live = $("[data-adaptive-live]");
if (live) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  const px = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
  const lum = ([r, g, b]) => [r, g, b].map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(px(a)), lum(px(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const pick = $("[data-adaptive-pick]");
  const update = () => {
    live.style.setProperty("--fh-color-bg", pick.value);
    // Decide the scheme from the color's own lightness so light-dark() pieces follow too.
    const [r, g, b] = px(pick.value).map((x) => x / 255);
    live.dataset.fhScheme = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.28 ? "light" : "dark";
    requestAnimationFrame(() => {
      const cs = getComputedStyle(live);
      const muted = getComputedStyle($(".fh-muted", live)).color;
      const rt = ratio(cs.color, cs.backgroundColor), rm = ratio(muted, cs.backgroundColor);
      $("[data-adaptive-ratio]").textContent = `Text ${rt.toFixed(1)}:1 · muted ${rm.toFixed(1)}:1 · ${rm >= 4.5 ? "AA" : "check"}`;
    });
  };
  pick.addEventListener("input", update);
  update();
}

/* —— Pro: profile finder (sample results only) —— */
const finder = $("#c-profile-finder");
if (finder) {
  const NETS = { youtube: ["YouTube", "rose", "youtube", "subscribers"], linkedin: ["LinkedIn", "sky", "linkedin", "connections"], x: ["X", "neutral", "at-sign", "followers"], facebook: ["Facebook", "violet", "facebook", "followers"], instagram: ["Instagram", "fuchsia", "instagram", "followers"], github: ["GitHub", "teal", "github", "followers"] };
  const faces = ["maya", "isla", "eleanor", "ava", "ruth", "sam"];
  const roles = ["Product designer", "Founder", "Creator · design tutorials", "Head of brand", "Engineer", "Studio owner"];
  const q = $("[data-finder-q]", finder), out = $("[data-finder-results]", finder), status = $("[data-finder-status]", finder);
  let timer;
  const run = () => {
    const name = q.value.trim();
    const nets = $$("input[type=checkbox]:checked", finder).map((c) => c.value);
    if (!name || !nets.length) { out.innerHTML = ""; status.innerHTML = `<span class="fh-muted">Type a name and pick at least one network.</span>`; return; }
    status.innerHTML = `<span class="fh-spinner" aria-hidden="true"></span><span>Searching ${nets.length} network${nets.length > 1 ? "s" : ""}…</span>`;
    out.innerHTML = Array.from({ length: Math.min(4, nets.length + 1) }, () => `<li><span class="fh-skeleton fh-skeleton--circle" style="inline-size:2.5rem;block-size:2.5rem"></span><div style="flex:1"><span class="fh-skeleton" style="display:block;inline-size:55%;block-size:.8rem"></span><span class="fh-skeleton" style="display:block;inline-size:35%;block-size:.7rem;margin-top:.4rem"></span></div></li>`).join("");
    clearTimeout(timer);
    timer = setTimeout(() => {
      const handle = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
      const items = nets.flatMap((n, i) => {
        const [label, tone, icon, unit] = NETS[n];
        const count = Math.round((name.length * 913 + i * 4021) % 48000 + 1200);
        return [{ n, label, tone, icon, unit, count, handle: `@${handle}${i ? i : ""}`, face: faces[(name.length + i) % faces.length], role: roles[(i + name.length) % roles.length], match: 98 - i * 7 }];
      });
      status.innerHTML = `<span class="fh-badge fh-badge--count" data-tone="lime">${items.length} profiles</span><span class="fh-muted">Sample results · ranked by match</span>`;
      out.innerHTML = items.map((it) => `<li class="fh-row" data-fh="LST-1.8" data-tone="${it.tone}">
        <span class="fh-avatar fh-avatar--circle"><img src="/img/avatars/${it.face}.webp" alt=""></span>
        <div class="fh-row__text"><p class="fh-row__title">${name.replace(/[<>&]/g, "")} <span class="fh-cube fh-cube--icon fh-cube--soft" data-fh="CUB"><i class="fh-icon fh-icon--${it.icon}" aria-hidden="true"></i></span></p>
        <p class="fh-meta-line"><span>${it.handle}</span><span>${it.label}</span><span>${it.role}</span><span>${it.count.toLocaleString()} ${it.unit}</span></p></div>
        <span class="fh-badge fh-badge--count" data-tone="${it.match > 90 ? "lime" : "amber"}">${it.match}% match</span>
        <div class="fh-row__end"><button class="fh-button fh-button--etched" type="button" data-finder-add>Add</button></div></li>`).join("");
    }, 650);
  };
  q.addEventListener("input", run);
  finder.addEventListener("change", run);
  finder.addEventListener("click", (e) => { if (e.target.closest("[data-finder-add]")) toast("Added to your list (demo)"); });
  run();
}

/* —— Small demos —— */
document.addEventListener("click", (e) => {
  const burger = e.target.closest?.(".fh-button[data-toggle]");
  if (burger) burger.setAttribute("aria-expanded", String(burger.getAttribute("aria-expanded") !== "true"));
  const fav = e.target.closest?.(".fh-product__fav");
  if (fav) { const on = fav.getAttribute("aria-pressed") !== "true"; fav.setAttribute("aria-pressed", String(on)); toast(on ? "Saved to your wishlist" : "Removed from your wishlist"); }
  const thumb = e.target.closest?.(".fh-gallery__thumbs > a");
  if (thumb) {
    e.preventDefault();
    $$("a", thumb.parentElement).forEach((a) => a.toggleAttribute("aria-current", a === thumb));
    document.querySelector(thumb.getAttribute("href"))?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  }
  if (e.target.closest?.(".fh-product__add")) { toast("Added to your bag"); document.getElementById("cart")?.showModal(); }
});

// Audio: loop a sample render so the staged progress reads as live.
{
  const box = document.getElementById("audio-render");
  if (box) {
    const stages = [["Voice", "Generating voice…"], ["Layers", "Building layers…"], ["Mix", "Mixing background…"], ["Master", "Mastering…"], ["Export", "Uploading export…"]];
    const items = [...box.querySelectorAll(".fh-stages__list > li")];
    let p = 0.46;
    const step = () => {
      p = p >= 1 ? 0 : Math.min(1, p + 0.012);
      const i = Math.min(stages.length - 1, Math.floor(p * stages.length));
      box.style.setProperty("--p", p);
      box.dataset.state = p >= 1 ? "complete" : "active";
      items.forEach((li, k) => { if (k < i || p >= 1) li.dataset.state = "done"; else if (k === i) li.dataset.state = "active"; else li.removeAttribute("data-state"); });
      box.querySelector("[data-stage-pct]").textContent = `${Math.round(p * 100)}%`;
      box.querySelector(".fh-stages__track").setAttribute("aria-valuenow", Math.round(p * 100));
      box.querySelector("[data-stage-label]").textContent = p >= 1 ? "Complete" : stages[i][1];
      box.querySelector("[data-stage-eta]").textContent = p >= 1 ? "Done" : `~${Math.round((1 - p) * 75)}s left`;
    };
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(step, 400);
  }
}

// Motion: rollover demo
{
  const box = document.getElementById("motion-roll");
  const words = [["01", "Foundations"], ["03", "Components"], ["04", "Data"], ["06", "Commerce"], ["07", "Audio"], ["13", "Config"]];
  let i = 2;
  document.querySelectorAll("[data-roll]").forEach((b) => b.addEventListener("click", () => {
    const step = Number(b.dataset.roll);
    i = (i + step + words.length) % words.length;
    globalThis.Firehorse?.rollover?.(box, `<b>${words[i][0]}</b>${words[i][1]}`, step > 0 ? "up" : "down");
  }));
}
