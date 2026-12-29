/**
 * Posts domain tools (2):
 * comment_post, react_post
 *
 * Intentionally excludes `list_posts`.
 */

import { idempotentWriteAnnotations, writeAnnotations } from "../annotations.js";
import type { ToolDefinition } from "./types.js";

export const postTools: readonly ToolDefinition[] = [
  {
    name: "comment_post",
    domain: "posts",
    description: "Add a comment to a post by postId.",
    inputSchema: {
      type: "object",
      properties: {
        postId: { type: "string", description: "Target post ID." },
        text: { type: "string", minLength: 1, maxLength: 1000, description: "Comment text." },
        clientId: { type: "string", description: "Optional idempotency key for deduplication." },
      },
      required: ["postId", "text"],
      additionalProperties: false,
    },
    annotations: writeAnnotations("Comment on Post"),
    notificationTier: "push_and_in_app",
  },
  {
    name: "react_post",
    domain: "posts",
    description: "Add or update a reaction on a post by postId.",
    inputSchema: {
      type: "object",
      properties: {
        postId: { type: "string", description: "Target post ID." },
        reaction: { type: "string", minLength: 1, maxLength: 32, description: "Reaction identifier." },
      },
      required: ["postId", "reaction"],
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("React to Post"),
    notificationTier: "in_app_only",
  },
];
