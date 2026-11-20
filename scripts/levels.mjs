// Firehorse levels (relay plan 2026-11-20, wave 1): site/levels.json is the one manifest every level page reads.
//   node scripts/levels.mjs            check levels.json against index-ledger.json
//   node scripts/levels.mjs --write    check, then write the level landings
//   node scripts/levels.mjs --check    check, and fail if a written landing is out of date (lint and test run this)
//   node scripts/levels.mjs --report   also list the ledger families that are in no level yet (reported, never guessed)
// Rules it holds: every ID is issued in the ledger; family slugs are plain lowercase English words, never an Index code
// (buttons, not btn); slugs are unique within a level. The landings are written to site/pages/<level>/index.html.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isPublic } from "./release.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "site/levels.json"), "utf8"));
const issued = JSON.parse(readFileSync(join(root, "index-ledger.json"), "utf8")).issued;
const args = new Set(process.argv.slice(2));
// Run directly, it checks and writes; imported (scripts/families.mjs), it only lends the manifest and the page chrome.
const isMain = import.meta.url === pathToFileURL(process.argv[1] ?? "").href;
const { levels, home } = manifest;
const byKey = Object.fromEntries(levels.map((l) => [l.key, l]));

// ── Check ──────────────────────────────────────────────────────────────────────────────────────────────────────
const problems = [];
const codes = new Set(Object.keys(issued).map((id) => id.split("-")[0].toLowerCase()));
for (const l of levels) {
  if (!/^[a-z]+$/.test(l.key)) problems.push(`${l.key}: a level name is one plain lowercase word`);
  const seen = new Set();
  for (const f of l.families ?? []) {
    if (!issued[f.id]) problems.push(`${l.key}/${f.slug}: ${f.id} is not issued in index-ledger.json`);
    if (!/^[a-z]+(-[a-z]+)*$/.test(f.slug)) problems.push(`${l.key}/${f.slug}: a family slug is lowercase words joined by hyphens`);
    if (f.slug.split("-").some((w) => codes.has(w))) problems.push(`${l.key}/${f.slug}: the slug uses an Index code; use the plain word`);
    if (seen.has(f.slug)) problems.push(`${l.key}/${f.slug}: slug used twice in this level`);
    seen.add(f.slug);
    if (!(l.groups ?? []).some(([g]) => g === f.group)) problems.push(`${l.key}/${f.slug}: group "${f.group}" is not one of the level's filters`);
  }
  if (l.v1 && l.facts?.[0]?.[0] !== l.families.length) problems.push(`${l.key}: the first fact says ${l.facts?.[0]?.[0]}, the level has ${l.families.length}`);
}
if (problems.length) {
  console.error(`✗ levels: ${problems.length} problem(s)\n  ` + problems.join("\n  "));
  process.exit(1);
}

if (isMain && args.has("--report")) {
  const placed = new Set(levels.flatMap((l) => (l.families ?? []).map((f) => f.id.split("-")[0])));
  const families = Object.keys(issued).filter((id) => !id.includes("-"));
  const left = families.filter((id) => !placed.has(id));
  console.log(`levels: ${families.length - left.length} of ${families.length} ledger families are in a level; ${left.length} are not yet:`);
  console.log("  " + left.map((id) => `${id} (${issued[id]})`).join(", "));
}

// ── Write ──────────────────────────────────────────────────────────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const icon = (name) => `<i class="fh-icon fh-icon--${name}" aria-hidden="true"></i>`;
const cube = (name, tone) => `<span class="fh-cube fh-cube--icon" data-tone="${tone}">${icon(name)}</span>`;
const href = (l) => `/${l.key}/`;
const label = (l) => l.v1 ? l.name : `${l.name} · soon`;
const statusBadge = (s) => s === "live"
  ? `<span class="fh-badge fh-badge--label" data-tone="lime">Live</span>`
  : `<span class="fh-badge fh-badge--label">${s === "hold" ? "On hold" : "To do"}</span>`;

// Send to an agent (Rascode, 2026-11-20): the Home V3 agent cards in a grid, edge to edge over the theme's scrim.
// A card sends the page's prompt (#agent-prompt) through site-features.js (data-agent-send), then the panel closes.
export const AGENT_CARDS = [
  `<button class="ag-card" type="button" data-agent-send="claude" style="--_c: #D97757"><span class="ag-top"><span class="ag-block"><i class="fh-icon fh-icon--sparkles" aria-hidden="true"></i></span><span class="sx-mono">Chat app</span></span><span><b>Claude</b><small>Anthropic</small></span><span class="ag-go"><span>Send to Claude</span><i class="fh-icon fh-icon--arrow-up-right" aria-hidden="true"></i></span></button>`,
  `<button class="ag-card" type="button" data-agent-send="chatgpt" style="--_c: #10A37F"><span class="ag-top"><span class="ag-block"><i class="fh-icon fh-icon--bot" aria-hidden="true"></i></span><span class="sx-mono">Chat app</span></span><span><b>ChatGPT</b><small>OpenAI</small></span><span class="ag-go"><span>Send to ChatGPT</span><i class="fh-icon fh-icon--arrow-up-right" aria-hidden="true"></i></span></button>`,
  `<button class="ag-card" type="button" data-agent-send="cursor" style="--_c: #6B7280"><span class="ag-top"><span class="ag-block"><i class="fh-icon fh-icon--mouse-pointer-2" aria-hidden="true"></i></span><span class="sx-mono">Chat app</span></span><span><b>Cursor</b><small>In your editor</small></span><span class="ag-go"><span>Send to Cursor</span><i class="fh-icon fh-icon--arrow-up-right" aria-hidden="true"></i></span></button>`,
  `<button class="ag-card" type="button" data-agent-send="lovable" style="--_c: #F2557E"><span class="ag-top"><span class="ag-block"><i class="fh-icon fh-icon--heart" aria-hidden="true"></i></span><span class="sx-mono">Chat app</span></span><span><b>Lovable</b><small>Builds the app</small></span><span class="ag-go"><span>Send to Lovable</span><i class="fh-icon fh-icon--arrow-up-right" aria-hidden="true"></i></span></button>`,
  `<button class="ag-card" type="button" data-agent-send="bolt" style="--_c: #1389FD"><span class="ag-top"><span class="ag-block"><i class="fh-icon fh-icon--zap" aria-hidden="true"></i></span><span class="sx-mono">Chat app</span></span><span><b>Bolt</b><small>StackBlitz</small></span><span class="ag-go"><span>Send to Bolt</span><i class="fh-icon fh-icon--arrow-up-right" aria-hidden="true"></i></span></button>`,
  `<button class="ag-card" type="button" data-agent-send="claude-code" style="--_c: #C15F3C"><span class="ag-top"><span class="ag-block"><i class="fh-icon fh-icon--terminal" aria-hidden="true"></i></span><span class="sx-mono">Command line</span></span><span><b>Claude Code</b><small>Anthropic</small></span><span class="ag-go"><code>claude "…"</code><i class="fh-icon fh-icon--copy" aria-hidden="true"></i></span></button>`,
  `<button class="ag-card" type="button" data-agent-send="codex" style="--_c: #0E8A6B"><span class="ag-top"><span class="ag-block"><i class="fh-icon fh-icon--code" aria-hidden="true"></i></span><span class="sx-mono">Command line</span></span><span><b>Codex CLI</b><small>OpenAI</small></span><span class="ag-go"><code>codex "…"</code><i class="fh-icon fh-icon--copy" aria-hidden="true"></i></span></button>`,
  `<button class="ag-card" type="button" data-agent-send="gemini-cli" style="--_c: #7B6CF6"><span class="ag-top"><span class="ag-block"><i class="fh-icon fh-icon--sparkle" aria-hidden="true"></i></span><span class="sx-mono">Command line</span></span><span><b>Gemini CLI</b><small>Google</small></span><span class="ag-go"><code>gemini -p "…"</code><i class="fh-icon fh-icon--copy" aria-hidden="true"></i></span></button>`
];
export const agentButton = () => `<button class="fh-button fh-button--etched" type="button" data-lv-agents-open aria-haspopup="dialog">${icon("send")}Send to an agent</button>`;
export const agentDialog = () => `<dialog class="lv-agents" data-lv-agents aria-labelledby="lv-agents-title">
<div class="lv-agents__head"><div><span class="sx-mono">Send to an agent</span><h2 id="lv-agents-title">Build with Firehorse in the agent you already use.</h2></div>
<button class="fh-button fh-button--ghost fh-button--icon" type="button" data-lv-agents-close aria-label="Close">${icon("x")}</button></div>
<div class="lv-agents__grid">${AGENT_CARDS.join("")}</div></dialog>`;

const GHOST = `<span class="sx-ghost" style="inline-size: 100%; block-size: 30%"></span><span class="sx-ghost" style="inline-size: 46%; block-size: 50%"></span><span class="sx-ghost" style="inline-size: 46%; block-size: 50%"></span>`;
const ghosts = (...rows) => rows.map(([w, h]) => `<span class="sx-ghost" style="inline-size: ${w}%; block-size: ${h}"></span>`).join("");
const swatches = (tones) => tones.map((t) => `<span class="sx-sw" data-tone="${t}"></span>`).join("") + `<span class="sx-sw sx-sw--ink"></span>`;
const PLATES = {
  ghost: GHOST,
  halves: ghosts([100, "44%"], [100, "44%"]),
  rows: ghosts([100, "18%"], [100, "18%"], [100, "18%"], [100, "18%"]),
  split: ghosts([46, "40%"], [46, "40%"], [100, "30%"]),
  band: ghosts([100, "30%"], [100, "50%"]),
  menu: `<span class="lv-col lv-fill">${ghosts([100, "30px"], [100, "30px"], [100, "30px"])}</span>`,
  swatches: swatches(["sky", "violet", "teal", "lime", "fuchsia", "amber", "rose"]),
  form: `<div class="fh-field lv-fill"><label for="lv-plate-fld">Work email</label><input class="fh-input" id="lv-plate-fld" placeholder="you@company.com" tabindex="-1"></div><span class="fh-button">Send</span>`,
  parts: `<span class="fh-button">Discuss</span><b class="fh-cube lv-num" data-tone="violet">14</b><span class="fh-badge fh-badge--label" data-tone="lime">Live</span><span class="fh-node" data-tone="sky"></span><span class="fh-avatar fh-avatar--circle" data-face><img src="/img/avatars/mateo.webp" alt=""></span><time class="fh-stamp" datetime="2026-11-19T20:41">8:41 PM</time>`,
};

function hero(l) {
  const i = levels.indexOf(l);
  const plates = l.plates.map(([kind, top, on]) =>
    `<div class="sx-plate${on ? " sx-plate--on" : ""}" style="inset-block-start: ${top}px"${on ? ` data-fh-size="sm"` : ""}>${PLATES[kind]}</div>`).join("\n");
  // Labels run top to bottom from the last level down to the first; the current one wears the Live node (NOD-1.4).
  const labs = [...levels].reverse().map((x, j) => {
    const top = l.labs[j];
    const on = x === l;
    const text = on ? `${x.name} · you are here` : label(x);
    const dot = on ? `<span data-fh-size="sm"><span class="fh-node fh-node--live" data-fh="NOD-1.4" data-tone="${l.tone}"></span></span>` : `<i class="sx-lab__dot"></i>`;
    return `<span class="sx-lead" style="inset-block-start: ${top}px"></span><span class="sx-lab${on ? " sx-lab--on" : ""}" style="inset-block-start: ${top}px">${dot}<span>${x.n}</span><b>${text}</b></span>`;
  }).join("\n");
  const acts = l.v1
    ? `<div class="sx-acts" data-fh-size="md">${agentButton()}<a class="fh-button fh-button--ghost" href="/agent/index.md">Open the Index</a></div><p id="agent-prompt" hidden>Build with the Firehorse ${l.name.toLowerCase()} (${l.families?.map((f) => f.id).join(", ")}). Read https://firehorse.rascode.dev/llms.txt first and use only fh-* classes and --fh-* tokens.</p>`
    : `<div class="sx-acts"><span data-fh-size="md"><span class="fh-badge fh-badge--label">Coming soon</span></span></div>`;
  return `<section class="sx-hero sx-bp" aria-labelledby="lv-title">
<span class="sx-cross" style="inset-inline-start: 45px; inset-block-start: 45px"></span><span class="sx-cross" style="inset-inline-end: 45px; inset-block-start: 45px"></span><span class="sx-cross" style="inset-inline-start: 45px; inset-block-end: 45px"></span><span class="sx-cross" style="inset-inline-end: 45px; inset-block-end: 45px"></span>
<div class="sx-hero__copy">
<div><span class="sx-crumb"><i class="sx-dot" aria-hidden="true"></i><a href="${home}">Firehorse</a>${icon("chevron-right")}<b>${l.name}</b></span></div>
<h1 class="sx-display" id="lv-title" style="--lv-display: ${l.displaySize}px">${l.name}<span>.</span></h1>
<p class="sx-lede">${l.lede}</p>
${acts}
</div>
<div class="sx-iso" aria-hidden="true">
${plates}
${labs}
</div>
</section>`;
}

const header = (l) => `<header class="hx-bar">
<a class="sx-logo" href="${home}" aria-label="Firehorse home"><b><i aria-hidden="true"></i>firehorse</b><span class="sx-ver">V1.1</span></a>
<nav class="sx-nav" aria-label="Main"><a href="/guidelines/" aria-current="page">Docs</a><a href="/pro/">Pro</a><a href="/stable/">The Stable</a><a href="https://rascode.dev">Rascode</a></nav>
<div class="hx-end" data-fh-size="sm">
<div class="fh-segment fh-segment--mode" data-fh="SEG-2.2" role="group" aria-label="Colour scheme"><button type="button" data-lv-scheme="light" aria-pressed="false">Light</button><button type="button" data-lv-scheme="dark" aria-pressed="false">Dark</button></div>
<a class="fh-button fh-button--pill fh-button--plain" href="https://github.com/rascode/firehorse" rel="noopener">${icon("github")}Download from GitHub</a>
</div>
</header>
<nav class="hx-meter" aria-label="Firehorse levels">${levels.map((x, j) => {
  const cur = x === l;
  const done = j < levels.indexOf(l);
  return `<a href="${href(x)}"${cur ? ` aria-current="page"` : ""}${done ? ` class="done"` : ""} data-tone="${x.tone}"><span><span class="hx-n">${x.n}</span> <b>${label(x)}</b></span></a>`;
}).join("")}</nav>`;

const facts = (l) => `<div class="sx-facts" data-fh-size="lg">${l.facts.map(([n, tone, h, p]) =>
  `<div class="sx-fact"><b class="fh-cube lv-num" data-tone="${tone}">${n}</b><div><h2 class="sx-fact__h">${h}</h2><p>${p}</p></div></div>`).join("")}</div>`;

// A family page (scripts/families.mjs, wave 2) is in the build when the family is public; its tile links there.
export const familyPath = (l, f) => `/${l.key}/${f.slug}/`;
export const hasFamilyPage = (f) => isPublic(f.id);
const tile = (f, l) => `<${hasFamilyPage(f) ? `a href="${familyPath(l, f)}"` : "article"} class="sx-tile${f.status === "live" ? "" : " sx-tile--held"}" data-lv-group="${f.group}" data-lv-name="${esc(`${f.name} ${f.id} ${f.slug}`.toLowerCase())}">
<div class="sx-stage" data-fh-size="${f.size ?? "md"}"><span class="sx-mono sx-stage__id">${f.id}</span>${hasFamilyPage(f) ? `<span class="sx-go" aria-hidden="true">${icon("arrow-up-right")}</span>` : ""}${f.stage}</div>
<div class="sx-blk">${cube(f.icon, f.tone)}<div><h3>${f.name}</h3><p>${f.blurb}</p></div></div>
<div class="sx-meta"><span class="sx-mono">${f.meta}</span><span data-fh-size="sm">${statusBadge(f.status)}</span></div>
</${hasFamilyPage(f) ? "a" : "article"}>`;

function body(l) {
  const count = (g) => l.families.filter((f) => f.group === g).length;
  const filters = `<div class="fh-segment" role="group" aria-label="Filter ${l.noun}" data-lv-filter><button type="button" aria-pressed="true" data-lv-group="">All <b>${l.families.length}</b></button>${l.groups.map(([g, name]) => `<button type="button" aria-pressed="false" data-lv-group="${g}">${name} <b>${count(g)}</b></button>`).join("")}</div>`;
  const size = l.previewSize ? `<span class="sx-mono" id="lv-size-label">Preview size</span><div data-fh-size="sm"><div class="fh-segment" role="group" aria-labelledby="lv-size-label" data-lv-size>${["xs", "sm", "md", "lg", "xl"].map((s) => `<button type="button" aria-pressed="false" data-lv-size="${s}">${s === "sm" ? "S" : s === "md" ? "M" : s === "lg" ? "L" : s.toUpperCase()}</button>`).join("")}</div></div>` : "";
  return `<main class="sx-body">
<div class="sx-tools"><div data-fh-size="md">${filters}</div><div class="sx-tools-r">${size}<label class="sx-search" data-fh-size="sm"><span class="lv-sr">Search ${l.noun}</span><input class="fh-input" type="search" placeholder="Search ${l.noun}" data-lv-search></label></div></div>
<div class="sx-grid${l.wide ? " sx-grid--wide" : ""}" data-lv-grid>
${l.families.map((f) => tile(f, l)).join("\n")}
</div>
<p class="sx-empty" data-lv-empty hidden>Nothing matches. Clear the search or pick All.</p>
</main>`;
}

function upNext(l) {
  const u = byKey[l.up];
  const x = l.upNext;
  const head = `<div class="up-l"><div><span class="sx-mono">Up one level · ${u.n}${x.soon ? " · Coming soon" : ""}</span><h2>${u.name}</h2><p>${x.text}</p></div>`;
  if (x.soon) {
    return `<section class="up sx-bp" aria-label="Up one level: ${u.name}" data-lv-up="${u.tone}">${head}</div>
<div class="up-r up-r--one"><a class="up-card up-all sx-bp" href="${href(u)}"><span class="sx-mono">${u.n} · ${label(u)}</span><div><h3>${x.all[0]}</h3><p>${x.all[1]}</p></div><span data-fh-size="sm"><span class="fh-button fh-button--pill">See what is coming</span></span></a></div></section>`;
  }
  const card = (c) => `<a class="up-card" href="${href(u)}"><div class="sx-stage" data-fh-size="md"><span class="sx-mono sx-stage__id">${c.id}</span>${c.stage}</div><div class="sx-blk">${cube(c.icon, c.tone)}<div><h3>${c.name}</h3><p>${c.blurb}</p></div></div><div class="up-made"><span class="sx-mono">Made of</span><span data-fh-size="sm" class="lv-row">${c.madeOf.map((m) => `<span class="fh-badge fh-badge--label">${m}</span>`).join("")}</span></div></a>`;
  return `<section class="up sx-bp" aria-label="Up one level: ${u.name}" data-lv-up="${u.tone}">${head}<div data-fh-size="md"><a class="fh-button fh-button--etched" href="${href(u)}">${x.button}</a></div></div>
<div class="up-r">${x.cards.map(card).join("")}<a class="up-card up-all sx-bp" href="${href(u)}"><span class="sx-mono">${u.n} · ${u.name}</span><div><h3>${x.all[0]}</h3><p>${x.all[1]}</p></div><span data-fh-size="sm"><span class="fh-button fh-button--pill">Open the list</span></span></a></div></section>`;
}

const step = ([name, kind, ic, tone]) => `<span class="sx-step"><span data-fh-size="sm">${cube(ic, tone)}</span><span><b>${name}</b><small class="sx-mono">${kind}</small></span></span>`;
const band = (l) => `<section class="sx-band"><div><span class="sx-mono">${l.band.eyebrow}</span><h2 class="sx-h2">${l.band.title}</h2><p class="sx-p">${l.band.text}</p></div>
<div class="sx-chains">${l.band.chains.map((c) => `<div class="sx-chain">${c.map(step).join(`<span class="sx-link" aria-hidden="true"></span>`)}</div>`).join("")}</div></section>`;

const soon = (l) => `<section class="cs"><div class="cs-card sx-bp"><span class="sx-mono cs-ink">${l.n} · Coming soon</span><h2>${l.name} land after V1.</h2><p>${l.soonText}</p>
<form class="cs-form" data-fh-size="lg" action="https://rascode.dev" method="get"><div class="fh-field"><label for="lv-notify">Email</label><input class="fh-input" id="lv-notify" name="email" type="email" autocomplete="email" placeholder="you@company.com"></div><button class="fh-button" type="submit">Tell me when</button></form></div>
<div class="cs-card"><span class="sx-mono">The V1 release</span><h2>Four levels, ready now.</h2><p>V1 ships tokens, parts, components and patterns.</p>
<div class="cs-lv">${levels.filter((x) => x.v1).map((x) => `<a href="${href(x)}" data-tone="${x.tone}"><b>${x.n}</b>${x.name}<small class="sx-mono">In V1</small></a>`).join("")}</div></div></section>`;

const WORK_CARDS = [
  ["01 · Design", "palette", "fuchsia", "Design systems and sites", "Your brand as tokens, components and pages that stay consistent, whoever builds the next screen.", ["Design systems on Firehorse or from scratch", "Marketing sites and landing pages", "Product UI and dashboards"], "Scoped <b>in one call</b>", "Start design"],
  ["02 · AI", "bot", "violet", "Agents and automation", "Agents that answer, book and follow up on your channels, plus the pipelines that keep your data moving.", ["Voice and text agents for your business", "Workflow and data automation", "AI visibility audits"], "Live <b>in days</b>", "Start AI"],
  ["03 · Consulting", "scale", "teal", "Architecture and advisory", "A senior second opinion on data, APIs and platform choices, written up so your team can act on it.", ["Backend and API reviews", "Data modeling and schema design", "Design system adoption plans"], "Fixed <b>scope</b>", "Start consulting"],
];
const work = (l) => `<section class="wr" aria-label="Work with Rascode">
<div class="wr-head"><div><span class="sx-crumb"><i class="sx-dot sx-dot--live" aria-hidden="true"></i><b>Work with Rascode</b></span>
<h2>Want a custom design system, site or agent? <span>Hire the studio that built Firehorse.</span></h2>
<p>Firehorse came out of real client work at Rascode and Company. We design systems and sites, build AI agents and automation, and help teams make the call before they write the code.</p></div>
<div class="wr-go"><span class="sx-mono wr-live"><i aria-hidden="true"></i>Taking projects</span><p>A reply within one business day, a fixed scope and price before work starts, and you own everything we make.</p><span data-fh-size="lg"><a class="fh-button" href="https://rascode.dev">Start a project</a></span></div></div>
${l.work === "full" ? `<div class="wr-cards">${WORK_CARDS.map(([n, ic, tone, h, p, li, foot, btn]) => `<article class="wr-card"><div class="wr-card-top"><span class="sx-mono">${n}</span><span data-fh-size="sm">${cube(ic, tone)}</span></div><div class="wr-card-body"><h3>${h}</h3><p>${p}</p><ul class="wr-list">${li.map((x) => `<li>${icon("check")}${x}</li>`).join("")}</ul></div><div class="wr-card-foot"><span>${foot}</span><span data-fh-size="sm"><a class="fh-button fh-button--etched" href="https://rascode.dev">${btn}${icon("arrow-right")}</a></span></div></article>`).join("")}</div>
<div class="wr-steps">${[["01", "lime", "Tell us the job", "Two minutes in the form."], ["02", "sky", "Get a reply", "Within one business day."], ["03", "amber", "Get a fixed scope", "Price and dates before any work starts."]].map(([n, tone, b, s]) => `<div class="wr-step"><span data-fh-size="lg"><b class="fh-cube lv-num" data-tone="${tone}" data-fh="CUB-1.2">${n}</b></span><div><b>${b}</b><small>${s}</small></div></div>`).join("")}<div class="wr-step wr-step--go"><span data-fh-size="md"><a class="fh-button fh-button--etched fh-button--pill" href="https://rascode.dev">Tell us what you're building</a></span></div></div>` : ""}
</section>`;

const footer = () => `<footer class="sx-foot">
<div><div class="sx-mark"><i aria-hidden="true"></i>firehorse</div><p class="sx-p">Firehorse isn't just a site. Firehorse is a system.</p></div>
<nav aria-label="The system"><h2 class="sx-mono">The system</h2><ul>${levels.map((x) => `<li><a href="${href(x)}">${label(x)}</a></li>`).join("")}</ul></nav>
<nav aria-label="Build"><h2 class="sx-mono">Build</h2><ul><li><a href="/agents/">Agents</a></li><li><a href="/agent/index.md">The Firehorse Index</a></li><li><a href="/theming/">Theming</a></li><li><a href="/developer/">Developer portal</a></li></ul></nav>
<nav aria-label="Rascode"><h2 class="sx-mono">Rascode</h2><ul><li><a href="/stable/">The Stable</a></li><li><a href="/pro/">Pro</a></li><li><a href="https://rascode.dev">rascode.dev</a></li><li><a href="https://github.com/rascode/firehorse" rel="noopener">GitHub</a></li></ul></nav>
</footer>
<div class="sx-base"><span class="sx-mono">Firehorse V1.1 · Rascode and Company</span><span class="sx-mono" data-lv-scheme-name></span></div>`;

function page(l, order) {
  const meta = {
    path: href(l), order, name: l.name, tone: l.tone, title: l.title, description: l.description,
    headline: l.name, lede: l.lede.replace(/<[^>]+>/g, ""), styles: ["/levels.css"], scripts: ["/levels.js"], icon: "layers",
  };
  const inner = l.v1 ? [hero(l), facts(l), body(l), upNext(l), band(l)] : [hero(l), soon(l)];
  return `<!--@meta ${JSON.stringify(meta, null, 2)}-->
<!--@main-->
<!-- Generated by scripts/levels.mjs from site/levels.json; edit those, not this file. -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..800&amp;family=Geist+Mono:wght@400;500;600;700;800&amp;display=swap">
<div class="sx lv" data-fh-type="geist" data-lv="${l.tone}">
${header(l)}
${inner.join("\n")}
${work(l)}
${footer()}
${agentDialog()}
</div>
`;
}

let stale = 0;
if (isMain && (args.has("--write") || args.has("--check"))) levels.forEach((l, i) => {
  const file = join(root, "site/pages", l.key, "index.html");
  const html = page(l, 6 + i * 0.5); // between Guidelines (5) and Foundations (10)
  const now = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (now === html) return;
  if (args.has("--check")) { stale++; console.error(`✗ levels: site/pages/${l.key}/index.html is out of date; run node scripts/levels.mjs --write`); return; }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log(`  wrote site/pages/${l.key}/index.html`);
});
if (stale) process.exit(1);
if (isMain) console.log(`✓ levels: ${levels.length} levels, ${levels.reduce((n, l) => n + (l.families?.length ?? 0), 0)} families, every ID issued and every slug a plain word`);

export { levels, home, byKey, esc, icon, cube, label, href, statusBadge, header, footer, work };
