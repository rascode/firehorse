import { checkAccess, resolveRestCaller, callerFromMcpContext } from "./auth.mjs";
import { runEdgeHandler } from "./edge-handlers.mjs";
import { notFound, unauthorized, methodNotAllowed } from "./problem.mjs";
import { enforcePublicRateLimit } from "./rate-limit.mjs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

/** @param {Record<string, unknown>} env @param {import("./manifest.mjs").loadManifest extends Function ? ReturnType<typeof import("./manifest.mjs").loadManifest> : unknown} manifest @param {{ slug: string, runtime?: string, access?: string, method?: string, segments?: string[] }} operation @param {{ kind: string, subject?: string }} caller @param {unknown} input @param {Request} request */
export async function dispatchOperation(env, manifest, operation, caller, input, request) {
  const access = checkAccess(operation, caller);
  if (!access.allow) {
    if (access.status === 404) return notFound(env, manifest);
    return unauthorized(env, manifest);
  }

  const limited = await enforcePublicRateLimit(request, env, operation, manifest);
  if (limited) return limited;

  if (operation.runtime === "core") {
    const base = String(env.CORE_API_URL || "https://api.rascode.dev").replace(/\/$/, "");
    const path = (operation.segments || []).join("/");
    const url = `${base}/v1/${path}`;
    const headers = {
      "content-type": "application/json",
      "x-caller-kind": caller.kind,
      ...(caller.subject ? { "x-caller-subject": caller.subject } : {}),
      "user-agent": request.headers.get("user-agent") || "firehorse-doors",
    };
    try {
      const init = {
        method: operation.method || "GET",
        headers,
        ...(operation.method && operation.method !== "GET" ? { body: JSON.stringify(input ?? {}) } : {}),
      };
      const res = await fetch(url, init);
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) return unauthorized(env, manifest);
        return json(body, res.status);
      }
      return json(body, res.status);
    } catch {
      if (env.DOORS_CORE_STUB === "true" || !env.CORE_API_URL) {
        return json({
          subject: caller.subject || "sample-user",
          tier: "signed_in",
          stub: true,
        });
      }
      return json({ error: "core_unreachable" }, 502);
    }
  }

  const output = await runEdgeHandler(operation.slug, input);
  return json(output);
}

/** @param {import("./manifest.mjs").loadManifest extends Function ? ReturnType<typeof import("./manifest.mjs").loadManifest> : unknown} manifest @param {string} method @param {string} pathname */
export function matchOperation(manifest, method, pathname) {
  const prefix = "/api/v1/";
  if (!pathname.startsWith(prefix)) return null;
  const rest = pathname.slice(prefix.length).replace(/\/$/, "");
  for (const op of manifest.operations || []) {
    const segs = (op.segments || []).join("/");
    const matchPath = rest === segs || (rest === "" && segs === "");
    if (!matchPath) continue;
    const opMethod = (op.method || "GET").toUpperCase();
    if (opMethod !== method.toUpperCase() && method !== "OPTIONS") continue;
    return op;
  }
  return null;
}

/** @param {Request} request @param {Record<string, unknown>} env @param {ReturnType<typeof import("./manifest.mjs").loadManifest>} manifest */
export async function handleRestOperation(request, env, manifest) {
  const url = new URL(request.url);
  if (url.pathname === "/api/v1/openapi.json") {
    const { getOpenapiDocument } = await import("./manifest.mjs");
    return json(getOpenapiDocument(manifest));
  }

  const operation = matchOperation(manifest, request.method, url.pathname);
  if (!operation) return notFound(env, manifest);

  if (request.method.toUpperCase() !== (operation.method || "GET").toUpperCase()) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          allow: operation.method || "GET",
          "access-control-allow-methods": operation.method || "GET",
          "access-control-allow-origin": "*",
        },
      });
    }
    return methodNotAllowed(env, manifest);
  }

  const caller = resolveRestCaller(request, env);
  let input = {};
  if (request.method !== "GET" && request.method !== "HEAD") {
    try {
      input = await request.json();
    } catch {
      input = {};
    }
  }
  return dispatchOperation(env, manifest, operation, caller, input, request);
}

export { callerFromMcpContext, resolveRestCaller, checkAccess };