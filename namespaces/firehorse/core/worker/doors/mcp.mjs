// The MCP door (C5b): Streamable HTTP through the Cloudflare Agents SDK's stateless handler. tools/list is the
// manifest's tools as generated (their JSON Schemas verbatim, so the low-level Server, not McpServer's zod tools);
// tools/call runs the same path as REST (dispatch.mjs). As in C5, confirm and the idempotency key travel in _meta
// (rascode/confirm, rascode/idempotencyKey), and a refusal is an isError result carrying the Problem Details.
import { Server } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { runOperation } from "./dispatch.mjs";
import { operationByTool, servableOperations } from "./manifest.mjs";

export const CONFIRM_META = "rascode/confirm";
export const IDEMPOTENCY_META = "rascode/idempotencyKey";
export const PROBLEM_META = "rascode/problem";

/** A Fetch handler for /mcp, for one caller's credential. */
export function mcpHandler(env, manifest, credential) {
  const tools = servableOperations(manifest).map((op) => op.tool);
  return (request, workerEnv, ctx) => {
    const factory = () => {
      const server = new Server(
        { name: `${manifest.application}-doors`, version: "1.0.0" },
        {
          capabilities: { tools: { listChanged: false } },
          instructions: `Every tool is a ${manifest.application} capability operation, generated from its rows. Destructive tools need _meta ${CONFIRM_META}: true; writes need _meta ${IDEMPOTENCY_META}.`,
        },
      );
      server.setRequestHandler("tools/list", async () => ({ tools }));
      server.setRequestHandler("tools/call", async (req) => {
        const params = req.params || {};
        const op = operationByTool(manifest, params.name);
        if (!op) return { isError: true, content: [{ type: "text", text: `Unknown tool: ${params.name}` }] };
        const meta = params._meta && typeof params._meta === "object" ? params._meta : {};
        const args = params.arguments && typeof params.arguments === "object" && !Array.isArray(params.arguments) ? params.arguments : {};
        const result = await runOperation(env, request, manifest, op, credential, args, {
          door: "mcp",
          confirmed: meta[CONFIRM_META] === true,
          idempotencyKey: typeof meta[IDEMPOTENCY_META] === "string" ? meta[IDEMPOTENCY_META] : null,
        });
        if (result.ok) return { content: [{ type: "text", text: JSON.stringify(result.output) }], structuredContent: result.output };
        return { isError: true, content: [{ type: "text", text: JSON.stringify(result.problem) }], _meta: { [PROBLEM_META]: result.problem } };
      });
      return server;
    };
    return createMcpHandler(factory, { route: "/mcp" })(request, workerEnv, ctx);
  };
}
