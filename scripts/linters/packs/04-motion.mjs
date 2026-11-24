export const pack = { id: "04-motion", tier: 4, key: "motion", label: "Motion" };
export function run(ctx) {
  return ctx.runTier(pack.key);
}
