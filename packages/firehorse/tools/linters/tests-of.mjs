// A rule's tests, in a file of its own so the shipped checker (tools/check/check.mjs) reads them without importing
// the RIIG seed behind tools/linters/load-rules.mjs.

/** A rule's tests as linter checks ({ kind, ...settings }), from the export's checks list. */
export function testsOf(r) {
  const list = Array.isArray(r.checks) && r.checks.length ? r.checks : [{ kind: "registry_only", settings: {} }];
  return list.map((t) => ({ kind: t.kind, ...(t.settings ?? {}) }));
}
