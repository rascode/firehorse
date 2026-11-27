// Edge handlers: operations with runtime edge run here, in the site Worker, on published data only (the matcher, the
// Index, schemas). An edge operation is public (the core guard is not consulted) and needs its handler in this map;
// worker/doors/check.mjs fails the deploy otherwise. None of Firehorse's served operations is edge yet; the sample's
// one is for the unit tests.
const handlers = {
  "index-summary": async () => ({ families: 12, status: "sample" }),
};

export const hasEdgeHandler = (slug) => Object.hasOwn(handlers, slug);

/** The handler's output, or null when this Worker has no handler for the operation. */
export async function runEdgeHandler(slug, input) {
  const fn = handlers[slug];
  return fn ? fn(input) : null;
}
