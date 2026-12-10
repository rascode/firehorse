const isTTY = process.stdout.isTTY && !process.env.CI;
const plain = process.argv.includes("--plain") || process.env.CI === "1" || process.env.CI === "true";

const c = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  bold: "\x1b[1m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  gray: "\x1b[90m",
};

const paint = (code, s) => (plain || !isTTY ? s : `${code}${s}${c.reset}`);

function bar(pct, width = 20) {
  const filled = Math.round((pct / 100) * width);
  const blocks = "█".repeat(filled) + "░".repeat(width - filled);
  return paint(c.cyan, blocks);
}

function tierBar(done, total = 10) {
  const filled = Math.min(total, Math.round((done / 6) * total));
  return "█".repeat(filled) + "░".repeat(total - filled);
}

/**
 * @param {{ label: string, packageLabel: string }} opts
 */
export function createReporter(opts) {
  const lines = [];
  let completed = 0;
  const results = [];

  const header = () => {
    const title = `RIIG l(int)ers · ${opts.packageLabel}`;
    if (plain) console.log(title);
    else console.log(paint(c.bold, title));
  };

  const tierStart = (pack) => {
    if (plain) {
      console.log(`  [${pack.id.slice(0, 2)}] ${pack.label} … ensuring ${pack.ensurer}`);
      return;
    }
    process.stdout.write(
      `  [${pack.id.slice(0, 2)}] ${pack.label.padEnd(12)} ${paint(c.dim, tierBar(completed))}  ensuring ${pack.ensurer}…\r`,
    );
  };

  const tierDone = (pack, findings) => {
    completed += 1;
    const errors = findings.filter((f) => f.severity === "error").length;
    const warns = findings.filter((f) => f.severity === "warn").length;
    const pass = errors === 0;
    results.push({ pack, findings, errors, warns, pass });
    const mark = pass ? paint(c.green, "✓") : paint(c.red, "✗");
    const failTxt = pass
      ? paint(c.green, `0 fail`) + (warns ? paint(c.yellow, `  ${warns} warn`) : "")
      : paint(c.red, `${errors} fail`) + (warns ? paint(c.yellow, `  ${warns} warn`) : "");
    const line = `  [${pack.id.slice(0, 2)}] ${pack.label.padEnd(12)} ${paint(pass ? c.green : c.red, tierBar(completed))}  ensuring ${pack.ensurer}…  ${mark}  ${failTxt}`;
    if (plain) console.log(line.replace(/\x1b\[[0-9;]*m/g, ""));
    else console.log(line);
    const pct = Math.round((completed / 6) * 100);
    const errTotal = results.reduce((n, r) => n + r.errors, 0);
    const warnTotal = results.reduce((n, r) => n + r.warns, 0);
    const footer = `${bar(pct)}  ${pct}%  ·  ${completed}/6 tiers  ·  ${errTotal} errors  ·  ${warnTotal} warns`;
    if (!plain && isTTY) process.stdout.write(`\n${footer}\x1b[1A\r`);
    lines.push(footer);
  };

  const finish = () => {
    if (!plain && isTTY) process.stdout.write("\n");
    const errTotal = results.reduce((n, r) => n + r.errors, 0);
    const warnTotal = results.reduce((n, r) => n + r.warns, 0);
    const pct = 100;
    console.log(`${bar(pct)}  ${pct}%  ·  6/6 tiers  ·  ${errTotal} errors  ·  ${warnTotal} warns`);
    const all = results.flatMap((r) => r.findings);
    const errors = all.filter((f) => f.severity === "error");
    const warns = all.filter((f) => f.severity === "warn");
    if (errors.length) {
      console.log("");
      for (const f of errors) {
        const std = f.standard ? paint(c.dim, ` · ${f.standard}`) : "";
        console.error(paint(c.red, `✗ RIIG · ${f.rubric_id}`) + `  ${f.ensures}${std}`);
        console.error(paint(c.dim, `  ${f.path}  ${f.detail}`));
      }
    }
    if (warns.length && (process.argv.includes("--verbose") || errors.length)) {
      console.log("");
      for (const f of warns.slice(0, 40)) {
        console.warn(paint(c.yellow, `! RIIG · ${f.rubric_id}`) + `  ${f.ensures}`);
        console.warn(paint(c.dim, `  ${f.path}  ${f.detail}`));
      }
      if (warns.length > 40) console.warn(paint(c.dim, `  … ${warns.length - 40} more warnings`));
    } else if (warns.length && !errors.length) {
      // show warn summary only
      const by = new Map();
      for (const w of warns) by.set(w.rubric_id, (by.get(w.rubric_id) ?? 0) + 1);
      console.log(paint(c.yellow, `! ${warns.length} warning(s): `) + [...by.entries()].map(([k, n]) => `RIIG · ${k}×${n}`).join(", "));
    }
    if (!errors.length) {
      console.log(paint(c.green, `✓ lint: ${opts.label}`));
    } else {
      console.error(paint(c.red, `\n✗ ${errors.length} lint error(s)`));
    }
    return { errors, warns, results };
  };

  return { header, tierStart, tierDone, finish, plain };
}
