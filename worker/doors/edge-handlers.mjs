/** Stub edge handlers for sample manifest operations (C5 wires real handlers). */

const handlers = {
  "index-summary": async () => ({ families: 12, status: "sample" }),
};

/** @param {string} slug @param {unknown} input */
export async function runEdgeHandler(slug, input) {
  const fn = handlers[slug];
  if (!fn) return { error: "edge_handler_missing", slug };
  return fn(input);
}