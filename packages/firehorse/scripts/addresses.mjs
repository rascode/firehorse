// Firehorse catalog addresses (address-plan.md + item-address-plan.md).
// Name slugs for groups and items — not Index numbers.
//
//   AVT           → /parts/avatar/
//   AVT-1         → /parts/avatar/shapes/
//   AVT-1.1       → /parts/avatar/shapes/rounded/
//   FLD-1         → /composites/field/labelled-field/   (folded: levels.json `under`)
//   CUB-3         → /patterns/facts-list/
//   SPC           → /tokens/spacing/
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LEVEL_TO_DB as LEVEL_TO_DB_CAKE } from "./levels-keys.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Singular path segment from an Index name. */
export function nameSlug(name) {
  const s = String(name ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "item";
}

/**
 * Site path for a level family, or a group/variant of it.
 * @param {string} levelKey
 * @param {{ slug: string, under?: string, id?: string, name?: string }} f  level family
 * @param {{ group?: { id?: string, name: string }, variant?: { id?: string, name: string } }} [ref]
 */
export function catalogPath(levelKey, f, ref = {}) {
  const { group, variant } = ref;
  // Always keep every segment. Same name as the parent is fine: /dictation/dictation/
  // is the demo; /dictation/ is the home. Never collapse.
  if (f.under) {
    // Folded group on this level: /composites/field/labelled-field[/item]/
    const leaf = f.slug;
    if (!variant) return `/${levelKey}/${f.under}/${leaf}/`;
    return `/${levelKey}/${f.under}/${leaf}/${nameSlug(variant.name)}/`;
  }
  const stem = f.slug;
  if (!stem) throw new Error(`catalogPath: ${f.id ?? "family"} has no address stem`);
  if (!group) return `/${levelKey}/${stem}/`;
  const gSlug = nameSlug(group.name);
  if (!variant) return `/${levelKey}/${stem}/${gSlug}/`;
  return `/${levelKey}/${stem}/${gSlug}/${nameSlug(variant.name)}/`;
}

/** Directory page path: /parts/user/, /tokens/space/. */
export const directoryPath = (levelKey, key) => `/${levelKey}/${key}/`;


/** Level key on the site (tokens, parts, …) → directories.level in the database. */
export const LEVEL_TO_DB = LEVEL_TO_DB_CAKE;

/**
 * Old catalog paths → name-based paths.
 * Covers oldSlug family paths, avt-1 / avt-1-1, and numeric /1/1/ forms.
 */
export function forwardMap(levels, { groupsOf, variantsOf } = {}) {
  const pages = {};
  for (const l of levels) {
    for (const f of l.families ?? []) {
      const toFam = catalogPath(l.key, f);
      if (f.oldSlug) {
        const fromFam = `/${l.key}/${f.oldSlug}/`;
        if (fromFam !== toFam) pages[fromFam] = toFam;
      }
      // Prior numeric family children (from the interim /1/1/ builder)
      const groups = groupsOf?.(f) ?? [];
      for (const g of groups) {
        const toG = catalogPath(l.key, f, { group: g });
        const num = /-(\d+)(?:\.(\d+))?$/.exec(g.id);
        if (f.oldSlug && num) {
          pages[`/${l.key}/${f.oldSlug}/${g.id.toLowerCase()}/`] = toG;
        }
        if (num) {
          const fromNumG = f.under
            ? `/${l.key}/${f.under}/${num[1]}/`
            : `/${l.key}/${f.slug}/${num[1]}/`;
          // Also from interim path that used family slug + number
          pages[`/${l.key}/${f.slug}/${num[1]}/`] = toG;
          if (f.oldSlug) pages[`/${l.key}/${f.oldSlug}/${num[1]}/`] = toG;
        }
        for (const v of variantsOf?.(g) ?? g.variants ?? []) {
          const item = typeof v === "string" ? { id: v, name: v } : v;
          // Prefer real name when provided by variantsOf
          const toV = catalogPath(l.key, f, { group: g, variant: item });
          const vm = /-(\d+)\.(\d+)$/.exec(item.id);
          if (f.oldSlug) {
            pages[`/${l.key}/${f.oldSlug}/${g.id.toLowerCase()}/${item.id.toLowerCase().replace(/\./g, "-")}/`] = toV;
          }
          if (vm) {
            pages[`/${l.key}/${f.slug}/${vm[1]}/${vm[2]}/`] = toV;
            if (f.oldSlug) pages[`/${l.key}/${f.oldSlug}/${vm[1]}/${vm[2]}/`] = toV;
          }
        }
      }
    }
  }
  return pages;
}

/** Directories to emit as pages. */
export function emitDirectories(directories, levels) {
  const byLevel = Object.fromEntries(levels.map((l) => [l.key, l]));
  return directories.filter((d) => {
    const level = Object.entries(LEVEL_TO_DB).find(([, db]) => db === d.level)?.[0];
    if (!level || !byLevel[level]?.v1) return false;
    const fams = (byLevel[level].families ?? []).filter((f) => f.directory === d.key);
    if (!fams.length) return false;
    if (fams.some((f) => f.slug === d.key && !f.under)) return false;
    return true;
  }).map((d) => {
    const levelKey = Object.entries(LEVEL_TO_DB).find(([, db]) => db === d.level)[0];
    const level = byLevel[levelKey];
    return {
      ...d,
      levelKey,
      levelName: level.name,
      path: directoryPath(levelKey, d.key),
      families: (level.families ?? []).filter((f) => f.directory === d.key),
    };
  });
}

export function loadDirectories() {
  return JSON.parse(readFileSync(join(root, "site/directories.json"), "utf8")).directories;
}

/** Size rail: canonical data-fh-size values. Short query aliases: s→sm, m→md, l→lg. */
export const SIZE_VALUES = ["xs", "sm", "md", "lg", "xl"];
export const SIZE_ALIASES = { s: "sm", m: "md", l: "lg" };
export const SIZE_LABELS = { xs: "Xs", sm: "S", md: "M", lg: "L", xl: "Xl" };
export const SIZE_LEVER = { values: SIZE_VALUES, default: "md", label: "Size" };

/** Normalize a size query (accepts s/m/l aliases) to a canonical data-fh-size value. */
export function normalizeSize(v) {
  if (v == null || v === "") return "";
  const raw = String(v).toLowerCase();
  const canon = SIZE_ALIASES[raw] ?? raw;
  return SIZE_VALUES.includes(canon) ? canon : "";
}

/** Default item-page lever: size only (every catalog specimen sits on the size scale). */
export function sizeLevers(familyId) {
  return { familyId, params: { size: SIZE_LEVER } };
}

/** Avatar item-page levers (item-address-plan.md). Content map only. */
export const AVATAR_LEVERS = {
  familyId: "AVT",
  params: {
    line: { values: ["etched", "solid", "plain"], default: "etched", label: "Line" },
    color: { values: ["sky", "violet", "teal", "lime", "amber", "orange", "rose", "fuchsia"], default: "", label: "Color" },
    size: SIZE_LEVER,
    status: { values: ["online", "away", "busy", "offline"], default: "", label: "Status" },
    kind: { values: ["person", "org", "agent", "record", "image"], default: "", label: "Kind" },
  },
};

/** Defaults omitted from shareable item URLs. */
const QUERY_DEFAULTS = { size: "md", line: "etched", kind: "", color: "", status: "" };

/**
 * Query string for an item link (only non-default levers).
 * @param {Record<string, string>} params
 */
export function catalogQuery(params = {}) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === "") continue;
    const val = k === "size" ? (normalizeSize(v) || v) : v;
    if (!val) continue;
    if ((QUERY_DEFAULTS[k] ?? null) === val) continue;
    q.set(k, val);
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

/**
 * Infer lever query from specimen markup + optional size column.
 * Used when family/group tiles link into catalog-item.
 */
export function leversFromMarkup(markup = "", { size } = {}) {
  const out = {};
  if (size) out.size = size;
  const m = String(markup);
  if (/\bfh-avatar--solid\b/.test(m)) out.line = "solid";
  else if (/\bfh-avatar--plain\b/.test(m)) out.line = "plain";
  const tone = /\sdata-tone="([^"]+)"/.exec(m);
  if (tone) out.color = tone[1];
  const status = /\sdata-status="([^"]+)"/.exec(m);
  if (status) out.status = status[1];
  const kind = /\sdata-kind="([^"]+)"/.exec(m);
  if (kind) out.kind = kind[1];
  return out;
}

/** Item path + optional lever query. */
export function itemHref(path, params = {}) {
  if (!path) return "";
  return path + catalogQuery(params);
}
