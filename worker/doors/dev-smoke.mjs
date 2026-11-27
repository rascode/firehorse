#!/usr/bin/env node
// The local check of both doors: start `wrangler dev`, run the doors check and smoke.mjs against it, check that
// /api/lead still answers, stop. Exit non-zero on any failure.
// Core operations need the core doors running in node: DOORS_CORE_DEV_URL names them, passed to wrangler dev as a
// --var. namespaces/rascode/api/gateway/scripts/doors-local.ts sets it and DOORS_SMOKE_API_KEY, then runs this.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const dist = join(root, "site/dist");
if (!existsSync(dist)) {
  mkdirSync(dist, { recursive: true });
  writeFileSync(join(dist, "index.html"), "<!doctype html><title>firehorse</title>");
  writeFileSync(join(dist, "404.html"), "<!doctype html><title>404</title>");
}
const manifest = process.argv[2] || "worker/doors/manifest.json";
if (spawnSync(process.execPath, ["worker/doors/check.mjs", manifest], { cwd: root, stdio: "inherit" }).status !== 0) process.exit(1);

const port = process.env.DOORS_DEV_PORT || "18787";
const base = `http://127.0.0.1:${port}`;
const vars = process.env.DOORS_CORE_DEV_URL ? ["--var", `DOORS_CORE_DEV_URL:${process.env.DOORS_CORE_DEV_URL}`] : [];
const wrangler = spawn("pnpm", ["dlx", "wrangler@4", "dev", "--port", port, "--ip", "127.0.0.1", ...vars], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
let log = "";

const ready = new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(`wrangler dev timed out:\n${log.slice(-2000)}`)), 120_000);
  const onData = (chunk) => {
    log += String(chunk);
    if (/Ready on/.test(log)) {
      clearTimeout(timer);
      resolve();
    }
  };
  wrangler.stdout?.on("data", onData);
  wrangler.stderr?.on("data", onData);
  wrangler.on("exit", (code) => reject(new Error(`wrangler dev exited (${code}):\n${log.slice(-2000)}`)));
});

let code = 1;
try {
  await ready;
  const smoke = spawn(process.execPath, ["worker/doors/smoke.mjs", base, manifest], { cwd: root, stdio: "inherit" });
  code = await new Promise((r) => smoke.on("close", r));
  const lead = await fetch(`${base}/api/lead`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}) });
  if (lead.status !== 422) {
    console.error(`/api/lead answered ${lead.status}, expected 422 for an empty lead`);
    code = 1;
  } else console.log("ok   /api/lead still answers (422 for an empty lead)");
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  code = 1;
} finally {
  wrangler.kill("SIGTERM");
}
if (code !== 0 && /error/i.test(log)) console.error(log.split("\n").filter((l) => /error/i.test(l)).slice(-20).join("\n"));
process.exit(code ?? 1);
