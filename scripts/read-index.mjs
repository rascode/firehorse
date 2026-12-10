// The Index the specimens read, in a file of its own so the shipped checker (scripts/conformance.mjs) reads it
// without importing the site builder behind scripts/specimen.mjs.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** The Index the specimens read: every family with status and tier (gen-index.mjs); null before a full build. */
export const readIndex = () => {
  const file = join(root, "dist/full/index.json");
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, "utf8"));
};
