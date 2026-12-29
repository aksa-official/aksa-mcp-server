/**
 * Native MCP documentation resources (`aksa://docs/...`).
 */

import { createAksaError } from "./errors.js";

export interface McpResource {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
  content: string;
}

export const AKSA_RESOURCES: readonly McpResource[] = [
  {
    uri: "aksa://docs/overview",
    name: "Aksa MCP Overview",
    description: "Architecture, notification-first rules, and tool domains.",
    mimeType: "text/markdown",
    content: [
      "# Aksa MCP Overview",
      "",
      "Endpoint: https://aksaspace.com/api/mcp",
      "Auth: OAuth 2.1 with PKCE or Personal Access Key (`aksa_pat_...`).",
      "Tools: 42 bounded notification-first tools across 9 domains.",
      "Always call `get_unread_counts` before listing rooms or notifications.",
    ].join("\n"),
  },
  {
    uri: "aksa://docs/auth",
    name: "Authentication Guide",
    description: "OAuth 2.1 discovery endpoints and Personal Access Key setup.",
    mimeType: "text/markdown",
    content: [
      "# Authentication Guide",
      "",
      "- Protected Resource Metadata: https://aksaspace.com/.well-known/oauth-protected-resource",
      "- Authorization Server Metadata: https://aksaspace.com/.well-known/oauth-authorization-server",
      "- Personal Access Keys: Settings > Connect Your Agent in the Aksa mobile app.",
    ].join("\n"),
  },
  {
    uri: "aksa://docs/pagination",
    name: "Pagination Rules",
    description: "Hard-bounded limit and cursor pagination behavior.",
    mimeType: "text/markdown",
    content: [
      "# Pagination Rules",
      "",
      "All list tools accept `limit` (1-50, default 20) and opaque `cursor`.",
      "Stop paginating once `hasMore` is false or `nextCursor` is null.",
    ].join("\n"),
  },
  {
    uri: "aksa://docs/notifications",
    name: "Notification Policy",
    description: "3-tier notification classification and deduplication.",
    mimeType: "text/markdown",
    content: [
      "# Notification Policy",
      "",
      "Tools are classified into `push_and_in_app`, `in_app_only`, or `activity_only`.",
      "Notifications are deduplicated within a 60-second window per (connection, tool, targetId).",
    ].join("\n"),
  },
  {
    uri: "aksa://docs/errors",
    name: "Error Recovery Guide",
    description: "Structured error codes and recovery hints.",
    mimeType: "text/markdown",
    content: [
      "# Error Recovery Guide",
      "",
      "Errors include `code`, `message`, `recoveryHint`, and `retryable`.",
      "A `409 confirmation_required` response means you should re-invoke with `confirmed: true`.",
    ].join("\n"),
  },
];

export function listResources(): Array<Omit<McpResource, "content">> {
  return AKSA_RESOURCES.map(({ content: _content, ...meta }) => meta);
}

export function readResource(uri: string): {
  contents: Array<{ uri: string; mimeType: string; text: string }>;
} {
  const resource = AKSA_RESOURCES.find((item) => item.uri === uri);
  if (!resource) {
    throw createAksaError("NOT_FOUND", `Unknown MCP resource URI "${uri}".`);
  }
  return {
    contents: [
      {
        uri: resource.uri,
        mimeType: resource.mimeType,
        text: resource.content,
      },
    ],
  };
}
