import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod/v4";
import { callerFromMcpContext, checkAccess } from "./auth.mjs";
import { dispatchOperation } from "./dispatch.mjs";
import { servableOperations } from "./manifest.mjs";

/**
 * @param {ReturnType<typeof import("./manifest.mjs").loadManifest>} manifest
 * @param {Record<string, unknown>} env
 */
export function createDoorsMcpFactory(manifest, env) {
  return function createServer(context) {
    const server = new McpServer({
      name: `${manifest.application || "firehorse"}-doors`,
      version: "0.0.0-sample",
    });

    const caller = callerFromMcpContext(context);

    for (const op of servableOperations(manifest)) {
      const toolName = op.mcp?.name;
      if (!toolName) continue;
      server.registerTool(
        toolName,
        {
          description: op.mcp.description || op.slug,
          inputSchema: z.object({}).passthrough(),
          annotations: op.mcp.annotations || {},
        },
        async (input) => {
          const access = checkAccess(op, caller);
          if (!access.allow) {
            const msg =
              access.reason === "unauthorized"
                ? "This operation requires sign-in."
                : "Operation not found.";
            return { content: [{ type: "text", text: JSON.stringify({ error: msg, code: access.reason }) }], isError: true };
          }
          const fakeRequest = new Request("https://doors.internal/mcp", { method: "POST" });
          const res = await dispatchOperation(env, manifest, op, caller, input, fakeRequest);
          const text = await res.text();
          return {
            content: [{ type: "text", text }],
            isError: res.status >= 400,
          };
        },
      );
    }
    return server;
  };
}

/** @param {ReturnType<typeof import("./manifest.mjs").loadManifest>} manifest @param {Record<string, unknown>} env */
export function createMcpHttpHandler(manifest, env) {
  const factory = createDoorsMcpFactory(manifest, env);
  return createMcpHandler(factory, { route: "/mcp" });
}