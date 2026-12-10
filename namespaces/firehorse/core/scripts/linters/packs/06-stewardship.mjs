export const pack = { id: "06-stewardship", tier: 6, key: "stewardship", label: "Stewardship" };
export function run(ctx) {
  return ctx.runTier(pack.key);
}
