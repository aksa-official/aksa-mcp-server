#!/usr/bin/env node
/**
 * Aksa MCP Server — Public TypeScript entrypoint.
 *
 * Remote Streamable HTTP endpoint: https://aksaspace.com/api/mcp
 * Documentation: https://aksaspace.com/docs
 */

export * from "./annotations.js";
export * from "./cli.js";
export * from "./client.js";
export * from "./config.js";
export * from "./errors.js";
export * from "./formatters/index.js";
export * from "./health.js";
export * from "./logger.js";
export * from "./pagination.js";
export * from "./prompts.js";
export * from "./rate-limiter.js";
export * from "./resources.js";
export * from "./sanitize.js";
export * from "./server.js";
export * from "./tools/index.js";
export * from "./validator.js";

import { AksaMcpClient, type JsonRpcRequest } from "./client.js";
import { DEFAULT_AKSA_MCP_URL, loadConfig } from "./config.js";
import { AKSA_TOTAL_TOOLS } from "./tools/index.js";

export const AKSA_MCP_URL = process.env.AKSA_MCP_URL ?? DEFAULT_AKSA_MCP_URL;

export async function callAksaMcp(
  request: JsonRpcRequest,
  options: { token?: string; url?: string } = {},
): Promise<unknown> {
  const client = new AksaMcpClient({
    token: options.token,
    mcpUrl: options.url,
  });
  return client.send(request);
}

async function main(): Promise<void> {
  const config = loadConfig();

  if (!config.token) {
    console.log("Aksa MCP Server");
    console.log(`Endpoint: ${config.mcpUrl}`);
    console.log(`Tools: ${AKSA_TOTAL_TOOLS} bounded notification-first tools across 9 domains`);
    console.log("Docs: https://aksaspace.com/docs");
    console.log("");
    console.log("Set AKSA_MCP_TOKEN=aksa_pat_... to run a connectivity check.");
    return;
  }

  const client = new AksaMcpClient({
    mcpUrl: config.mcpUrl,
    token: config.token,
  });
  const result = await client.listTools();
  console.log(JSON.stringify(result, null, 2));
}

const isMainModule =
  typeof process !== "undefined" &&
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith("/dist/index.js") || process.argv[1].endsWith("\\dist\\index.js"));

if (isMainModule) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
