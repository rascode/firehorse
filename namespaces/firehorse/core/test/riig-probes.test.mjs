// Firehorse's RIIG probes (scripts/riig-probes.mjs) never pass a rule they could not run, and report what they find.
// Run: node test/riig-probes.test.mjs   (part of npm test)
import { measureLayout } from "../scripts/riig-layout-probe.mjs";
import { firehorseProbes } from "../scripts/riig-probes.mjs";

const fails = [];
const expect = (ok, msg) => { if (!ok) fails.push(msg); };
const probes = firehorseProbes();
const rule = (kind, rubric_id = "0.0") => ({ key: `riig.test.${kind}`, rubric_id, ensures: "", severity: "warn", standards: [], checks: [{ slug: "t", kind, settings: {} }] });

for (const kind of ["external_verify", "file_exists", "build_gate", "facet_coverage", "composition_adjacent", "value_facet_render"]) {
  expect(typeof probes[kind] === "function", `no probe for ${kind}`);
}
expect(probes.external_verify(rule("external_verify"), { aspect: "glare" }, { slug: "t", kind: "external_verify", settings: {} }).some((f) => f.message.includes("no verifier")), "an unknown contrast aspect passes");
expect(probes.external_verify(rule("external_verify"), { aspect: "text_contrast" }, { slug: "t", kind: "external_verify", settings: {} }).length === 0, "text contrast fails on Firehorse's own tokens");
expect(probes.build_gate(rule("build_gate"), { gate: "no-such-gate" }, { slug: "t", kind: "build_gate", settings: {} }).some((f) => f.message.includes("no build gate")), "an unknown build gate passes");
expect(probes.file_exists(rule("file_exists"), { paths: ["dist/no-such-file.json"] }, { slug: "t", kind: "file_exists", settings: {} }).length === 1, "a missing file passes");
expect(probes.file_exists(rule("file_exists"), { paths: ["dist/tokens.json"] }, { slug: "t", kind: "file_exists", settings: {} }).length === 0, "dist/tokens.json is reported missing");
const strict = probes.build_gate(rule("build_gate"), { gate: "component-semantic-type", exempt_facets: [] }, { slug: "t", kind: "build_gate", settings: {} });
const usual = probes.build_gate(rule("build_gate"), { gate: "component-semantic-type", exempt_facets: ["segments.kind.layout"] }, { slug: "t", kind: "build_gate", settings: {} });
expect(strict.length >= usual.length, "removing the layout exemption reports fewer components");

// The browser probes (layout_probe): each aspect catches a planted break and passes a clean case.
const css = ".box{display:flex;flex-direction:column}.wide{inline-size:1200px}.clip{overflow:hidden;block-size:1em;inline-size:60px}";
const planted = [
  ["gap_within_inset", '<div class="box" style="gap:24px;padding:8px"><span>a</span><span>b</span></div>', '<div class="box" style="gap:8px;padding:16px"><span>a</span><span>b</span></div>'],
  ["measure", `<p style="inline-size:1400px">${"word ".repeat(80)}</p>`, `<p style="inline-size:30em">${"word ".repeat(80)}</p>`],
  ["reflow", '<div class="wide">too wide</div>', "<p>fits</p>"],
  ["pointer_anchor", '<details style="display:flex;flex-direction:column-reverse"><summary>open</summary><p style="block-size:200px">body</p></details>', "<details><summary>open</summary><p>body</p></details>"],
];
for (const [aspect, bad, good] of planted) {
  const r = await measureLayout({ css, pages: [{ path: "bad", html: bad }, { path: "good", html: good }], aspects: [{ aspect }] });
  expect(r[aspect].some((f) => f.location === "bad"), `layout_probe ${aspect} misses a planted break`);
  expect(!r[aspect].some((f) => f.location === "good"), `layout_probe ${aspect} flags a clean case`);
}
expect((await probes.layout_probe(rule("layout_probe"), { aspect: "wobble" })).some((f) => f.message.includes("no layout probe")), "an unknown layout aspect passes");

if (fails.length) {
  console.error(`✗ riig probes:\n  ${fails.join("\n  ")}`);
  process.exit(1);
}
console.log("✓ riig probes: unknown aspects, gates and missing files are findings; Firehorse's own contrast and files pass; layout probes catch planted breaks");
