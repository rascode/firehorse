#!/usr/bin/env node
/**
 * firehorse-match: which components can present a semantic type (idea #220, semantic facets T2).
 *
 * The pure core reads only the exports (site/gates.json for families, their semantic type and facets;
 * site/riig-rules.json for the facet catalog, layer default facets, value facets per type and the match policy),
 * so scripts and the MCP server run it without a database. An npm install has neither export: it reads
 * site/match-data.json, their public part (live families only, scripts/export-match-data.mjs, T7). @rascode/server firehorse-match.ts is the same
 * function over Helm (and adds variants that carry their own type); its test runs both on the exports.
 *
 * Policy (riig-rules.json match_policy: required_facets_all_match; optional_boost_only):
 *   candidate   a live family at a presenting level (segments, composites, components, structures) whose
 *               semantic type is the type ("type"), or whose type shares a value facet with it ("value").
 *               Settings are values, templates are pages, and a candidate with a semantic-exempt facet
 *               (segments.kind.layout) never presents a value.
 *   required    context.kind, context.required, and composites.kind.collection when many. One value (many
 *               false) leaves collections out. A candidate missing any required facet is out.
 *   optional    context.surface, context.display, context.facets. They only add weight, never exclude.
 *   facets      a candidate's own facets, its level's defaults and its semantic type's value facets (T1); a facet
 *               satisfies itself and its ancestors (composites.kind.collection satisfies composites.kind).
 *
 * Confidence (0 to 1):
 *   type        = 1                                    the candidate's semantic type is the type
 *               = 0.50 + 0.30 × jaccard(value facets)  shares value facets only (at most 0.80)
 *   optional    = 0.85 + 0.15 × matched / asked        1 when no optional facet is asked
 *   confidence  = round(type × optional, 3)
 *
 * Bands (T5 reads these):
 *   strong  0.90 and above   use it: the type matches and the context agrees
 *   fair    0.80 to 0.90     review: the type matches but the context only partly, or values match closely
 *   weak    below 0.80       a value-facet neighbour; suggest, never auto-apply
 *
 * Order: confidence, then type before value, then catalog order (Helm sort order), then id. Stable.
 *
 *   firehorse-match <semantic_type> [--many] [--kind k] [--surface s] [--display d] [--facet f]… [--require f]…
 *                   [--all] [--json] [--limit n] [--gates file] [--riig file] [--data file]
 */
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export const MATCH_POLICY = "required_facets_all_match; optional_boost_only";
export const COLLECTION_FACET = "composites.kind.collection";
export const PRESENTING_LEVELS = ["segments", "composites", "components", "structures"];
export const BANDS = [
  { key: "strong", min: 0.9 },
  { key: "fair", min: 0.8 },
  { key: "weak", min: 0 },
];
export const bandOf = (confidence) => BANDS.find((b) => confidence >= b.min).key;

const LEVEL_OF_LAYER = { setting: "settings", segment: "segments", composite: "composites", component: "components", field: "components", structure: "structures", template: "templates" };
export const levelOf = (layer) => LEVEL_OF_LAYER[layer] ?? layer ?? null;

/** A facet satisfies itself and every ancestor key. */
export const hasFacet = (facets, key) => facets.some((f) => f === key || f.startsWith(`${key}.`));

const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]).map((x) => String(x).trim()).filter(Boolean);

/** A context value is a facet key, or a slug resolved within a namespace (kind: "collection"). */
export function resolveFacet(catalog, value, namespace) {
  if (catalog.some((f) => f.key === value) || value.includes(".")) return value;
  const hits = catalog.filter((f) => f.key.endsWith(`.${value}`) && (!namespace || f.namespace === namespace));
  return hits.length === 1 ? hits[0].key : hits.length ? hits.map((h) => h.key).sort()[0] : value;
}

/** Match data from the two exports. */
export function matchDataFromExports(gates, riig) {
  return {
    policy: riig.match_policy ?? MATCH_POLICY,
    facets: (riig.facets ?? []).map((f) => ({ key: f.key, namespace: f.namespace })),
    layerDefaults: riig.layer_default_facets ?? {},
    typeFacets: Object.fromEntries(
      Object.entries(riig.semantic_type_facets ?? {}).map(([t, fs]) => [t, fs.map((f) => (typeof f === "string" ? f : f.key))]),
    ),
    exemptFacets: gates.semantic_exempt_facets ?? ["segments.kind.layout"],
    components: (gates.components ?? []).map((c, i) => ({ ...c, kind: "family", family: null, order: i })),
  };
}

/** Match data from the public file site/match-data.json (scripts/export-match-data.mjs; live families only). */
export function matchDataFromPublic(pub) {
  return {
    policy: pub.policy ?? MATCH_POLICY,
    facets: pub.facets ?? [],
    layerDefaults: pub.layer_default_facets ?? {},
    typeFacets: pub.semantic_type_facets ?? {},
    exemptFacets: pub.exempt_facets ?? ["segments.kind.layout"],
    components: (pub.components ?? []).map((c, i) => ({ ...c, status: "live", kind: "family", family: null, order: i })),
  };
}

export const MATCH_FILES = { gates: "site/gates.json", riig: "site/riig-rules.json", data: "site/match-data.json" };

/**
 * The full exports when both are there (the repo, a git install), else the public site/match-data.json (an npm
 * install). Pass data to read a public file, or gates and riig to read those exports. Throws when neither is there.
 */
export function loadMatchData({ gates, riig, data, base = root } = {}) {
  if (data) return matchDataFromPublic(JSON.parse(readFileSync(data, "utf8")));
  const g = gates ?? join(base, MATCH_FILES.gates);
  const r = riig ?? join(base, MATCH_FILES.riig);
  if ((gates && riig) || (existsSync(g) && existsSync(r))) return matchDataFromExports(JSON.parse(readFileSync(g, "utf8")), JSON.parse(readFileSync(r, "utf8")));
  const pub = join(base, MATCH_FILES.data);
  if (existsSync(pub)) return matchDataFromPublic(JSON.parse(readFileSync(pub, "utf8")));
  throw new Error(`match data is not in this install (${[MATCH_FILES.gates, MATCH_FILES.riig, MATCH_FILES.data].join(", ")})`);
}

const valueFacetsOf = (data, type) => (data.typeFacets[type] ?? []).filter((k) => k.startsWith("components.value."));
const round = (n) => Math.round(n * 1000) / 1000;

/**
 * Rank the components that can present a semantic type in a context.
 * @param data   loadMatchData() or matchDataFromExports()
 * @param query  { semanticType, context?: { kind?, surface?, display?, facets?, required? }, many?, includeHeld? }
 */
export function matchComponents(data, { semanticType, context = {}, many = false, includeHeld = false }) {
  if (!semanticType) throw new Error("semanticType is required");
  const ns = (v, n) => list(v).map((x) => resolveFacet(data.facets, x, n));
  const required = [...new Set([...ns(context.kind, "kind"), ...ns(context.required), ...(many ? [COLLECTION_FACET] : [])])];
  const optional = [...new Set([...ns(context.surface, "surface"), ...ns(context.display), ...ns(context.facets)])].filter((f) => !required.includes(f));
  const known = new Set(data.facets.map((f) => f.key));
  const unknown = [...required, ...optional].filter((f) => !known.has(f));
  const typeValues = valueFacetsOf(data, semanticType);
  const out = { candidates: 0, level: 0, exempt: 0, cardinality: 0, required: 0, unrelated: 0, held: 0 };
  const matches = [];

  for (const c of data.components) {
    if (!includeHeld && c.status && c.status !== "live") { out.held++; continue; }
    const level = levelOf(c.layer);
    if (!c.semantic_type_key) continue;
    const facets = [...new Set([...(c.facets ?? []), ...(data.layerDefaults[level] ?? []), ...valueFacetsOf(data, c.semantic_type_key)])];
    out.candidates++;
    let type = 0;
    let shared = [];
    let jaccard = 0;
    if (c.semantic_type_key === semanticType) type = 1;
    else {
      const theirs = valueFacetsOf(data, c.semantic_type_key);
      shared = typeValues.filter((k) => theirs.includes(k));
      if (!shared.length) { out.unrelated++; continue; }
      jaccard = shared.length / new Set([...typeValues, ...theirs]).size;
      type = 0.5 + 0.3 * jaccard;
    }
    if (!PRESENTING_LEVELS.includes(level)) { out.level++; continue; }
    if (data.exemptFacets.some((f) => hasFacet(facets, f))) { out.exempt++; continue; }
    if (!many && hasFacet(facets, COLLECTION_FACET)) { out.cardinality++; continue; }
    const missing = required.filter((f) => !hasFacet(facets, f));
    if (missing.length) { out.required++; continue; }
    const hit = optional.filter((f) => hasFacet(facets, f));
    const boost = optional.length ? 0.85 + (0.15 * hit.length) / optional.length : 1;
    const confidence = round(type * boost);
    matches.push({
      id: c.id,
      name: c.name,
      kind: c.kind ?? "family",
      family: c.family ?? null,
      level,
      semantic_type_key: c.semantic_type_key,
      match: type === 1 ? "type" : "value",
      confidence,
      band: bandOf(confidence),
      // ST1: the unit's states (key, requirement, coverage, markup), so asking for a table brings its empty, loading and error.
      states: c.states ?? [],
      explain: {
        type: type === 1 ? `semantic type is ${semanticType}` : `shares ${shared.join(", ")} with ${semanticType} (jaccard ${round(jaccard)})`,
        type_score: round(type),
        required,
        optional_matched: hit,
        optional_missed: optional.filter((f) => !hit.includes(f)),
        optional_score: round(boost),
        shared_value_facets: shared,
      },
      order: c.order ?? 0,
    });
  }

  matches.sort((a, b) => b.confidence - a.confidence || (a.match === b.match ? 0 : a.match === "type" ? -1 : 1) || a.order - b.order || a.id.localeCompare(b.id));
  return {
    query: { semanticType, many: !!many, required, optional, value_facets: typeValues, unknown_facets: unknown },
    policy: data.policy,
    matches: matches.map(({ order, ...m }) => m),
    left_out: out,
  };
}

function cli(argv) {
  const args = { context: { kind: [], surface: [], display: [], facets: [], required: [] }, many: false, json: false, all: false, limit: 20 };
  const take = (i) => { if (argv[i + 1] == null) throw new Error(`${argv[i]} needs a value`); return argv[i + 1]; };
  const files = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--many") args.many = true;
    else if (a === "--one") args.many = false;
    else if (a === "--json") args.json = true;
    else if (a === "--all") args.all = true;
    else if (a === "--limit") args.limit = Number(take(i++));
    else if (a === "--kind") args.context.kind.push(take(i++));
    else if (a === "--surface") args.context.surface.push(take(i++));
    else if (a === "--display") args.context.display.push(take(i++));
    else if (a === "--facet") args.context.facets.push(take(i++));
    else if (a === "--require") args.context.required.push(take(i++));
    else if (a === "--gates") files.gates = resolve(take(i++));
    else if (a === "--riig") files.riig = resolve(take(i++));
    else if (a === "--data") files.data = resolve(take(i++));
    else if (a === "-h" || a === "--help") args.help = true;
    else if (a.startsWith("-")) throw new Error(`unknown option ${a}`);
    else args.semanticType = a;
  }
  if (args.help || !args.semanticType) {
    console.log("usage: firehorse-match <semantic_type> [--many] [--kind k] [--surface s] [--display d] [--facet f]... [--require f]... [--all] [--json] [--limit n]");
    return args.help ? 0 : 1;
  }
  const result = matchComponents(loadMatchData(files), { semanticType: args.semanticType, context: args.context, many: args.many, includeHeld: args.all });
  if (args.json) { console.log(JSON.stringify(result, null, 2)); return 0; }
  const q = result.query;
  console.log(`${q.semanticType}${q.many ? " (many)" : ""}  value: ${q.value_facets.join(", ") || "none"}  required: ${q.required.join(", ") || "none"}  optional: ${q.optional.join(", ") || "none"}`);
  if (q.unknown_facets.length) console.log(`  unknown facets: ${q.unknown_facets.join(", ")}`);
  for (const m of result.matches.slice(0, args.limit)) {
    console.log(`  ${m.id.padEnd(8)} ${m.confidence.toFixed(3)} ${m.band.padEnd(6)} ${m.match.padEnd(5)} ${m.name}  · ${m.explain.type}${m.explain.optional_matched.length ? `; +${m.explain.optional_matched.join(", +")}` : ""}`);
  }
  if (!result.matches.length) console.log("  no component presents it here");
  console.log(`  ${result.matches.length} matches; left out ${Object.entries(result.left_out).filter(([k, v]) => k !== "candidates" && v).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`);
  return 0;
}

const isMain = process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try { process.exitCode = cli(process.argv.slice(2)); }
  catch (e) { console.error(`firehorse-match: ${e.message}`); process.exitCode = 1; }
}
