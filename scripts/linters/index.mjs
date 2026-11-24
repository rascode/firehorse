#!/usr/bin/env node
/** Firehorse RIG l(int)ers — CLI entry. */
import { loadRigExport } from "./load-rules.mjs";
import { resolveEffectiveRigOffline } from "./facets-data.mjs";
import { rollup } from "./rollup.mjs";
import { lintTheme } from "./theme.mjs";

const args = process.argv.slice(2);
const pathArg = args.find((a) => !a.startsWith("--"));
const themeIdx = args.indexOf("--theme");
const themeKey = themeIdx >= 0 ? args[themeIdx + 1] : null;
const unitIdx = args.indexOf("--unit");
const unitRef = unitIdx >= 0 ? args[unitIdx + 1] : null;
const facetArgs = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--facet" && args[i + 1]) facetArgs.push(args[++i]);
}
const json = args.includes("--json");

if (unitRef) {
  const [unitLevelKey, unitId] = unitRef.split("/");
  if (!unitLevelKey || !unitId) {
    console.error("Usage: lint --unit <level>/<id> [--facet key]… [--json]");
    process.exit(2);
  }
  const exp = loadRigExport();
  const resolved = resolveEffectiveRigOffline(exp, {
    unitLevelKey,
    unitId,
    facets: facetArgs,
  });
  if (json) {
    console.log(JSON.stringify(resolved, null, 2));
  } else {
    console.log(`Effective RIG · ${unitLevelKey}/${unitId}`);
    console.log(`Facets (${resolved.facets.length}): ${resolved.facets.join(", ") || "—"}`);
    console.log(`Rules (${resolved.rules.length}):`);
    for (const row of resolved.rules) {
      const why = row.reasons.join("+");
      const opt = row.optional_hits?.length ? ` · opt ${row.optional_hits.join(",")}` : "";
      console.log(`  ${row.rule.rubric_id}  ${row.rule.key}  [${why}]${opt}`);
    }
  }
  process.exit(0);
}

const result = themeKey
  ? await lintTheme(themeKey)
  : await rollup({ target: pathArg, json });

process.exit(result.exitCode ?? 0);
