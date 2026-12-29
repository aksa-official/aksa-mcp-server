#!/usr/bin/env node
/**
 * Stdio transport entrypoint for local MCP clients (Claude, Cursor, Grok Bot, Instinct).
 * Reads newline-delimited JSON-RPC 2.0 requests from stdin and writes responses to stdout.
 */

import { realpathSync } from "node:fs";
import { resolve } from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import type { JsonRpcRequest } from "./client.js";
import type { ConfigOverrides } from "./config.js";
import { AksaMcpServer } from "./server.js";

export interface StdioServerOptions {
  input?: NodeJS.ReadableStream;
  output?: NodeJS.WritableStream;
  server?: AksaMcpServer;
  config?: ConfigOverrides;
  fetchImpl?: typeof fetch;
}

export interface StdioServerHandle {
  server: AksaMcpServer;
  rl: readline.Interface;
  close: () => void;
}

function isDirectStdioExecution(): boolean {
  if (!process.argv[1]) {
    return false;
  }
  const modulePath = fileURLToPath(import.meta.url);
  try {
    return realpathSync(process.argv[1]) === realpathSync(modulePath);
  } catch {
    return resolve(process.argv[1]) === resolve(modulePath);
  }
}

export function startStdioServer(options: StdioServerOptions = {}): StdioServerHandle {
  const input = options.input ?? process.stdin;
  const output = options.output ?? process.stdout;
  const server = options.server ?? new AksaMcpServer(options.config, options.fetchImpl);

  const rl = readline.createInterface({
    input,
    crlfDelay: Infinity,
  });

  let queue = Promise.resolve();

  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return;
    }

    queue = queue.then(async () => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        output.write(
          `${JSON.stringify({
            jsonrpc: "2.0",
            id: null,
            error: { code: -32700, message: "Parse error: invalid JSON" },
          })}\n`,
        );
        return;
      }

      if (
        typeof parsed !== "object" ||
        parsed === null ||
        Array.isArray(parsed) ||
        typeof (parsed as Record<string, unknown>).method !== "string"
      ) {
        const rawId =
          parsed && typeof parsed === "object" && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>).id
            : undefined;
        const id = typeof rawId === "string" || typeof rawId === "number" ? rawId : null;
        output.write(
          `${JSON.stringify({
            jsonrpc: "2.0",
            id,
            error: {
              code: -32600,
              message: 'Invalid Request: expected JSON-RPC object with string "method"',
            },
          })}\n`,
        );
        return;
      }

      const request = parsed as JsonRpcRequest;
      try {
        const response = await server.handleRequest(request);
        if (request.id !== undefined) {
          output.write(`${JSON.stringify(response)}\n`);
        }
      } catch (error: unknown) {
        if (request.id !== undefined) {
          output.write(
            `${JSON.stringify({
              jsonrpc: "2.0",
              id: request.id,
              error: {
                code: -32603,
                message: error instanceof Error ? error.message : String(error),
              },
            })}\n`,
          );
        }
      }
    });
  });

  return {
    server,
    rl,
    close: () => rl.close(),
  };
}

if (isDirectStdioExecution()) {
  startStdioServer();
}
