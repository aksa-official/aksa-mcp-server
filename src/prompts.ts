/**
 * Native MCP workflow prompts for Aksa agents.
 */

import { createAksaError } from "./errors.js";

export interface PromptArgument {
  name: string;
  description: string;
  required?: boolean;
}

export interface McpPrompt {
  name: string;
  description: string;
  arguments?: readonly PromptArgument[];
  buildMessages: (args: Record<string, string>) => Array<{
    role: "user" | "assistant";
    content: { type: "text"; text: string };
  }>;
}

export const AKSA_PROMPTS: readonly McpPrompt[] = [
  {
    name: "daily_check_in",
    description: "Check unread counts first, review pending notifications, and summarize today's Actions.",
    buildMessages: () => [
      {
        role: "user",
        content: {
          type: "text",
          text: "Start by calling get_unread_counts. Only list rooms or notifications if unread counts are non-zero, then list active Actions and summarize my top priorities for today.",
        },
      },
    ],
  },
  {
    name: "create_habit_action",
    description: "Guide creation of a new canonical Aksa Action with an appropriate proof type.",
    arguments: [
      { name: "goal", description: "Habit or goal to turn into an Action.", required: true },
    ],
    buildMessages: (args) => [
      {
        role: "user",
        content: {
          type: "text",
          text: `Create a canonical Aksa Action for the goal: "${args.goal ?? ""}". Choose the best matching proofType and use create_action directly.`,
        },
      },
    ],
  },
  {
    name: "triage_room_updates",
    description: "Summarize unread updates in a specific Aksa room concisely.",
    arguments: [
      { name: "roomId", description: "Target room ID.", required: true },
    ],
    buildMessages: (args) => [
      {
        role: "user",
        content: {
          type: "text",
          text: `Fetch recent messages for room "${args.roomId ?? ""}" using list_room_messages (limit 20) and summarize key updates and any action items.`,
        },
      },
    ],
  },
  {
    name: "review_mini_app_status",
    description: "Check live health and review readiness for a developer Mini App.",
    arguments: [
      { name: "miniAppId", description: "Target Mini App ID.", required: true },
    ],
    buildMessages: (args) => [
      {
        role: "user",
        content: {
          type: "text",
          text: `Call get_mini_app and check_mini_app_live for "${args.miniAppId ?? ""}", then report its current status and any blockers before submission.`,
        },
      },
    ],
  },
];

export function listPrompts(): Array<{
  name: string;
  description: string;
  arguments?: readonly PromptArgument[];
}> {
  return AKSA_PROMPTS.map(({ buildMessages: _build, ...meta }) => meta);
}

export function getPrompt(
  name: string,
  args: Record<string, string> = {},
): {
  description: string;
  messages: Array<{ role: "user" | "assistant"; content: { type: "text"; text: string } }>;
} {
  const prompt = AKSA_PROMPTS.find((item) => item.name === name);
  if (!prompt) {
    throw createAksaError("NOT_FOUND", `Unknown MCP prompt "${name}".`);
  }
  return {
    description: prompt.description,
    messages: prompt.buildMessages(args),
  };
}
