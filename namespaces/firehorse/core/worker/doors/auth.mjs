// The one sign-in layer of both doors (C5b). A caller arrives as a credential, which this Worker never turns into
// permissions itself: it checks the tier, then hands the credential, as it came, to the core doors (the rascode-api
// Worker), where the C4 guard decides with the person's grants, one permission set per operation.
//   REST: Authorization: Bearer rascode_... (a Rascode API key, iam.api_keys).
//   MCP:  OAuth 2.1 through workers-oauth-provider (oauth.mjs; the grant carries the person and the client), or the
//         same API key as the bearer.
// No credential is anonymous: public operations only.

/** @typedef {{ kind: "anonymous" } | { kind: "invalid" } | { kind: "api_key", token: string } | { kind: "oauth", clientId: string, personId: string }} Credential */

const API_KEY_PREFIX = "rascode_";

/** The bearer token of a request, or null. */
export function bearer(request) {
  const m = /^Bearer\s+(\S+)\s*$/i.exec(request.headers.get("authorization") || "");
  return m ? m[1] : null;
}

export const isApiKey = (token) => typeof token === "string" && token.startsWith(API_KEY_PREFIX);

/** @returns {Credential} */
export function restCredential(request) {
  if (!request.headers.get("authorization")) return { kind: "anonymous" };
  const token = bearer(request);
  return isApiKey(token) ? { kind: "api_key", token } : { kind: "invalid" };
}

/** The credential of an OAuth grant: the props oauth.mjs stored when the person approved the client. @returns {Credential} */
export function oauthCredential(props) {
  if (props && typeof props.personId === "string" && typeof props.clientId === "string") {
    return { kind: "oauth", clientId: props.clientId, personId: props.personId };
  }
  return { kind: "anonymous" };
}

/**
 * The tier check this Worker makes before anything runs or is forwarded: a held operation is never served (404), a
 * signed-in one needs a credential (401). Grants, enablement, keys, confirm and idempotency are the core's guard.
 */
export function checkAccess(operation, credential) {
  if (operation.access === "held") return { allow: false, status: 404, code: "not_found" };
  if (credential.kind === "invalid") return { allow: false, status: 401, code: "unauthenticated" };
  if (operation.access !== "public" && credential.kind === "anonymous") return { allow: false, status: 401, code: "unauthenticated" };
  return { allow: true };
}
