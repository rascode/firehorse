export const pack = { id: "05-interaction", tier: 5, key: "interaction", label: "Interaction" };
export function run(ctx) {
  return ctx.runTier(pack.key);
}
