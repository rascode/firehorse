// Firehorse page templates → search and social metadata (schema/page-templates.json).
//
//   import { resolvePage } from "@rascode/firehorse/page-templates";
//   const out = resolvePage({ site, template: "service", page: { path, title, description, ... } });
//
// The template sets the defaults: Schema.org page type, the main entity it infers from the content,
// og:type, robots, breadcrumbs. The page sets its content and may override anything:
//   page.index        robots (default: the template's)
//   page.og, page.twitter   merged over the generated Open Graph / Twitter fields
//   page.jsonld       merged into the page node (WebPage, CollectionPage, ...)
//   page.entities     extra or replacement nodes; one whose @type is the template's main entity replaces the inferred one
// Returns plain data: { template, title, description, canonical, robots, openGraph, twitter, jsonld, missing }.
// Framework-free, so any site (Next, Astro, static) maps it onto its own head.
import TEMPLATES from "./page-templates.json" with { type: "json" };

export const pageTemplates = TEMPLATES;
const byKey = new Map(TEMPLATES.templates.map((t) => [t.key, t]));

export function pageTemplate(key) {
  const t = byKey.get(key);
  if (!t) throw new Error(`Unknown Firehorse page template "${key}" (known: ${[...byKey.keys()].join(", ")})`);
  return t;
}

const typesOf = (n) => [].concat(n?.["@type"] ?? []);
const titleCase = (s) => s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** Home › each path segment, unless the page gives its own trail ([{ name, path }]). */
function trail(site, page) {
  if (page.breadcrumbs) return page.breadcrumbs;
  const parts = page.path.split("/").filter(Boolean);
  return [
    { name: "Home", path: "/" },
    ...parts.map((p, i) => ({ name: i === parts.length - 1 ? page.title : titleCase(p), path: "/" + parts.slice(0, i + 1).join("/") })),
  ];
}

export function resolvePage({ site, template, page }) {
  const t = pageTemplate(template);
  const abs = (p) => (/^https?:/.test(p) ? p : site.origin + (p.startsWith("/") ? p : "/" + p));
  const canonical = abs(page.path);
  const pageId = `${canonical}#webpage`;
  const index = page.index ?? t.index;
  const siteTitle = page.absoluteTitle ? page.title : (site.titleTemplate ?? "%s · " + site.name).replace("%s", page.title);
  const image = { ...TEMPLATES.defaults.image, ...site.defaultImage, ...(page.image ?? {}) };
  image.url = abs(image.url);

  const missing = [...TEMPLATES.defaults.required, ...(t.requires ?? [])].filter((k) => page[k] == null || page[k] === "");

  const openGraph = {
    type: t.ogType, locale: site.locale ?? TEMPLATES.defaults.locale, url: canonical, siteName: site.name,
    title: siteTitle, description: page.description, images: [image],
    ...(t.ogType === "article" ? { publishedTime: page.publishedTime, modifiedTime: page.modifiedTime, authors: page.authors } : {}),
    ...(page.og ?? {}),
  };
  const twitter = {
    card: TEMPLATES.defaults.twitterCard, title: siteTitle, description: page.description, images: [image.url],
    ...(site.twitter ? { site: site.twitter } : {}),
    ...(page.twitter ?? {}),
  };

  // The graph: the page node, breadcrumbs, the main entity (given or inferred), any extra entities.
  const given = page.entities ?? [];
  const graph = [];
  const crumbs = t.breadcrumbs ? trail(site, page) : null;
  const pageNode = {
    "@type": t.pageType, "@id": pageId, url: canonical, name: page.title, description: page.description,
    inLanguage: (site.locale ?? TEMPLATES.defaults.locale).replace("_", "-"),
    isPartOf: { "@id": site.websiteId }, publisher: { "@id": site.orgId },
    primaryImageOfPage: { "@type": "ImageObject", url: image.url, width: image.width, height: image.height },
    ...(crumbs ? { breadcrumb: { "@id": `${canonical}#breadcrumb` } } : {}),
    ...(page.modifiedTime ? { dateModified: page.modifiedTime } : {}),
    ...(t.potentialAction ? { potentialAction: { "@type": t.potentialAction, target: canonical } } : {}),
  };

  let main = t.mainEntity ? given.find((n) => typesOf(n).includes(t.mainEntity)) : null;
  if (!main && t.mainEntity) main = infer(t.mainEntity, { site, page, canonical, pageId });
  if (main && t.mainEntity === "Question") pageNode.mainEntity = main;           // FAQPage: questions inline
  else if (main && main["@id"]) pageNode.mainEntity = { "@id": main["@id"] };
  else if (main && t.mainEntity === "Organization") pageNode.about = { "@id": site.orgId };

  graph.push({ ...pageNode, ...(page.jsonld ?? {}) });
  if (crumbs) graph.push({
    "@type": "BreadcrumbList", "@id": `${canonical}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
  });
  if (main && t.mainEntity !== "Question" && t.mainEntity !== "Organization") graph.push(main);
  for (const n of given) if (n !== main && !typesOf(n).some((x) => x === t.pageType || x === "BreadcrumbList")) graph.push(n);

  return {
    template: t.key, title: page.absoluteTitle ? { absolute: page.title } : page.title, description: page.description,
    canonical, robots: { index, follow: index }, openGraph, twitter,
    jsonld: { "@context": "https://schema.org", "@graph": graph }, missing,
  };
}

/** A minimal main entity from the page's own content, when the page didn't give one. */
function infer(type, { site, page, canonical, pageId }) {
  const id = `${canonical}#${type.toLowerCase()}`;
  switch (type) {
    case "ItemList":
      return page.items?.length ? { "@type": "ItemList", "@id": id, numberOfItems: page.items.length,
        itemListElement: page.items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: it.path ? new URL(it.path, site.origin).href : undefined, description: it.description })) } : null;
    case "Question":
      return page.faq?.length ? page.faq.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) : null;
    case "Service":
      return { "@type": "Service", "@id": id, name: page.title, description: page.description, url: canonical, provider: { "@id": site.orgId }, mainEntityOfPage: { "@id": pageId } };
    case "BlogPosting":
      return { "@type": "BlogPosting", "@id": id, headline: page.title, description: page.description, url: canonical, datePublished: page.publishedTime, dateModified: page.modifiedTime ?? page.publishedTime, author: { "@id": site.orgId }, publisher: { "@id": site.orgId }, mainEntityOfPage: { "@id": pageId } };
    case "HowTo":
      return page.steps?.length ? { "@type": "HowTo", "@id": id, name: page.title, description: page.description, step: page.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text })) } : null;
    case "Course":
      return { "@type": "Course", "@id": id, name: page.title, description: page.description, url: canonical, provider: { "@id": site.orgId } };
    case "Organization":
      return { "@id": site.orgId };
    default:
      return null;
  }
}
