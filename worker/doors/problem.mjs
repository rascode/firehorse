/** RFC 9457 Problem Details for door errors. */
export function problemResponse(env, manifest, { status, title, type, detail, code }) {
  const base = manifest?.error_type_base || env.ERROR_TYPE_BASE || "https://firehorse.design/errors/";
  const typeUri = type.startsWith("http") ? type : `${base.replace(/\/?$/, "/")}${type}`;
  const body = { type: typeUri, title, status, ...(detail ? { detail } : {}), ...(code ? { code } : {}) };
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/problem+json" },
  });
}

export function notFound(env, manifest, detail = "Unknown operation.") {
  return problemResponse(env, manifest, {
    status: 404,
    title: "Not Found",
    type: "not-found",
    detail,
    code: "not_found",
  });
}

export function unauthorized(env, manifest, detail = "Sign in or send a valid API key.") {
  return problemResponse(env, manifest, {
    status: 401,
    title: "Unauthorized",
    type: "unauthorized",
    detail,
    code: "unauthorized",
  });
}

export function rateLimited(env, manifest) {
  return problemResponse(env, manifest, {
    status: 429,
    title: "Too Many Requests",
    type: "rate-limited",
    detail: "Public operation rate limit exceeded.",
    code: "rate_limited",
  });
}

export function methodNotAllowed(env, manifest) {
  return problemResponse(env, manifest, {
    status: 405,
    title: "Method Not Allowed",
    type: "method-not-allowed",
    detail: "HTTP method does not match the operation.",
    code: "method_not_allowed",
  });
}