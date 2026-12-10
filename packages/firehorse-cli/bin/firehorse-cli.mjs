#!/usr/bin/env node
// firehorse-cli <command> [arguments]: runs one Firehorse command, so `npx firehorse-cli check draft.html` works without
// installing anything first. Each command is also installed under its own name (firehorse-check, firehorse-audit, …).
// With no command, or --help, it lists the commands.
import { readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(here, "package.json"), "utf8"));
const commands = Object.fromEntries(Object.entries(pkg.bin).filter(([name]) => name !== pkg.name).map(([name, file]) => [name.replace(/^firehorse-/, ""), file]));
const USES = {
  check: "Check markup or CSS against the RIIG rules before you commit",
  audit: "List the parts of a page or site that use Firehorse, the parts that don't, and the fixes",
  match: "Find the components that can show a semantic type",
  theme: "Build a theme from one JSON file and reject any color that fails contrast",
  export: "Export every canvas on a page as a PNG (needs Playwright)",
  schema: "Write and validate Schema.org structured data",
};

const [cmd, ...args] = process.argv.slice(2);
if (!cmd || cmd === "--help" || cmd === "-h") {
  console.log(`${pkg.name} ${pkg.version}\n\nUsage: firehorse-cli <command> [arguments]\n\nCommands:`);
  for (const name of Object.keys(commands)) console.log(`  ${name.padEnd(8)}${USES[name] ?? ""}`);
  console.log("\nEach command also runs under its own name, for example: firehorse-check draft.html");
  process.exit(cmd ? 0 : 2);
}
if (cmd === "--version" || cmd === "-v") { console.log(pkg.version); process.exit(0); }
const file = commands[cmd.replace(/^firehorse-/, "")];
if (!file) {
  console.error(`firehorse-cli: no command named ${cmd}. Run firehorse-cli --help for the list.`);
  process.exit(2);
}
// The command runs in this process, with argv as if it had been started on its own.
const path = realpathSync(join(here, file));
process.argv = [process.argv[0], path, ...args];
await import(pathToFileURL(path).href);
