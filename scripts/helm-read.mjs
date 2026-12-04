/**
 * Read Helm for the build: one read-only psql query that returns JSON. Shared by export-riig.mjs and
 * export-gates.mjs. Returns { data } or { error } (no psql, no database URL, database down); the caller
 * then keeps its committed export.
 */
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

function databaseUrl() {
  if (process.env.RASCODE__SUPABASE_DATABASE_URL) return process.env.RASCODE__SUPABASE_DATABASE_URL;
  for (const name of [".env.local", ".env"]) {
    const file = join(repo, name);
    if (!existsSync(file)) continue;
    const m = /^RASCODE__SUPABASE_DATABASE_URL=(.*)$/m.exec(readFileSync(file, "utf8"));
    if (m) return m[1].trim().replace(/^(['"])(.*)\1$/, "$2");
  }
  return null;
}

/** Run one query that selects a single JSON value. */
export function helmJson(sql) {
  const url = databaseUrl();
  if (!url) return { error: "no RASCODE__SUPABASE_DATABASE_URL" };
  const r = spawnSync("psql", [url, "-At", "-v", "ON_ERROR_STOP=1", "-c", sql], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, PGOPTIONS: "-c default_transaction_read_only=on", PGCONNECT_TIMEOUT: "5" },
  });
  if (r.error) return { error: `psql: ${r.error.code ?? r.error.message}` };
  if (r.status !== 0) return { error: (r.stderr || "psql failed").trim().split("\n")[0] };
  return { data: JSON.parse(r.stdout) };
}

/** Write an export only when something besides exported_at changed, so a build leaves the tree clean. */
export function writeExport(out, data, writeFileSync) {
  if (existsSync(out)) {
    try {
      const old = JSON.parse(readFileSync(out, "utf8"));
      const same = JSON.stringify({ ...old, exported_at: null }) === JSON.stringify({ ...data, exported_at: null });
      if (same) return false;
    } catch {}
  }
  writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
  return true;
}
