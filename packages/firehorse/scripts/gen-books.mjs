// Book pages (/references/books/<key>/) from data/books.json (scripts/export-books.mjs): a book the RIIG cites,
// with its cover, ISBN, edition and buy links, then each quote line with its chapter, page, wording, length and the
// rules it backs. Library References thread 1 (Helm idea 298). Run by scripts/site.mjs.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "data/books.json");
if (existsSync(src)) {
  const { books } = JSON.parse(readFileSync(src, "utf8"));
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const json = (v) => esc(v).replace(/\\/g, "\\\\");
  const isbn13 = (s) => (s && s.length === 13 ? `${s.slice(0, 3)}-${s.slice(3, 4)}-${s.slice(4, 7)}-${s.slice(7, 12)}-${s.slice(12)}` : s ?? "");
  const date = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "");
  for (const b of books) {
    const by = b.authors.join(" and ");
    const exact = b.quotes.filter((q) => q.wording_kind === "exact").length;
    const ruleCount = new Set(b.quotes.flatMap((q) => q.rules.map((r) => r.key))).size;
    const rows = b.quotes.map((q) => `          <tr>
            <td>${esc(q.chapter)}</td>
            <td>${q.page ? esc(q.page) : '<span class="fh-muted">to add</span>'}</td>
            <td>${q.wording_kind === "exact" ? `“${esc(q.text)}”` : esc(q.text)}<br><span class="fh-body-sm fh-muted">${q.wording_kind === "exact" ? "Exact words" : "In our own words"} · ${esc(q.word_count)} words</span></td>
            <td><div class="fh-chips fh-chips--wrap">${q.rules.map((r) => `<a class="fh-chip fh-chip--sm" href="/guidelines/#riig-${esc(String(r.rubric_id).replace(/\./g, "-"))}" title="${esc(r.note)}">RIIG ${esc(r.rubric_id)} · ${esc(r.title)}</a>`).join("")}</div></td>
          </tr>`).join("\n");
    const buy = [
      b.amazon_uri && `<a class="fh-button" href="${esc(b.amazon_uri)}" rel="noopener sponsored" target="_blank">Buy on Amazon</a>`,
      b.direct_purchase_url && `<a class="fh-button fh-button--ghost" href="${esc(b.direct_purchase_url)}" rel="noopener" target="_blank">Publisher's page</a>`,
    ].filter(Boolean).join("\n            ");
    const page = `<!--@meta {
  "path": "/references/books/${json(b.key)}/",
  "order": 1,
  "name": "${json(b.title)}",
  "parent": "/references/",
  "tone": "sky",
  "title": "${json(b.title)} by ${json(by)} · Rascode RIIG references",
  "description": "${json(b.title)} (${json(b.edition)}, ISBN ${json(isbn13(b.isbn_13))}) and the ${b.quotes.length} lines from it that the Rascode RIIG cites, each with its chapter, page and the rule it backs.",
  "headline": "${json(b.title)}<em>, ${json(by)}</em>",
  "lede": "${json(b.summary)}",
  "scripts": [],
  "icon": "book",
  "summary": [
    { "value": "${b.quotes.length}", "label": "Lines cited", "blurb": "${exact ? `${exact} in the authors' exact words, the rest in our own.` : "Each idea in our own words."}" },
    { "value": "${ruleCount}", "label": "Rules backed", "blurb": "Rascode RIIG rules that cite this book." }
  ]
}-->
<!--@main-->
    <section id="book" class="fh-section fh-section--ruled site-anchor" data-tone="sky" aria-labelledby="book-title" data-fh-label="The book" data-fh-index="01">
      <div class="fh-split">
        <figure>${b.cover_url ? `<img src="${esc(b.cover_url)}" alt="Cover of ${esc(b.title)}" width="240" loading="lazy" style="max-inline-size: 240px; block-size: auto; border-radius: var(--fh-radius-sm, 4px)">` : ""}</figure>
        <div class="fh-vcluster fh-vcluster--sm">
          <h2 class="fh-h1" id="book-title">${esc(b.title)}</h2>
          ${b.subtitle ? `<p class="fh-subtitle-1">${esc(b.subtitle)}</p>` : ""}
          <dl class="fh-dl">
            <div><dt>By</dt><dd>${esc(by)}</dd></div>
            <div><dt>Edition</dt><dd>${esc(b.edition)}</dd></div>
            <div><dt>Published</dt><dd>${esc(date(b.published_date) || b.published_year)}</dd></div>
            <div><dt>Pages</dt><dd>${esc(b.page_count)}</dd></div>
            <div><dt>ISBN-13</dt><dd>${esc(isbn13(b.isbn_13))}</dd></div>
            <div><dt>ISBN-10</dt><dd>${esc(b.isbn_10)}</dd></div>
          </dl>
          <div class="fh-cluster">
            ${buy}
          </div>
        </div>
      </div>
    </section>

    <section id="lines" class="fh-section fh-section--ruled site-anchor" data-tone="sky" aria-labelledby="lines-title" data-fh-label="Lines cited" data-fh-index="02">
      <header class="fh-section-head"><div><p class="fh-overline">Quote lines · ${b.quotes.length}</p><h2 id="lines-title" class="fh-h2">What the RIIG takes from it</h2><p class="fh-subtitle-2">Page numbers refer to the ${esc(b.edition)}; a blank page is still to be read from the book, never guessed.</p></div></header>
      <div class="fh-table-wrap">
        <table class="fh-table">
          <thead><tr><th scope="col">Chapter</th><th scope="col">Page</th><th scope="col">The idea</th><th scope="col">Rule it backs</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>
      </div>
    </section>
`;
    const dir = join(root, "../../apps/site/src/pages/references/books", b.key);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), page);
  }
}
