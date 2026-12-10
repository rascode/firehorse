// The public component reads at the edge (C6e, Helm #222): firehorse.components.* for a caller with no person, answered
// in this Worker from the release files the site ships, never from the database: the public Index (/index.json), the
// stylesheet (/firehorse.css) and the component areas (/areas.json, written by scripts/export-areas.mjs). Each answer
// is the one @rascode/server's firehorse-components-api.ts gives a public caller from the same files (the worker doors
// tests compare them with the stored examples). A signed-in caller is not served here: dispatch.mjs sends them to core.
// The files are read once per isolate through the ASSETS binding and kept.

const API_BASE = "https://api.firehorse.design/v1/firehorse/components";
const INDEX_REF = "@rascode/firehorse/index.json";
const AREAS = [
  ["code", "Code"], ["rules", "Rules (RIIG)"], ["states", "States"], ["tokens", "Tokens"], ["composition", "Composition"],
  ["variants", "Variants"], ["versions", "Versions"], ["implementations", "Implementations"], ["facets", "Facets"], ["pro", "Pro"],
];

/** A handler's refusal: dispatch.mjs turns the status into Problem Details. */
export class EdgeError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const notFound = (id) => new EdgeError(404, `No Firehorse component ${id} is live in the last published release.`);

const files = new Map();

/** A release file the site ships, parsed once per isolate. */
async function asset(env, path, parse) {
  if (files.has(path)) return files.get(path);
  if (!env?.ASSETS?.fetch) throw new EdgeError(503, "This Worker has no ASSETS binding to read the release from.");
  const res = await env.ASSETS.fetch(new Request(`https://firehorse.design${path}`));
  if (!res.ok) throw new EdgeError(503, `The release file ${path} is not in this deploy (${res.status}).`);
  const value = parse(await res.text());
  files.set(path, value);
  return value;
}

/** For the tests: forget the files read so far. */
export const resetReleaseFiles = () => files.clear();

// ── the Index ────────────────────────────────────────────────────────────────

function indexUnits(doc) {
  const units = new Map();
  const order = [];
  const tierOf = (t) => (t === "pro" ? "pro" : "free");
  const put = (u) => {
    if (units.has(u.row.id)) return;
    units.set(u.row.id, u);
    order.push(u.row.id);
  };
  for (const f of doc.families) {
    const base = { family_id: null, group_id: null, page: f.page ?? null, category_name: f.section || null, layer: f.layer ?? null, status: "live", tier: tierOf(f.tier), version: null };
    put({ row: { ...base, id: f.id, kind: "family", name: f.name, summary: f.summary ?? null }, markup: f.markup ?? null, classes: f.classes ?? [], js: f.js ?? null });
    for (const g of f.groups ?? []) put({ row: { ...base, id: g.id, kind: "group", family_id: f.id, name: g.name, summary: g.summary ?? null }, markup: null, classes: [], js: null });
    for (const v of f.variants ?? []) {
      put({
        row: { ...base, id: v.id, kind: "variant", family_id: f.id, group_id: v.group ?? null, name: v.name, summary: null, layer: v.layer ?? base.layer, tier: v.tier ? tierOf(v.tier) : base.tier },
        markup: v.markup ?? null, classes: v.classes ?? [], js: v.js ?? null,
      });
    }
  }
  return { ref: { version: doc.system?.version ?? "unknown", index: INDEX_REF }, units, order };
}

const releaseIndex = (env) => asset(env, "/index.json", (t) => indexUnits(JSON.parse(t)));
const releaseAreas = (env) => asset(env, "/areas.json", (t) => JSON.parse(t));

// ── the stylesheet: as firehorseCssRulesByClass in @rascode/server's firehorse-catalog.ts ────────────────────────

export function cssRulesByClass(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = new Map();
  const stack = [];
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "{") {
      stack.push({ prelude: text.slice(from, i).trim().replace(/\s+/g, " "), start: i + 1 });
      from = i + 1;
    } else if (ch === "}") {
      const block = stack.pop();
      from = i + 1;
      if (!block || block.prelude.startsWith("@")) continue;
      const context = stack.filter((b) => b.prelude.startsWith("@")).map((b) => b.prelude);
      const rule = `${[...context, block.prelude].join(" ")} {${text.slice(block.start, i).trim().replace(/\s+/g, " ")}}`;
      for (const m of block.prelude.matchAll(/\.(-?[_a-zA-Z][_a-zA-Z0-9-]*)/g)) {
        const list = out.get(m[1]) ?? [];
        if (list[list.length - 1] !== rule) list.push(rule);
        out.set(m[1], list);
      }
    } else if (ch === ";" && stack.length === 0) {
      from = i + 1;
    }
  }
  return out;
}

async function rulesFor(env, classes) {
  const rules = await asset(env, "/firehorse.css", cssRulesByClass);
  const seen = new Set();
  const out = [];
  for (const cls of [...new Set(classes)]) for (const r of rules.get(cls) ?? []) if (!seen.has(r)) out.push(r), seen.add(r);
  return out;
}

// ── the reads ────────────────────────────────────────────────────────────────

async function unit(env, id) {
  const u = (await releaseIndex(env)).units.get(id);
  if (!u) throw notFound(id);
  return u;
}

async function areasOf(env, id) {
  await unit(env, id);
  const all = await releaseAreas(env);
  const areas = all.units[id];
  const riig = areas && all.riig[areas.riig];
  if (!areas || !riig) throw new EdgeError(503, `The release's areas.json has no ${id}.`);
  return { areas, riig, rules: all.rules };
}

const effectiveOf = (riig, rules) => riig.effective.map((e) => ({ rule: rules[e.rule], reasons: e.reasons, matched: e.matched, optional_hits: e.optional_hits }));

async function code(env, { id }) {
  const u = await unit(env, id);
  return { id, source: "release", markup: u.markup ?? null, classes: u.classes, rules: await rulesFor(env, u.classes), js: u.js ?? null };
}

async function rulesEffective(env, { id }) {
  const { riig, rules } = await areasOf(env, id);
  return { id, source: "release", unit_level_key: riig.unit_level_key, unit_id: riig.unit_id, facets: riig.facets, rules: effectiveOf(riig, rules) };
}

async function rules(env, { id }) {
  const { areas, riig, rules: rows } = await areasOf(env, id);
  return { id, source: "release", unit_level_key: riig.unit_level_key, unit_id: riig.unit_id, effective: effectiveOf(riig, rows), assigned: areas.assigned, overrides: riig.overrides };
}

async function variants(env, { id }) {
  await unit(env, id);
  const ix = await releaseIndex(env);
  return { id, source: "release", items: ix.order.map((x) => ix.units.get(x).row).filter((r) => r.family_id === id || r.group_id === id) };
}

const area = (pick) => async (env, { id }) => ({ id, source: "release", ...pick(await areasOf(env, id), id) });

const AREA_READS = {
  code,
  rules,
  states: area(({ areas }) => areas.states),
  tokens: area(({ areas }) => ({ items: areas.composition.tokens })),
  composition: async (env, { id }) => ({ source: "release", ...(await areasOf(env, id)).areas.composition }),
  variants,
  versions: area(({ areas }) => ({ items: areas.versions })),
  implementations: area(({ areas }) => ({ items: areas.composition.platforms })),
  facets: area(({ areas, riig }) => ({ effective: areas.states.facets, riig: riig.facets_riig })),
  pro: async (env, { id }) => {
    const u = await unit(env, id);
    const { areas } = await areasOf(env, id);
    return { id, source: "release", tier: u.row.tier, pro_gap: areas.pro_gap };
  },
};

async function list(env, input) {
  const ix = await releaseIndex(env);
  const q = typeof input.query === "string" ? input.query.trim().toLowerCase() : "";
  const filtered = ix.order.map((x) => ix.units.get(x).row).filter((r) =>
    (!q || r.id.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || (r.summary ?? "").toLowerCase().includes(q))
    && (!input.kind || r.kind === input.kind)
    && (!input.status || r.status === input.status)
    && (!input.tier || r.tier === input.tier)
    && (!input.category || (r.category_name ?? "").toLowerCase() === String(input.category).toLowerCase()));
  const limit = Math.min(Math.max(1, Math.trunc(input.limit ?? 100)), 1000);
  const offset = Math.max(0, Math.trunc(input.offset ?? 0));
  return { source: "release", release: ix.ref, total: filtered.length, items: filtered.slice(offset, offset + limit) };
}

async function get(env, input) {
  const u = await unit(env, input.id);
  const href = `${API_BASE}/${encodeURIComponent(u.row.id)}`;
  const included = {};
  for (const key of [...new Set(input.include ?? [])]) if (AREA_READS[key]) included[key] = await AREA_READS[key](env, { id: input.id });
  return { source: "release", component: u.row, areas: AREAS.map(([key, label]) => ({ key, label, href: `${href}/${key}` })), included };
}

// ── the other resources (C6f): areas.json `resources`, as firehorse-themes-api.ts answers a public caller ─────────

async function resources(env) {
  const r = (await releaseAreas(env)).resources;
  if (!r) throw new EdgeError(503, "The release's areas.json has no resources: run the Firehorse build (scripts/export-areas.mjs).");
  return r;
}
const matchesQuery = (query, ...texts) => {
  const q = typeof query === "string" ? query.trim().toLowerCase() : "";
  return !q || texts.some((t) => (t ?? "").toLowerCase().includes(q));
};
function pageOf(rows, input) {
  const limit = Math.min(Math.max(1, Math.trunc(input.limit ?? 100)), 1000);
  const offset = Math.max(0, Math.trunc(input.offset ?? 0));
  return { total: rows.length, items: rows.slice(offset, offset + limit) };
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const themeRow = ({ lever_values: _v, templates: _t, ...row }) => row;
const leverRow = ({ bindings: _b, ...row }) => row;
const ruleRow = ({ refs: _r, ...row }) => row;
async function releaseTheme(env, key) {
  const t = (await resources(env)).themes.find((x) => x.key === key);
  if (!t) throw new EdgeError(404, `No Firehorse theme ${key} is live in the last published release.`);
  return t;
}

const RESOURCE_READS = {
  "firehorse.themes.list": async (env, input) => {
    const rows = (await resources(env)).themes.map(themeRow)
      .filter((t) => matchesQuery(input.query, t.key, t.label, t.description) && (!input.kind || t.kind === input.kind) && (!input.status || t.status === input.status));
    return { source: "release", ...pageOf(rows, input) };
  },
  "firehorse.themes.get": async (env, { id }) => {
    const t = await releaseTheme(env, id);
    return { source: "release", theme: themeRow(t), lever_values: t.lever_values, templates: t.templates };
  },
  "firehorse.themes.lever_values.get": async (env, { id }) => ({ key: id, source: "release", items: (await releaseTheme(env, id)).lever_values }),
  "firehorse.levers.list": async (env, input) => {
    const rows = (await resources(env)).levers.map(leverRow).filter((l) => matchesQuery(input.query, l.key, l.label, l.description)
      && (!input.level_key || l.level_key === input.level_key) && (!input.family || l.family_slug === input.family) && (!input.status || l.status === input.status));
    return { source: "release", ...pageOf(rows, input) };
  },
  "firehorse.compositions.list": async (env, input) => {
    const rows = (await resources(env)).compositions.filter((e) => (!input.parent_id || e.parent_id === input.parent_id) && (!input.child_id || e.child_id === input.child_id)
      && (!input.slot_key || e.slot_key === input.slot_key) && (!input.source || e.source === input.source));
    return { source: "release", ...pageOf(rows, input) };
  },
  "firehorse.compositions.get": async (env, { id }) => {
    const found = UUID.test(id ?? "") ? (await resources(env)).compositions.find((e) => e.uuid === id.toLowerCase()) : null;
    if (!found) throw new EdgeError(404, `No composition edge ${id} is in the last published release.`);
    return { source: "release", composition: found };
  },
  // firehorse.composition.get keeps the held operation's slug (C6f migration 583).
  "firehorse.composition.read": async (env) => ({ source: "release", ...(await resources(env)).composition_landing }),
  "firehorse.slots.list": async (env, input) => {
    const rows = (await resources(env)).slots.filter((x) => (!input.component_id || x.component_id === input.component_id) && (!input.slot_key || x.slot_key === input.slot_key)
      && (!input.accepts || x.accepts.includes(input.accepts)));
    return { source: "release", ...pageOf(rows, input) };
  },
  "firehorse.slots.get": async (env, { id }) => {
    const slot = UUID.test(id ?? "") ? (await resources(env)).slots.find((x) => x.uuid === id.toLowerCase()) : null;
    if (!slot) throw new EdgeError(404, `No slot ${id} is in the last published release.`);
    return { source: "release", slot };
  },
  "firehorse.tokens.list": async (env, input) => {
    const rows = (await resources(env)).tokens.filter((t) => matchesQuery(input.query, t.key, t.value) && (!input.tier || t.tier === input.tier) && (!input.group || t.group_key === input.group));
    return { source: "release", ...pageOf(rows, input) };
  },
  "firehorse.tokens.get": async (env, { id }) => {
    const token = (await resources(env)).tokens.find((t) => t.key === id);
    if (!token) throw new EdgeError(404, `No token ${id} is in the last published release.`);
    return { source: "release", token };
  },
  "firehorse.riig.rules.list": async (env, input) => {
    const rows = (await resources(env)).riig_rules.map(ruleRow).filter((r) => matchesQuery(input.query, r.key, r.title, r.ensures)
      && (!input.tier_key || r.tier_key === input.tier_key) && (!input.severity || r.severity === input.severity) && (!input.status || r.status === input.status));
    return { source: "release", ...pageOf(rows, input) };
  },
  "firehorse.riig.rules.get": async (env, { id }) => {
    const r = (await resources(env)).riig_rules.find((x) => x.key === id);
    if (!r) throw new EdgeError(404, `No RIIG rule ${id} is active in the last published release.`);
    return { source: "release", rule: ruleRow(r), refs: r.refs };
  },
  "firehorse.riig.facets.list": async (env, input) => {
    const items = (await resources(env)).riig_facets.filter((f) => (!input.namespace || f.namespace === input.namespace) && (!input.level_key || f.recording_level_key === input.level_key) && matchesQuery(input.query, f.key, f.label));
    return { source: "release", total: items.length, items };
  },
  "firehorse.riig.tiers.list": async (env) => ({ source: "release", items: (await resources(env)).riig_tiers }),
  "firehorse.states.list": async (env, input) => {
    const items = (await resources(env)).states.filter((x) => matchesQuery(input.query, x.key, x.label, x.description, ...x.aliases)
      && (!input.group || x.group_key === input.group) && (!input.kind || x.kind === input.kind) && (!input.scope || x.scope === input.scope));
    return { source: "release", total: items.length, items };
  },
  "firehorse.states.get": async (env, { id }) => {
    const state = (await resources(env)).states.find((x) => x.key === id);
    if (!state) throw new EdgeError(404, `No state ${id}.`);
    return { source: "release", state };
  },
  "firehorse.categories.list": async (env, input) => {
    const items = (await resources(env)).categories.filter((c) => matchesQuery(input.query, c.key, c.name));
    return { source: "release", total: items.length, items };
  },
  "firehorse.categories.get": async (env, { id }) => {
    const category = (await resources(env)).categories.find((c) => c.key === id);
    if (!category) throw new EdgeError(404, `No category ${id}.`);
    return { source: "release", category };
  },
  "firehorse.levels.list": async (env, input) => {
    const items = (await resources(env)).levels.filter((l) => !input.status || l.status === input.status);
    return { source: "release", total: items.length, items };
  },
  "firehorse.levels.get": async (env, { id }) => {
    const level = (await resources(env)).levels.find((l) => l.key === id);
    if (!level) throw new EdgeError(404, `No level ${id}.`);
    return { source: "release", level };
  },
  "firehorse.field_groups.list": async (env, input) => {
    const items = (await resources(env)).field_groups.filter((f) => (!input.kind || f.kind === input.kind) && (!input.group || f.group_key === input.group) && (!input.status || f.status === input.status));
    return { source: "release", total: items.length, items };
  },
  "firehorse.index.search": async (env, input) => {
    const q = typeof input.query === "string" ? input.query.trim().toLowerCase() : "";
    if (!q) throw new EdgeError(400, "Give the words to search for.");
    const ix = await releaseIndex(env);
    const rows = ix.order.map((id) => ix.units.get(id)).filter((u) => [u.row.id, u.row.name, u.row.summary ?? "", ...u.classes].join(" ").toLowerCase().includes(q));
    const hits = rows.map(({ row: r }) => ({ id: r.id, kind: r.kind, name: r.name, family_id: r.family_id, summary: r.summary, href: `${API_BASE}/${encodeURIComponent(r.id)}` }));
    return { source: "release", query: q, ...pageOf(hits, input) };
  },
  "firehorse.pro_plans.list": async (env) => ({ source: "release", items: (await resources(env)).pro_plans }),
  "firehorse.pro_plans.get": async (env, { id }) => {
    const plan = (await resources(env)).pro_plans.find((p) => p.key === id);
    if (!plan) throw new EdgeError(404, `No Pro plan ${id}.`);
    return { source: "release", plan };
  },
  "firehorse.samples.types.list": async (env, input) => {
    const items = (await resources(env)).sample_types.filter((t) => !input.category || t.category === input.category);
    return { source: "release", total: items.length, items };
  },
  "firehorse.levers.get": async (env, { id }) => {
    const l = (await resources(env)).levers.find((x) => x.key === id);
    if (!l) throw new EdgeError(404, `No Firehorse lever ${id} is live in the last published release.`);
    return { source: "release", lever: leverRow(l), bindings: l.bindings };
  },
};

/** The edge handlers by operation slug: each (env, input) to its answer, or an EdgeError. */
export const releaseReads = {
  ...RESOURCE_READS,
  "firehorse.components.list": list,
  "firehorse.components.get": get,
  "firehorse.components.code.get": code,
  "firehorse.components.code.markup.get": async (env, { id }) => {
    const u = await unit(env, id);
    return { id, source: "release", markup: u.markup ?? null, classes: u.classes };
  },
  "firehorse.components.code.css.get": async (env, { id }) => {
    const u = await unit(env, id);
    return { id, source: "release", classes: u.classes, rules: await rulesFor(env, u.classes) };
  },
  "firehorse.components.code.js.get": async (env, { id }) => ({ id, source: "release", js: (await unit(env, id)).js ?? null }),
  "firehorse.components.rules.get": rules,
  "firehorse.components.rules.effective.get": rulesEffective,
  "firehorse.components.rules.assigned.get": area(({ areas }) => ({ items: areas.assigned })),
  "firehorse.components.rules.overrides.get": area(({ riig }) => ({ unit_level_key: riig.unit_level_key, unit_id: riig.unit_id, items: riig.overrides })),
  "firehorse.components.states.get": AREA_READS.states,
  "firehorse.components.tokens.get": AREA_READS.tokens,
  "firehorse.components.composition.get": AREA_READS.composition,
  "firehorse.components.composition.made_of.get": area(({ areas }) => ({ items: areas.composition.madeOf })),
  "firehorse.components.composition.used_by.get": area(({ areas }) => ({ items: areas.composition.usedBy })),
  "firehorse.components.composition.slots.get": area(({ areas }) => ({ items: areas.composition.slots })),
  "firehorse.components.variants.get": variants,
  "firehorse.components.versions.get": AREA_READS.versions,
  "firehorse.components.implementations.get": AREA_READS.implementations,
  "firehorse.components.facets.get": AREA_READS.facets,
  "firehorse.components.pro.get": AREA_READS.pro,
};
