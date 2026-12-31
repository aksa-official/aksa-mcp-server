/**
 * MCP JSON-RPC 2.0 request dispatcher for the Aksa MCP Server.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { AksaMcpClient, type JsonRpcRequest, type JsonRpcResponse } from "./client.js";
import type { ConfigOverrides } from "./config.js";
import { AksaMcpError, createAksaError } from "./errors.js";
import { getPrompt, listPrompts } from "./prompts.js";
import { listResources, readResource } from "./resources.js";
import { ALL_TOOLS, executeTool, toMcpToolDescriptor } from "./tools/index.js";

export const MCP_PROTOCOL_VERSION = "2024-11-05";
/**
 * The package's own version, read once from package.json (always shipped with the package). One source of truth:
 * the server used to carry its own literal and drifted a release behind what npm published.
 */
const PACKAGE_VERSION: string = (() => {
  try {
    const pkg = JSON.parse(readFileSync(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8")) as {
      version?: unknown;
    };
    return typeof pkg.version === "string" && pkg.version.length > 0 ? pkg.version : "0.0.0";
  } catch {
    return "0.0.0";
  }
})();

export const SERVER_INFO = {
  name: "aksa-mcp-server",
  version: PACKAGE_VERSION,
} as const;

export class AksaMcpServer {
  public readonly client: AksaMcpClient;

  constructor(config: ConfigOverrides = {}, fetchImpl?: typeof fetch) {
    this.client = new AksaMcpClient(config, fetchImpl);
  }

  async handleRequest(request: JsonRpcRequest): Promise<JsonRpcResponse> {
    const id = request.id ?? null;

    try {
      switch (request.method) {
        case "initialize":
          return {
            jsonrpc: "2.0",
            id,
            result: {
              protocolVersion: MCP_PROTOCOL_VERSION,
              capabilities: {
                tools: {},
                resources: {},
                prompts: {},
              },
              serverInfo: SERVER_INFO,
            },
          };

        case "notifications/initialized":
        case "notifications/cancelled":
          return { jsonrpc: "2.0", id, result: {} };

        case "ping":
          return { jsonrpc: "2.0", id, result: {} };

        case "tools/list":
          return {
            jsonrpc: "2.0",
            id,
            result: {
              tools: ALL_TOOLS.map(toMcpToolDescriptor),
            },
          };

        case "tools/call": {
          const params = request.params ?? {};
          if (typeof params.name !== "string" || params.name.trim().length === 0) {
            throw createAksaError(
              "VALIDATION_ERROR",
              'Missing required string parameter "name" for tools/call.',
              { statusCode: 400 },
            );
          }
          if (
            params.arguments !== undefined &&
            (typeof params.arguments !== "object" ||
              params.arguments === null ||
              Array.isArray(params.arguments))
          ) {
            throw createAksaError(
              "VALIDATION_ERROR",
              'Parameter "arguments" for tools/call must be a JSON object.',
              { statusCode: 400 },
            );
          }
          const args = (params.arguments as Record<string, unknown> | undefined) ?? {};
          const result = await executeTool(this.client, params.name, args);
          return { jsonrpc: "2.0", id, result };
        }

        case "resources/list":
          return {
            jsonrpc: "2.0",
            id,
            result: { resources: listResources() },
          };

        case "resources/read": {
          const uri = typeof request.params?.uri === "string" ? request.params.uri : "";
          return {
            jsonrpc: "2.0",
            id,
            result: readResource(uri),
          };
        }

        case "prompts/list":
          return {
            jsonrpc: "2.0",
            id,
            result: { prompts: listPrompts() },
          };

        case "prompts/get": {
          const name = typeof request.params?.name === "string" ? request.params.name : "";
          const rawArgs = request.params?.arguments;
          const args =
            rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs)
              ? (rawArgs as Record<string, string>)
              : {};
          return {
            jsonrpc: "2.0",
            id,
            result: getPrompt(name, args),
          };
        }

        default:
          return {
            jsonrpc: "2.0",
            id,
            error: {
              code: -32601,
              message: `Method not found: ${request.method}`,
            },
          };
      }
    } catch (error: unknown) {
      if (error instanceof AksaMcpError) {
        return {
          jsonrpc: "2.0",
          id,
          error: {
            code: error.code === "VALIDATION_ERROR" ? -32602 : -32000,
            message: error.message,
            data: error.toJSON(),
          },
        };
      }

      return {
        jsonrpc: "2.0",
        id,
        error: {
          code: -32603,
          message: error instanceof Error ? error.message : String(error),
        },
      };
    }
  }
}
