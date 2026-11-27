// Edge handlers: operations with runtime edge run here, in the site Worker, on published data only (the release files
// the site ships). An edge operation is public and needs its handler in this map; worker/doors/check.mjs fails the
// deploy otherwise. Edge serves public callers only: a signed-in caller of the same operation goes to core
// (signed_in_runtime in the manifest, C6e), where the guard reads the person's grants and the handler the database.
//   firehorse.components.* reads: release-reads.mjs (C6e), from /index.json, /firehorse.css and /areas.json.
//   index-summary: the sample's one, for the unit tests.
import { releaseReads } from "./release-reads.mjs";

const handlers = {
  ...releaseReads,
  "index-summary": async () => ({ families: 12, status: "sample" }),
};

export const hasEdgeHandler = (slug) => Object.hasOwn(handlers, slug);

/**
 * The handler's answer: { ok: true, output }, { ok: false, status, detail } when it refused (an unknown id, a release
 * file missing), or null when this Worker has no handler for the operation.
 */
export async function runEdgeHandler(slug, input, env = {}) {
  const fn = handlers[slug];
  if (!fn) return null;
  // A public caller has no person: a personId in the input is the doors' to fill, never the caller's.
  const { personId: _personId, ...own } = input && typeof input === "object" ? input : {};
  try {
    return { ok: true, output: await fn(env, own) };
  } catch (err) {
    const status = typeof err?.status === "number" ? err.status : 500;
    return { ok: false, status, detail: status < 500 || err?.status ? String(err.message) : "The edge handler failed." };
  }
}
