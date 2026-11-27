// One path for both doors (C5b): the tier check, the public rate limit, then the operation's runtime: edge runs here
// (edge-handlers.mjs), core is forwarded to the rascode-api Worker (core.mjs), whose C4 guard and C5 dispatcher decide
// the rest and write the one call log.
import { checkAccess, restCredential } from "./auth.mjs";
import { handleContract } from "./contract.mjs";
import { callCore } from "./core.mjs";
import { runEdgeHandler } from "./edge-handlers.mjs";
import { findOperation } from "./manifest.mjs";
import { badRequest, methodNotAllowed, notFound, problemResponse, rateLimited, unauthenticated } from "./problem.mjs";
import { overPublicLimit } from "./rate-limit.mjs";

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

/**
 * Run one operation for a credential: { ok: true, status, output } or { ok: false, status, problem }.
 * @param {{ door: "rest" | "mcp", confirmed?: boolean, idempotencyKey?: string | null }} options
 */
export async function runOperation(env, request, manifest, op, credential, input, options) {
  const access = checkAccess(op, credential);
  if (!access.allow) {
    const p = access.status === 404 ? notFound(env) : unauthenticated(env, credential.kind === "invalid" ? "That bearer is not a Rascode API key (rascode_...)." : undefined);
    return { ok: false, status: p.status, problem: p };
  }
  if (await overPublicLimit(request, env, op)) return { ok: false, status: 429, problem: rateLimited(env) };
  if (op.runtime === "edge") {
    const output = await runEdgeHandler(op.slug, input);
    return output ? { ok: true, status: 200, output } : { ok: false, status: 404, problem: notFound(env, `No edge handler for ${op.slug} in this Worker.`) };
  }
  return callCore(env, request, { appKey: manifest.application, slug: op.slug, credential, input, door: options.door, confirmed: options.confirmed === true, idempotencyKey: options.idempotencyKey ?? null });
}

/** A query value as JSON when it parses (numbers, booleans, objects), else the string. */
function queryValue(v) {
  try {
    return JSON.parse(v);
  } catch {
    return v;
  }
}

/** The input of a GET, as the C5 REST door reads it: `input` as JSON, then any other parameter on top. */
export function queryInput(params) {
  let input = {};
  const raw = params.get("input");
  if (raw !== null) {
    const parsed = queryValue(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    input = parsed;
  }
  for (const [k, v] of params) if (k !== "input") input[k] = queryValue(v);
  return input;
}

async function bodyInput(request) {
  const text = await request.text();
  try {
    const parsed = text.trim() ? JSON.parse(text) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** The REST door: the contract routes (contract.mjs: /api/v1/openapi.json, versions, changes), then one route per served operation. */
export async function handleRest(request, env, manifest) {
  const url = new URL(request.url);
  const contract = await handleContract(request, env, manifest);
  if (contract) return contract;
  const found = findOperation(manifest, request.method, url.pathname);
  if (!found) return problemResponse(notFound(env, `No operation at ${url.pathname}.`));
  if (found.allow) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { allow: found.allow.join(", ") } });
    return problemResponse(methodNotAllowed(env, found.allow), { allow: found.allow.join(", ") });
  }
  // C5f: GET and DELETE read the query, writes the body; a path field ({id}) wins over the same key in either.
  const input = request.method === "GET" || request.method === "DELETE" ? queryInput(url.searchParams) : await bodyInput(request);
  if (!input) return problemResponse(badRequest(env, "The input must be a JSON object."));
  Object.assign(input, found.fields);
  const result = await runOperation(env, request, manifest, found.op, restCredential(request), input, {
    door: "rest",
    confirmed: request.headers.get("confirm")?.toLowerCase() === "true",
    idempotencyKey: request.headers.get("idempotency-key"),
  });
  return result.ok ? json(result.output) : problemResponse(result.problem);
}
