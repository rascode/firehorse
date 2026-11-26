import { OAuthProvider } from "@cloudflare/workers-oauth-provider";
import { createMcpHttpHandler } from "./mcp.mjs";
import { loadManifest } from "./manifest.mjs";

const consentHtml = (details) => `<!DOCTYPE html><html><head><title>Authorize MCP</title></head><body>
<h1>Firehorse MCP</h1>
<p>Client: ${details?.clientName || "unknown"}</p>
<p>Scopes: ${(details?.scope || []).join(", ")}</p>
<p>C5 will replace this consent page.</p>
<form method="POST"><button name="decision" value="approve">Approve</button></form>
</body></html>`;

/** Minimal /authorize for the combined OAuthProvider (frame only). */
const defaultHandler = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const oauth = env.OAUTH_PROVIDER;
    if (!oauth) return new Response("OAuth not configured", { status: 503 });
    if (url.pathname === "/authorize" && request.method === "GET") {
      const authRequest = await oauth.parseAuthRequest(request);
      const details = await oauth.describeConsent(authRequest);
      const consent = await oauth.beginConsent(authRequest);
      consent.headers.set("Content-Type", "text/html; charset=utf-8");
      return new Response(consentHtml(details), { headers: consent.headers });
    }
    if (url.pathname === "/authorize" && request.method === "POST") {
      const form = await request.formData();
      const handle = String(form.get("handle") || "");
      if (form.get("decision") !== "approve") {
        const denied = await oauth.denyConsent(request, handle);
        return new Response(null, { status: 302, headers: denied.headers });
      }
      const approved = await oauth.approveConsent(request, handle, {
        scope: form.getAll("scope").map(String),
      });
      const { redirectTo } = await oauth.completeAuthorization({
        request: approved.request,
        userId: "doors-sample-user",
        metadata: {},
        props: { userId: "doors-sample-user", subject: "doors-sample-user" },
        scope: approved.request.scope,
      });
      return Response.redirect(redirectTo, 302);
    }
    return new Response("Not found", { status: 404 });
  },
};

/**
 * @param {Record<string, unknown>} env
 * @param {Request} request
 * @param {ExecutionContext} ctx
 */
/** @type {InstanceType<typeof OAuthProvider> | null} */
let doorsOAuthProvider = null;

export function handleMcpWithOAuth(env, request, ctx) {
  const manifest = loadManifest(env);
  const mcpHandler = createMcpHttpHandler(manifest, env);
  if (!env.OAUTH_KV) {
    return mcpHandler(request, env, ctx);
  }
  if (!doorsOAuthProvider) {
    const resource = String(env.MCP_RESOURCE || new URL(request.url).origin + "/mcp");
    doorsOAuthProvider = new OAuthProvider({
      authorizeEndpoint: "/authorize",
      tokenEndpoint: "/oauth/token",
      clientRegistrationEndpoint: "/oauth/register",
      apiRoute: "/mcp",
      apiHandler: {
        fetch: (req, e, c) => mcpHandler(req, e, c),
      },
      defaultHandler,
      scopesSupported: ["mcp:read", "mcp:write"],
      resourceMetadata: {
        resource,
        authorization_servers: [String(env.MCP_AUTHORITY || new URL(request.url).origin)],
      },
      requiredScopes: ["mcp:read"],
      clientIdMetadataDocumentEnabled: true,
    });
  }
  return doorsOAuthProvider.fetch(request, env, ctx);
}