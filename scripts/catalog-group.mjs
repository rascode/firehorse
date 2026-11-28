// catalog-group — named Index group: tile grid of items (item-address-plan.md).
import { dropHeldLinks, shownStatus, tierOf } from "./release.mjs";
import { entriesOf, oneSize } from "./specimen.mjs";
import { esc, icon, crumbNav, header, footer, work, familyPath, catalogPath, agentButton, agentDialog } from "./levels.mjs";
import { itemHref, leversFromMarkup } from "./addresses.mjs";
import { KIND } from "./levels-keys.mjs";
import { statesSection } from "./states-section.mjs";
import { unitInterfaces, unitStory, withCode } from "./unit-page.mjs";

const plain = (s = "") => String(s).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
const inert = (markup) => String(markup).replace(/<(a|button)\b(?![^>]*\stabindex=)/g, '<$1 tabindex="-1"');
const suffix = (markup, k) => String(markup).replace(/\s(id|for|name|aria-controls|aria-labelledby|aria-describedby|popovertarget|list|form)="([^"]+)"/g, (m, a, v) => ` ${a}="${v.split(/\s+/).map((x) => `${x}-${k}`).join(" ")}"`);

/**
 * Group page: Level › Family › Group, then a grid of item tiles (name-slug links).
 */
export function catalogGroupMain(index, l, lf, g, gi, groups) {
  const whole = index.families.find((x) => x.id === lf.id.split("-")[0]);
  const siblings = entriesOf({ ...whole, groups: [g] }).flatMap((x) => x.items).filter((x) => x.id.includes("."));
  const familyPathStr = familyPath(l, lf);
  const groupPath = catalogPath(l.key, lf, { group: g });
  const status = shownStatus(g.id);
  const tier = tierOf(g.id);
  const kind = KIND[l.key];
  const prev = groups[gi - 1];
  const next = groups[gi + 1];

  const crumbTrail = [{ href: "/", label: "Firehorse" }, { href: `/${l.key}/`, label: l.name }, ...(g.name === lf.name ? [] : [{ href: familyPathStr, label: esc(lf.name) }]), { label: esc(g.name) }];
  const pager = `<nav class="sx-pn" data-fh-region="pager" aria-label="Previous and next group">${prev ? `<a href="${catalogPath(l.key, lf, { group: prev })}" rel="prev">${icon("arrow-left")}${esc(prev.name)}</a>` : ""}${next ? `<a href="${catalogPath(l.key, lf, { group: next })}" rel="next">${esc(next.name)}${icon("arrow-right")}</a>` : ""}</nav>`;
  const headerPart = `<div class="fam-hero sx-bp" data-fh-region="header">
${crumbNav(crumbTrail)}
<section class="sx-ttl" aria-labelledby="cat-group-title"><div>
<h1 class="sx-display sx-display--fam" id="cat-group-title">${esc(g.name)}<span>.</span></h1>
<div class="sx-badges" data-fh-size="md"><span class="fh-badge fh-badge--label">${g.id}</span><span class="fh-badge fh-badge--label">${kind} · ${esc(lf.name)}</span>${tier === "pro" ? `<span class="fh-badge fh-badge--label" data-tone="violet">Pro</span>` : `<span class="fh-badge fh-badge--label">Free</span>`}${status === "live" ? `<span class="fh-badge fh-badge--label" data-tone="lime">Live</span>` : `<span class="fh-badge fh-badge--label">${status}</span>`}</div>
<p class="sx-lede sx-lede--fam">${esc(plain(g.summary || lf.blurb))} ${siblings.length} item${siblings.length === 1 ? "" : "s"} in this group.</p>
<div class="sx-acts" data-fh-size="md">${agentButton()}</div>
</div></section>
</div>`;
  const tiles = siblings.map((x) => {
    const href = itemHref(catalogPath(l.key, lf, { group: g, variant: x }), leversFromMarkup(x.markup));
    return `<a class="vc vc--link" href="${href}">
<div class="vc-stage" data-fh-size="md">${inert(suffix(oneSize(x.markup), `g-${x.id.replace(/\./g, "-")}`))}</div>
<div class="vc-foot"><span class="vc-k"><code>${x.id}</code><b>${esc(x.name)}</b></span></div>
</a>`;
  }).join("");

  const indexPart = withCode(`<section class="sx-sec fam-vars sx-bp" aria-labelledby="cat-group-items">
<div class="sx-sec-h"><div><span class="sx-mono">Items</span><h2 class="sx-h3" id="cat-group-items">${siblings.length} named ${esc(g.name).toLowerCase()}</h2><p class="sx-p">Open one for the full specimen and its show levers.</p></div></div>
<div class="vc-grid">${tiles}</div>
</section>`, g.id, "variants");

  const storyBlock = (() => { const m = g.markup ?? siblings[0]?.markup ?? ""; const st = statesSection(g.id, m, { name: g.name, links: { [whole.id]: familyPathStr, [g.id]: groupPath } }); return unitStory(g.id, { markup: m, statesHtml: st }) || st; })();
  const parts = { header: headerPart, pager, index: indexPart };
  const main = `<!-- catalog-group: ${g.id} at ${groupPath} · item-address-plan.md -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..800&amp;family=Geist+Mono:wght@400;500;600;700;800&amp;display=swap">
<div class="sx lv lv--fam lv--group" data-fh-type="geist" data-lv="${l.tone}" data-fam="${lf.id}" data-catalog-group data-group-id="${g.id}">
${dropHeldLinks(header(l))}
${unitInterfaces(g.id, { json: `${groupPath}${g.id}.json` })}
${storyBlock}
${work(l)}
${footer()}
${agentDialog()}
</div>`;
  return { parts, main };
}
