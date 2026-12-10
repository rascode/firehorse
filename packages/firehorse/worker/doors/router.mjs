// The doors' routes (C5b): /api/v1/... (REST), /mcp (MCP), and the OAuth endpoints when OAUTH_KV is bound.
//   /mcp with a Rascode API key as the bearer: served for that key.
//   /mcp with no credential: anonymous (public operations only) when OAuth is off or something public is served;
//        otherwise the OAuth provider answers 401 with its metadata, so an MCP client starts the sign-in.
//   /mcp with any other bearer: the OAuth provider checks it.
import { bearer, isApiKey } from "./auth.mjs";
import { handleRest } from "./dispatch.mjs";
import { hasPublicOperation, loadManifest } from "./manifest.mjs";
import { mcpHandler } from "./mcp.mjs";
import { oauthProvider } from "./oauth.mjs";
import { notFound, problemResponse, unauthenticated } from "./problem.mjs";

const OAUTH_PATHS = /^\/(authorize$|oauth\/|\.well-known\/oauth-)/;

/** The doors' response, or null when the path is not theirs. */
export async function routeDoors(request, env, ctx, manifest = loadManifest()) {
  const { pathname } = new URL(request.url);
  if (pathname === "/mcp" || pathname.startsWith("/mcp/")) {
    const token = bearer(request);
    if (isApiKey(token)) return mcpHandler(env, manifest, { kind: "api_key", token })(request, env, ctx);
    if (!request.headers.get("authorization") && (!env.OAUTH_KV || hasPublicOperation(manifest))) {
      return mcpHandler(env, manifest, { kind: "anonymous" })(request, env, ctx);
    }
    if (env.OAUTH_KV) return oauthProvider(env, manifest).fetch(request, env, ctx);
    return problemResponse(unauthenticated(env, "OAuth is not set up here: send a Rascode API key (Bearer rascode_...)."));
  }
  if (OAUTH_PATHS.test(pathname)) {
    return env.OAUTH_KV ? oauthProvider(env, manifest).fetch(request, env, ctx) : problemResponse(notFound(env, "OAuth is not set up here."));
  }
  if (pathname === manifest.api_base || pathname.startsWith(`${manifest.api_base}/`)) return handleRest(request, env, manifest);
  return null;
}
