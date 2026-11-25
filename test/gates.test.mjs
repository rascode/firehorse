// Build gates (migration 515): scripts/check-gates.mjs passes on today's site/gates.json and pages on disk,
// and fails on a fixture with a live page that has no template, a page on disk Helm does not list and a live
// family with no semantic type.
//   node test/gates.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkGates, diskPages } from "../scripts/check-gates.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const today = JSON.parse(readFileSync(join(root, "site/gates.json"), "utf8"));
const onDisk = diskPages();
const failing = (gate, data, disk = onDisk) => checkGates(data, disk).failures.filter((f) => f.startsWith(`${gate}: `));
const allFail = (data) => ({ ...data, gates: data.gates.map((g) => ({ ...g, fails_build: true })) });
let n = 0;
const t = (name, fn) => { fn(); n++; };

t("today's export has the three gates, the catalog and the pages", () => {
  assert.deepEqual(today.gates.map((g) => g.key), ["page-template", "page-listed", "component-semantic-type"]);
  for (const key of ["settings", "segments", "composites", "components", "structures", "templates", "contact", "legal", "blog", "404"]) {
    assert.ok(today.templates.some((x) => x.key === key), `template ${key} is seeded`);
  }
  assert.ok(today.pages.length >= 25 && today.components.length > 0);
});

t("page-template: passes on today's data; fails on a live page with no template, reports a held one", () => {
  assert.deepEqual(failing("page-template", today), []);
  const fixture = { ...today, pages: [...today.pages, { path: "/fixture-live/", status: "live", template_key: null }, { path: "/fixture-held/", status: "hold", template_key: null }] };
  assert.deepEqual(failing("page-template", fixture), ["page-template: /fixture-live/ (live) has no template; set it in Helm › Firehorse › Templates"]);
  assert.ok(checkGates(fixture, onDisk).reports.get("page-template").some((l) => l.startsWith("/fixture-held/")));
  const unknown = { ...today, pages: [{ path: "/", status: "live", template_key: "nope" }] };
  assert.equal(failing("page-template", unknown, []).length, 1, "a template not in the catalog fails");
});

t("page-listed: passes on today's data; fails on a page on disk that Helm does not list", () => {
  assert.deepEqual(failing("page-listed", today), []);
  assert.deepEqual(failing("page-listed", today, [...onDisk, "/fixture-on-disk/"]), ["page-listed: /fixture-on-disk/ is on disk but not in firehorse.pages; add it in Helm"]);
});

t("component-semantic-type: passes on today's data; fails on a live family with no semantic type", () => {
  assert.deepEqual(failing("component-semantic-type", today), []);
  const typed = { ...today, components: today.components.filter((c) => c.semantic_type_key) };
  const fixture = allFail({ ...typed, components: [...typed.components, { id: "ZZZ", name: "Fixture", status: "live", layer: "component", semantic_type_key: null }, { id: "ZZY", name: "Held", status: "hold", layer: "component", semantic_type_key: null }] });
  assert.deepEqual(failing("component-semantic-type", fixture), ["component-semantic-type: ZZZ Fixture (live) has no semantic type; set it in Helm › Firehorse › Components"]);
  // A gate Helm set not to fail the build reports the same row instead.
  const off = { ...fixture, gates: fixture.gates.map((g) => (g.key === "component-semantic-type" ? { ...g, fails_build: false } : g)) };
  assert.deepEqual(failing("component-semantic-type", off), []);
  assert.ok(checkGates(off, onDisk).reports.get("component-semantic-type").some((l) => l.startsWith("ZZZ ") && l.endsWith("[live]")));
});

t("the script exits 1 with one line per problem on the fixture, 0 on today's export", () => {
  const ok = spawnSync(process.execPath, [join(root, "scripts/check-gates.mjs")], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  const dir = join(root, "test/.gates-fixture");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "gates.json");
  const fixture = allFail({ ...today, pages: [...today.pages, { path: "/fixture-live/", status: "live", template_key: null }],
    components: [...today.components.filter((c) => c.semantic_type_key), { id: "ZZZ", name: "Fixture", status: "live", layer: "component", semantic_type_key: null }] });
  writeFileSync(file, JSON.stringify(fixture));
  const bad = spawnSync(process.execPath, [join(root, "scripts/check-gates.mjs"), "--gates", file], { encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /check-gates: 2 problem\(s\)\n  page-template: \/fixture-live\/[^\n]*\n  component-semantic-type: ZZZ /);
});

console.log(`gates: ${n} tests pass`);
