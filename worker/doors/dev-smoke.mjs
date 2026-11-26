#!/usr/bin/env node
/** One-shot local check: start wrangler dev, run smoke.mjs, exit non-zero on failure. */
import { spawn } from "node:child_process";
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

const port = process.env.DOORS_DEV_PORT || "18787";
const base = `http://127.0.0.1:${port}`;
const wrangler = spawn(
  "pnpm",
  ["dlx", "wrangler@4", "dev", "--port", port, "--ip", "127.0.0.1"],
  {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, DOORS_CORE_STUB: "true" },
  },
);

const ready = new Promise((resolve, reject) => {
  const deadline = Date.now() + 120_000;
  const onData = (chunk) => {
    const s = String(chunk);
    if (/Ready on|listening on|http:\/\/127/.test(s)) resolve();
  };
  wrangler.stdout?.on("data", onData);
  wrangler.stderr?.on("data", onData);
  const tick = () => {
    if (Date.now() > deadline) reject(new Error("wrangler dev timed out"));
    else setTimeout(tick, 500);
  };
  tick();
});

try {
  await ready;
  await new Promise((r) => setTimeout(r, 1500));
  const smoke = spawn(process.execPath, ["worker/doors/smoke.mjs", base, "worker/doors/manifest.sample.json"], {
    cwd: root,
    stdio: "inherit",
  });
  const code = await new Promise((r) => smoke.on("close", r));
  const lead = await fetch(`${base}/api/lead`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "t", email: "t@example.com", message: "m" }),
  });
  if (lead.status === 404) {
    console.error("/api/lead must not fall through to static assets");
    wrangler.kill("SIGTERM");
    process.exit(1);
  }
  wrangler.kill("SIGTERM");
  process.exit(code ?? 1);
} catch (e) {
  wrangler.kill("SIGTERM");
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}