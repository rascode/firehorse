// Generates agent/components.md from the public Index (dist/index.json, built from the live demos on every docs
// page), so the markup agents copy is exactly the markup the docs render: one block per public family with every
// public variant. Public families only (release.json): held pages, families and variants are not in the agent files.
import { allMain, pages, indexSources } from "./pages.mjs";
import { releasePages } from "./release.mjs";
import { plan } from "./builds.mjs";
import { statesShown } from "./states-section.mjs";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = allMain(releasePages([...pages(), ...indexSources()], { public: true }));
const strip = (s = "") => s.replace(/<code>(.*?)<\/code>/g, "`$1`").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"').trim();
const re = /<div class="site-demo__head"><h3>(.*?)<\/h3>(?:<p>(.*?)<\/p>|<code>(.*?)<\/code>)?(?:(?!site-demo__head)[\s\S])*?<div class="site-demo__stage[^"]*" data-demo>\n([\s\S]*?)\n {8,}<\/div>/g;
const blocks = [];
for (const m of html.matchAll(re)) blocks.push({ title: strip(m[1]), note: strip(m[2] || (m[3] ? "`" + m[3] + "`" : "")), code: m[4].replace(/ data-fh-(?:id|name)="[^"]*"/g, "").replace(/\s+$/, "") });
// The public Index (dist/index.json) gives one block per public family, in Index order: every public variant,
// each under a comment "<!-- BTN-1.2 · Solid › Tone edge -->", with the Index's markup (it carries data-fh on every
// component root). A family with no variants is its own markup. Held families and variants are not in this Index.
// A demo that is no family or group of the Index (a helper, a state) follows under "More markup".
const fams = JSON.parse(readFileSync(join(root, "dist/index.json"), "utf8")).families;
const ids = {};
for (const f of fams) ids[f.name] = f.id;
for (const f of fams) for (const g of f.groups ?? []) if (g.demo) ids[g.name] ??= g.id;
// Clean markup: no docs-site class (site-*) in what agents copy.
const clean = (html = "") => html.replace(/\sclass="([^"]*)"/g, (m, c) => {
  const kept = c.split(/\s+/).filter((x) => x && !x.startsWith("site-"));
  return kept.length ? ` class="${kept.join(" ")}"` : "";
});
const familyBlock = (f) => {
  const note = blocks.find((b) => ids[b.title] === f.id)?.note || strip(f.summary);
  const groupName = new Map((f.groups ?? []).map((g) => [g.id, g.name]));
  const code = f.variants?.length
    ? f.variants.map((v) => `<!-- ${v.id} · ${groupName.has(v.group) ? `${groupName.get(v.group)} › ` : ""}${v.name} -->\n${clean(v.markup)}`).join("\n\n")
    : clean(f.markup ?? blocks.find((b) => ids[b.title] === f.id)?.code ?? "");
  return { title: f.name, id: f.id, note: [note, statesLine(f.id)].filter(Boolean).join("\n\n"), code };
};
// States (ST2): what the unit page's States section shows, from Helm (data/unit-states.json): each state with what
// switches it on, its anchor and sub-ID; missing ones named, so an agent builds every state, not the happy path.
function statesLine(id) {
  const shown = statesShown(id);
  if (!shown.length) return "";
  const on = (s) => (s.trigger.length ? ` (${s.trigger.map((t) => `\`${t}\``).join(" or ")})` : "");
  const drawn = shown.filter((s) => s.coverage !== "missing");
  const missing = shown.filter((s) => s.coverage === "missing");
  return `States, on its page at \`#state-<key>\` with sub-ID \`${id}.<key>\`: ${drawn.map((s) => `\`${s.key}\`${on(s)}`).join(", ")}.${missing.length ? ` Missing (no CSS yet): ${missing.map((s) => `\`${s.key}\``).join(", ")}.` : ""}`;
}
const familyBlocks = fams.map(familyBlock);
const extra = blocks.filter((b) => !ids[b.title]).map((b) => ({ ...b, code: clean(b.code) }));
// Class index rows: a row every class of which is held (release.json, through the build plan) is not listed.
const buildPlan = plan();
const heldRow = (row) => { const cls = [...row.matchAll(/`(fh-[\w-]+)/g)].map((m) => m[1]); return cls.length > 0 && cls.every((c) => buildPlan.isHeld(c)); };
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
let md = `# Firehorse — component markup

> Markup shared by every Firehorse page, v${pkg.version}: the class index, the page
> skeleton and demos that belong to no one family. Generated from the live demos on
> https://firehorse.design; copy them exactly, then change the copy. Each component
> family's markup is in its own file, \`families/<id>.md\`, listed in [index.md](index.md).
> Rules live in [system.md](system.md).

## Class index

| Group | Classes |
|---|---|
| Frame | \`fh-page\` \`fh-frame\` \`fh-section\` (\`--ruled\` \`--hero\` \`--flush\` \`--tight\` \`--narrow\`) \`fh-main\` \`fh-bleed\` \`fh-container\` \`fh-rule\` \`fh-cq\` |
| Layout | \`fh-vcluster\` (\`--2xs\`…\`--2xl\`) \`fh-hcluster\` (\`--between\` \`--end\`) \`fh-grid\` (\`[data-cols]\` \`--ruled\` \`--etched\` \`--rounded\`) \`fh-split\` (\`--wide-start\` \`--wide-end\` \`--sidebar\`) \`fh-center\` \`fh-ratio\` \`fh-reel\` |
| Masthead | \`fh-masthead\` (\`__mark\` \`__caption\` \`__index\` \`__title\` \`__foot\` \`__meta\` \`__tools\` \`--bar\` \`--split\` \`--lockup\` \`__above\` \`__wordmark\` \`__bar\` \`__etch\` \`__headline\` \`__top\` \`__turn\` \`__below\`) |
| Backdrop | \`fh-backdrop\` (\`--frost\`) \`fh-frost\` \`[data-fh-frost-select]\` |
| Type | \`fh-display-2\` \`fh-h1\` \`fh-h2\` \`fh-h5\` \`fh-subtitle-1\` (under a title) \`fh-subtitle-2\` (under a heading) \`fh-body\` \`fh-body-sm\` \`fh-label\` \`fh-overline\` \`fh-code\` \`fh-index\` \`fh-price\` \`fh-signature\` \`fh-prose\` \`fh-muted\` \`fh-subtle\` \`fh-rotator\` (\`--walk\`) |
| Actions | \`fh-button\` (\`--secondary\` \`--outline\` \`--ghost\` \`--accent\` \`--plain\` \`--sm\` \`--lg\` \`--block\` \`--icon\`) \`fh-action\` (\`--lg\` \`--cue\` \`__phrase\`) \`fh-link\` (\`--quiet\`) \`fh-roll\` \`fh-close\` |
| Markers | \`fh-badge fh-badge--dot\` (\`--live\`) \`fh-eyebrow-pill\` (\`--sentence\`) \`fh-breadcrumb\` \`fh-badge\` (\`--solid\`) |
| Content | \`fh-card\` (\`__meta\` \`__title\` \`__body\` \`__footer\` \`__price\` \`--solid\`) \`fh-stats\` \`fh-kv\` (\`__full\` \`--fields\` \`--single\`) \`[data-fh-rows]\` \`[data-fh-rows-select]\` \`fh-checklist\` \`fh-steps\` (\`--grid\`) \`fh-quote\` \`fh-crosses\` \`fh-table-wrap\` \`fh-table\` (\`--reflow\`) \`fh-matrix\` \`fh-deck\` (\`__card\` \`__card--split\` \`__media\` \`__body\` \`__caption\` \`__caption--top\` \`__index\` \`__title\` \`__meta\` \`--hero\` \`--fade\` \`--blur\` \`--lift\` \`--fan\` \`--count\` \`--x\` \`--reverse\` \`--flush\` \`--plain\`) \`fh-member\` (\`__art\` \`__glyphs\` \`__body\` \`__name\` \`__id\` \`__facts\` \`__role\` \`__stamp\` \`__tagline\` \`__meta\` \`__badge\` \`--glow\` \`--square\` \`--plates\` \`--smear\`) \`fh-story\` (\`__head\` \`__logo\` \`__tag\` \`__field\` \`__field--lines\` \`__mark\` \`__figure\` \`__figure-label\` \`__ring\` \`__chart\` \`__foot\` \`__quote\` \`__link\` \`__media\` \`--deep\` \`--ink\` \`--paper\` \`--duotone\` \`--glare\`) \`fh-speed\` (\`__smear\` \`__img\` \`--orbit\` \`--still\`) \`fh-dither\` (\`__plate\` \`--paper\` \`--lines\` \`--fine\` \`--coarse\`) \`fh-glass\` (\`--dark\` \`--clear\` \`--pill\` \`--prism\`) |
| Metrics | \`fh-metrics\` \`fh-metric\` (\`__label\` \`__value\` \`__sub\` \`__source\` \`__row\` \`__more\` \`__delta\` \`__figure\` \`--needed\` \`--spread\` \`--tinted\` \`--wide\` \`--full\`) |
| Admin (admin.css) | \`fh-app\` \`fh-record\` (\`--cover\` \`__cover\`) \`fh-section-card\` (\`__head\` \`__title\` \`__tools\` \`__lede\` \`__subhead\` \`__note\` \`__foot\` \`--inset\` \`--aside\`) \`fh-gauge\` \`fh-tracker\` (\`__head\` \`__meter\` \`__done\` \`__body\` \`__log\`) \`fh-quick\` (\`__label\` \`__action\`) \`fh-check-cards\` \`fh-check-card\` (\`__check\` \`__area\` \`__icon\` \`__title\` \`__meter\` \`__above\` \`__below\`) |
| People | \`fh-social\` (\`__photo\` \`__body\` \`__name\` \`__check\` \`__bio\` \`__foot\` \`__stats\` \`--fade\` \`--dark\`) |
| Commerce | \`fh-invoice\` (\`__cover\` \`__head\` \`__logo\` \`__number\` \`__title\` \`__parties\` \`__label\` \`__dates\` \`__items\` \`__totals\` \`__total\` \`__sign\` \`__foot\` \`--classic\`) \`fh-pay\` (\`--float\` \`__mark\` \`__doc\` \`__amount\` \`__icon\` \`__panel\` \`__head\` \`__route\` \`__party\` \`__sum\` \`__total\` \`__details\` \`__actions\`) |
| Forms | \`fh-form\` (\`__row\` \`__actions\`) \`fh-field\` (\`--optional\` \`__hint\` \`__error\`) \`fh-input\` \`fh-textarea\` \`fh-select\` \`fh-select-wrap\` \`fh-input-group\` \`fh-check\` \`fh-switch\` \`fh-segment\` (\`--entities\` \`--roll\` \`__roll\` \`--mode\` \`--stack\`) |
| Disclosure | \`fh-accordion\` \`fh-tabs\` (\`--mono\`) \`fh-dialog\` (\`__header\` \`__body\` \`__footer\`) \`fh-menu\` \`fh-toaster\` \`fh-toast\` (\`__body\` \`__description\` \`__action\`) |
| Chrome | \`fh-header\` (\`__bar\` \`__brand\` \`__actions\` \`__toggle\`) \`fh-nav\` \`fh-nav__link\` \`fh-drawer\` (\`__group\`) \`fh-mega\` (\`__grid\` \`__rail\`) \`fh-footer\` (\`__columns\` \`__column\` \`__base\`) |
| Design patterns | \`fh-hero\` \`fh-hero__actions\` \`fh-hero-split\` \`fh-section-head\` \`fh-etched-split\` (\`__pane\`) \`fh-cta-band\` (\`__main\` \`__title\` \`__aside\` \`__people\` \`__fine\`) \`fh-window\` (\`__bar\` \`__body\`) \`fh-letter\` (\`__portrait\`) \`fh-panel\` \`fh-panel-inset\` \`[data-fh-panel-start]\` \`fh-footer--tall\` |
| Media | \`fh-canvas\` (\`__body\` \`__top\` \`__main\` \`__foot\` \`__title\` \`__sub\` \`__eyebrow\` \`__mark\` \`__badge\` \`__index\` \`__cubes\` \`__media\` \`__ui\` (\`--crop\`) \`--og\` \`--yt-thumb\` \`--yt-banner\` \`--x-header\` \`--li-banner\` \`--post\` \`--square\` \`--story\` \`--cover\` \`--card\` \`--center\` \`--split\` \`--row\` \`--plain\` \`--plate\` \`--native\` \`__cubes--rows\`) \`[data-fh-guides]\` |
| Slides | \`fh-slide\` (\`--title\` \`--section\` \`--middle\` \`__list\` \`__stats\` \`__quote\` \`__cite\` \`__code\`) on an \`fh-canvas\` |
| Helpers | \`fh-sr-only\` \`fh-skip\` \`fh-reveal\` \`fh-reveal-children\` \`fh-hide-narrow\` \`fh-hide-wide\` \`fh-tone-text\` \`fh-text-start|center|end\` \`fh-nowrap\` \`fh-tabular\` \`fh-full\` \`fh-body-sm\` \`fh-fine\` \`fh-code\` \`fh-vcluster--md\` |
| Spacing (HIG) | gaps by relationship: \`--fh-gap-bound\` (4) \`--fh-gap-related\` (8) \`--fh-gap-grouped\` (12) \`--fh-gap-grouped-wide\` (16) \`--fh-gap-sectioned\` (24) \`--fh-gap-separated\` (48); padding: \`--fh-inset-tight\` \`--fh-inset-control\` \`--fh-inset-tile\` \`--fh-inset-card\` \`--fh-inset-page\`. Never a raw \`--fh-space-*\` in a component (/guidelines/). |

Attributes: \`data-tone\` (tone), \`data-fh-scheme\` (light | dark | auto),
\`data-fh-theme\` (brand), \`data-cols\` (grid max columns), \`data-label\` (table reflow).

## Page chrome

\`\`\`html
<div class="fh-page">
  <header class="fh-header fh-frame">
    <div class="fh-header__bar">
      <a class="fh-header__brand" href="/">Brand</a>
      <nav class="fh-nav" aria-label="Primary">
        <a class="fh-nav__link" href="/work">Work</a>
        <button class="fh-nav__link" type="button" popovertarget="mega-services">Services</button>
      </nav>
      <div class="fh-header__actions"><a class="fh-button" href="/contact">Contact</a></div>
      <button class="fh-header__toggle" type="button" popovertarget="drawer" aria-label="Open menu"></button>
    </div>
  </header>
  <div id="mega-services" popover class="fh-mega fh-frame">
    <div class="fh-mega__grid">
      <section data-tone="sky"><h3>Agents</h3><ul><li><a href="#">…</a></li></ul></section>
    </div>
    <div class="fh-mega__rail"><a class="fh-action" href="/services">All services</a></div>
  </div>
  <div id="drawer" popover class="fh-drawer">
    <div class="fh-drawer__group"><p class="fh-label">Menu</p><ul><li><a href="/work">Work</a></li></ul></div>
  </div>
  <main id="main" class="fh-main">
    <section class="fh-section fh-section--hero">
      <div class="fh-hero">
        <p class="fh-eyebrow-pill" data-tone="live"><span class="fh-badge fh-badge--dot fh-badge--live"></span>Now booking</p>
        <h1 class="fh-display-2">Headline in sentence case.</h1>
        <p class="fh-subtitle-1">One or two sentences.</p>
        <div class="fh-hero__actions"><a class="fh-button" href="/contact">Primary</a><a class="fh-button fh-button--etched" href="/work">Secondary</a></div>
      </div>
    </section>
    <section class="fh-section fh-section--ruled" aria-labelledby="s1">
      <header class="fh-section-head">
        <div><p class="fh-eyebrow-pill" data-tone="teal"><span class="fh-badge fh-badge--dot"></span>Label</p><h2 id="s1" class="fh-h2">Section title</h2></div>
        <a class="fh-action" data-fh-size="lg" href="#">View all</a>
      </header>
      <!-- components -->
    </section>
  </main>
  <footer class="fh-footer fh-frame">
    <nav class="fh-footer__columns" aria-label="Footer">
      <div class="fh-footer__column" data-tone="sky"><h2>Group</h2><ul><li><a href="#">Link</a></li></ul></div>
    </nav>
    <div class="fh-footer__base"><span>© Brand</span></div>
  </footer>
</div>
\`\`\`

## Etched split (full-bleed pair)

\`\`\`html
<section class="fh-section fh-section--flush">
  <div class="fh-etched-split fh-bleed">
    <div class="fh-etched-split__pane fh-crosses">…problem…</div>
    <div class="fh-etched-split__pane fh-crosses">…approach or form…</div>
  </div>
</section>
\`\`\`

`;
md = md.split("\n").filter((l) => !(l.startsWith("| ") && !l.startsWith("| Group") && heldRow(l))).join("\n");
const write = (b) => `### ${b.id ? b.id + " · " : ""}${b.title}\n\n${b.note ? b.note + "\n\n" : ""}\`\`\`html\n${b.code}\n\`\`\`\n\n`;
if (extra.length) md += `## More markup\n\nDemos on the docs pages that are no Index family or group of their own.\n\n` + extra.map(write).join("");
writeFileSync(join(root, "agent/components.md"), md);

// agent/families/<id>.md: one file per public family, so an agent loads only what it builds (CHP is
// agent/families/chp.md). The family's note and states, then every group and variant with its markup, from the
// public Index. The folder is rewritten whole, so a family that leaves the public set leaves no file behind.
const famDir = join(root, "agent/families");
rmSync(famDir, { recursive: true, force: true });
mkdirSync(famDir, { recursive: true });
const familyDoc = (f) => {
  const b = familyBlocks.find((x) => x.id === f.id);
  const vById = new Map((f.variants ?? []).map((v) => [v.id, v]));
  let doc = `# ${f.id} · ${f.name}\n\n> Firehorse v${pkg.version}. Live demo: ${f.url}. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).\n\n`;
  if (b.note) doc += `${b.note}\n\n`;
  doc += `Layer: ${f.layer}${f.transparent ? " (transparent)" : ""}.${f.slots?.length ? ` Slots: ${f.slots.map((s) => `\`${s.key}\``).join(" ")}.` : ""}\n\n`;
  if (f.classes?.length) doc += `Classes: ${f.classes.map((c) => `\`${c}\``).join(" ")}\n\n`;
  if (!f.groups?.length) return doc + (b.code ? "```html\n" + b.code + "\n```\n" : "");
  for (const g of f.groups) {
    doc += `## ${g.id} · ${g.name}\n\n`;
    if (g.summary) doc += `${strip(g.summary)}\n\n`;
    if (!g.variants.length) { if (g.markup) doc += "```html\n" + clean(g.markup) + "\n```\n\n"; continue; }
    for (const id of g.variants) {
      const v = vById.get(id);
      doc += `### ${v.id} · ${v.name}\n\n`;
      const cfg = Object.entries(v.config ?? {}).map(([k, val]) => `\`${k}="${val}"\``).join(" ");
      if (cfg) doc += `Config on the parent: ${cfg}\n\n`;
      doc += "```html\n" + clean(v.markup) + "\n```\n\n";
    }
  }
  return doc.replace(/\n+$/, "\n");
};
for (const f of fams) writeFileSync(join(famDir, `${f.id.toLowerCase()}.md`), familyDoc(f));
console.log(`agent/components.md: shared markup, ${extra.length} more demos; agent/families: ${fams.length} files, ${fams.reduce((n, f) => n + (f.variants?.length ?? 0), 0)} variants`);

// agent/schema.md: the Schema.org contract, generated from data/schema/mappings.json.
const map = JSON.parse(readFileSync(join(root, "data/schema/mappings.json"), "utf8"));
let sm = `# Firehorse structured data (Schema.org)

Firehorse publishes Schema.org JSON-LD from the components on the page.
You mark the component; the tool writes the JSON-LD from the visible
content and fails the build if the two ever disagree.

## Workflow

1. Add \`data-schema\` to components that hold **real** content (table below).
2. Hand-write the page-level nodes in \`<head>\`: one \`Organization\` with an
   \`@id\`, and \`WebSite\` on the home page. Generated nodes link to the
   Organization as provider or seller.
3. Run \`npx firehorse-cli schema <file.html> --write\` after building the page.
   It writes \`<script type="application/ld+json" id="fh-schema">\` and
   leaves your hand-written blocks alone.
4. In CI run \`npx firehorse-cli schema <file.html>\` (no \`--write\`). It exits 1
   when JSON-LD is invalid, missing required properties, or doesn't match
   the page.

## Components

| Component | Attribute | Schema.org type | Built from | Must match |
| --- | --- | --- | --- | --- |
`;
for (const c of map.components) sm += `| \`${c.component}\` | \`${c.attribute}\` | ${c.type} | ${c.from} | ${c.parity} |\n`;
sm += `
Extra attributes: \`data-currency\` (ISO 4217, default USD) on \`fh-tiers\`,
\`data-schema-name\` on \`fh-tiers\` / \`fh-steps\`, \`data-schema-item\` on
\`fh-testimonial\`, \`data-schema-author\` on \`fh-prose\`. Use
\`data-schema="none"\` to silence a hint on content you don't want published.

## Page-level nodes

`;
for (const p of map.page) sm += `- **${p.type}**: required ${p.required.map((r) => `\`${r}\``).join(", ")}${p.recommended ? `; recommended ${p.recommended.map((r) => `\`${r}\``).join(", ")}` : ""}. ${p.note}\n`;
sm += `
## Required properties the checker enforces

${Object.entries(map.rules).map(([t, r]) => `- ${t}: ${r.map((x) => `\`${x}\``).join(", ")}`).join("\n")}

Also: Offer \`price\` is a plain number and \`priceCurrency\` a 3-letter code;
BreadcrumbList positions run 1, 2, 3… in order.

## NEVER

- Mark demo, sample or placeholder content with \`data-schema\`.
- Write JSON-LD that says something the page doesn't show.
- Invent reviews, ratings, prices, people or dates.
- Mark AI agents, mascots or sample personas as \`Person\`.
- Hand-edit the \`#fh-schema\` block; change the page and regenerate.
`;
writeFileSync(join(root, "agent/schema.md"), sm);
console.log(`agent/schema.md: ${map.components.length} component mappings`);
