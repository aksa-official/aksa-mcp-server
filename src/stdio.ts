#!/usr/bin/env node
/**
 * Stdio transport entrypoint for local MCP clients (Claude Desktop, Cursor, Codex).
 * Reads newline-delimited JSON-RPC 2.0 requests from stdin and writes responses to stdout.
 */

import readline from "node:readline";
import type { JsonRpcRequest } from "./client.js";
import { AksaMcpServer } from "./server.js";

export function startStdioServer(): void {
  const server = new AksaMcpServer();
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return;
    }

    void (async () => {
      let request: JsonRpcRequest;
      try {
        request = JSON.parse(trimmed) as JsonRpcRequest;
      } catch {
        process.stdout.write(
          `${JSON.stringify({
            jsonrpc: "2.0",
            id: null,
            error: { code: -32700, message: "Parse error: invalid JSON" },
          })}\n`,
        );
        return;
      }

      const response = await server.handleRequest(request);
      if (request.id !== undefined) {
        process.stdout.write(`${JSON.stringify(response)}\n`);
      }
    })();
  });
}

startStdioServer();
