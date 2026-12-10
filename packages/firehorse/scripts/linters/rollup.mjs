import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCssContext } from "./css-context.mjs";
import { runCheck } from "./checks.mjs";
import { loadRiigExport, resolveEffective } from "./load-rules.mjs";
import { createReporter } from "./ui.mjs";
import * as p01 from "./packs/01-foundations.mjs";
import * as p02 from "./packs/02-expression.mjs";
import * as p03 from "./packs/03-edges.mjs";
import * as p04 from "./packs/04-motion.mjs";
import * as p05 from "./packs/05-interaction.mjs";
import * as p06 from "./packs/06-stewardship.mjs";

const PACKS = [p01, p02, p03, p04, p05, p06];
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * Bottom-up RIIG roll-up.
 * @param {{ target?: string, themeKey?: string, unitLevelKey?: string, unitId?: string, json?: boolean }} opts
 */
export async function rollup(opts = {}) {
  const coreDir = join(root, "src");
  // Path args resolve from cwd so Pro can run `node ../firehorse/scripts/lint.mjs ./src`.
  const targetDir = opts.target
    ? isAbsolute(opts.target)
      ? opts.target
      : resolve(process.cwd(), opts.target)
    : coreDir;
  const exp = loadRiigExport();
  const effective = resolveEffective(exp, {
    unitLevelKey: opts.unitLevelKey,
    unitId: opts.unitId,
    themeKey: opts.themeKey,
  });
  const css = buildCssContext(targetDir, coreDir);
  const flags = {
    looseSpacing: process.argv.includes("--loose-spacing"),
    strictSize: process.argv.includes("--strict-size"),
    spacing: process.argv.includes("--spacing"),
    listSpacing: process.argv.includes("--spacing"),
  };

  const ctx = {
    ...css,
    packageRoot: root,
    meta: exp.meta ?? {},
    flags,
    effective,
    // Value facets per semantic type, for rules on value facets (check kind value_facet_render).
    semanticTypeFacets: exp.semantic_type_facets ?? {},
    runTier(tierKey) {
      const rules = effective.rules.filter((r) => r.tier_key === tierKey && r.status === "active");
      const findings = [];
      for (const rule of rules) findings.push(...runCheck(rule, ctx));
      // --loose-spacing: trees still migrating (e.g. Firehorse Pro) keep exit 0 on ramp/tier debt
      if (flags.looseSpacing) {
        const soft = new Set([
          "riig.foundations.no_odd_spacing_steps",
          "riig.foundations.container_tiers",
          "riig.foundations.spacing_tokens_only",
        ]);
        for (const f of findings) {
          if (soft.has(f.key) && f.severity === "error") f.severity = "warn";
        }
      }
      return findings;
    },
  };

  const packageLabel = opts.target ? opts.target : "firehorse/core";
  const reporter = createReporter({
    packageLabel,
    label: `${css.fileCount} files, ${css.propCount} custom properties`,
  });

  if (opts.json) {
    const all = [];
    const results = [];
    for (const mod of PACKS) {
      const findings = mod.run(ctx);
      results.push({ pack: mod.pack, findings });
      all.push(...findings);
    }
    const payload = {
      source: exp._source,
      package: packageLabel,
      results: results.map((r) => ({
        id: r.pack.id,
        key: r.pack.key,
        errors: r.findings.filter((f) => f.severity === "error").length,
        warns: r.findings.filter((f) => f.severity === "warn").length,
        findings: r.findings,
      })),
      errors: all.filter((f) => f.severity === "error"),
      warns: all.filter((f) => f.severity === "warn"),
    };
    console.log(JSON.stringify(payload, null, 2));
    return { exitCode: payload.errors.length ? 1 : 0, ...payload };
  }

  reporter.header();
  for (const mod of PACKS) {
    const tier = (exp.tiers ?? []).find((t) => t.key === mod.pack.key);
    const pack = { ...mod.pack, ensurer: tier?.ensurer ?? mod.pack.key };
    reporter.tierStart(pack);
    const findings = mod.run(ctx);
    reporter.tierDone(pack, findings);
  }
  const { errors } = reporter.finish();
  return { exitCode: errors.length ? 1 : 0, errors };
}
