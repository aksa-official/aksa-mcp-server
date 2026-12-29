/**
 * Share domain tools (3):
 * get_invite_link, get_action_link, get_share_link
 */

import { readOnlyAnnotations } from "../annotations.js";
import type { ToolDefinition } from "./types.js";

export const shareTools: readonly ToolDefinition[] = [
  {
    name: "get_invite_link",
    domain: "share",
    description: "Generate or retrieve a shareable invite link for a Room or referral.",
    inputSchema: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Optional room ID to invite into." },
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Invite Link"),
  },
  {
    name: "get_action_link",
    domain: "share",
    description: "Return the canonical shareable URL for an Action.",
    inputSchema: {
      type: "object",
      properties: {
        actionId: { type: "string", description: "Canonical Action ID." },
      },
      required: ["actionId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Action Link"),
  },
  {
    name: "get_share_link",
    domain: "share",
    description: "Return a shareable deep link for a supported Aksa entity.",
    inputSchema: {
      type: "object",
      properties: {
        entityType: {
          type: "string",
          enum: ["action", "room", "profile", "post", "mini_app"],
          description: "Entity type to generate a link for.",
        },
        entityId: { type: "string", description: "Target entity ID." },
      },
      required: ["entityType", "entityId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Share Link"),
  },
];
