// The core doors: operations with runtime core run in the rascode-api Worker (its Doors entrypoint, C5 dispatcher).
// In production the CORE service binding reaches it; a named entrypoint is not on the internet, so the credential is
// passed as the caller sent it and nothing else is trusted. Locally, `wrangler dev --var DOORS_CORE_DEV_URL:<url>`
// points at the core doors running in node (namespaces/rascode/api/gateway/scripts/doors-local.ts); it is honoured
// only when it is a loopback address (wrangler dev rewrites request.url to the route's host, so the request cannot
// tell; a deployed Worker cannot reach loopback anyway).
import { coreUnavailable } from "./problem.mjs";

const LOCAL = new Set(["127.0.0.1", "localhost", "[::1]"]);

function devUrl(env) {
  if (!env.DOORS_CORE_DEV_URL) return null;
  const url = new URL(String(env.DOORS_CORE_DEV_URL));
  return url.protocol === "http:" && LOCAL.has(url.hostname) ? url.origin : null;
}

async function viaDev(url, method, args) {
  const res = await fetch(`${url}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(args) });
  return res.json();
}

/**
 * Run a core operation: { ok: true, status, output } or { ok: false, status, problem }.
 * @param {{ appKey: string, slug: string, credential: object, input: unknown, door: "rest" | "mcp", confirmed?: boolean, idempotencyKey?: string | null }} call
 */
export async function callCore(env, request, call) {
  const dev = devUrl(env);
  try {
    if (dev) return await viaDev(dev, "call", call);
    if (env.CORE && typeof env.CORE.call === "function") return await env.CORE.call(call);
  } catch (err) {
    return { ok: false, status: 503, problem: coreUnavailable(env, `The core doors did not answer (${err instanceof Error ? err.message : "error"}).`) };
  }
  return { ok: false, status: 503, problem: coreUnavailable(env) };
}

/**
 * A contract route the site does not hold (C5d: older versions, the changes feed) from the core doors:
 * { status, headers, body }, or null when the core is not reachable.
 * @param {{ appKey: string, path: string, url: string, ifNoneMatch?: string | null }} req
 */
export async function contractCore(env, req) {
  const dev = devUrl(env);
  try {
    if (dev) return await viaDev(dev, "contract", req);
    if (env.CORE && typeof env.CORE.contract === "function") return await env.CORE.contract(req);
  } catch {
    return null;
  }
  return null;
}

/** The person behind a Rascode API key ({ personId }), or null: how the OAuth consent page signs the person in. */
export async function identifyCore(env, request, token) {
  const dev = devUrl(env);
  if (dev) return viaDev(dev, "identify", { token });
  if (env.CORE && typeof env.CORE.identify === "function") return env.CORE.identify(token);
  return null;
}
