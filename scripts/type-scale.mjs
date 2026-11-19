// The type system as data: a ladder of steps and a set of roles, turned into tokens and classes.
// Shared by scripts/gen-type.mjs (Firehorse's own type) and scripts/gen-themes.mjs (a theme's type.scale
// and type.roles), so any design system built on Firehorse gets the same type system from its own numbers.
//
// The ladder is numbered 1 to N in order, smallest first, with no halves and no gaps:
//   steps 1 to textSteps are fixed text sizes on textRatio around the body (bodyStep is the body, base rem);
//   the steps above them grow by ratioMin on a narrow container and ratioMax on a wide one, fluid in between
//   (cqi, so a heading in a narrow card scales to the card, not the window).

const r4 = (n) => Number(n.toFixed(4));

export function ladder(scale) {
  const s = { base: 1, textRatio: 1.125, bodyStep: 4, textSteps: 5, ratioMin: 1.2, ratioMax: 1.25, steps: 13, containerMin: 20, containerMax: 80, ...scale };
  const out = [];
  for (let n = 1; n <= s.steps; n++) {
    if (n <= s.textSteps) {
      out.push({ step: n, min: r4(s.base * s.textRatio ** (n - s.bodyStep)), max: null, value: `${r4(s.base * s.textRatio ** (n - s.bodyStep))}rem` });
      continue;
    }
    const k = n - s.textSteps;
    const min = r4(s.base * s.ratioMin ** k);
    const max = r4(s.base * s.ratioMax ** k);
    const slope = (max - min) / (s.containerMax - s.containerMin); // rem of type per rem of container
    const intercept = r4(min - slope * s.containerMin);
    out.push({ step: n, min, max, value: `clamp(${min}rem, ${intercept}rem + ${r4(slope * 100)}cqi, ${max}rem)` });
  }
  return out;
}

const FAMILY = (f) => `var(--fh-font-${f})`;
const ref = (kind) => (v) => (String(v).startsWith("var(") || /^[\d.]/.test(String(v)) ? String(v) : `var(--fh-${kind}-${v})`);
const PROPS = [
  ["step", "", (v) => `var(--fh-step-${v})`],
  ["family", "-family", FAMILY],
  ["weight", "-weight", ref("weight")],
  ["leading", "-leading", ref("leading")],
  ["tracking", "-tracking", ref("tracking")],
  ["case", "-case", String],
  ["color", "-color", (v) => (String(v).startsWith("var(") ? v : `var(--fh-color-${v})`)],
];

/** Every token a role sets: [name, value]. The size token is the bare role name (--fh-type-h1). */
export function roleTokens(roles) {
  const out = [];
  for (const [name, r] of Object.entries(roles)) for (const [key, suffix, fn] of PROPS) if (r[key] != null) out.push([`--fh-type-${name}${suffix}`, fn(r[key])]);
  return out;
}

/** Every token name a role could set, for checking a theme's type block. */
export function roleTokenNames(roles) {
  return new Set(Object.keys(roles).flatMap((name) => PROPS.map(([, suffix]) => `--fh-type-${name}${suffix}`)));
}

/** One class per role (fh-<role>), reading only the role's tokens. */
export function roleClasses(roles) {
  const blocks = [];
  for (const [name, r] of Object.entries(roles)) {
    if (r.class === false) continue;
    const t = `--fh-type-${name}`;
    const d = ["margin: 0;"];
    if (r.family) d.push(`font-family: var(${t}-family);`);
    if (r.step) d.push(`font-size: var(${t});`);
    if (r.weight) d.push(`font-weight: var(${t}-weight);`);
    if (r.leading) d.push(`line-height: var(${t}-leading);`);
    if (r.tracking) d.push(`letter-spacing: var(${t}-tracking);`);
    if (r.case) d.push(`text-transform: var(${t}-case);`);
    if (r.color) d.push(`color: var(${t}-color);`);
    if (r.numeric) d.push(`font-variant-numeric: ${r.numeric};`);
    if (r.wrap) d.push(`text-wrap: ${r.wrap};`);
    if (r.measure) d.push(`max-inline-size: ${r.measure};`);
    blocks.push(`  /* ${r.about ?? name} */\n  .fh-${name} {\n${d.map((x) => `    ${x}`).join("\n")}\n  }`);
  }
  return blocks.join("\n\n");
}
