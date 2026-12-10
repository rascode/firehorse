// Page template resolution (migrations 515, 516; LP1): a page in the level tree takes the template of its depth,
// any other page the template of its page type. Shared by scripts/check-gates.mjs (the gate) and scripts/pages.mjs
// (the compose step), so the two always agree. Pure: no file reads.

/** The page type of a page outside the tree that no source and no rule names. */
export const DEFAULT_PAGE_TYPE = "article";

/** The page type a page's own source sets: "pageType" in its @meta, else data-fh-page-type in its markup. */
export function sourceType(meta = {}, markup = "") {
  const own = meta.pageType ?? meta["page-type"] ?? /\bdata-fh-page-type="([a-z][a-z0-9_-]*)"/.exec(markup)?.[1];
  return own ? String(own) : null;
}

/** A path rule's glob as a test: * matches within one segment, ** across segments (and nothing). */
export function globMatch(glob, path) {
  const re = glob.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*\*|\*/g, (m) => (m === "**" ? "\u0000" : "[^/]*")).replace(/\u0000/g, ".*");
  return new RegExp(`^${re}$`).test(path);
}

/**
 * The census of the pages the build draws: { path, status, depth, source_type }. A page is in the level tree
 * when it is a landing (rootPaths: each level's /<key>/, and each category page the Index files families under)
 * or when the build drew it under a tree page (its parent chain reaches a landing). Its depth is counted from its
 * address below that landing: the landing is 1, /settings/density/ 2, /settings/density/spacers/ 3, so a family
 * filed in a directory (/composites/cube/cube-cards/) sits a level below the directory. A hand-written page is never
 * put in the tree by its parent (/guidelines/other-systems/ under /guidelines/ is an Article).
 * pages: the build's page objects ({ path, file, meta: { parent }, release, main }); others: pages the build
 * writes outside that list (the static ../../apps/site/src/*.html pages, the Stable), as census rows without a depth.
 */
export function censusOf(pages, rootPaths = [], others = []) {
  const generated = (p) => !p.file;
  const parentOf = new Map(pages.filter(generated).map((p) => [p.path, p.meta?.parent ?? null]));
  const roots = new Set(rootPaths);
  const segments = (path) => path.split("/").filter(Boolean).length;
  const rootOf = (path) => {
    for (let at = path, seen = new Set(); at && !seen.has(at); seen.add(at), at = parentOf.get(at)) {
      if (roots.has(at) && !parentOf.has(at)) return at;
      if (!parentOf.has(at)) return null;
    }
    return null;
  };
  const depthOf = (path) => {
    const top = rootOf(path);
    return top ? 1 + Math.max(0, segments(path) - segments(top)) : null;
  };
  const listed = new Set(pages.map((p) => p.path));
  return [
    ...pages.map((p) => {
      const d = depthOf(p.path);      return { path: p.path, status: p.release ?? "live", depth: d, source_type: d || generated(p) ? null : sourceType(p.meta, p.main) };
    }),
    ...others.filter((s) => !listed.has(s.path)).map((s) => ({ path: s.path, status: s.status ?? "hold", depth: null, source_type: s.source_type ?? null })),
  ].sort((a, b) => a.path.localeCompare(b.path));
}

/**
 * Each page's template, resolved: { path, status, depth, type, from, template } where from is depth, source,
 * rule or default, and template is the catalog key (null when the depth or type has none).
 */
export function resolvePages(gates, census) {
  const byDepth = new Map((gates.templates ?? []).filter((t) => t.kind === "depth").map((t) => [t.depth, t.key]));
  const types = new Set((gates.templates ?? []).filter((t) => t.kind === "page_type").map((t) => t.key));
  const rules = [...(gates.rules ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.glob.localeCompare(b.glob));
  const status = new Map((gates.pages ?? []).map((p) => [p.path, p.status]));
  return census.map((p) => {
    const st = status.get(p.path) ?? p.status;
    if (p.depth) return { path: p.path, status: st, depth: p.depth, type: null, from: "depth", template: byDepth.get(p.depth) ?? null };
    const rule = p.source_type ? null : rules.find((r) => globMatch(r.glob, p.path));
    const type = p.source_type ?? rule?.page_type ?? DEFAULT_PAGE_TYPE;
    const from = p.source_type ? "source" : rule ? "rule" : "default";
    return { path: p.path, status: st, depth: null, type, from, template: types.has(type) ? type : null };
  });
}

// An item path names its TPL (item.templates.tpl.1.6 → TPL-1.6). Here, not in pages.mjs, so check-gates can use it
// without loading pages.mjs (and release.mjs) before it sets FH_RELEASE=all for the census.
export const tplOfItem = (path) => { const m = /\btpl\.(\d+)\.(\d+)$/.exec(path ?? ""); return m ? `TPL-${m[1]}.${m[2]}` : null; };
