/**
 * MCP JSON-RPC 2.0 request dispatcher for the Aksa MCP Server.
 */

import { AksaMcpClient, type JsonRpcRequest, type JsonRpcResponse } from "./client.js";
import type { ConfigOverrides } from "./config.js";
import { AksaMcpError } from "./errors.js";
import { getPrompt, listPrompts } from "./prompts.js";
import { listResources, readResource } from "./resources.js";
import { ALL_TOOLS, executeTool, toMcpToolDescriptor } from "./tools/index.js";

export const MCP_PROTOCOL_VERSION = "2024-11-05";
export const SERVER_INFO = {
  name: "aksa-mcp-server",
  version: "0.2.0",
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
          const name = typeof params.name === "string" ? params.name : "";
          const args =
            params.arguments && typeof params.arguments === "object"
              ? (params.arguments as Record<string, unknown>)
              : {};
          const result = await executeTool(this.client, name, args);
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
          const args =
            request.params?.arguments && typeof request.params.arguments === "object"
              ? (request.params.arguments as Record<string, string>)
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
            code: -32000,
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
