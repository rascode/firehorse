// Writes agent/short-codes.md, the code list an agent reads first, from src/js/short-codes.js.
// Run: node tools/gen-short-codes.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { CODES, UNITS } from "../src/js/short-codes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const L = [];
L.push("# Firehorse short codes (trial: Button, Chip, Masthead)", "");
L.push("> Draft of the short-code standard (protocol 0.1), tried on three families. Read this list first. Every fh- class name and every old Index ID (BTN-2.2) still works. Code: [`src/js/short-codes.js`](../src/js/short-codes.js).", "");
L.push("## How to read a code", "");
L.push("- An **ID** is `UNIT[-VERSION][-SIZE]`: `BTN-GH-L` is a large ghost button. The **class list** follows after a space, in any order: `BTN-SO-L ET PIL T1`.");
L.push("- A version or size in the class list **replaces** the ID's: `BTN-SO-L ET` is `BTN-ET-L`. An `fh-` class already on the element also beats the ID.");
L.push("- Each code means one thing everywhere. A plain name works in place of a code, in any case: `BTN-solid-large` is `BTN-SO-L`.");
L.push("- Put the code on the element as `data-code`, beside the existing classes: `<button class=\"fh-button\" data-code=\"BTN-GH-L\">`. `applyCodes(document)` adds the classes and attributes.");
L.push("- **The classes are added only when `applyCodes()` runs.** Without the script, `data-code` is only a label: nothing is expanded and the class-beats-ID rule does not happen. Write the `fh-` classes beside `data-code` when the page must not depend on the script.");
L.push("- A code in no list, or in the wrong place, is an error that lists the codes that fit (`data-code-error`). **Stop and ask. Never guess.**");
L.push("- An old code (`BTN-2.2`: letters, dash, digits, dot, digits) is not a short code. Look it up in the Index; do not interpret it.", "");
for (const [unit, u] of Object.entries(UNITS)) {
  L.push(`## ${unit} ${u.name}`, "", `ID: \`${unit}\` then the ${u.main}${u.sizeAttr ? " then the size" : ""}. The first ${u.main} is the default.`, "", "| Code | Name | Kind | Adds |", "|---|---|---|---|");
  for (const [code, use] of Object.entries(u.use)) {
    const adds = [use.class && use.class.split(" ").map((c) => `\`.${c}\``).join(" "), use.attr && `\`${use.attr[0]}${use.attr[1] === "" ? "" : `="${use.attr[1]}"`}\``].filter(Boolean).join(" ") || "nothing (the default look)";
    const place = CODES[code].kind === u.main || CODES[code].kind === "size" ? "ID or class list" : "class list";
    L.push(`| \`${code}\` | ${CODES[code].name} | ${CODES[code].kind} (${place}) | ${adds} |`);
  }
  L.push("");
}
const md = L.join("\n");
const file = join(root, "agent/short-codes.md");
if (process.argv.includes("--check")) {
  let cur = ""; try { cur = readFileSync(file, "utf8"); } catch {}
  if (cur !== md) { console.error("agent/short-codes.md is out of date: run node tools/gen-short-codes.mjs"); process.exit(1); }
} else writeFileSync(file, md);
