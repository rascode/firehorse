// The contract at fixed addresses (capabilities C5d), below api_base:
//   GET /openapi.json             the version this site serves, from the manifest (info.version = the contract version),
//                                 with its ETag; If-None-Match with that ETag answers 304
//   GET /openapi/{version}.json   that version: this site's from the manifest, any other released one from the core doors
//   GET /changes, /changes.atom   the changelog feed, newest first (JSON, Atom), from the core doors
// The manifest's contract block is generated with it (doors site --app firehorse); never edit it here.
import { contractCore } from "./core.mjs";
import { coreUnavailable, problemResponse } from "./problem.mjs";

const VERSION_PATH = /^\/openapi\/(\d+)\.json$/;

/** Whether an If-None-Match header names this ETag (or is *). Weak validators match too. */
export function etagMatches(header, etag) {
  if (!header || !etag) return false;
  return header.split(",").some((t) => {
    const v = t.trim().replace(/^W\//, "");
    return v === "*" || v === etag;
  });
}

function current(request, manifest, cache) {
  const etag = manifest.contract?.etag;
  const headers = { "content-type": "application/json", "cache-control": cache };
  if (etag) {
    headers.etag = etag;
    headers["x-contract-version"] = String(manifest.contract.version);
    if (etagMatches(request.headers.get("if-none-match"), etag)) {
      const { "content-type": _, ...rest } = headers;
      return new Response(null, { status: 304, headers: rest });
    }
  }
  return new Response(JSON.stringify(manifest.openapi), { status: 200, headers });
}

/** The contract route's response, or null when the path is not one of them. */
export async function handleContract(request, env, manifest) {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  const base = manifest.api_base || "/api/v1";
  const path = url.pathname.slice(base.length);
  if (path === "/openapi.json") return current(request, manifest, "public, max-age=60");
  const m = VERSION_PATH.exec(path);
  if (m && manifest.contract && Number(m[1]) === manifest.contract.version) return current(request, manifest, "public, max-age=31536000, immutable");
  if (!m && path !== "/changes" && path !== "/changes.json" && path !== "/changes.atom") return null;
  const res = await contractCore(env, { appKey: manifest.application, path, url: url.href, ifNoneMatch: request.headers.get("if-none-match") });
  if (!res) return problemResponse(coreUnavailable(env, "The contract history is served by the core doors, which are not reachable from here."));
  return new Response(res.body, { status: res.status, headers: res.headers });
}
