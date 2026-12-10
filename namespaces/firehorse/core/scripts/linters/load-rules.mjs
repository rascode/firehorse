import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildExport } from "./seed-data.mjs";
import { testsOf } from "./tests-of.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

/** Load RIIG export (site JSON) or fall back to in-repo seed. */
export function loadRiigExport() {
  const candidates = [
    join(root, "site/riig-rules.json"),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      return { ...JSON.parse(readFileSync(p, "utf8")), _source: p };
    }
  }
  return { ...buildExport(), _source: "seed-data.mjs" };
}

export { testsOf };

/**
 * Effective RIIG for a surface: standard rules, with overrides for matching unit/theme winning.
 * @param {ReturnType<typeof loadRiigExport>} exp
 * @param {{ unitLevelKey?: string, unitId?: string, themeKey?: string }} [scope]
 */
export function resolveEffective(exp, scope = {}) {
  const byKey = new Map();
  for (const r of exp.rules ?? []) {
    if (r.status === "retired") continue;
    // A rule carries a list of tests (Helm: firehorse.riig_rule_checks); the linters read one check per entry, so a
    // rule with two tests becomes two entries under the same rule key.
    testsOf(r).forEach((check, i) => byKey.set(i ? `${r.key}#${i}` : r.key, {
      ...r,
      check,
      standards: r.standards ?? (exp.rule_refs ?? []).filter((x) => x.rule_key === r.key),
      source: "standard",
    }));
  }
  for (const o of exp.overrides ?? []) {
    if (o.status === "retired") continue;
    const unitMatch =
      scope.unitLevelKey &&
      scope.unitId &&
      o.unit_level_key === scope.unitLevelKey &&
      o.unit_id === scope.unitId;
    const themeMatch = scope.themeKey && o.unit_level_key === "themes" && o.unit_id === scope.themeKey;
    if (!unitMatch && !themeMatch && !(scope.unitId === o.unit_id && scope.unitLevelKey === o.unit_level_key)) {
      // Always include sample overrides in export for documentation; apply when scope matches OR no scope (global lint sees override map but checks use standard unless scoped).
      if (scope.unitId || scope.themeKey) continue;
    }
    if (scope.unitId || scope.themeKey) {
      const base = o.base_rule_key;
      const merged = {
        key: o.override_key,
        rubric_id: byKey.get(base)?.rubric_id ?? o.override_key,
        tier_key: byKey.get(base)?.tier_key,
        title: o.title,
        description: o.human_body,
        ensures: o.ensures,
        human_body: o.human_body,
        agent_body: o.agent_body,
        check: o.check ?? o.check_spec,
        severity: o.severity,
        status: o.status,
        owner_level_key: o.unit_level_key,
        linter_pack: byKey.get(base)?.linter_pack,
        enforcer_ref: o.override_key,
        source: "override",
        base_rule_key: base,
      };
      if (base && byKey.has(base)) byKey.set(base, merged);
      else byKey.set(o.override_key, merged);
    }
  }
  return {
    tiers: exp.tiers ?? [],
    rules: [...byKey.values()],
    meta: exp.meta ?? {},
    byKey,
    effectiveRule(key) {
      return byKey.get(key) ?? null;
    },
  };
}
