// Unit checks for doors manifest routing and access (no wrangler required).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildOperationIndex, loadManifest, servableOperations } from "../../worker/doors/manifest.mjs";
import { checkAccess, resolveRestCaller } from "../../worker/doors/auth.mjs";
import { matchOperation } from "../../worker/doors/dispatch.mjs";
import { runEdgeHandler } from "../../worker/doors/edge-handlers.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const manifest = JSON.parse(readFileSync(join(root, "worker/doors/manifest.sample.json"), "utf8"));
const errors = [];
const expect = (ok, msg) => {
  if (!ok) errors.push(msg);
};

expect(loadManifest({}).application === "firehorse", "default manifest loads");
expect(servableOperations(manifest).length === 2, "held op excluded from servable set");
expect(buildOperationIndex(manifest).size >= 2, "operation index built");

const pub = manifest.operations.find((o) => o.access === "public");
const signed = manifest.operations.find((o) => o.access === "signed_in");
const held = manifest.operations.find((o) => o.access === "held");

expect(
  matchOperation(manifest, "GET", `/api/v1/${pub.segments.join("/")}`)?.slug === pub.slug,
  "match public operation",
);
expect(checkAccess(signed, resolveRestCaller(new Request("http://x"), {})).allow === false, "signed_in blocks anonymous");
expect(checkAccess(signed, resolveRestCaller(new Request("http://x", { headers: { Authorization: "Bearer test" } }), { DOORS_REST_API_KEY: "test" })).allow === true, "signed_in allows api key");
expect(checkAccess(held, { kind: "api_key", subject: "x" }).allow === false, "held never served");

const edge = await runEdgeHandler("index-summary", {});
expect(edge.families === 12, "edge stub returns sample output");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("worker doors unit tests ok");