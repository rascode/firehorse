// Guidelines page (/guidelines/) from data/riig-rules.json — Helm/export is SSOT.
// Run by scripts/site.mjs. Do not hand-author rule prose in the HTML.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildExport } from "./linters/seed-data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "data/riig-rules.json");

const data = existsSync(src) ? JSON.parse(readFileSync(src, "utf8")) : buildExport();
const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const tiers = data.tiers ?? [];
// Retired rules (merged into another, migration 731) stay in Helm for history and are left off the page.
const rules = (data.rules ?? []).filter((r) => r.status !== "retired");
const byTier = tiers.map((t) => ({
  ...t,
  rules: rules.filter((r) => r.tier_key === t.key).sort((a, b) => a.sort_order - b.sort_order),
}));

const tones = ["lime", "sky", "violet", "amber", "teal", "fuchsia"];
const facetMeta = Object.fromEntries((data.facets ?? []).map((f) => [f.key, f]));

const sections = byTier
  .map((t, i) => {
    const tone = tones[i % tones.length];
    const idx = String(t.rubric).padStart(2, "0");
    const steps = t.rules
      .map((r) => {
        const standards = (r.standards ?? []).map((s) => {
          const role = s.cite_role === "primary" ? "primary" : "supporting";
          // A citation opens its source page when Helm holds one (reference.entries.source_url); the note names the rule it governs.
          const tip = [s.title, s.note].filter(Boolean).join(": ");
          // A book the library holds opens its book page (/references/books/<key>/, scripts/gen-books.mjs) in the same tab.
          const link = s.page_url
            ? `<a href="${esc(s.page_url)}" data-fh-release-for="${esc(s.page_url)}" data-fh-release-as="text">${esc(s.title || s.reference_key)}</a>`
            : s.source_url
            ? `<a href="${esc(s.source_url)}" rel="noopener" target="_blank">${esc(s.title || s.reference_key)}</a>`
            : `<a href="/references/#ref-${esc(s.reference_key)}" data-fh-release-for="/references/" data-fh-release-as="text">${esc(s.title || s.reference_key)}</a>`;
          return `<span class="fh-chip" data-cite="${role}" title="${esc(tip || s.reference_key)}">${link}</span>`;
        });
        const facets = (r.facets ?? []).map((f) => {
          const meta = facetMeta[f.facet_key];
          const level = meta?.recording_level_key ?? f.facet_key.split(".")[0];
          const label = meta?.label ? `${f.facet_key} · ${meta.label}` : f.facet_key;
          const req = f.requirement === "optional" ? "optional" : "required";
          return `<span class="fh-chip" data-facet="${esc(f.facet_key)}" data-requirement="${req}" title="${esc(meta?.description || f.facet_key)}"><a href="/${esc(level)}/" data-fh-release-for="/${esc(level)}/" data-fh-release-as="text">${esc(label)}</a></span>`;
        });
        const chips = [
          facets.length > 0
            ? `<p class="fh-body-sm fh-muted" style="margin-block-start: var(--fh-gap-bound)"><b>Facets.</b> <span class="fh-chips fh-chips--wrap">${facets.join("")}</span></p>`
            : "",
          standards.length > 0
            ? `<p class="fh-body-sm fh-muted" style="margin-block-start: var(--fh-gap-bound)"><b>Standards.</b> <span class="fh-chips fh-chips--wrap">${standards.join("")}</span></p>`
            : "",
        ].join("");
        // Two anchors: the number (#riig-6-24) for today's links, and the stable key (#riig.stewardship.fix_the_barn_then_the_house)
        // for links that must survive a renumber.
        return `<li id="riig-${esc(r.rubric_id.replace(/\./g, "-"))}" data-riig-key="${esc(r.key)}"><a id="${esc(r.key)}"></a><b>RIIG · ${esc(r.rubric_id)} · ${esc(r.title)}.</b> <span>${esc(r.human_body)}</span><p class="fh-body-sm fh-muted" style="margin-block-start: var(--fh-gap-bound)">${esc(r.ensures)}</p><p class="fh-body-sm fh-muted"><code>${esc(r.key)}</code> · ${esc(r.linter_pack)} · owner ${esc(r.owner_level_key)}</p>${chips}</li>`;
      })
      .join("\n");
    return `    <section id="${esc(t.key)}" class="fh-section fh-section--ruled site-anchor" data-tone="${tone}" aria-labelledby="${esc(t.key)}-title" data-fh-label="${esc(t.label)}" data-fh-index="${idx}">
      <header class="fh-section-head"><div><p class="fh-overline">RIIG · ${idx}</p><h2 id="${esc(t.key)}-title" class="fh-h2">${esc(t.label)}</h2><p class="fh-subtitle-2">Ensures that ${esc(t.ensurer)}.</p></div></header>
      <div class="site-demo site-anchor" id="g-${esc(t.key)}-rules">
        <div class="site-demo__head"><h3>Rules</h3><p>From Helm <code>firehorse.riig_rules</code> export. Human copy below; agents and l(int)ers use the same keys.</p></div>
        <div class="site-demo__stage">
<ol class="fh-steps">
${steps}
</ol>
        </div>
      </div>
    </section>`;
  })
  .join("\n\n");

const opening = `    <section id="why-riig" class="fh-section fh-section--ruled site-anchor" data-tone="lime" aria-labelledby="why-riig-title" data-fh-label="Why RIIG" data-fh-index="00">
      <div class="fh-split">
        <header class="fh-vcluster fh-vcluster--sm">
          <p class="fh-overline">Opening</p>
          <h2 class="fh-h1" id="why-riig-title">Not a skin. A system you can hold to.</h2>
          <p class="fh-subtitle-1">Firehorse is not a design template judged by how the surface looks. It is a design system grounded in real standards and rules — adhered to in the product, adjusted when modern UI, UX and development practice demand it. In effect, a new form of SDLC: the same contract for design, engineering and agents.</p>
        </header>
        <ol class="fh-steps">
          <li><b>Standards first</b><p>Every rule cites published sources — WCAG, W3C, platform HIG, research — so the floor is shared, not invented. See the <a class="fh-link" href="/references/" data-fh-release-for="/references/" data-fh-release-as="text">references</a>.</p></li>
          <li><b>Rules with reasons</b><p>Human copy, agent copy and a machine check share one key. Teams and l(int)ers argue from the same text, not from taste alone.</p></li>
          <li><b>Adapt without abandon</b><p>Overrides and facets let a product or unit diverge on purpose. Divergence is recorded, not smuggled in as one-off CSS.</p></li>
          <li><b>Ship as discipline</b><p>Helm is the SSOT; export feeds the site and the CLI. Design → rule → lint → ship is the loop — design system as software lifecycle, not a Figma handoff.</p></li>
        </ol>
      </div>
    </section>`;

const page = `<!--@meta {
  "path": "/guidelines/",
  "order": 5,
  "name": "Guidelines",
  "tone": "lime",
  "title": "Guidelines · Rascode RIIG",
  "description": "Firehorse is not a surface-level design template. The Rascode RIIG grounds the system in real standards and rules — adhered to, and adjusted as modern UI, UX and development practice demand. A design-system SDLC.",
  "headline": "Not a template. <em>A discipline.</em>",
  "lede": "Firehorse is a design system grounded in real standards and rules — not chrome judged from the surface. The Rascode RIIG is how those rules are written, enforced and adapted: l(int)er → rule → <a class=\\"fh-link\\" href=\\"/references/\\" data-fh-release-for=\\"/references/\\" data-fh-release-as=\\"text\\">standard</a>. Six tiers. One contract for people, agents and CI.",
  "scripts": [],
  "icon": "book-open",
  "summary": [
    { "value": "${tiers.length}", "label": "Tiers", "blurb": "Foundations through Stewardship." },
    { "value": "${rules.length}", "label": "Rules", "blurb": "Each with human, agent and machine check copy." },
    { "value": "SDLC", "label": "Loop", "blurb": "Design → rule → lint → ship — one contract." }
  ]
}-->
<!--@main-->
${opening}

${sections}
`;

mkdirSync(join(root, "../../apps/site/src/pages/guidelines"), { recursive: true });
writeFileSync(join(root, "../../apps/site/src/pages/guidelines/index.html"), page);
console.log(`gen-guidelines: ${rules.length} rules → ../../apps/site/src/pages/guidelines/index.html`);
