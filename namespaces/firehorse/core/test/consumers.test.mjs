// The getting-started guides, run for real: each guide's steps (docs/getting-started/vite.md, nextjs.md and
// astro.md) in a fresh app that installs the packed firehorse and firehorse-js tarballs beside the framework from
// npm, then builds. A build passes when it succeeds, its CSS carries Firehorse's classes and its JavaScript carries
// the text fold module. Needs the network (it installs Vite, Next.js and Astro), so CI runs it on its own:
//   node test/consumers.test.mjs [vite|next|astro …]
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { packAll } from "./pack.mjs";

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", ASTRO_TELEMETRY_DISABLED: "1", CI: "1" } });
const write = (dir, files) => { for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text.replace(/^\n/, "")); } };
const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const textOf = (dir, ext) => walk(dir).filter((f) => f.endsWith(ext)).map((f) => readFileSync(f, "utf8")).join("\n");

const MARKUP = `<article class="fh-card" data-tone="sky"><h3 class="fh-card__title">Lead follow-up</h3><div class="fh-fold"><div class="fh-fold__body" id="b"><p>Long text.</p></div><button class="fh-button fh-button--ghost fh-fold__toggle" type="button" aria-expanded="false" aria-controls="b" hidden>Show all</button></div></article>`;

/** Each guide: the framework packages, the files its steps write, the build, and where the build puts its output. */
const APPS = {
  vite: {
    deps: ["vite@8"],
    files: {
      "index.html": `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Vite</title></head><body>${MARKUP}<script type="module" src="/src/main.js"></script></body></html>\n`,
      "src/main.js": `import "firehorse";\nimport "firehorse-js/fold";\n`,
    },
    build: ["vite", "build"],
    out: "dist",
  },
  next: {
    deps: ["next@16", "react@19", "react-dom@19", "typescript@5", "@types/react@19", "@types/node@22"],
    files: {
      "app/layout.tsx": `
import "firehorse";
import { FirehorseBehavior } from "./behavior";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="fh-page">
          <main id="main" className="fh-main">{children}</main>
        </div>
        <FirehorseBehavior />
      </body>
    </html>
  );
}
`,
      "app/behavior.tsx": `
"use client";
import { useEffect } from "react";

export function FirehorseBehavior() {
  useEffect(() => {
    import("firehorse-js/fold");
  }, []);
  return null;
}
`,
      "app/page.tsx": `export default function Page() {\n  return <article className="fh-card" data-tone="sky"><h3 className="fh-card__title">Lead follow-up</h3></article>;\n}\n`,
    },
    build: ["next", "build"],
    out: ".next",
  },
  astro: {
    deps: ["astro@7"],
    files: {
      "src/layouts/Base.astro": `
---
import "firehorse";
const { title } = Astro.props;
---
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{title}</title>
  </head>
  <body>
    <div class="fh-page">
      <main id="main" class="fh-main"><slot /></main>
    </div>
  </body>
</html>
`,
      "src/pages/index.astro": `---\nimport Base from "../layouts/Base.astro";\n---\n<Base title="Astro">${MARKUP}</Base>\n<script>\n  import "firehorse-js/fold";\n</script>\n`,
    },
    build: ["astro", "build"],
    out: "dist",
  },
};

const errors = [];
const only = process.argv.slice(2);
const tmp = mkdtempSync(join(tmpdir(), "fh-consumers-"));
try {
  const tgz = packAll(tmp, ["firehorse-js"]);
  for (const [name, app] of Object.entries(APPS)) {
    if (only.length && !only.includes(name)) continue;
    const dir = join(tmp, name);
    write(dir, { "package.json": JSON.stringify({ name: `fh-${name}`, private: true, type: "module" }), ...app.files });
    try {
      run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error", tgz.firehorse, tgz["firehorse-js"], ...app.deps], dir);
      run("npx", ["--no-install", ...app.build], dir);
    } catch (e) { errors.push(`${name}: ${app.build.join(" ")} failed\n${(e.stdout ?? "").slice(-1500)}${(e.stderr ?? "").slice(-1500)}`); continue; }
    // Astro inlines a small module script into the page, so the page's own <script> counts as built JavaScript.
    const scripts = [...textOf(join(dir, app.out), ".html").matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
    const css = textOf(join(dir, app.out), ".css"), js = textOf(join(dir, app.out), ".js") + scripts;
    if (!/\.fh-card\b/.test(css)) errors.push(`${name}: the built CSS has no .fh-card`);
    if (!/fh-fold/.test(js)) errors.push(`${name}: the built JavaScript has no text fold module`);
  }
} finally {
  if (!process.env.FH_KEEP) rmSync(tmp, { recursive: true, force: true });
}
if (errors.length) { console.error(`✗ consumers: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`); process.exit(1); }
console.log(`✓ consumers: ${(only.length ? only : Object.keys(APPS)).join(", ")} build from the guides with the packed firehorse and firehorse-js`);
