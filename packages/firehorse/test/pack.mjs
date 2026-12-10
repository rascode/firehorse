// Packs the Firehorse packages into one folder the way npm publish packs them, for the tests that install or
// lint the tarballs: firehorse from its staged public copy (scripts/pack-site.mjs stage()), the others from their
// folders (prepack stages their files). firehorse-react is built first, as its prepublishOnly does.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { stage } from "../scripts/pack-site.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const npm = (args, cwd) => execFileSync("npm", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
/** The add-on folders beside core, by package name. */
export const FOLDERS = { "firehorse-cli": "../firehorse-cli", "firehorse-mcp": "../firehorse-mcp", "firehorse-tokens": "../firehorse-tokens", "firehorse-js": "../firehorse-js", "firehorse-data": "../firehorse-data", "firehorse-react": "../firehorse-react" };

/**
 * Pack firehorse and the named add-ons into dir/tarballs. Returns { name: tarball path }.
 * @param {string} dir an empty working folder
 * @param {string[]} names the add-ons to pack beside firehorse
 */
export function packAll(dir, names = Object.keys(FOLDERS)) {
  const out = join(dir, "tarballs");
  mkdirSync(out, { recursive: true });
  const staged = join(dir, "firehorse");
  stage(staged);
  npm(["pack", "--pack-destination", out, "--silent"], staged);
  for (const name of names) {
    const folder = join(root, FOLDERS[name]);
    if (name === "firehorse-react") npm(["run", "build", "--silent"], folder);
    npm(["pack", "--pack-destination", out, "--silent"], folder);
  }
  return Object.fromEntries(readdirSync(out).map((f) => [f.replace(/-\d+\.\d+\.\d+.*\.tgz$/, ""), join(out, f)]));
}
