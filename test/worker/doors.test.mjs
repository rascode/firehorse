// Unit checks for the doors (C5b): routing, the tier check, the sign-in layer and the REST door against the sample
// manifest, with the core stubbed (no wrangler, no network). The MCP door needs workerd (agents imports
// cloudflare:workers), so dev-smoke.mjs checks it under wrangler dev. The served manifest gets worker/doors/check.mjs.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkAccess, oauthCredential, restCredential } from "../../worker/doors/auth.mjs";
import { handleRest, queryInput } from "../../worker/doors/dispatch.mjs";
import { findOperation, loadManifest, servableOperations } from "../../worker/doors/manifest.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const sample = JSON.parse(readFileSync(join(root, "worker/doors/manifest.sample.json"), "utf8"));
const errors = [];
const expect = (ok, msg) => {
  if (!ok) errors.push(msg);
};
const KEY = "rascode_test_key";
const req = (path, init = {}) => new Request(`http://127.0.0.1:8787${path}`, init);

// The core, as the CORE service binding: records each call; answers ok for the sample key, refuses anything else.
const calls = [];
const env = {
  ERROR_TYPE_BASE: "https://firehorse.design/errors/",
  CORE: {
    async call(c) {
      calls.push(c);
      if (c.credential.kind === "api_key" && c.credential.token === KEY) return { ok: true, status: 200, output: { subject: "person", slug: c.slug } };
      return { ok: false, status: 403, problem: { type: "about:blank", title: "Forbidden", status: 403, code: "forbidden" } };
    },
    async identify(token) {
      return token === KEY ? { personId: "p-1" } : null;
    },
    async contract(c) {
      calls.push({ contract: c.path });
      if (c.path === "/openapi/2.json") return { status: 200, headers: { "content-type": "application/json" }, body: JSON.stringify({ openapi: "3.1.0", info: { version: "2" } }) };
      if (c.path === "/changes") return { status: 200, headers: { "content-type": "application/json" }, body: JSON.stringify({ application: c.appKey, versions: [] }) };
      return { status: 404, headers: { "content-type": "application/problem+json" }, body: "{}" };
    },
  },
};

// Manifest and routing.
expect(loadManifest().application === "firehorse", "the generated manifest loads");
expect(servableOperations(sample).length === 2, "a held operation is not servable");
expect(findOperation(sample, "GET", "/api/v1/catalog/summary")?.op?.slug === "index-summary", "GET route matches");
expect(findOperation(sample, "POST", "/api/v1/catalog/summary")?.allow?.[0] === "GET", "wrong method gives allow");
expect(findOperation(sample, "GET", "/api/v1/draft/spec") === null, "held route is not found");
// C5f: a {id} route captures the id, and a literal route wins over a template.
const templated = {
  api_base: "/api/v1",
  operations: [
    { slug: "css-get", path: "/firehorse/components/{id}/code/css", method: "GET", access: "public" },
    { slug: "get", path: "/firehorse/components/{id}", method: "GET", access: "public" },
    { slug: "sets", path: "/firehorse/components/sets", method: "GET", access: "public" },
  ],
};
expect(findOperation(templated, "GET", "/api/v1/firehorse/components/c%201/code/css")?.fields?.id === "c 1", "a {id} route captures the id");
expect(findOperation(templated, "GET", "/api/v1/firehorse/components/sets")?.op?.slug === "sets", "a literal route wins over a template");
expect(findOperation(templated, "GET", "/api/v1/firehorse/components/c2")?.op?.slug === "get", "a template matches any other id");
expect(findOperation(templated, "DELETE", "/api/v1/firehorse/components/c2")?.allow?.[0] === "GET", "a template with the wrong method gives allow");
expect(JSON.stringify(queryInput(new URLSearchParams("input=%7B%22a%22%3A1%7D&b=2"))) === '{"a":1,"b":2}', "GET input from input= and parameters");

// The sign-in layer and the tier check.
const [pub, signed, held] = sample.operations;
expect(restCredential(req("/")).kind === "anonymous", "no header is anonymous");
expect(restCredential(req("/", { headers: { authorization: `Bearer ${KEY}` } })).kind === "api_key", "rascode_ bearer is an API key");
expect(restCredential(req("/", { headers: { authorization: "Bearer other" } })).kind === "invalid", "other bearer is invalid");
expect(oauthCredential({ personId: "p", clientId: "c" }).kind === "oauth", "OAuth props are an OAuth credential");
expect(checkAccess(signed, { kind: "anonymous" }).status === 401, "signed-in refuses anonymous");
expect(checkAccess(pub, { kind: "anonymous" }).allow, "public allows anonymous");
expect(checkAccess(held, { kind: "api_key", token: KEY }).status === 404, "held is never served");

const routeDoors = (request, e, _ctx, manifest) => {
  const { pathname } = new URL(request.url);
  return pathname.startsWith(`${manifest.api_base}/`) ? handleRest(request, e, manifest) : Promise.resolve(null);
};

// REST.
let res = await routeDoors(req("/api/v1/catalog/summary"), env, {}, sample);
expect(res.status === 200 && (await res.json()).families === 12, "public edge read runs here");
res = await routeDoors(req("/api/v1/me/profile"), env, {}, sample);
let body = await res.json();
expect(res.status === 401 && res.headers.get("content-type") === "application/problem+json" && body.status === 401, "signed out signed-in REST call: 401 Problem Details");
expect(calls.length === 0, "a refused call is not forwarded");
res = await routeDoors(req("/api/v1/me/profile?input=%7B%7D", { headers: { authorization: `Bearer ${KEY}`, "idempotency-key": "k1" } }), env, {}, sample);
expect(res.status === 200 && (await res.json()).slug === "caller-profile", "signed-in core read is forwarded");
expect(calls[0]?.credential?.token === KEY && calls[0]?.appKey === "firehorse" && calls[0]?.door === "rest" && calls[0]?.idempotencyKey === "k1", "the core gets the caller's own credential and the headers");
res = await routeDoors(req("/api/v1/draft/spec"), env, {}, sample);
expect(res.status === 404 && res.headers.get("content-type") === "application/problem+json", "held: 404 Problem Details");
res = await routeDoors(req("/api/v1/nothing"), env, {}, sample);
expect(res.status === 404, "unknown: 404");
res = await handleRest(req("/api/v1/openapi.json"), env, sample);
expect(res.status === 200 && (await res.json()).openapi === "3.1.0", "openapi.json served from the manifest");
// The contract (C5d): ETag and 304, this site's version from the manifest, others and the feed from the core.
const etag = sample.contract.etag;
expect(res.headers.get("etag") === etag && res.headers.get("x-contract-version") === "3", "openapi.json carries the contract ETag and version");
res = await handleRest(req("/api/v1/openapi.json", { headers: { "if-none-match": etag } }), env, sample);
expect(res.status === 304 && (await res.text()) === "", "If-None-Match with the ETag answers 304");
res = await handleRest(req("/api/v1/openapi.json", { headers: { "if-none-match": '"other"' } }), env, sample);
expect(res.status === 200, "another ETag gets the document");
res = await handleRest(req("/api/v1/openapi/3.json"), env, sample);
expect(res.status === 200 && res.headers.get("etag") === etag, "this site's version is served from the manifest");
res = await handleRest(req("/api/v1/openapi/2.json"), env, sample);
expect(res.status === 200 && (await res.json()).info.version === "2", "an older version comes from the core");
res = await handleRest(req("/api/v1/changes"), env, sample);
expect(res.status === 200 && (await res.json()).application === "firehorse", "the changes feed comes from the core");
expect((await routeDoors(req("/elsewhere"), env, {}, sample)) === null, "other paths are not the doors'");

// The served manifest passes the deploy check.
const check = spawnSync(process.execPath, [join(root, "worker/doors/check.mjs")], { encoding: "utf8" });
expect(check.status === 0, `worker/doors/check.mjs on manifest.json: ${check.stderr || check.stdout}`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("worker doors unit tests ok");
