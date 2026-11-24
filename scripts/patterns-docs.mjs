// Generates agent/patterns.md from the Patterns level (site/levels.json, the /patterns/ landing): every pattern
// by Index ID with what it is, what it is made of, and its markup from agent/components.md, so agents build a
// pattern from the same pieces the page shows. A held pattern (release.json) is not in the agent file.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./pages.mjs";
import { isPublic } from "./release.mjs";
import { LEVEL } from "./levels-keys.mjs";

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
// Fireharchy renamed the levels (tokens → settings, parts → segments, components → composites,
// patterns → components): the old Patterns level is Components now. Keep the old key as a fallback.
const level = JSON.parse(readFileSync(join(root, "site/levels.json"), "utf8")).levels.find((l) => l.key === (LEVEL.patterns ?? LEVEL.components));
if (!level) { console.error("✗ patterns-docs: no components (formerly patterns) level in site/levels.json"); process.exit(1); }
const components = readFileSync(join(root, "agent/components.md"), "utf8");
const plain = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");

// The markup blocks of one Index ID in components.md: each starts at "<!-- ID… · name -->" and runs to the next.
const blocks = (id) => {
  const re = new RegExp(`^<!-- (${id.replace(".", "\\.")}(?:[.-][\\d.]+)?) · ([^\\n]*?) -->\\n([\\s\\S]*?)(?=\\n<!-- |\\n#|$)`, "gm");
  return [...components.matchAll(re)].map((m) => ({ id: m[1], name: m[2], html: m[3].trim() }));
};

const shown = level.families.filter((f) => isPublic(f.id) || isPublic(f.id.split("-")[0]));
let out = `# Firehorse — patterns

> Patterns by Index ID, v${pkg.version}. Generated from https://firehorse.design/${level.key}/.
> A pattern is a ready-made answer to a common need, built only from the levels below it
> (tokens, parts, stacks). When a person names a pattern, build it from the markup here
> and change only the content. Rules: [system.md](system.md). Every component's markup:
> [components.md](components.md).

`;
for (const f of shown) {
  out += `## ${f.id} · ${f.name}\n\n${plain(f.blurb)}\n\n- **${plain(f.meta)}.**\n- **Address:** /${level.key}/${f.slug}/\n\n`;
  for (const b of blocks(f.id)) out += `### ${b.id} · ${b.name}\n\n\`\`\`html\n${b.html}\n\`\`\`\n\n`;
}
writeFileSync(join(root, "agent/patterns.md"), out.replace(/\n+$/, "\n"));
console.log(`agent/patterns.md: ${shown.length} patterns`);
