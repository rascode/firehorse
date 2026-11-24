export const pack = { id: "01-foundations", tier: 1, key: "foundations", label: "Foundations" };
export function run(ctx) {
  return ctx.runTier(pack.key);
}
