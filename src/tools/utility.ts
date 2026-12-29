/**
 * Utility domain tools (1):
 * report_problem
 */

import { writeAnnotations } from "../annotations.js";
import type { ToolDefinition } from "./types.js";

export const utilityTools: readonly ToolDefinition[] = [
  {
    name: "report_problem",
    domain: "utility",
    description: "Submit a bug report or feedback item to the Aksa team.",
    inputSchema: {
      type: "object",
      properties: {
        summary: { type: "string", minLength: 1, maxLength: 140, description: "Short summary." },
        details: { type: "string", minLength: 1, maxLength: 2000, description: "Detailed description." },
        category: {
          type: "string",
          enum: ["bug", "feature", "account", "mcp", "other"],
          default: "bug",
          description: "Issue category.",
        },
      },
      required: ["summary", "details"],
      additionalProperties: false,
    },
    annotations: writeAnnotations("Report Problem"),
    notificationTier: "activity_only",
  },
];
