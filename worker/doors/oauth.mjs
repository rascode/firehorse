// OAuth 2.1 for MCP clients (C5b), with @cloudflare/workers-oauth-provider over the OAUTH_KV namespace: dynamic client
// registration, the token endpoint, protected-resource metadata, and /mcp as the protected route. The grant's props
// carry the person who approved and the client: the core guard gives that client the person's grants, and it acts for
// the person on a person-scoped operation only through a delegation (C5e).
//
// Sign-in on the consent page is a Rascode API key for now (the core says whose it is; the key is not stored).
import { OAuthProvider } from "@cloudflare/workers-oauth-provider";
import { oauthCredential } from "./auth.mjs";
import { identifyCore } from "./core.mjs";
import { mcpHandler } from "./mcp.mjs";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const consentPage = ({ application, client, scopes, handle, error }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Connect ${esc(client)} to ${esc(application)}</title></head><body>
<main>
<h1>Connect ${esc(client)} to ${esc(application)}</h1>
<p>${esc(client)} asks to call ${esc(application)}'s operations for you${scopes.length ? ` (${esc(scopes.join(", "))})` : ""}. It gets your permissions, and acts for you on your own records only where you delegate it.</p>
${error ? `<p role="alert">${esc(error)}</p>` : ""}
<form method="post">
<input type="hidden" name="handle" value="${esc(handle)}">
<label>Your Rascode API key <input type="password" name="api_key" autocomplete="off" required></label>
<button name="decision" value="approve">Approve</button>
<button name="decision" value="deny" formnovalidate>Deny</button>
</form>
</main></body></html>`;

function consentHandler(manifest) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      const oauth = env.OAUTH_PROVIDER;
      if (url.pathname !== "/authorize") return new Response("Not found", { status: 404 });
      if (request.method === "GET") {
        const authRequest = await oauth.parseAuthRequest(request);
        const client = (await oauth.lookupClient(authRequest.clientId))?.clientName || authRequest.clientId;
        const consent = await oauth.beginConsent(authRequest);
        consent.headers.set("content-type", "text/html; charset=utf-8");
        return new Response(consentPage({ application: manifest.application, client, scopes: authRequest.scope || [], handle: consent.handle }), { headers: consent.headers });
      }
      if (request.method !== "POST") return new Response(null, { status: 405, headers: { allow: "GET, POST" } });
      const form = await request.formData();
      const handle = String(form.get("handle") || "");
      if (form.get("decision") !== "approve") {
        const denied = await oauth.denyConsent(request, handle);
        return new Response(null, { status: 302, headers: denied.headers });
      }
      const person = await identifyCore(env, request, String(form.get("api_key") || "").trim());
      if (!person?.personId) {
        return new Response(consentPage({ application: manifest.application, client: "This client", scopes: [], handle, error: "That API key is not valid, or it was revoked." }), {
          status: 401,
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }
      const approved = await oauth.approveConsent(request, handle);
      const { redirectTo } = await oauth.completeAuthorization({
        request: approved.request,
        userId: person.personId,
        metadata: {},
        scope: approved.request.scope,
        props: { personId: person.personId, clientId: approved.request.clientId },
      });
      approved.headers.set("location", redirectTo);
      return new Response(null, { status: 302, headers: approved.headers });
    },
  };
}

/** The provider for this request (built per request: no module-level state in the Worker). */
export function oauthProvider(env, manifest) {
  return new OAuthProvider({
    apiRoute: "/mcp",
    apiHandler: { fetch: (request, workerEnv, ctx) => mcpHandler(env, manifest, oauthCredential(ctx.props))(request, workerEnv, ctx) },
    defaultHandler: consentHandler(manifest),
    authorizeEndpoint: "/authorize",
    tokenEndpoint: "/oauth/token",
    clientRegistrationEndpoint: "/oauth/register",
    scopesSupported: ["mcp"],
    clientIdMetadataDocumentEnabled: true,
  });
}
