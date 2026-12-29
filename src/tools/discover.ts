/**
 * Discover & Search domain tools (3):
 * discover, search, get_follow_suggestions
 */

import { readOnlyAnnotations } from "../annotations.js";
import { PAGINATION_SCHEMA_PROPERTIES } from "../pagination.js";
import type { ToolDefinition } from "./types.js";

export const discoverTools: readonly ToolDefinition[] = [
  {
    name: "discover",
    domain: "discover",
    description: "Browse curated trending Actions, Rooms, and creators on Aksa.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          description: "Optional discovery category filter.",
        },
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Discover"),
  },
  {
    name: "search",
    domain: "discover",
    description: "Search across Actions, Rooms, and users with compact bounded results.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", minLength: 1, maxLength: 120, description: "Search query." },
        type: {
          type: "string",
          enum: ["all", "actions", "rooms", "users"],
          default: "all",
          description: "Entity type filter.",
        },
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Search"),
  },
  {
    name: "get_follow_suggestions",
    domain: "discover",
    description: "Return suggested Aksa accounts to follow with bounded pagination.",
    inputSchema: {
      type: "object",
      properties: {
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Follow Suggestions"),
  },
];
