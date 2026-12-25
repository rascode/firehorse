// Writes agent/codes.md: one table per unit, from spec/codes.json. Run: node tools/gen-codes.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { unitTables } from "../src/js/codes.js";
mkdirSync(new URL("../agent/", import.meta.url), { recursive: true });
writeFileSync(new URL("../agent/codes.md", import.meta.url), `# Firehorse short codes\n\nWrite \`data-code="BTN-SF-L PL"\`. ID = UNIT[-VERSION][-SIZE]; shape, tone and option codes follow after a space. Codes ignore case; plain names work too.\n\n${unitTables()}`);
