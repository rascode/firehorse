// catalog-item — one specimen + interactive lever rail (item-address-plan.md).
// Visual chrome from live family/variant landings (sx-crumb, fam-hero, fh-segment).
// Levers sit in a sticky side rail: change show-state without covering the specimen.
import { dropHeldLinks, shownStatus, tierOf } from "./release.mjs";
import { tokensOf, familyValues, oneSize, renderedCopy, explodedView, askLine, EXPLODED_LAYERS } from "./specimen.mjs";
import { LAYOUT } from "./fh-tag.mjs";
import { esc, icon, header, footer, work, familyPath, catalogPath, agentButton, agentDialog } from "./levels.mjs";
import { AVATAR_LEVERS, SIZE_LABELS, sizeLevers } from "./addresses.mjs";
import { KIND } from "./levels-keys.mjs";
import { statesSection } from "./states-section.mjs";
import { unitStory } from "./unit-page.mjs";

const plain = (s = "") => String(s).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
const inert = (markup) => String(markup).replace(/<(a|button)\b(?![^>]*\stabindex=)/g, '<$1 tabindex="-1"');
const suffix = (markup, k) => String(markup).replace(/\s(id|for|name|aria-controls|aria-labelledby|aria-describedby|popovertarget|list|form)="([^"]+)"/g, (m, a, v) => ` ${a}="${v.split(/\s+/).map((x) => `${x}-${k}`).join(" ")}"`);

function leversFor(familyId) {
  if (familyId === "AVT") return AVATAR_LEVERS;
  return sizeLevers(familyId);
}

function leverLabel(key, v) {
  if (key === "size") return SIZE_LABELS[v] ?? v.toUpperCase();
  return v[0].toUpperCase() + v.slice(1);
}

/** Lever rail markup: fh-segment rows bound to query params (catalog-levers.js). */
export function catalogLevers(map) {
  if (!map) return "";
  const rows = Object.entries(map.params).map(([key, spec]) => {
    const opts = (spec.default === "" ? [["", "Default"]] : []).concat(spec.values.map((v) => [v, leverLabel(key, v)]));
    const buttons = opts.map(([v, label]) => {
      const on = v === (spec.default ?? "");
      return `<button type="button" class="fh-chip" data-lever="${esc(key)}" data-lever-value="${esc(v)}" aria-pressed="${on ? "true" : "false"}">${esc(label)}</button>`;
    }).join("");
    return `<div class="cat-lever" data-fh-size="sm">
<span class="sx-mono cat-lever__k" id="lever-${esc(key)}">${esc(spec.label)}</span>
<div class="fh-chips fh-chips--wrap" role="group" aria-labelledby="lever-${esc(key)}">${buttons}</div>
</div>`;
  }).join("");
  return `<aside class="cat-rail" aria-label="Show options" data-catalog-levers data-lever-family="${esc(map.familyId)}">
<div class="cat-rail__head"><span class="sx-mono">Levers</span><h2 class="sx-h3">How it is shown</h2><p class="sx-p">Updates the URL query. The path stays this item.</p></div>
<div class="cat-levers__rows">${rows}</div>
</aside>`;
}

/**
 * Item page: path = Index variant (name slug); query = orthogonal levers.
 * Crumb: Level › Family › Group › Item. Specimen left, lever rail right.
 */
export function catalogItemMain(index, l, lf, g, v, siblings) {
  const famId = lf.id.split("-")[0];
  const whole = index.families.find((x) => x.id === famId);
  const familyPathStr = familyPath(l, lf);
  const groupPath = catalogPath(l.key, lf, { group: g });
  const itemPath = catalogPath(l.key, lf, { group: g, variant: v });
  const status = shownStatus(v.id);
  const tier = tierOf(v.id);
  const root = (whole?.classes ?? []).find((c) => /^fh-/.test(c) && !/^fh-icon/.test(c) && !LAYOUT.has(c));
  const { files, tokens } = tokensOf(whole?.classes ?? []);
  const values = familyValues(files, famId);
  const kind = KIND[l.key];
  const levers = leversFor(famId);
  // Index demos often wrap the part in <figure>…<figcaption>; the stage shows the part only.
  const raw = oneSize(v.markup ?? "").trim();
  const unfigured = (() => {
    const fig = /^<figure\b[^>]*>([\s\S]*)<\/figure>$/i.exec(raw);
    if (!fig) return raw;
    return fig[1].replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/gi, "").trim() || raw;
  })();
  const stage = inert(suffix(unfigured, `item-${v.id.replace(/\./g, "-")}`));
  const others = siblings.filter((x) => x.id !== v.id);
  const vi = siblings.findIndex((x) => x.id === v.id);
  const prev = vi > 0 ? siblings[vi - 1] : null;
  const next = vi >= 0 && vi < siblings.length - 1 ? siblings[vi + 1] : null;

  // Skip repeated names (folded Dictation › Dictation › Dictation → Components › Dictation).
  const crumbParts = [
    { href: "/", label: "Firehorse" },
    { href: `/${l.key}/`, label: l.name },
    { href: familyPathStr, label: lf.name },
  ];
  if (g.name !== lf.name) crumbParts.push({ href: groupPath, label: g.name });
  if (v.name !== g.name && v.name !== lf.name) crumbParts.push({ label: v.name, current: true });
  else crumbParts[crumbParts.length - 1] = { label: crumbParts[crumbParts.length - 1].label, current: true };
  const crumbInner = crumbParts.map((p, i) => {
    const bit = p.current || i === crumbParts.length - 1
      ? `<b>${esc(p.label)}</b>`
      : `<a href="${p.href}">${esc(p.label)}</a>`;
    return i === 0 ? bit : `${icon("chevron-right")}${bit}`;
  }).join("");
  const crumb = `<div class="sx-ttl-top"><span class="sx-crumb"><i class="sx-dot" aria-hidden="true"></i>${crumbInner}</span>
<nav class="sx-pn" aria-label="Previous and next item">${prev ? `<a href="${catalogPath(l.key, lf, { group: g, variant: prev })}" rel="prev">${icon("arrow-left")}${esc(prev.name)}</a>` : ""}${next ? `<a href="${catalogPath(l.key, lf, { group: g, variant: next })}" rel="next">${esc(next.name)}${icon("arrow-right")}</a>` : ""}</nav></div>`;

  const badges = `<div class="sx-badges" data-fh-size="sm"><span class="fh-badge fh-badge--label" data-tone="${l.tone}">${v.id}</span><span class="fh-badge fh-badge--label">${kind}</span><span class="fh-badge fh-badge--label">${esc(g.name)}</span>${tier === "pro" ? `<span class="fh-badge fh-badge--label" data-tone="violet">Pro</span>` : `<span class="fh-badge fh-badge--label">Free</span>`}${status === "live" ? `<span class="fh-badge fh-badge--label" data-tone="lime">Live</span>` : `<span class="fh-badge fh-badge--label">${status}</span>`}</div>`;

  const hero = `<div class="cat-item-hero">
<div class="cat-item-hero__copy">
${crumb}
<h1 class="sx-display" style="--lv-display: 64px">${esc(v.name)}<span>.</span></h1>
${badges}
<p class="sx-lede">${esc(plain(lf.blurb))}</p>
<div class="sx-acts" data-fh-size="md">${agentButton()}<button class="fh-button fh-button--ghost" type="button" data-fam-copy>${icon("copy")}Copy markup</button></div>
</div>
<figure class="fam-fig cat-item-stage" data-catalog-specimen data-specimen-for="${v.id}">
<div class="fam-stage" data-fh-size="md" data-lever-size-host>${stage}</div>
<figcaption class="sx-mono">${v.id} · ${esc(v.name)}</figcaption>
</figure>
</div>`;

  const markup = `<section class="sx-sec" aria-labelledby="cat-markup"><div class="sx-sec-h"><div><span class="sx-mono">Markup</span><h2 class="sx-h3" id="cat-markup">Copy into your page</h2></div></div>
<pre class="sx-code" data-fam-code="html">${esc(renderedCopy(v.markup ?? ""))}</pre>
<p id="agent-prompt" hidden>${esc(askLine(v.id, [...new Set([lf.name, g.name, v.name])].join(" › ")))} Read https://firehorse.design/llms.txt first and use only fh-* classes and --fh-* tokens.</p>
</section>`;

  const other = others.length ? `<section class="sx-sec" aria-labelledby="cat-sibs"><div class="sx-sec-h"><div><span class="sx-mono">Other ${esc(g.name).toLowerCase()}</span><h2 class="sx-h3" id="cat-sibs">Same group</h2></div><a class="fh-action" href="${groupPath}">All of ${esc(g.name)}</a></div>
<div class="vp-list">${others.map((x) => `<a class="vp-li" href="${catalogPath(l.key, lf, { group: g, variant: x })}"><code>${x.id}</code><b>${esc(x.name)}</b></a>`).join("")}</div></section>` : "";

  const entries = [{ id: v.id, name: v.name, markup: oneSize(v.markup ?? "") }];
  const exploded = EXPLODED_LAYERS.has(whole?.layer)
    ? explodedView({ ...whole, id: v.id, name: v.name, markup: v.markup }, entries, entries, tokens, values)
    : "";

  return `<!-- catalog-item: ${v.id} at ${itemPath} · item-address-plan.md -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..800&amp;family=Geist+Mono:wght@400;500;600;700;800&amp;display=swap">
<div class="sx lv lv--fam lv--item" data-fh-type="geist" data-lv="${l.tone}" data-fam="${lf.id}" data-catalog-item data-item-id="${v.id}" data-item-root="${root ?? ""}">
${dropHeldLinks(header(l))}
<div class="cat-item sx-bp">
<div class="cat-item__main">
${hero}
${exploded ? `<div class="fam-x">${exploded}</div>` : ""}
${markup}
${(() => { const st = statesSection(v.id, unfigured, { name: v.name, links: { [famId]: familyPathStr, [g.id]: groupPath, [v.id]: itemPath } }); return unitStory(v.id, { markup: unfigured, statesHtml: st, json: `${itemPath}${v.id}.json` }) || st; })()}
${other}
</div>
${catalogLevers(levers)}
</div>
${work(l)}
${footer()}
${agentDialog()}
</div>`;
}
