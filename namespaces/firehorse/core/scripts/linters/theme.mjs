/**
 * Theme lint = inference from lever ownership + effective RIIG (including theme overrides).
 * Lever values are not a silent allow-list.
 */
import { loadRiigExport } from "./load-rules.mjs";
import { rollup } from "./rollup.mjs";

/** Map Firehorse level_key → RIIG tiers that own rules written there (plus inferred lower packs via roll-up). */
const LEVEL_WRITES = {
  settings: ["expression", "foundations", "stewardship"],
  segments: ["interaction", "expression"],
  composites: ["foundations", "interaction"],
  components: ["edges", "motion", "interaction"],
  structures: ["edges", "motion", "foundations"],
  templates: ["foundations", "motion", "stewardship", "interaction"],
};

/**
 * @param {string} themeKey
 * @param {{ leverLevelKeys?: string[] }} [opts]
 */
export async function lintTheme(themeKey, opts = {}) {
  const exp = loadRiigExport();
  // Infer required packs from levers' levels; always roll up from Foundations.
  const levels = opts.leverLevelKeys?.length ? opts.leverLevelKeys : Object.keys(LEVEL_WRITES);
  const needed = new Set(["foundations"]);
  for (const level of levels) {
    for (const t of LEVEL_WRITES[level] ?? []) needed.add(t);
  }
  // Full bottom-up roll-up still runs all packs; theme scope applies overrides.
  void needed;
  void exp;
  return rollup({ themeKey, unitLevelKey: "themes", unitId: themeKey });
}
