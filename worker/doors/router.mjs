import { handleRestOperation } from "./dispatch.mjs";
import { loadManifest } from "./manifest.mjs";
import { handleMcpWithOAuth } from "./oauth.mjs";

/** @param {Request} request @param {Record<string, unknown>} env @param {ExecutionContext} ctx */
export async function routeDoors(request, env, ctx) {
  const url = new URL(request.url);
  const manifest = loadManifest(env);

  if (url.pathname === "/mcp" || url.pathname.startsWith("/mcp/")) {
    return handleMcpWithOAuth(env, request, ctx);
  }
  if (
    url.pathname.startsWith("/oauth") ||
    url.pathname === "/authorize" ||
    url.pathname.startsWith("/.well-known/oauth")
  ) {
    return handleMcpWithOAuth(env, request, ctx);
  }
  if (url.pathname.startsWith("/api/v1/")) {
    return handleRestOperation(request, env, manifest);
  }
  return null;
}