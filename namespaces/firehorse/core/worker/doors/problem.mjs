/** RFC 9457 Problem Details for door errors. */
const PROBLEM = "application/problem+json";

export function problem(env, { status, title, type, detail, code }) {
  const base = String(env.ERROR_TYPE_BASE || "https://firehorse.design/errors/").replace(/\/?$/, "/");
  return { type: type.startsWith("http") ? type : `${base}${type}`, title, status, ...(detail ? { detail } : {}), ...(code ? { code } : {}) };
}

/** A Problem Details body as the response, with its status. */
export function problemResponse(body, headers = {}) {
  return new Response(JSON.stringify(body), { status: body.status, headers: { "content-type": PROBLEM, ...headers } });
}

export const notFound = (env, detail = "No operation here.") =>
  problem(env, { status: 404, title: "Not found", type: "not-found", detail, code: "not_found" });

export const unauthenticated = (env, detail = "Sign in: send a Rascode API key (Bearer rascode_...) or connect through OAuth.") =>
  problem(env, { status: 401, title: "Sign in to call this operation", type: "unauthenticated", detail, code: "unauthenticated" });

export const rateLimited = (env) =>
  problem(env, { status: 429, title: "Too many requests", type: "rate-limited", detail: "Public operation rate limit exceeded. Wait a minute, or sign in.", code: "rate_limited" });

export const methodNotAllowed = (env, allow) =>
  problem(env, { status: 405, title: "Method not allowed", type: "method-not-allowed", detail: `This operation takes ${allow.join(", ")}.`, code: "method_not_allowed" });

export const badRequest = (env, detail) => problem(env, { status: 400, title: "Bad request", type: "bad-request", detail, code: "bad_request" });

export const coreUnavailable = (env, detail = "The core doors are not reachable from here.") =>
  problem(env, { status: 503, title: "Service unavailable", type: "core-unavailable", detail, code: "core_unavailable" });
