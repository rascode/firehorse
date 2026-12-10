// The README's CDN link: pinned to this version, with the Subresource Integrity hash of the exact file npm ships
// (dist/firehorse.min.css), so a page that copies the link loads that file or nothing.
// Run after the build:
//   node scripts/cdn-link.mjs          write the link into README.md (and the repo root copy)
//   node scripts/cdn-link.mjs --check  exit 1 when the link names another version or hash (npm test)
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

/** The <link> tag for this version and build. */
export const cdnLink = () => {
  const css = readFileSync(join(root, "dist/firehorse.min.css"));
  const integrity = `sha384-${createHash("sha384").update(css).digest("base64")}`;
  return `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/firehorse@${version}/dist/firehorse.min.css" integrity="${integrity}" crossorigin="anonymous">`;
};
const LINK = /<link rel="stylesheet" href="https:\/\/cdn\.jsdelivr\.net\/npm\/firehorse@[^"]+\/dist\/firehorse\.min\.css"[^>]*>/;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const want = cdnLink();
  const files = [join(root, "README.md"), join(root, "../../../README.md")].filter(existsSync);
  const stale = files.filter((f) => readFileSync(f, "utf8").match(LINK)?.[0] !== want);
  if (process.argv.includes("--check")) {
    if (stale.length) { console.error(`cdn-link: the CDN link in ${stale.join(" and ")} is not ${want}\n  Run node scripts/cdn-link.mjs after the build.`); process.exit(1); }
    console.log("cdn-link ok (version and integrity hash match the build)");
  } else {
    for (const f of stale) {
      const md = readFileSync(f, "utf8");
      if (!LINK.test(md)) { console.error(`cdn-link: ${f} has no CDN link to update`); process.exit(1); }
      writeFileSync(f, md.replace(LINK, want));
    }
    console.log(`cdn-link: ${stale.length ? `wrote ${stale.length} file(s)` : "already current"}`);
  }
}
