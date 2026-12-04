#!/usr/bin/env node
/**
 * Write site/data/books.json from Helm: every reference entry that is a book (reference.entries.library_book),
 * with the book's record from the library (cover, ISBN, edition, buy links, authors) and its quote lines
 * (chapter, page, wording, length and the RIIG rules each one backs, firehorse.riig_rule_quotes).
 * Library References thread 1 (Helm idea 298). Keeps the committed export when Helm can't be read.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helmJson, writeExport } from "./helm-read.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "site/data/books.json");

const SQL = `select json_build_object('books', coalesce((select json_agg(x order by x.sort_order, x.key) from (
  select e.key, e.sort_order, e.title as reference_title, e.summary,
         b.title, b.subtitle, b.edition, b.isbn_13, b.isbn_10, b.published_date, b.published_year, b.page_count,
         b.cover_url, b.amazon_uri, b.direct_purchase_url, b.description,
         (select coalesce(json_agg(a.display_name order by ba.sort_order), '[]') from library.book_authors ba
            join library.authors a on a.uuid = ba.author where ba.book = b.uuid) as authors,
         (select coalesce(json_agg(json_build_object(
              'uuid', q.uuid, 'chapter', q.chapter, 'page', q.page, 'wording_kind', q.wording_kind,
              'word_count', q.word_count, 'text', q.text,
              'rules', (select coalesce(json_agg(json_build_object('key', r.key, 'rubric_id', r.rubric_id, 'title', r.title, 'note', rq.note)
                          order by r.rubric_id), '[]')
                        from firehorse.riig_rule_quotes rq join firehorse.riig_rules r on r.key = rq.rule_key where rq.quote = q.uuid)
            ) order by q.chapter), '[]')
            from library.quotes q where q.book = b.uuid and q.is_active) as quotes
    from reference.entries e join library.books b on b.uuid = e.library_book) x), '[]'))`;

const helm = helmJson(SQL);
if (!helm.data) {
  if (existsSync(out)) {
    console.warn(`export-books: Helm not read (${helm.error}); keeping site/data/books.json as committed`);
    process.exit(0);
  }
  console.warn(`export-books: Helm not read (${helm.error}); no books exported`);
  process.exit(0);
}
mkdirSync(dirname(out), { recursive: true });
const data = { exported_at: new Date().toISOString(), source: "helm", ...helm.data };
writeExport(out, data, writeFileSync);
console.log(`export-books: ${data.books.length} books from Helm → site/data/books.json`);
