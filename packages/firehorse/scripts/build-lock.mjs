// One Firehorse build at a time: the docs server (site-dev.mjs) and `npm test` both rebuild dist/ and site/dist, and
// when they overlap one deletes files the other is copying (dist/themes/*.css, Wed, Dec 9, 2026). Each side holds
// this lock while it builds and waits while the other holds it.
//   node scripts/build-lock.mjs hold [by] wait for the lock, then hold it for the shell that ran this (npm test's chain,
//                                         or deploy:site across the site build and upload); by names the holder
//   node scripts/build-lock.mjs release   let it go
// The lock names a process; once that process ends the lock is free, so a failed or stopped run never leaves it stuck.
// It lives in the system temp folder (one per checkout), outside every folder the docs server watches.
import { createHash } from "node:crypto";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const LOCK = join(tmpdir(), `firehorse-build-${createHash("sha1").update(root).digest("hex").slice(0, 12)}.lock`);

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };

/** Who holds the lock ({ pid, by, at }), or null when it is free or held by `self`. */
export function lockHolder(self = process.pid) {
  let h;
  try { h = JSON.parse(readFileSync(LOCK, "utf8")); } catch { return null; }
  return h && h.pid !== self && alive(h.pid) ? h : null;
}

/** Hold the lock for `pid` (default this process). Call lockHolder first; this does not wait. */
export function holdLock(by, pid = process.pid) {
  writeFileSync(LOCK, JSON.stringify({ pid, by, at: new Date().toISOString() }));
}

/** Let the lock go if `pid` holds it. */
export function releaseLock(pid = process.pid) {
  try { if (JSON.parse(readFileSync(LOCK, "utf8")).pid === pid) rmSync(LOCK); } catch { /* free already */ }
}

/** Wait (synchronously) until no other process holds the lock; true when it had to wait. */
export function waitForLock(self = process.pid, { every = 1000, quiet = false } = {}) {
  let waited = false;
  for (let h = lockHolder(self); h; h = lockHolder(self)) {
    if (!waited && !quiet) console.log(`[build-lock] waiting: ${h.by} (pid ${h.pid}) is building`);
    waited = true;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, every);
  }
  return waited;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // npm runs the test script as `sh -c "a && b && ..."`: that shell lives for the whole chain, so it holds the lock.
  const owner = process.ppid;
  const cmd = process.argv[2];
  if (cmd === "hold") { waitForLock(owner); holdLock(process.argv[3] || "npm test", owner); }
  else if (cmd === "release") releaseLock(owner);
  else { console.error("usage: node scripts/build-lock.mjs hold|release"); process.exit(2); }
}
