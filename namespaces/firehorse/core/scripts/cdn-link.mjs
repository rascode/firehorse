// The CDN link in the README and the agent contract (agent/system.md): pinned to this version, with the Subresource
// Integrity hash of the exact file npm ships (dist/firehorse.min.css), so a page that copies the link loads that file
// or nothing. The agent contract's other version marks (its header, the version line and the design-system meta tag
// of the page skeleton) are stamped with the same version, so no agent file names a version that doesn't exist.
// Run after the build:
//   node scripts/cdn-link.mjs          write the link and version into README.md (and the repo root copy), agent/system.md and the plain HTML guide
//   node scripts/cdn-link.mjs --check  exit 1 when any of them names another version or hash (npm test)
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

// Each version mark: what finds it, and what it must read for this version.
const marks = () => [
  [LINK, cdnLink()],
  [/content="firehorse@[^"]+"/, `content="firehorse@${version}"`],
  [/^kind: system-index · version: \S+/m, `kind: system-index · version: ${version}`],
  [/design system \(v[^,]+, MIT\)/, `design system (v${version}, MIT)`],
  [/is in beta \(`[^`]+`\)/, `is in beta (\`${version}\`)`],
];
const stamp = (text) => marks().reduce((t, [re, want]) => t.replace(re, want), text);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = [join(root, "README.md"), join(root, "../../../README.md"), join(root, "agent/system.md"), join(root, "docs/getting-started/html.md")].filter(existsSync);
  const missing = files.filter((f) => !LINK.test(readFileSync(f, "utf8")));
  if (missing.length) { console.error(`cdn-link: ${missing.join(" and ")} has no CDN link to update`); process.exit(1); }
  const stale = files.filter((f) => { const t = readFileSync(f, "utf8"); return stamp(t) !== t; });
  if (process.argv.includes("--check")) {
    if (stale.length) { console.error(`cdn-link: ${stale.join(" and ")} names another version or hash than ${version} and this build\n  Run node scripts/cdn-link.mjs after the build.`); process.exit(1); }
    console.log("cdn-link ok (version and integrity hash match the build)");
  } else {
    for (const f of stale) writeFileSync(f, stamp(readFileSync(f, "utf8")));
    console.log(`cdn-link: ${stale.length ? `wrote ${stale.length} file(s)` : "already current"}`);
  }
}
