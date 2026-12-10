export const pack = { id: "03-edges", tier: 3, key: "edges", label: "Edges" };
export function run(ctx) {
  return ctx.runTier(pack.key);
}
