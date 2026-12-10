// Writes a .d.ts beside each given .js module from its code and JSDoc, with the installed TypeScript.
// The build uses it for every module in src/js that has no hand-written .d.ts, so every JS export ships with types;
// stage-tools.mjs uses it for firehorse-tokens/resolve. Run: node declare-js.mjs <file.js>…
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
/** The tsc command of the installed TypeScript (TypeScript 7 exports no bin/ path, so it is found beside package.json). */
export const tscBin = () => join(dirname(require.resolve("typescript/package.json")), "bin/tsc");

/**
 * Declarations for files. With no outDir the files sit in one folder and get their .d.ts beside them (returned);
 * with an outDir, tsc writes the declarations there, for the files and every module they import.
 * @param {string[]} files
 * @param {string} [into]
 */
export const declareJs = (files, into) => {
  if (!files.length) return [];
  const outDir = into ?? dirname(resolve(files[0]));
  if (!into && files.some((f) => dirname(resolve(f)) !== outDir)) throw new Error("declareJs: every module must sit in one folder");
  // A declaration left by an earlier run would be read as the module's own types, and tsc refuses to overwrite an input.
  if (!into) for (const f of files) if (f.endsWith(".js")) rmSync(f.replace(/\.js$/, ".d.ts"), { force: true });
  execFileSync(process.execPath, [tscBin(), "--allowJs", "--declaration", "--emitDeclarationOnly", "--skipLibCheck",
    "--target", "es2022", "--module", "nodenext", "--moduleResolution", "nodenext", "--outDir", outDir, ...files], { stdio: ["ignore", "pipe", "inherit"] });
  return into ? [] : files.map((f) => f.replace(/\.js$/, ".d.ts"));
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(declareJs(process.argv.slice(2)).join("\n"));
