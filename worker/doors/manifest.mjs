import defaultManifest from "./manifest.sample.json" with { type: "json" };
import openapiDoc from "./openapi.sample.json" with { type: "json" };

/** @typedef {import("./manifest.sample.json")} DoorsManifest */

/** Operations the door may expose (held entries are indexed but never served). */
export function loadManifest(env) {
  if (env.DOORS_MANIFEST_JSON) {
    try {
      return /** @type {DoorsManifest} */ (JSON.parse(env.DOORS_MANIFEST_JSON));
    } catch {
      return defaultManifest;
    }
  }
  return defaultManifest;
}

export function getOpenapiDocument(manifest) {
  if (manifest.openapi_inline) return manifest.openapi_inline;
  if (manifest.openapi_file === "openapi.sample.json") return openapiDoc;
  return openapiDoc;
}

/** @param {DoorsManifest} manifest */
export function buildOperationIndex(manifest) {
  /** @type {Map<string, import("./manifest.sample.json").operations[0]>} */
  const byRoute = new Map();
  for (const op of manifest.operations || []) {
    const path = `/api/v1/${(op.segments || []).join("/")}`.replace(/\/+$/, "") || "/api/v1";
    const key = `${op.method || "GET"} ${path}`;
    byRoute.set(key, op);
    byRoute.set(`* ${path}`, op);
  }
  return byRoute;
}

/** @param {DoorsManifest} manifest */
export function servableOperations(manifest) {
  return (manifest.operations || []).filter((op) => op.access !== "held");
}