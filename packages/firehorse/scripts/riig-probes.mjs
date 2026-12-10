/**
 * Firehorse's answers for the RIIG check kinds the app supplies (portability "caller" in @rascode/riig): each probe
 * wraps a checker Firehorse already runs, unchanged, and turns what it reports into findings for one rule.
 *
 *   import { firehorseProbes } from "./riig-probes.mjs";
 *   const { findings, unchecked } = await riig.check(subject, { probes: firehorseProbes() });
 *
 *   external_verify       scripts/verify.mjs (WCAG contrast of every text and non-text colour pair, both schemes)
 *   file_exists           the linters' file_exists check (scripts/linters/checks.mjs)
 *   value_facet_render    the linters' value_facet_render check: the value renderer draws each type in each context
 *   build_gate            scripts/check-gates.mjs: a named gate's failures, and its live reports when it only reports
 *   facet_coverage        scripts/check-gates.mjs facet-coverage: units with no effective facet, facet rows naming no unit
 *   layout_probe          scripts/riig-layout-probe.mjs: gaps, line length, reflow and controls that open, measured in a
 *                         browser on every family's specimen with dist/firehorse.css
 *   composition_adjacent  scripts/gen-index.mjs --check must finish; then every composition it emits (dist/full/index.json)
 *                         must hold only the level directly below (data/schema/composition.json gives each unit's level)
 *
 * decompose_level needs the decomposer in @rascode/server, so Helm supplies that probe. A probe never passes a rule it
 * could not run: a checker that does not finish is itself a finding.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkGates, diskPages } from "./check-gates.mjs";
import { layerOf, readComposition } from "./composition.mjs";
import { runCheck } from "./linters/checks.mjs";
import { buildCssContext } from "./linters/css-context.mjs";
import { loadRiigExport } from "./linters/load-rules.mjs";
import { measureLayout } from "./riig-layout-probe.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Firehorse's values for the design-system placeholders RIIG rules name ({class_prefix} and the rest). */
export const FIREHORSE_BINDINGS = Object.freeze({
  class_prefix: "fh-",
  token_prefix: "--fh-",
  attribute_prefix: "data-fh",
  event_prefix: "fh:",
  primitive_palette: "gray|ember|sky",
});

/** The design-system levels in order, as composition layers name them; a field is a segment. */
const LEVEL = { setting: 0, segment: 1, field: 1, composite: 2, component: 3, structure: 4, template: 5 };

/** Minimum ratio per aspect, as scripts/verify.mjs sets them (4.5 for text, 3 for focus and other non-text chrome). */
const CONTRAST_MIN = { text_contrast: "4.5", nontext_contrast: "3" };

/** Run a Firehorse script once per probe set; output is kept for every rule that reads it. */
function once(fn) {
  let hit;
  return () => (hit ??= fn());
}

function runScript(root, args) {
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status ?? 1, lines: `${r.stdout ?? ""}\n${r.stderr ?? ""}`.split("\n").map((l) => l.trim()).filter(Boolean) };
}

/** Rule settings as Firehorse's own linters read them: the rule with its check filled. */
const asLinterRule = (rule, settings, test) => ({ ...rule, check: { kind: test.kind, ...settings } });
const fromLinter = (f) => ({ location: f.path, message: f.detail });

const LEVEL_KEY = { setting: "settings", segment: "segments", field: "segments", composite: "composites", component: "components", structure: "structures", template: "templates" };

/**
 * Firehorse's units as @rascode/riig reads them (subject.units), from the Helm export data/gates.json: each family
 * with its level, its facets and the states it draws (coverage "present").
 * @param {{ root?: string }} [options]
 */
export function firehorseUnits(options = {}) {
  const gates = JSON.parse(readFileSync(join(options.root ?? ROOT, "data/gates.json"), "utf8"));
  return (gates.components ?? []).filter((c) => LEVEL_KEY[c.layer]).map((c) => ({
    id: c.id,
    level_key: LEVEL_KEY[c.layer],
    facets: c.facets ?? [],
    own_facets: c.facets ?? [],
    states: (c.states ?? []).filter((s) => s.coverage === "present").map((s) => s.key),
  }));
}

/** @param {{ root?: string }} [options] Firehorse core's folder (defaults to this package). */
export function firehorseProbes(options = {}) {
  const root = options.root ?? ROOT;
  const verify = once(() => runScript(root, ["scripts/verify.mjs"]));
  const index = once(() => runScript(root, ["scripts/gen-index.mjs", "--check"]));
  const gatesFile = once(() => JSON.parse(readFileSync(join(root, "data/gates.json"), "utf8")));
  const pages = once(() => diskPages(root));
  const linterCtx = once(() => ({
    ...buildCssContext(join(root, "src"), join(root, "src")),
    packageRoot: root,
    semanticTypeFacets: loadRiigExport().semantic_type_facets ?? {},
  }));

  /** One gate's lines, with the exempt facets the rule sets in place of the export's. */
  const gateLines = (gate, settings) => {
    const gates = gatesFile();
    const run = checkGates({ ...gates, ...(settings.exempt_facets ? { semantic_exempt_facets: settings.exempt_facets } : {}) }, pages());
    const failed = run.failures.filter((l) => l.startsWith(`${gate}: `)).map((l) => l.slice(gate.length + 2));
    return { known: (gates.gates ?? []).some((g) => g.key === gate), failed, reported: run.reports.get(gate) ?? [] };
  };

  /** Every family's specimen, and Firehorse's built CSS, for the browser probes. */
  const specimens = once(() => ({
    pages: (JSON.parse(readFileSync(join(root, "dist/full/index.json"), "utf8")).families ?? []).filter((f) => f.markup?.trim()).map((f) => ({ path: `specimens/${f.id}`, html: f.markup })),
    css: ["dist/firehorse.css", "dist/icons.css"].map((f) => readFileSync(join(root, f), "utf8")).join("\n"),
  }));

  return {
    external_verify(rule, settings) {
      const aspect = String(settings.aspect ?? "");
      const min = CONTRAST_MIN[aspect];
      if (!min) return [{ location: "(firehorse)", message: `Firehorse has no verifier for the aspect "${aspect}"` }];
      const { lines } = verify();
      if (!lines.some((l) => l.startsWith("✓ verify") || l.startsWith("✗ verify"))) {
        return [{ location: "scripts/verify.mjs", message: `the contrast check did not finish: ${lines.at(-1) ?? "no output"}` }];
      }
      return lines
        .filter((l) => (l.startsWith("✗") && l.endsWith(`(< ${min})`)) || (l.startsWith("?") && l.includes("could not resolve")))
        .map((l) => ({ location: "src/tokens", message: l.replace(/^[✗?]\s*/, "").replace(/\s+/g, " ") }));
    },

    async layout_probe(rule, settings) {
      const aspect = String(settings.aspect ?? "");
      if (!["gap_within_inset", "measure", "reflow", "pointer_anchor"].includes(aspect)) return [{ location: "(firehorse)", message: `Firehorse has no layout probe for the aspect "${aspect}"` }];
      const result = await measureLayout({ ...specimens(), aspects: [{ aspect, settings }] });
      return result[aspect];
    },

    file_exists(rule, settings, test) {
      return runCheck(asLinterRule(rule, settings, test), { packageRoot: root }).map(fromLinter);
    },

    value_facet_render(rule, settings, test) {
      return runCheck(asLinterRule(rule, settings, test), linterCtx()).map(fromLinter);
    },

    build_gate(rule, settings) {
      const gate = String(settings.gate ?? "");
      const { known, failed, reported } = gateLines(gate, settings);
      if (!known) return [{ location: "data/gates.json", message: `Firehorse has no build gate named "${gate}"` }];
      // The gate passes when it fails nothing, and, for a gate Helm set only to report, when it reports nothing live.
      const live = reported.filter((l) => l.endsWith("[live]")).map((l) => l.replace(/\s*\[live\]$/, ""));
      return [...failed, ...live].map((message) => ({ location: `gate ${gate}`, message }));
    },

    facet_coverage(rule, settings) {
      const { failed, reported } = gateLines("facet-coverage", settings);
      return [...failed, ...reported].map((message) => ({ location: "gate facet-coverage", message }));
    },

    /*
     * Adjacent-only, as rule 6.1 is written (Rascode, Wed, Dec 9, 2026: strict): every unit holds only units of the
     * level directly below it. Composition rule M5 (a child above its parent) is part of it; the probe also reports a
     * child at the same level or two or more levels down. A field is a segment. Each parent and child pair is one finding.
     */
    composition_adjacent() {
      const { lines } = index();
      const done = lines.some((l) => l.startsWith("✓ composition") || l.startsWith("composition lint:"));
      if (!done) return [{ location: "scripts/gen-index.mjs", message: `the composition check did not finish: ${lines.at(-1) ?? "no output"}` }];
      const comp = readComposition(root, []);
      const families = JSON.parse(readFileSync(join(root, "dist/full/index.json"), "utf8")).families ?? [];
      const seen = new Set();
      const out = [];
      for (const f of families) for (const e of f.compositions ?? []) {
        const [p, c] = [layerOf(comp, e.parent), layerOf(comp, e.child)];
        const gap = LEVEL[p] - LEVEL[c];
        if (gap === 1 || LEVEL[p] == null || LEVEL[c] == null || seen.has(`${e.parent}>${e.child}`)) continue;
        seen.add(`${e.parent}>${e.child}`);
        const what = gap <= 0 ? (gap === 0 ? "the same level" : "a higher level") : `${gap} levels down`;
        out.push({ location: `${e.parent} > ${e.child}`, message: `a ${p} holds a ${c} (${what}); it may hold only the level directly below` });
      }
      return out;
    },
  };
}
