#!/usr/bin/env node
/** Write site/rig-rules.json from seed (offline) or print usage for Helm DB export. */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildExport } from "./linters/seed-data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = buildExport();
writeFileSync(join(root, "site/rig-rules.json"), JSON.stringify(data, null, 2) + "\n");
console.log(`export-rig: ${data.rules.length} rules → site/rig-rules.json`);
