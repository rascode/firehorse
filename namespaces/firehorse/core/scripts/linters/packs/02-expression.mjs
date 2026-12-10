export const pack = { id: "02-expression", tier: 2, key: "expression", label: "Expression" };
export function run(ctx) {
  return ctx.runTier(pack.key);
}
