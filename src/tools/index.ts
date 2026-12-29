/**
 * Aggregated registry of all 42 bounded notification-first Aksa MCP tools
 * across 9 domains.
 */

import type { AksaMcpClient } from "../client.js";
import { createAksaError } from "../errors.js";
import { stripUnsafeKeys } from "../sanitize.js";
import { validateToolArgs } from "../validator.js";
import { actionTools } from "./actions.js";
import { discoverTools } from "./discover.js";
import { miniAppTools } from "./mini-apps.js";
import { notificationTools } from "./notifications.js";
import { postTools } from "./posts.js";
import { profileTools } from "./profile.js";
import { roomTools } from "./rooms.js";
import { shareTools } from "./share.js";
import type { ToolDefinition, ToolDomain } from "./types.js";
import { utilityTools } from "./utility.js";

export type { JsonSchemaObject, NotificationTier, ToolContext, ToolDefinition, ToolDomain } from "./types.js";

export const AKSA_TOOL_DOMAINS: Record<ToolDomain, number> = {
  profile: profileTools.length,
  notifications: notificationTools.length,
  rooms: roomTools.length,
  discover: discoverTools.length,
  actions: actionTools.length,
  share: shareTools.length,
  posts: postTools.length,
  utility: utilityTools.length,
  miniApps: miniAppTools.length,
};

export const ALL_TOOLS: readonly ToolDefinition[] = [
  ...profileTools,
  ...notificationTools,
  ...roomTools,
  ...discoverTools,
  ...actionTools,
  ...shareTools,
  ...postTools,
  ...utilityTools,
  ...miniAppTools,
];

export const AKSA_TOTAL_TOOLS = ALL_TOOLS.length;

const TOOL_MAP = new Map<string, ToolDefinition>(
  ALL_TOOLS.map((tool) => [tool.name, tool]),
);

export function getToolDefinition(name: string): ToolDefinition | undefined {
  return TOOL_MAP.get(name);
}

export function listToolsByDomain(domain: ToolDomain): readonly ToolDefinition[] {
  return ALL_TOOLS.filter((tool) => tool.domain === domain);
}

export function toMcpToolDescriptor(tool: ToolDefinition): Record<string, unknown> {
  return {
    name: tool.name,
    description: tool.description,
    inputSchema: tool.inputSchema,
    annotations: tool.annotations,
  };
}

/**
 * Forward a validated tool call to the remote Aksa MCP server.
 */
export async function executeTool(
  client: AksaMcpClient,
  name: string,
  args: Record<string, unknown> = {},
): Promise<unknown> {
  const tool = getToolDefinition(name);
  if (!tool) {
    throw createAksaError(
      "TOOL_NOT_FOUND",
      `Unknown Aksa MCP tool "${name}".`,
    );
  }

  const validation = validateToolArgs(tool.inputSchema, args);
  if (!validation.valid) {
    const summary = validation.issues.map((i) => `${i.path}: ${i.message}`).join("; ");
    throw createAksaError(
      "VALIDATION_ERROR",
      `Invalid arguments for tool "${name}": ${summary}`,
      { statusCode: 400 },
    );
  }

  const safeArgs = stripUnsafeKeys(args);
  return client.callTool(name, safeArgs);
}
