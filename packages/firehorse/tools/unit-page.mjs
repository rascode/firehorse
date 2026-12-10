// unit-page — the whole story of a unit on its page (ST3, idea #227): the interface pair after the hero, then the
// unit page template's sections, each with its code, every one generated from Helm through the join chain, nothing
// written per page (#237). The family (families.mjs), group
// (catalog-group.mjs) and item (catalog-item.mjs) templates call unitStory(); the same data is the page's JSON
// (/<page>/<id>.json, written by site.mjs) and what match_component returns for a match (tools/mcp/server.mjs).
//
// The chain, read from the exports and never copied onto a unit:
//   unit      data/unit-pages.json (export-unit-pages.mjs): identity, facets with where each comes from, the lever
//             bindings and tokens of the unit or its nearest ancestor, parts, used by, versions;
//   rules     data/riig-rules.json: a rule reaches a unit when the unit wears one of its facets (a facet satisfies
//             itself and every ancestor key), by its level's default rules, or as the unit's own RIIG override;
//   examples  data/unit-pages.json examples: a rule's do and don't, joined to the rule;
//   states    data/unit-states.json through states-section.mjs (ST2);
//   standards data/references.json, by the rule's rule_refs.
// A section with nothing to show says so (data-up-gap) instead of hiding, drawn as its empty state: the reason, what
// fills it and its code (emptyState). The page check (unit-page-check.mjs) holds every unit page to that.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hasFacet, levelOf } from "./match.mjs";
import { statesShown, unitStates, STATE_LEVERS } from "./states-section.mjs";
import { oneSize } from "./specimen.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inert = (markup) => String(markup).replace(/<(a|button)\b(?![^>]*\stabindex=)/g, '<$1 tabindex="-1"');
const ID_ATTRS = "id|for|name|aria-controls|aria-labelledby|aria-describedby|aria-errormessage|popovertarget|list|form";
const suffix = (markup, k) => String(markup).replace(new RegExp(`\\s(${ID_ATTRS})="([^"]+)"`, "g"), (m, a, v) => ` ${a}="${v.split(/\s+/).map((x) => `${x}-${k}`).join(" ")}"`);
const read = (rel) => (existsSync(join(root, rel)) ? JSON.parse(readFileSync(join(root, rel), "utf8")) : null);
const byNum = (a, b) => a.localeCompare(b, "en", { numeric: true });
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The sections, in page order: key, label. The interface pair (unitInterfaces) comes first, straight after the hero;
 * it replaces the old 09 Capabilities and 10 For agents (#237).
 */
export const SECTIONS = [
  ["interfaces", "Interfaces"], ["identity", "Identity"], ["facets", "Facets"], ["numbers", "How it is built"], ["states", "States"],
  ["practices", "Best practices"], ["examples", "Do and don't"], ["levers", "Levers and tokens"], ["composition", "Composition"],
];

// The live operations (#237): the public reads of firehorse.components, from the doors manifest (apps/site/worker/doors/manifest.json,
// generated from Helm's capability rows). The interface pair and every section's code show them; none is typed here.
const API_BASE = "https://api.firehorse.design/v1";
const MCP_URL = "https://firehorse.design/mcp";
/** The operation that reads each section's data. */
const SECTION_OPS = {
  identity: "firehorse.components.versions.get", facets: "firehorse.components.facets.get", numbers: "firehorse.components.get",
  states: "firehorse.components.states.get", practices: "firehorse.components.rules.get", examples: "firehorse.components.rules.get",
  levers: "firehorse.components.tokens.get", composition: "firehorse.components.composition.get", variants: "firehorse.components.variants.get",
  markup: "firehorse.components.code.markup.get",
};
let opsCache;
/** Every public GET of one unit (a path with {id}), in manifest order. */
function unitOperations() {
  opsCache ??= (read("../../apps/site/worker/doors/manifest.json")?.operations ?? [])
    .filter((o) => o.slug.startsWith("firehorse.components.") && o.access === "public" && o.method === "GET" && o.path.includes("{id}"));
  return opsCache;
}
const opUrl = (op, id) => `${API_BASE}${op.path.replace("{id}", encodeURIComponent(id))}`;

let cache;
function exportsRead() {
  if (cache !== undefined) return cache;
  const pages = read("data/unit-pages.json");
  const riig = read("data/riig-rules.json");
  if (!pages || !riig) return (cache = null);
  const refs = read("data/references.json")?.references ?? [];
  // W3C (DTCG) names from TK1's dist/tokens.json: --fh-gap-related → {semantic.gap.related}.
  const dtcg = new Map();
  const walk = (o, path) => {
    for (const [k, v] of Object.entries(o ?? {})) {
      if (k.startsWith("$") || !v || typeof v !== "object") continue;
      if ("$value" in v) { const cssVar = v.$extensions?.["design.firehorse"]?.var; if (cssVar) dtcg.set(cssVar, [...path, k].join(".")); }
      else walk(v, [...path, k]);
    }
  };
  walk(read("dist/tokens.json"), []);
  const children = new Map();
  for (const [id, u] of Object.entries(pages.units)) if (u.chain?.[0]) (children.get(u.chain[0]) ?? children.set(u.chain[0], []).get(u.chain[0])).push(id);
  cache = {
    pages, riig, dtcg, children,
    rules: new Map(riig.rules.map((r) => [r.key, r])),
    tiers: new Map(riig.tiers.map((t) => [t.key, t])),
    facets: new Map(riig.facets.map((f) => [f.key, f])),
    refs: new Map(refs.map((r) => [r.key, r])),
  };
  return cache;
}

/** Where a facet is described: its row on the level page it is recorded at. */
export const facetHref = (f) => `/${f.recording_level_key ?? f.key.split(".")[0]}/#facet-${f.key.replace(/\./g, "-")}`;
/** Where a rule is: its line on the RIIG page. */
export const ruleHref = (r) => `/guidelines/#riig-${r.rubric_id.replace(/\./g, "-")}`;
/** A unit's page, resolved after every page's address is known (families.mjs resolveUnitLinks). */
const unitRef = (id) => `{{unit:${id}}}`;

const ORIGIN = { inferred: "inferred by a rule from its markup", manual: "set in Helm", jev: "proposed by Jev and accepted", default: "its level's default" };
const STANDARD_OF = (ref) => {
  if (!ref) return null;
  if (ref.category === "standard") return ref.title;
  return null;
};

/** The rules that reach a unit, each with the facets that bring it and the standards it cites. */
function rulesOf(x, id, u, facetKeys, level) {
  const own = (x.riig.overrides ?? []).filter((o) => o.unit_id === id || (u.chain ?? []).includes(o.unit_id));
  const via = new Map();
  for (const rf of x.riig.rule_facets) if (hasFacet(facetKeys, rf.facet_key)) (via.get(rf.rule_key) ?? via.set(rf.rule_key, []).get(rf.rule_key)).push({ facet: rf.facet_key, requirement: rf.requirement });
  for (const k of x.riig.layer_default_rules?.[level] ?? []) if (!via.has(k)) via.set(k, [{ facet: null, requirement: "layer default" }]);
  const refsOf = (key) => (x.riig.rule_refs ?? []).filter((r) => r.rule_key === key).sort((a, b) => (a.cite_role === "primary" ? -1 : 0) - (b.cite_role === "primary" ? -1 : 0) || a.sort_order - b.sort_order);
  return [...via].map(([key, by]) => x.rules.get(key)).filter((r) => r && r.status === "active").map((r) => {
    const cites = refsOf(r.key).map((c) => ({ key: c.reference_key, role: c.cite_role, ...(x.refs.get(c.reference_key) ? { title: x.refs.get(c.reference_key).title, category: x.refs.get(c.reference_key).category, url: x.refs.get(c.reference_key).source_url } : {}) }));
    const standard = cites.map((c) => STANDARD_OF(c)).find(Boolean) ?? null;
    const override = own.find((o) => o.base_rule_key === r.key);
    return {
      key: r.key, rubric_id: r.rubric_id, tier: r.tier_key, title: r.title, body: r.human_body, ensures: r.ensures, agent: r.agent_body, severity: r.severity,
      href: ruleHref(r), via: via.get(r.key), standard: standard ?? "Firehorse house rule", house_rule: !standard, cites,
      ...(override ? { own_riig: { key: override.override_key, title: override.title, body: override.human_body, on: override.unit_id } } : {}),
      examples: (x.pages.examples[r.key] ?? []).map((e) => ({ kind: e.kind, lang: e.lang, markup: e.markup, why: e.why })),
    };
  }).sort((a, b) => byNum(a.rubric_id, b.rubric_id));
}

/** Everything the page shows about one unit, as data: the page's JSON and what an agent gets in one call. */
export function unitPage(id) {
  const x = exportsRead();
  const u = x?.pages.units[id];
  if (!u) return null;
  const level = levelOf(u.layer);
  const facetKeys = u.facets.map(([k]) => k);
  const unitName = (uid) => x.pages.units[uid]?.name ?? uid;
  const origin = (from) => (from === id ? "own" : x.pages.units[from]?.kind ?? "ancestor");
  const facets = u.facets.map(([key, from, source]) => {
    const f = x.facets.get(key) ?? { key };
    return { key, label: f.label ?? key, namespace: f.namespace ?? key.split(".")[1] ?? "layer", description: f.description ?? "", from, origin: origin(from), source, how: ORIGIN[source] ?? source, href: facetHref(f) };
  });
  const rules = rulesOf(x, id, u, facetKeys, level);
  const states = statesShown(id);
  const aria = states.reduce((n, s) => n + s.aria.length, 0);
  const holders = [id, ...(u.chain ?? [])];
  const seen = new Set();
  const levers = holders.flatMap((h) => (x.pages.bindings[h] ?? []).map(([key, required]) => ({ key, required, bound_on: h }))).filter((l) => !seen.has(l.key) && seen.add(l.key))
    .map((l) => ({ ...l, ...(x.pages.levers[l.key] ?? {}) }));
  const tokenRows = u.tokens_from ? x.pages.tokens[u.tokens_from] ?? [] : [];
  const tokenMap = new Map();
  for (const [element, property, token] of tokenRows) (tokenMap.get(token) ?? tokenMap.set(token, []).get(token)).push(`${element} ${property}`);
  const tokens = [...tokenMap].sort(([a], [b]) => a.localeCompare(b)).map(([token, uses]) => ({ token, w3c: x.dtcg.has(token) ? `{${x.dtcg.get(token)}}` : null, uses: [...new Set(uses)] }));
  const variants = (x.children.get(id) ?? []).sort(byNum).map((cid) => ({ id: cid, name: unitName(cid), kind: x.pages.units[cid].kind, page: unitRef(cid) }));
  // Version history: this unit's own rows and its descendants' (a family's variants carry the versions).
  const under = Object.entries(x.pages.units).filter(([cid, cu]) => cid === id || (cu.chain ?? []).includes(id));
  const history = under.flatMap(([cid, cu]) => (cu.versions ?? []).map(([version, change, date, note]) => ({ id: cid, version, change, date, ...(note ? { note } : {}) })))
    .sort((a, b) => b.date.localeCompare(a.date) || byNum(a.id, b.id) || b.version - a.version);
  const counts = {
    facets: facets.length, facets_own: facets.filter((f) => f.origin === "own").length,
    rules: rules.length, rules_own: rules.filter((r) => r.own_riig).length,
    aria_own: unitStates(id).reduce((n, s) => n + s.aria.filter((a) => a.facet === "own" && a.at === id).length, 0),
    states: states.length, states_own: states.filter((s) => s.from === id).length, aria,
    levers: levers.length, levers_own: levers.filter((l) => l.bound_on === id).length,
    tokens: tokens.length, tokens_own: u.tokens_from === id ? tokens.length : 0,
    examples: rules.reduce((n, r) => n + r.examples.length, 0), rules_without_examples: rules.filter((r) => !r.examples.length).length,
  };
  return {
    id, name: u.name, kind: u.kind, level, layer: u.layer, status: u.status, tier: u.tier, semantic_type: u.semantic_type ?? null, summary: u.summary ?? null,
    family: u.family ? { id: u.family, name: unitName(u.family), page: unitRef(u.family) } : null,
    group: u.group ? { id: u.group, name: unitName(u.group), page: unitRef(u.group) } : null,
    variants, versions: { latest: history[0] ?? null, count: history.length, history: history.slice(0, 12) },
    facets, counts, states, rules, levers,
    universal_levers: STATE_LEVERS.map(([key, label, attribute, steps, def]) => ({ key, label, attribute, steps, default: def, from: "settings" })),
    tokens: { from: u.tokens_from ?? null, list: tokens },
    parts: (u.parts ?? []).map(([child, slot]) => ({ id: child, name: unitName(child), slot, page: unitRef(child) })),
    slots: (u.slots ?? []).map(([key, cardinality, required]) => ({ key, cardinality, required })),
    used_by: (u.used_by ?? []).map((pid) => ({ id: pid, name: unitName(pid), page: unitRef(pid) })),
    // The capability it is served by, and the operations that read it (the interface pair).
    capabilities: ["firehorse.components"],
    operations: unitOperations().map((o) => ({ operation: o.slug, method: o.method, url: opUrl(o, id), mcp_tool: o.tool.name })),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The sections. Every one is a .sx-sec with data-up-section and either data-up-filled or data-up-gap.

const ref = (p) => `<a href="${p.page}" data-up-ref="${esc(p.id)}">${esc(p.name)} <code>${esc(p.id)}</code></a>`;

// The empty state (#237: empty sections show, never hide): Notice EMP-2.1 with the section's cube, the reason as its
// title, what fills it as its text, and a way down to the section's code, which answers as soon as the data lands.
const EMPTY = {
  interfaces: ["server", "sky", "The API request and the MCP call appear here as soon as firehorse.components is deployed."],
  facets: ["tag", "amber", "A facet lands when Helm infers it from the markup or someone sets it; each one brings its rules and states."],
  states: ["toggle-right", "lime", "Each state Helm records gets its own render here, with its markup and ARIA, once Firehorse CSS draws it."],
  practices: ["shield-check", "sky", "When a facet a RIIG rule subscribes to reaches it, the rule shows here in plain language, with the standard it cites."],
  examples: ["list-checks", "lime", "A rule's do and don't show here, side by side, as soon as they are added to the rule in Helm."],
  levers: ["sliders-horizontal", "violet", "Bind a lever in Helm or record the tokens its CSS reads, and the controls and the tokens table show here."],
  composition: ["layers", "fuchsia", "Its parts, slots and the units that use it show here once Helm records its composition."],
};
export const emptyState = (key, gap) => {
  const [icon, tone, coming] = EMPTY[key] ?? ["box", "sky", "It fills in from Helm at the next build."];
  const code = SECTION_OPS[key] && unitOperations().some((o) => o.slug === SECTION_OPS[key]);
  return `<div class="fh-notice fh-notice--hatched up-empty" data-fh="EMP-2.1" role="note" data-up-empty="${key}">
<span class="fh-cube fh-cube--icon fh-cube--outline" data-tone="${tone}" data-fh="CUB" data-fh-slot="icon"><i class="fh-icon fh-icon--${icon}" aria-hidden="true"></i></span>
<p class="fh-notice__title">${esc(gap)}</p><p class="fh-notice__text">${esc(coming)}</p>${code ? `
<a class="fh-button fh-button--etched" href="#up-${key}-api" data-fh="BTN" data-fh-slot="actions">See its code</a>` : ""}
</div>`;
};

const section = (key, n, title, lede, body, gap) => {
  const label = SECTIONS.find(([k]) => k === key)[1];
  return `<section class="sx-sec sx-bp" id="up-${key}" aria-labelledby="up-${key}-title" data-up-section="${key}" ${gap ? `data-up-gap="${esc(gap)}"` : "data-up-filled"}>
<div class="sx-sec-h"><div><span class="sx-mono">${String(n).padStart(2, "0")} · ${label}</span><h2 class="sx-h3" id="up-${key}-title">${title}</h2>${lede ? `<p class="sx-p">${lede}</p>` : ""}</div></div>
${gap ? emptyState(key, gap) : ""}${body}
</section>`;
};
const kv = (rows) => `<div class="sx-kv">${rows.filter(Boolean).map(([k, v]) => `<div class="sx-kv-row"><span>${k}</span><b>${v}</b></div>`).join("")}</div>`;
const tbl = (head, rows) => `<div class="sx-tbl"><div class="sx-tbl-r"><span>${head[0]}</span><span>${head[1]}</span></div>${rows.map(([a, b]) => `<div class="sx-tbl-r"><span>${a}</span><span>${b}</span></div>`).join("")}</div>`;
const badge = (t, tone) => `<span class="fh-badge fh-badge--label"${tone ? ` data-tone="${tone}"` : ""}>${t}</span>`;

function identity(p) {
  const v = p.versions.latest;
  const body = kv([
    ["Name", esc(p.name)], ["Index ID", `<code>${esc(p.id)}</code>`], ["Level", `<a href="/${esc(p.level)}/">${esc(p.level)}</a> · ${esc(p.kind)}`],
    p.family ? ["Family", ref(p.family)] : null, p.group ? ["Group", ref(p.group)] : null,
    ["Variants", p.variants.length ? `<span class="fh-chips fh-chips--wrap">${p.variants.map((c) => `<a class="fh-chip" href="${c.page}" data-up-ref="${esc(c.id)}">${esc(c.name)} · ${esc(c.id)}</a>`).join("")}</span>` : p.kind === "variant" ? "It is a variant" : "None"],
    ["Status", `${badge(esc(p.status), p.status === "live" ? "lime" : "")} ${badge(p.tier === "pro" ? "Pro" : "Free", p.tier === "pro" ? "fuchsia" : "sky")}`],
    p.semantic_type ? ["Semantic type", `<code>${esc(p.semantic_type)}</code>`] : null,
    ["Version", v ? `${esc(v.id)} v${v.version} · ${esc(v.change)} · ${esc(v.date)} <small>(${plural(p.versions.count, "version")} in all)</small>` : "No version recorded yet"],
  ]);
  const hist = p.versions.history.length ? tbl(["Version", "Change and date"], p.versions.history.map((h) => [`<code>${esc(h.id)}</code> v${h.version}`, `${esc(h.change)} · ${esc(h.date)}${h.note ? ` · ${esc(h.note)}` : ""}`])) : "";
  return section("identity", 1, `${esc(p.name)} <code>${esc(p.id)}</code>`, "Who it is, where it sits in the Fireharchy and how it has changed.", `<div class="vp-row st-row"><div class="vp-cell st-cell">${body}</div>${hist ? `<div class="vp-cell st-cell">${hist}</div>` : ""}</div>`);
}

function facetsSec(p) {
  if (!p.facets.length) return section("facets", 2, "No facets yet", "", "", "No facet reaches this unit yet, so no rule does either.");
  const rows = p.facets.map((f) => [`<a href="${f.href}"><code>${esc(f.key)}</code></a> ${badge(esc(f.namespace))}`, `${esc(f.label)} · ${f.origin === "own" ? "its own" : `from the ${esc(f.origin)} <a href="${unitRef(f.from)}" data-up-ref="${esc(f.from)}"><code>${esc(f.from)}</code></a>`}, ${esc(f.how)}`]);
  return section("facets", 2, `${plural(p.facets.length, "facet")}, ${p.counts.facets_own} its own`, "Facets subscribe a unit to rules and states. Each says where it comes from: this unit, or the family or group it inherits from.", tbl(["Facet", "What it is and where it comes from"], rows));
}

function numbers(p) {
  const c = p.counts;
  // Defined here: the rules and ARIA the unit declares itself (its own RIIG, its own ARIA overrides); the rest it inherits.
  const own = c.rules_own + c.aria_own;
  const inherited = `${plural(c.rules, "rule")}, ${plural(c.states, "state")} and their ARIA (${plural(c.aria, "attribute")}) from ${plural(c.facets, "facet")}`;
  const cell = (n, label, sub) => `<div class="sx-note"><b>${n} ${label}</b>${sub}</div>`;
  const body = `<div class="sx-notes">${[
    cell(c.rules, "rules", `${c.rules - c.rules_own} inherited through facets and the level, ${c.rules_own} its own RIIG`),
    cell(c.states, "states", `${c.states - c.states_own} drawn by an ancestor or required, ${c.states_own} drawn here; ${c.aria} ARIA attributes`),
    cell(c.levers + c.tokens, "levers and tokens", `${c.levers} levers (${c.levers_own} bound here), ${c.tokens} tokens${c.tokens_own ? " read by its own CSS" : p.tokens.from ? ` from ${esc(p.tokens.from)}` : ""}`),
    cell(c.facets, "facets", `${c.facets - c.facets_own} inherited, ${c.facets_own} its own`),
  ].join("")}</div>`;
  return section("numbers", 3, `${inherited}; ${own} defined here`, "What it inherits against what it defines itself. The more it inherits, the less there is to repeat or keep in step.", body);
}

function practices(p) {
  if (!p.rules.length) return section("practices", 5, "No rules reach it yet", "", "", "No RIIG rule reaches this unit through its facets yet.");
  const tiers = [...new Set(p.rules.map((r) => r.tier))];
  const x = exportsRead();
  const body = tiers.map((t) => {
    const list = p.rules.filter((r) => r.tier === t);
    const cards = list.map((r) => `<article class="vp-cell st-cell" id="practice-${esc(r.rubric_id.replace(/\./g, "-"))}" data-up-rule="${esc(r.key)}">
<div class="vp-cell-h"><b><a href="${r.href}" data-up-rule-link>RIIG ${esc(r.rubric_id)} · ${esc(r.title)}</a></b><span class="sx-badges" data-fh-size="sm">${r.house_rule ? badge("Firehorse house rule", "amber") : badge(esc(r.standard), "sky")}${badge(esc(r.severity))}</span>
<p class="sx-p">${esc(r.body)}</p><small>${esc(r.ensures)}</small>
${r.own_riig ? `<p class="sx-p st-says"><b>Its own RIIG</b> ${esc(r.own_riig.title)}: ${esc(r.own_riig.body)}</p>` : ""}
<small>Brought by ${r.via.map((v) => (v.facet ? `<code>${esc(v.facet)}</code>` : esc(v.requirement))).join(" ")}${r.cites.length ? ` · cites ${r.cites.map((c) => (c.url ? `<a href="${esc(c.url)}" rel="noopener">${esc(c.title ?? c.key)}</a>` : `<code>${esc(c.key)}</code>`)).join(", ")}` : ""}</small></div></article>`).join("");
    return `<h3 class="sx-mono" id="practices-${esc(t)}">${esc(x.tiers.get(t)?.label ?? t)} · ${list.length}</h3><div class="vp-row st-row">${cards}</div>`;
  }).join("\n");
  const house = p.rules.filter((r) => r.house_rule).length;
  return section("practices", 5, `${plural(p.rules.length, "rule")} apply`, `Every RIIG rule that reaches it, grouped by tier, in plain language, with the standard it cites. ${house ? `${house} ${house === 1 ? "is a" : "are"} Firehorse house rule${house === 1 ? "" : "s"}, marked as such.` : ""}`, body);
}

function examples(p) {
  const key = p.id.replace(/\./g, "-");
  const withEx = p.rules.filter((r) => r.examples.length);
  const without = p.rules.filter((r) => !r.examples.length);
  // A live stage for an HTML example; a CSS example is its code alone.
  const stage = (e, r) => {
    if (e.lang !== "html") return "";
    const html = suffix(e.markup, `ex-${r.rubric_id.replace(/\./g, "-")}-${e.kind}-${key}`);
    return `<div class="vp-cell-stage st-stage"${e.kind === "dont" ? ` data-up-dont inert aria-label="A failing example, shown as an image of what not to do"` : ""}><div class="st-host" data-fh-size="md">${e.kind === "dont" ? inert(html) : html}</div></div>`;
  };
  // One grid for every pair, the do then its don't, so two rules share a row on a wide screen and a pair never splits.
  const cards = `<div class="vp-row st-row">${withEx.map((r) => ["do", "dont"].map((k) => r.examples.filter((e) => e.kind === k).map((e) => `<div class="vp-cell st-cell" data-up-example="${e.kind}" data-up-rule="${esc(r.key)}"${e.kind === "do" ? ` id="example-${esc(r.rubric_id.replace(/\./g, "-"))}"` : ""}>${stage(e, r)}<div class="vp-cell-h"><span class="sx-mono"><a href="${r.href}" data-up-rule-link>RIIG ${esc(r.rubric_id)} · ${esc(r.title)}</a></span><b>${e.kind === "do" ? "Do" : "Don't"}</b><p class="sx-p">${esc(e.why)}</p><div class="sx-code"><pre class="sx-pre sx-pre--wrap"><code>${esc(e.markup)}</code></pre></div></div></div>`).join("")).join("")).join("\n")}</div>`;
  const gaps = without.length ? `<div class="sx-notes"><div class="sx-note" data-up-gap-list><b>${plural(without.length, "rule")} with no example yet</b>${without.map((r) => `<a href="${r.href}"><code>${esc(r.rubric_id)}</code> ${esc(r.title)}</a>`).join(" · ")}</div></div>` : "";
  if (!withEx.length) return section("examples", 6, "No examples yet", "", gaps, p.rules.length ? `None of its ${p.rules.length} rules has a do or a don't yet.` : "No rule reaches it, so there is nothing to show.");
  return section("examples", 6, `${plural(withEx.length, "rule")} shown by example`, "A don't is the rule's failing example and a do its passing one, side by side with why. They belong to the rule, so every unit the rule reaches shows the same pair. A failing example is inert: it is there to look at, not to use.", `${cards}${gaps}`);
}

function leversSec(p, markup) {
  const key = p.id.replace(/\./g, "-");
  const bound = p.levers.map((l) => {
    const id = `up-lever-${key}-${l.key.replace(/\./g, "-")}`;
    const attr = l.level === "settings" ? `data-fh-${l.family}` : null;
    let control;
    if (l.css_var && l.control === "color") control = `<input type="color" class="fh-input" id="${id}" data-up-var="${esc(l.css_var)}" aria-label="${esc(l.label)}">`;
    else if (l.css_var && l.control === "slider" && l.range) control = `<input type="range" class="fh-range" id="${id}" min="${l.range.min}" max="${l.range.max}" step="${l.range.step ?? 1}" data-up-var="${esc(l.css_var)}" data-up-unit="${esc(l.range.unit ?? "")}" aria-label="${esc(l.label)}">`;
    else if (l.options && attr) control = `<div class="fh-chips fh-chips--wrap" role="group" aria-label="${esc(l.label)}">${l.options.map((o) => `<button type="button" class="fh-chip" data-up-attr="${attr}" data-up-value="${esc(o.value)}" aria-pressed="${o.value === l.default}">${esc(o.label)}</button>`).join("")}</div>`;
    else control = `<span class="sx-mono">${(l.options ?? []).map((o) => esc(o.label)).join(" · ") || esc(l.value_type)} · set in the theme (no live control yet)</span>`;
    return `<div class="cat-lever" data-fh-size="sm" data-up-lever="${esc(l.key)}"><span class="sx-mono cat-lever__k">${esc(l.label)} <code>${esc(l.key)}</code>${l.bound_on !== p.id ? ` · from <code>${esc(l.bound_on)}</code>` : ""}</span>${control}</div>`;
  }).join("");
  const universal = p.universal_levers.filter((l) => l.attribute && !p.levers.some((b) => b.level === "settings" && `data-fh-${b.family}` === l.attribute)).map((l) => `<div class="cat-lever" data-fh-size="sm" data-up-lever="${esc(l.key)}"><span class="sx-mono cat-lever__k">${esc(l.label)} · every unit</span><div class="fh-chips fh-chips--wrap" role="group" aria-label="${esc(l.label)}">${l.steps.map((s) => `<button type="button" class="fh-chip" data-up-attr="${l.attribute}" data-up-value="${s}" aria-pressed="${s === l.default}">${s[0].toUpperCase() + s.slice(1)}</button>`).join("")}</div></div>`).join("");
  const preview = markup ? `<div class="vp-row vp-row--one"><div class="vp-cell-stage st-stage"><div class="st-host" data-up-host data-fh-size="md">${inert(suffix(oneSize(markup), `up-${key}`))}</div></div></div>` : "";
  const toks = p.tokens.list.length ? tbl(["Token · W3C name", "Where its CSS reads it"], p.tokens.list.map((t) => [`<code>${esc(t.token)}</code>${t.w3c ? ` <small>${esc(t.w3c)}</small>` : ""}`, esc(t.uses.join(", "))])) : "";
  const gap = !p.levers.length && !p.tokens.list.length ? "It binds no lever of its own and no token is recorded for its CSS yet; it follows the universal levers." : null;
  // Written for people: what you can change and what happens. The counts stay in the title.
  const own = p.levers.length ? `Its own options change things only ${esc(p.name)} has${p.levers.some((l) => l.bound_on !== p.id) ? ", some of them handed down from the piece it belongs to" : ""}. ` : "";
  const tokens = p.tokens.list.length ? ` Under it are the design tokens its styles read${p.tokens.from && p.tokens.from !== p.id ? `, shared with ${esc(p.tokens.from)}` : ""}: change one and every ${esc(p.name)} follows.` : "";
  const lede = `Try ${esc(p.name)} your way. ${own}The shared options, like size and corners, work the same on every Firehorse piece. Pick one and the preview changes to match.${tokens}`;
  return section("levers", 7, "Levers and tokens", lede, `<div class="st-levers" data-up-levers>${bound}${universal}</div>${preview}${toks}`, gap);
}

function composition(p) {
  const parts = p.parts.length ? tbl(["Part", "Slot"], p.parts.map((c) => [ref(c), c.slot ? `<code>${esc(c.slot)}</code>` : "the whole"])) : "";
  const slots = p.slots.length ? tbl(["Slot", "Takes"], p.slots.map((s) => [`<code>${esc(s.key)}</code>`, `${s.cardinality === "many" ? "many" : "one"}${s.required ? ", required" : ""}`])) : "";
  const used = p.used_by.length ? `<div class="vp-cell st-cell"><div class="vp-cell-h"><b>Used by ${p.used_by.length}</b><span class="fh-chips fh-chips--wrap">${p.used_by.map((c) => `<a class="fh-chip" href="${c.page}" data-up-ref="${esc(c.id)}">${esc(c.name)} · ${esc(c.id)}</a>`).join("")}</span></div></div>` : "";
  const gap = !parts && !slots && !used ? "No parts, slots or users are recorded for it yet." : null;
  return section("composition", 8, `${plural(p.parts.length, "part")}, ${plural(p.slots.length, "slot")}, used by ${p.used_by.length}`, "Its parts tree and where it is used, from Helm's compositions.", `<div class="vp-row st-row">${parts ? `<div class="vp-cell st-cell">${parts}</div>` : ""}${slots ? `<div class="vp-cell st-cell">${slots}</div>` : ""}${used}</div>`, gap);
}

// The code in every section (#237): the operation that reads the section's data, by REST and by MCP.
const codeBlock = (label, code) => `<div class="sx-code"><div class="sx-code-h"><span class="sx-mono">${label}</span></div><div class="sx-code-b"><pre class="sx-pre sx-pre--wrap"><code>${esc(code)}</code></pre></div></div>`;
function apiCode(id, key) {
  const op = unitOperations().find((o) => o.slug === SECTION_OPS[key]);
  if (!op) return "";
  return `<div class="up-api" id="up-${key}-api" data-up-api="${esc(op.slug)}"><span class="sx-mono">The same, as data · <code>${esc(op.slug)}</code></span><div class="up-api__code">${codeBlock("API", `curl ${opUrl(op, id)}`)}${codeBlock("MCP", `${op.tool.name}(${JSON.stringify({ id })})`)}</div></div>`;
}
/** A section with its code added at its foot. */
export function withCode(html, id, key) {
  const code = apiCode(id, key);
  return code ? String(html).replace(/<\/section>\s*$/, `${code}\n</section>`) : html;
}

const cube = (name, tone) => `<span class="fh-cube fh-cube--icon" data-tone="${tone}"><i class="fh-icon fh-icon--${name}" aria-hidden="true"></i></span>`;

/**
 * The interface pair (#237), straight after the hero: on the left the unit by API, for developers; on the right by
 * MCP, for agents. Both come from the live operations, so a unit has them as soon as its capability is deployed.
 */
export function unitInterfaces(id, { json = null } = {}) {
  const p = unitPage(id);
  if (!p) return "";
  const ops = p.operations;
  const wrap = (body, gap) => `<div class="up-lead" data-up-lead data-up-unit="${esc(id)}">
<section class="sx-sec sx-bp up-pair" id="up-interfaces" aria-labelledby="up-interfaces-title" data-up-section="interfaces" ${gap ? `data-up-gap="${esc(gap)}"` : "data-up-filled"}>
<div class="sx-sec-h"><div><span class="sx-mono">Interfaces · API and MCP</span><h2 class="sx-h3" id="up-interfaces-title">${esc(p.name)} by API and by agent</h2><p class="sx-p">Everything on this page is live data. Developers read it over HTTP; agents call the same operations as MCP tools.</p></div></div>
${gap ? emptyState("interfaces", gap) : ""}${body}
</section></div>`;
  if (!ops.length) return wrap("", "No firehorse.components operation is in the doors manifest yet.");
  const get = ops.find((o) => o.operation === "firehorse.components.get") ?? ops[0];
  // The areas get can include: each read one level under the unit (/{id}/rules, not /{id}/rules/effective).
  const areas = unitOperations().map((o) => /\/\{id\}\/([a-z_]+)$/.exec(o.path)?.[1]).filter(Boolean);
  const x = exportsRead();
  const live = (p.status ?? (p.family ? x.pages.units[p.family.id]?.status : null)) === "live";
  const held = live ? "" : `<p class="sx-p up-pair__note">${esc(p.name)} is not live yet. Public reads answer from the last published release, so they return 404 until it ships; a signed-in caller reads its draft.</p>`;
  const response = JSON.stringify({
    source: "release",
    component: { id: p.id, kind: p.kind, family_id: p.family?.id ?? null, group_id: p.group?.id ?? null, name: p.name, status: "live", tier: p.tier },
    areas: areas.slice(0, 2).map((key) => ({ key, href: `${API_BASE}/firehorse/components/${p.id}/${key}` })),
  }, null, 2).replace(/\}\n {2}\]/, `},\n    "… ${areas.length - 2} more"\n  ]`);
  const opRows = ops.map((o) => [`<code>${esc(o.operation)}</code>`, `<code>${esc(o.method)} ${esc(o.url.slice(API_BASE.length))}</code>`]);
  const call = JSON.stringify({ method: "tools/call", params: { name: get.mcp_tool, arguments: { id: p.id, include: areas } } }, null, 2);
  const match = `match_component({ semantic_type: "${p.semantic_type ?? "…"}" })`;
  const api = `<article class="up-pair__col" data-up-interface="api">
<div class="up-pair__h" data-fh-size="md">${cube("code", "sky")}<h3><small>(Personal)</small> Interface :: API</h3></div>
<p class="sx-p">For developers. ${esc(p.name)} is available by API: ${plural(ops.length, "public read")} on the Rascode API, no key needed.${json ? ` This page's own data is at <a href="${json}" data-up-json><code>${esc(json)}</code></a>.` : ""}</p>${held}
${codeBlock("Request", `curl ${get.url}`)}
${codeBlock("Response (abridged)", response)}
<details class="up-pair__ops"><summary class="sx-mono">All ${plural(ops.length, "operation")}</summary>${tbl(["Operation", "Address"], opRows)}</details>
</article>`;
  const mcp = `<article class="up-pair__col" data-up-interface="mcp">
<div class="up-pair__h" data-fh-size="md">${cube("bot", "violet")}<h3><small>(Agentic)</small> Interface :: MCP agent tools</h3></div>
<p class="sx-p">For agents. Connect to <code>${MCP_URL}</code> and one call returns the whole unit: its row, and every area it names in <code>include</code>.</p>
${codeBlock("Call", call)}
<div class="fh-chips fh-chips--wrap up-tools" aria-label="Its MCP tools">${ops.map((o) => `<code class="fh-chip">${esc(o.mcp_tool)}</code>`).join("")}</div>
${codeBlock("Or locally · npx -y firehorse-mcp", `${match}\n// returns this page's data as page on the match; also get_component, get_tokens, get_rules, compose_page, check`)}
</article>`;
  return wrap(`<div class="up-pair__cols">${api}${mcp}</div>`);
}

/** Mark the ST2 States section as the template's fourth, or show the gap where a unit has only its resting render. */
function statesSlot(p, statesHtml) {
  if (statesHtml) return statesHtml.replace("<section class=\"sx-sec fam-states sx-bp\" id=\"states\"", `<section class="sx-sec fam-states sx-bp" id="states" data-up-section="states" data-up-filled`);
  return section("states", 4, "Only the resting render", "", "", p.states.length ? "Its states are recorded but no markup is available to draw them on." : "Helm records no state beyond default for this unit.");
}

/**
 * The sections after the interface pair for one unit, or "" when Helm has nothing on it, each with its code at its
 * foot. markup: its Index markup (the preview); statesHtml: statesSection()'s output.
 */
export function unitStory(id, { markup = "", statesHtml = "" } = {}) {
  const p = unitPage(id);
  if (!p) return "";
  const parts = { identity: identity(p), facets: facetsSec(p), numbers: numbers(p), states: statesSlot(p, statesHtml), practices: practices(p), examples: examples(p), levers: leversSec(p, markup), composition: composition(p) };
  return `<div class="up-story" data-up-story data-up-unit="${esc(id)}">
${Object.entries(parts).map(([key, html]) => withCode(html, id, key)).join("\n")}
</div>`;
}

/**
 * The {{unit:ID}} links of a page or its JSON, resolved: the unit's own page, else its nearest ancestor's. With keep,
 * a link with no page yet stays a token for a later pass (site.mjs, against every page's Index IDs); without, it
 * becomes none: plain text in HTML, null in JSON.
 */
export function resolveUnitLinks(text, paths, { keep = false } = {}) {
  const x = exportsRead();
  const find = (id) => paths.get(id) ?? (x?.pages.units[id]?.chain ?? []).map((a) => paths.get(a)).find(Boolean) ?? null;
  if (keep) return String(text).replace(/\{\{unit:([^}]+)\}\}/g, (m, id) => find(id) ?? m);
  return String(text)
    // An HTML link with no page becomes plain text, so the page has no dead reference.
    .replace(/<a ([^>]*?)href="\{\{unit:([^}]+)\}\}"([^>]*)>([\s\S]*?)<\/a>/g, (m, pre, id, post, inner) => { const to = find(id); return to ? `<a ${pre}href="${to}"${post}>${inner}</a>` : `<span ${pre.replace(/class="[^"]*"/, "")}${post}>${inner}</span>`; })
    .replace(/"\{\{unit:([^}]+)\}\}"/g, (m, id) => JSON.stringify(find(id)));
}
