import { rateLimited } from "./problem.mjs";

const PUBLIC_LIMIT = 120;

/** @param {Request} request @param {Record<string, unknown>} env @param {{ access?: string, slug?: string }} operation @param {import("./manifest.mjs").loadManifest extends Function ? ReturnType<typeof import("./manifest.mjs").loadManifest> : unknown} manifest */
export async function enforcePublicRateLimit(request, env, operation, manifest) {
  if (operation.access !== "public") return null;
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = `rl:${ip}:${operation.slug || "op"}`;

  if (env.PUBLIC_RATE_LIMITER && typeof env.PUBLIC_RATE_LIMITER.limit === "function") {
    const { success } = await env.PUBLIC_RATE_LIMITER.limit({ key: ip });
    if (!success) return rateLimited(env, manifest);
    return null;
  }

  if (env.DOORS_RATE_LIMIT && typeof env.DOORS_RATE_LIMIT.get === "function") {
    const raw = await env.DOORS_RATE_LIMIT.get(key);
    const count = Number(raw) || 0;
    if (count >= PUBLIC_LIMIT) return rateLimited(env, manifest);
    await env.DOORS_RATE_LIMIT.put(key, String(count + 1), { expirationTtl: 60 });
    return null;
  }

  return null;
}