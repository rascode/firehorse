// Firehorse docs, live: builds the site, serves ../../apps/site/dist and rebuilds on a change.
//   node scripts/site-dev.mjs [--port 3030]   (npm run site:dev; pnpm dev runs it on 3030 in the platform)
// A change under src/ rebuilds the library first (npm run build), then the site; a change to the docs (../../apps/site/src/,
// scripts/, release.json, data/schema/) rebuilds the site only. Pro pages and Pro source (../firehorse-pro) are watched
// when Pro is beside Firehorse. Reload the page to see the result; the server answers 503 while a build runs.
//
// Lighter than publishing (Helm #241, 2026-12-01; a save used to run all of `npm run site`, about 59 s):
// - A saved ../../apps/site/src/*.css or ../../apps/site/src/*.js file, or a file under ../../apps/site/src/img/ or ../../apps/site/src/fonts/, that the build already copied
//   into ../../apps/site/dist is copied again on its own: no page rebuild. The server sends no-cache, so a reload shows it.
// - Anything else runs DEV_SITE: the generators the pages are built from, site.mjs (which also writes The Stable and
//   the 404 page), the email previews and the npm tarball (pages link to it), about 31 s. It skips what only
//   publishing and CI need: the levels and unit-page checks, schema --write, the link report, and the second run of
//   stable.mjs and not-found.mjs. Run `npm run site` for the full publish build.
import http from "node:http";
import { copyFileSync, createReadStream, existsSync, statSync, watch } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, extname, join, normalize, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { holdLock, lockHolder, releaseLock } from "./build-lock.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "../../apps/site/dist");
const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const port = Number(arg("port", process.env.PORT ?? 3030));
const pro = join(root, "..", "pro");

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml; charset=utf-8", ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".pdf": "application/pdf", ".tgz": "application/gzip" };

// —— build ——————————————————————————————————————————————————————————————————
let building = false;
let lastEnd = 0;
let pending = null; // "lib" (library + site) or "site"
const sh = (command) => new Promise((done) => spawn(command, { cwd: root, shell: true, stdio: "inherit" }).on("close", (code) => done(code ?? 1)));
// The dev build: `npm run site` without the publish-only steps (see the note at the top). site.mjs wipes site/dist,
// so the email previews and the tarball run after it.
const DEV_SITE = [
  "node scripts/gen-horse.mjs", "node scripts/gen-index.mjs", "node scripts/agent-docs.mjs", "node scripts/patterns-docs.mjs",
  "node scripts/templates.mjs", "node scripts/site.mjs", "node scripts/email-previews.mjs", "node scripts/pack-site.mjs",
].join(" && ");
/** ../../apps/site/src/x.css → ../../apps/site/dist/x.css when the build copies it there unchanged (site.mjs: top-level ../../apps/site/src/*.css and *.js,
 * ../../apps/site/src/img/**, ../../apps/site/src/fonts/**). Anything else, or a file the build hasn't placed yet, returns null: rebuild. */
const assetTarget = (rel) => {
  if (!/^\.\.\/\.\.\/apps\/site\/src\/([^/]+\.(css|js)|(img|fonts)\/.+)$/.test(rel)) return null;
  const target = join(out, rel.slice("../../apps/site/src/".length));
  return existsSync(join(root, rel)) && existsSync(target) ? target : null;
};
let waiting = null; // a retry timer while another build (npm test) holds the build lock
async function build(kind, why) {
  if (building || waiting) { pending = pending === "lib" || kind === "lib" ? "lib" : "site"; return; }
  // One build at a time (scripts/build-lock.mjs): while npm test builds, wait and build once it is done.
  const other = lockHolder();
  if (other) {
    pending = pending === "lib" || kind === "lib" ? "lib" : "site";
    console.log(`[site-dev] waiting: ${other.by} (pid ${other.pid}) is building`);
    const retry = () => { if (lockHolder()) { waiting = setTimeout(retry, 1000); return; } waiting = null; const next = pending; pending = null; build(next, why); };
    waiting = setTimeout(retry, 1000);
    return;
  }
  building = true;
  holdLock("site-dev");
  const started = Date.now();
  console.log(`\n[site-dev] ${kind === "lib" ? "library + site" : "site"} build (${why})`);
  const code = (kind === "lib" && (await sh("npm run build"))) || (await sh(DEV_SITE));
  console.log(code ? `[site-dev] build failed (exit ${code}); serving what is there` : `[site-dev] built in ${((Date.now() - started) / 1000).toFixed(1)} s · http://127.0.0.1:${port}`);
  building = false;
  releaseLock();
  lastEnd = Date.now();
  if (pending) { const next = pending; pending = null; build(next, "queued change"); }
}

// —— watch ——————————————————————————————————————————————————————————————————
const watched = [
  [join(root, "src"), "lib"], [join(pro, "src"), "lib"],
  [join(root, "../../apps/site/src"), "site"], [join(root, "scripts"), "site"], [join(root, "data/schema"), "site"], [join(root, "agent"), "site"], [join(root, "data/release.json"), "site"], [join(pro, "../../apps/site/src"), "site"],
].filter(([p]) => existsSync(p));
let timer;
let queued = null;
for (const [path, kind] of watched) {
  const isDir = statSync(path).isDirectory();
  // On macOS, fs.watch on a single file (release.json) also fires for writes to other files in its folder
  // (the build writes index-ledger.json there), often after the grace window below. That restarted the build
  // every ~20 s forever. For file watches, rebuild only when the file's own mtime changed.
  let fileMtime = isDir ? 0 : statSync(path).mtimeMs;
  watch(path, { recursive: isDir }, (_e, file) => {
    if (!isDir) {
      const now = existsSync(path) ? statSync(path).mtimeMs : 0;
      if (now === fileMtime) return;
      fileMtime = now;
    }
    const rel = relative(root, isDir ? join(path, file ?? "") : path);
    // The build itself writes into watched folders (agent/*.md, generated pages, themes): ignore what happens
    // while it runs and just after, or every build would start the next one.
    if (building || Date.now() - lastEnd < 1500 || rel.startsWith("../../apps/site/dist") || rel.includes("node_modules")) return;
    const target = kind === "site" ? assetTarget(rel) : null;
    if (target) {
      try { copyFileSync(join(root, rel), target); console.log(`[site-dev] ${rel} copied, no rebuild · reload to see it`); return; }
      catch { /* fall through to a rebuild */ }
    }
    queued = queued === "lib" || kind === "lib" ? "lib" : "site";
    clearTimeout(timer);
    timer = setTimeout(() => { const k = queued; queued = null; build(k, rel); }, 300);
  });
}

// —— serve ——————————————————————————————————————————————————————————————————
const resolveFile = (urlPath) => {
  const clean = normalize(decodeURIComponent(urlPath.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  let file = join(out, clean);
  if (!file.startsWith(out)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  else if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`;
  return existsSync(file) ? file : null;
};
http.createServer((req, res) => {
  if (building && !existsSync(join(out, "index.html"))) return res.writeHead(503, { "content-type": "text/plain", "retry-after": "5" }).end("Firehorse docs are building; reload in a moment.");
  const send = (f, status) => { res.writeHead(status, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "cache-control": "no-cache" }); createReadStream(f).pipe(res); };
  const file = resolveFile(req.url ?? "/");
  if (file) return send(file, 200);
  const nf = join(out, "404.html");
  if (existsSync(nf)) return send(nf, 404);
  res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
}).listen(port, "127.0.0.1", () => console.log(`[site-dev] Firehorse docs on http://127.0.0.1:${port} · watching ${watched.map(([p]) => relative(root, p)).join(", ")}`));

build(existsSync(join(root, "dist/firehorse.css")) ? "site" : "lib", "start");
