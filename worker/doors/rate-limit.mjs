// Rate limits for public operations: the Workers rate limiting binding (PUBLIC_RATE_LIMITER) when bound, else a
// per-IP KV counter (DOORS_RATE_LIMIT), else none (local runs). Signed-in calls are limited in the core.
const PUBLIC_LIMIT = 120;

/** Whether this public call is over its limit. */
export async function overPublicLimit(request, env, operation) {
  if (operation.access !== "public") return false;
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  if (env.PUBLIC_RATE_LIMITER && typeof env.PUBLIC_RATE_LIMITER.limit === "function") {
    const { success } = await env.PUBLIC_RATE_LIMITER.limit({ key: ip });
    return !success;
  }
  if (env.DOORS_RATE_LIMIT && typeof env.DOORS_RATE_LIMIT.get === "function") {
    const key = `rl:${ip}:${operation.slug}`;
    const count = Number(await env.DOORS_RATE_LIMIT.get(key)) || 0;
    if (count >= PUBLIC_LIMIT) return true;
    await env.DOORS_RATE_LIMIT.put(key, String(count + 1), { expirationTtl: 60 });
  }
  return false;
}
