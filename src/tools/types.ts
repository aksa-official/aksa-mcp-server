/**
 * Shared types for Aksa MCP domain tool definitions.
 */

import type { ToolAnnotations } from "../annotations.js";
import type { AksaMcpClient } from "../client.js";

export type ToolDomain =
  | "profile"
  | "notifications"
  | "rooms"
  | "discover"
  | "actions"
  | "share"
  | "posts"
  | "utility"
  | "miniApps";

export type NotificationTier = "push_and_in_app" | "in_app_only" | "activity_only";

export interface JsonSchemaObject {
  type: "object";
  properties: Record<string, unknown>;
  required?: readonly string[];
  additionalProperties?: boolean;
}

export interface ToolDefinition {
  name: string;
  domain: ToolDomain;
  description: string;
  inputSchema: JsonSchemaObject;
  annotations: ToolAnnotations;
  notificationTier?: NotificationTier;
  requiresConfirmation?: boolean;
}

export interface ToolContext {
  client: AksaMcpClient;
}
