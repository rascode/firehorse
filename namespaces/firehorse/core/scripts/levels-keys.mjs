// LEVEL cake: site/levels.json is the builders' snapshot of firehorse.levels.
 // Import LEVEL / KIND / LEVEL_TO_DB — never hardcode level keys or singular badges.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "site/levels.json"), "utf8"));

/** @type {Record<string, string>} key → key (LEVEL.stacks === "stacks") */
export const LEVEL = Object.fromEntries((manifest.levels ?? []).map((l) => [l.key, l.key]));

/** @type {Record<string, string>} key → singular badge (KIND.stacks === "Stack") */
export const KIND = Object.fromEntries((manifest.levels ?? []).map((l) => [l.key, l.kind ?? l.name.replace(/s$/, "")]));

/** Site level key → Index layer (LEVEL_TO_DB.stacks === "composite"). Residual aliases for directory reverse-lookup. */
export const LEVEL_TO_DB = {
  ...Object.fromEntries((manifest.levels ?? []).map((l) => [l.key, l.layer])),
  fields: "field",
  templates: "template",
};

export const levelsManifest = manifest;
export const levelsList = manifest.levels ?? [];
export const levelByKey = Object.fromEntries(levelsList.map((l) => [l.key, l]));

/** Absolute site path for a level key. */
export const levelHref = (key) => `/${key}/`;
