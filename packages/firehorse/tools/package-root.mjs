// The firehorse package folder, where the data the commands read lives (dist/, src/, agent/, data/schema/, ../../apps/site/src/ and
// tools/check/rules.json). Run from this repo, that is this folder's parent. firehorse-cli and firehorse-mcp ship copies of
// the command code and no data, so from one of them it is the firehorse package they depend on.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = join(dirname(fileURLToPath(import.meta.url)), "..");
const own = JSON.parse(readFileSync(join(here, "package.json"), "utf8")).name;

/** True when this code runs from the firehorse repo itself, not from firehorse-cli or firehorse-mcp. */
export const inFirehorse = own === "firehorse";

export const root = inFirehorse ? here : dirname(createRequire(join(here, "package.json")).resolve("firehorse/package.json"));

/** Import a module from the firehorse package folder (dist/tokens.js, src/js/values.js). */
export const importFromRoot = (rel) => import(pathToFileURL(join(root, rel)).href);
