import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const walkCss = (dir, out) => {
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    statSync(p).isDirectory() ? walkCss(p, out) : p.endsWith(".css") && out.push(p);
  }
  return out;
};

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));

/**
 * @param {string} targetDir CSS tree to check
 * @param {string} coreDir Core tree (defines tokens when linting Pro)
 */
export function buildCssContext(targetDir, coreDir) {
  const files = walkCss(targetDir, []);
  const coreFiles = targetDir === coreDir ? files : walkCss(coreDir, []);
  const defined = new Set();
  const read = (f) => stripComments(readFileSync(f, "utf8"));
  for (const f of new Set([...coreFiles, ...files])) {
    for (const m of read(f).matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
    for (const m of read(f).matchAll(/@property\s+(--[\w-]+)/g)) defined.add(m[1]);
    for (const m of read(f).matchAll(/@function\s+--[\w-]+\(([^)]*)\)/g)) {
      for (const arg of m[1].matchAll(/(--[\w-]+)/g)) defined.add(arg[1]);
    }
  }
  const cssFiles = files.map((abs) => {
    const rel = relative(targetDir, abs);
    const css = read(abs);
    return {
      abs,
      rel,
      css,
      lines: css.split("\n"),
      isToken: rel.startsWith("tokens/") || rel.startsWith("themes/"),
      isIntegration: rel.startsWith("integrations/"),
    };
  });
  return { targetDir, coreDir, files: cssFiles, defined, fileCount: cssFiles.length, propCount: defined.size };
}

export function exempt(rel, prefixes = []) {
  return (prefixes ?? []).some((p) => rel.startsWith(p));
}

/** @returns {{ rubric_id: string, key: string, ensures: string, severity: string, path: string, detail: string, standard?: string }[]} */
export function finding(rule, path, detail) {
  const primary = (rule.standards ?? []).find((s) => s.cite_role === "primary")
    ?? (rule.standards ?? [])[0];
  return {
    rubric_id: rule.rubric_id,
    key: rule.key,
    ensures: rule.ensures,
    severity: rule.severity ?? "error",
    path,
    detail,
    standard: primary?.reference_key ?? null,
  };
}
