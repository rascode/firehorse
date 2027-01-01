// Keeps pages to predefined layouts and library pieces. A page file may hold three things: one layout, library pieces, and the loading of its data.
// node tools/check-pages.mjs <folder or file …> [--old=<list.txt>]   The list names old pages that have not moved yet. The list may only shrink.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

export const layouts = ["Overview", "ListPage", "Record", "Workspace", "Focus", "SitePage", "ReadingPage"];
const frame = ["AppShell", "PageStack", "PageHeader", "TopBar", "Rail", "Tabs", "SiteHeader", "SiteFooter"]; // a layout draws these
/** What is wrong with one page file, each as [line, words]. Empty when the page follows the rules. */
export function checkPage(source) {
  // Blank out comments, keeping line numbers.
  const text = source.replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, (c) => c.replace(/[^\n]/g, " "));
  const wrong = [];
  const find = (rule, words) => { for (const m of text.matchAll(rule)) wrong.push([text.slice(0, m.index).split("\n").length, words(m)]); };
  find(/\bclassName\b/g, () => "sets a class. A piece takes no class; pick one of its looks.");
  find(/\bstyle\s*=\s*[{"']/g, () => "sets a style. Colors, sizes and gaps come from the library.");
  find(/\[Write [^\]]*\]/g, (m) => `still has starter words: ${m[0]}`);
  find(/dangerouslySetInnerHTML/g, () => "writes raw HTML.");
  find(/\bcreateElement\s*\(/g, () => "makes an element by hand. Use a library piece.");
  find(/(?<![\w$)\].])<(?!(?:strong|title)\b)([a-z][a-z0-9-]*)(?=[\s/>])/g, (m) => `draws a raw <${m[1]}>. Use a library piece, or have the piece designed on the canvas first.`);
  // <strong> inside a sentence, and <title> for the name of the browser tab, are the only tags a page may write.
  find(/import\s*(?:[^"';]*from\s*)?["']([^"']+\.(?:css|scss|sass|less))["']/g, (m) => `loads its own styles (${m[1]}).`);
  find(new RegExp(`<(?:\\w+\\.)?(${frame.join("|")})\\b`, "g"), (m) => `draws ${m[1]} itself. The layout does that.`);
  // A page that only loads data may hand everything to the view beside it: then the view is the one that starts from a layout. JsonLd is facts for search engines and draws nothing.
  const beside = new Set([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']\.\/[\w-]+["']/g)].flatMap((m) => m[1].split(",").map((n) => n.trim().split(/\s+as\s+/).pop())));
  const drawn = [...text.matchAll(/(?<![\w$)\].])<([A-Z][\w.]*)/g)].map((m) => m[1]);
  if (drawn.some((n) => n !== "JsonLd" && !beside.has(n)) && !new RegExp(`<(?:\\w+\\.)?(${layouts.join("|")})\\b`).test(text)) wrong.push([1, `does not start from a layout. Use one of ${layouts.join(", ")}.`]);
  return wrong.sort((a, b) => a[0] - b[0]);
}
const pages = (at) => !statSync(at).isDirectory() ? [at] : readdirSync(at, { withFileTypes: true }).flatMap((e) => e.name === "node_modules" || e.name.startsWith(".") ? [] : e.isDirectory() ? pages(join(at, e.name)) : /\.(tsx|jsx)$/.test(e.name) ? [join(at, e.name)] : []);

/** Checks every page under the given paths. Pages on the old list are skipped; a listed page that is gone or already follows the rules must leave the list. */
export function checkPages(paths, old = [], from = process.cwd()) {
  const files = paths.flatMap(pages).map((f) => relative(from, f));
  const wrong = files.filter((f) => !old.includes(f)).flatMap((f) => checkPage(readFileSync(join(from, f), "utf8")).map(([line, words]) => `${f}:${line} ${words}`));
  for (const f of old) if (!files.includes(f)) wrong.push(`${f} is on the old list but is no longer there. Take it off the list.`);
    else if (!checkPage(readFileSync(join(from, f), "utf8")).length) wrong.push(`${f} follows the rules now. Take it off the old list.`);
  return { files, wrong };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const list = process.argv.find((a) => a.startsWith("--old="))?.slice(6);
  const paths = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const missing = [...paths, ...(list ? [list] : [])].filter((p) => !existsSync(p));
  if (!paths.length || missing.length) { console.error(missing.length ? `Not found: ${missing.join(", ")}` : "Name a folder or a file to check."); process.exit(2); }
  const old = list ? readFileSync(list, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")) : [];
  const { files, wrong } = checkPages(paths, old);
  if (wrong.length) { console.error(wrong.join("\n") + `\n${wrong.length} to fix.`); process.exit(1); }
  console.log(`ok: ${files.length - old.length} pages use only layouts and library pieces, ${old.length} old pages still to move`);
}
