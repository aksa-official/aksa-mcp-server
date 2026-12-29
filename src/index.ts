#!/usr/bin/env node
/**
 * Aksa MCP Server — Public TypeScript starter entrypoint.
 *
 * Remote Streamable HTTP endpoint: https://aksaspace.com/api/mcp
 * Documentation: https://aksaspace.com/docs
 */

export const AKSA_MCP_URL = process.env.AKSA_MCP_URL ?? "https://aksaspace.com/api/mcp";

export const AKSA_TOOL_DOMAINS = {
  profile: 3,
  notifications: 5,
  rooms: 10,
  discover: 3,
  actions: 8,
  share: 3,
  posts: 2,
  utility: 1,
  miniApps: 7,
} as const;

export const AKSA_TOTAL_TOOLS = Object.values(AKSA_TOOL_DOMAINS).reduce(
  (sum, count) => sum + count,
  0,
);

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id: number | string;
  method: string;
  params?: Record<string, unknown>;
}

/**
 * Send a JSON-RPC request to the remote Aksa MCP server using a Personal Access Key
 * or OAuth 2.1 access token.
 */
export async function callAksaMcp(
  request: JsonRpcRequest,
  options: { token?: string; url?: string } = {},
): Promise<unknown> {
  const token = options.token ?? process.env.AKSA_MCP_TOKEN;
  const url = options.url ?? AKSA_MCP_URL;

  if (!token) {
    throw new Error(
      "Missing AKSA_MCP_TOKEN. Set it to your Personal Access Key (aksa_pat_...) or OAuth token.",
    );
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Aksa MCP request failed (${response.status}): ${body}`);
  }

  return response.json();
}

async function main(): Promise<void> {
  const token = process.env.AKSA_MCP_TOKEN;

  if (!token) {
    console.log("Aksa MCP Server starter");
    console.log(`Endpoint: ${AKSA_MCP_URL}`);
    console.log(`Tools: ${AKSA_TOTAL_TOOLS} bounded notification-first tools across 9 domains`);
    console.log("Docs: https://aksaspace.com/docs");
    console.log("");
    console.log("Set AKSA_MCP_TOKEN=aksa_pat_... to run a connectivity check.");
    return;
  }

  const result = await callAksaMcp(
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
    },
    { token },
  );

  console.log(JSON.stringify(result, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
