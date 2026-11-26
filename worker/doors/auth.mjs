/**
 * REST: Authorization Bearer API key (secret DOORS_REST_API_KEY).
 * MCP: OAuth via workers-oauth-provider when OAUTH_KV is bound; props carry subject on signed-in tools.
 */

/** @typedef {{ kind: "anonymous" | "api_key" | "oauth", subject?: string, props?: Record<string, unknown> }} Caller */

/** @param {Request} request @param {Record<string, unknown>} env */
export function resolveRestCaller(request, env) {
  const auth = request.headers.get("Authorization");
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice(7).trim();
    if (env.DOORS_REST_API_KEY && token === env.DOORS_REST_API_KEY) {
      return /** @type {Caller} */ ({ kind: "api_key", subject: "rest-api-key" });
    }
  }
  return { kind: "anonymous" };
}

/** @param {{ access?: string }} operation @param {Caller} caller */
export function checkAccess(operation, caller) {
  if (operation.access === "held") {
    return { allow: false, status: 404, reason: "not_found" };
  }
  if (operation.access === "signed_in") {
    const signed =
      caller.kind === "api_key" ||
      caller.kind === "oauth" ||
      (caller.kind !== "anonymous" && caller.subject);
    if (!signed) return { allow: false, status: 401, reason: "unauthorized" };
  }
  return { allow: true };
}

/** Map MCP auth context from OAuthProvider into a Caller. */
export function callerFromMcpContext(context) {
  const auth = context?.http?.authInfo;
  const props = auth?.extra?.props || {};
  if (auth?.token) {
    return /** @type {Caller} */ ({
      kind: "oauth",
      subject: String(props.userId || props.subject || "oauth-client"),
      props,
    });
  }
  return { kind: "anonymous" };
}