/**
 * Profile domain tools (3):
 * get_me, get_profile, update_profile
 */

import { idempotentWriteAnnotations, readOnlyAnnotations } from "../annotations.js";
import type { ToolDefinition } from "./types.js";

export const profileTools: readonly ToolDefinition[] = [
  {
    name: "get_me",
    domain: "profile",
    description:
      "Return the authenticated Aksa user profile, handle, stats, and account summary.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get My Profile"),
  },
  {
    name: "get_profile",
    domain: "profile",
    description:
      "Fetch a public Aksa user profile by userId or username with compact summary fields.",
    inputSchema: {
      type: "object",
      properties: {
        userId: { type: "string", description: "Target Aksa user ID." },
        username: { type: "string", description: "Target Aksa handle/username." },
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Profile"),
  },
  {
    name: "update_profile",
    domain: "profile",
    description:
      "Update mutable profile fields (display name, bio, or avatar URL) for the authenticated user.",
    inputSchema: {
      type: "object",
      properties: {
        displayName: { type: "string", maxLength: 60, description: "New display name." },
        bio: { type: "string", maxLength: 240, description: "Short profile bio." },
        avatarUrl: { type: "string", description: "HTTPS URL for the profile avatar." },
      },
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("Update Profile"),
    notificationTier: "activity_only",
  },
];
