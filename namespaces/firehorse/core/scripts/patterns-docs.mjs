// Generates agent/patterns.md from the Components level (site/levels.json, the /components/ landing): every
// family there by Index ID with what it is, what it is made of, and its markup from agent/components.md, so agents
// build it from the same pieces the page shows. A held family (release.json) is not in the agent file. The words
// (level name, singular kind, noun, the level below) come from the manifest, so a rename rewrites the header.
// The file keeps its old name: agent/components.md is already every family’s markup.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./pages.mjs";
import { isPublic } from "./release.mjs";
import { KIND, LEVEL, levelByKey, levelsList } from "./levels-keys.mjs";

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const level = levelByKey[LEVEL.components];
if (!level) { console.error("✗ patterns-docs: no components level in site/levels.json"); process.exit(1); }
const below = levelsList[levelsList.indexOf(level) - 1];
const noun = level.noun ?? level.key;
const kind = KIND[level.key].toLowerCase();
const components = readFileSync(join(root, "agent/components.md"), "utf8");
const plain = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");

// The markup blocks of one Index ID in components.md: each starts at "<!-- ID… · name -->" and runs to the next.
const blocks = (id) => {
  const re = new RegExp(`^<!-- (${id.replace(".", "\\.")}(?:[.-][\\d.]+)?) · ([^\\n]*?) -->\\n([\\s\\S]*?)(?=\\n<!-- |\\n#|$)`, "gm");
  return [...components.matchAll(re)].map((m) => ({ id: m[1], name: m[2], html: m[3].trim() }));
};

const shown = level.families.filter((f) => isPublic(f.id) || isPublic(f.id.split("-")[0]));
let out = `# Firehorse — ${noun}

> ${level.name} by Index ID, v${pkg.version}. Generated from https://firehorse.design/${level.key}/.
> A ${kind} is a ready-made answer to a common need, built only from the level directly below it
> (${below.noun ?? below.key}). When a person names a ${kind}, build it from the markup here
> and change only the content. Rules: [system.md](system.md). Every family, with a link to
> its markup file: [index.md](index.md).

`;
for (const f of shown) {
  out += `## ${f.id} · ${f.name}\n\n${plain(f.blurb)}\n\n- **${plain(f.meta)}.**\n- **Address:** /${level.key}/${f.slug}/\n\n`;
  for (const b of blocks(f.id)) out += `### ${b.id} · ${b.name}\n\n\`\`\`html\n${b.html}\n\`\`\`\n\n`;
}
writeFileSync(join(root, "agent/patterns.md"), out.replace(/\n+$/, "\n"));
console.log(`agent/patterns.md: ${shown.length} ${noun}`);
