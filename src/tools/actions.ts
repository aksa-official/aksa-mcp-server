/**
 * Actions & Habits domain tools (8):
 * list_actions, get_action, create_action, edit_action, archive_action,
 * submit, get_action_progress, get_action_about
 */

import {
  destructiveAnnotations,
  idempotentWriteAnnotations,
  readOnlyAnnotations,
  writeAnnotations,
} from "../annotations.js";
import { PAGINATION_SCHEMA_PROPERTIES } from "../pagination.js";
import type { ToolDefinition } from "./types.js";

export const actionTools: readonly ToolDefinition[] = [
  {
    name: "list_actions",
    domain: "actions",
    description:
      "List canonical Actions belonging to or joined by the authenticated user with bounded pagination.",
    inputSchema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["active", "archived", "all"],
          default: "active",
          description: "Filter Actions by status.",
        },
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("List Actions"),
  },
  {
    name: "get_action",
    domain: "actions",
    description: "Fetch full canonical details for a single Action by actionId.",
    inputSchema: {
      type: "object",
      properties: {
        actionId: { type: "string", description: "Canonical Action ID." },
      },
      required: ["actionId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Action"),
  },
  {
    name: "create_action",
    domain: "actions",
    description:
      "Create a new canonical Action immediately (1-step proactive with Undo support). Supports all 24 Aksa proof types.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", minLength: 1, maxLength: 100, description: "Action title." },
        description: { type: "string", maxLength: 1000, description: "Optional description." },
        proofType: {
          type: "string",
          description: "One of the 24 supported Aksa proof types (e.g. photo, checkin, text, timer).",
        },
        schedule: {
          type: "object",
          description: "Optional recurrence or due-date schedule.",
        },
        linkedRoomIds: {
          type: "array",
          items: { type: "string" },
          description: "Optional Room IDs linked to this Action.",
        },
      },
      required: ["title", "proofType"],
      additionalProperties: false,
    },
    annotations: writeAnnotations("Create Action"),
    notificationTier: "in_app_only",
  },
  {
    name: "edit_action",
    domain: "actions",
    description: "Update mutable fields of an existing canonical Action.",
    inputSchema: {
      type: "object",
      properties: {
        actionId: { type: "string", description: "Canonical Action ID." },
        title: { type: "string", minLength: 1, maxLength: 100, description: "Updated title." },
        description: { type: "string", maxLength: 1000, description: "Updated description." },
        schedule: { type: "object", description: "Updated schedule configuration." },
      },
      required: ["actionId"],
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("Edit Action"),
    notificationTier: "activity_only",
  },
  {
    name: "archive_action",
    domain: "actions",
    description:
      "Archive a canonical Action. Requires explicit confirmation (confirmed: true) on high-impact writes.",
    inputSchema: {
      type: "object",
      properties: {
        actionId: { type: "string", description: "Canonical Action ID." },
        confirmed: {
          type: "boolean",
          default: false,
          description: "Set true to confirm archiving after reviewing impact.",
        },
      },
      required: ["actionId"],
      additionalProperties: false,
    },
    annotations: destructiveAnnotations("Archive Action"),
    notificationTier: "in_app_only",
    requiresConfirmation: true,
  },
  {
    name: "submit",
    domain: "actions",
    description: "Submit proof for a canonical Action matching by actionId.",
    inputSchema: {
      type: "object",
      properties: {
        actionId: { type: "string", description: "Canonical Action ID." },
        proofType: { type: "string", description: "Proof type matching the Action." },
        payload: {
          type: "object",
          description: "Proof submission payload (text, mediaRef, metrics, etc.).",
        },
        note: { type: "string", maxLength: 500, description: "Optional reflection note." },
      },
      required: ["actionId"],
      additionalProperties: false,
    },
    annotations: writeAnnotations("Submit Action Proof"),
    notificationTier: "push_and_in_app",
  },
  {
    name: "get_action_progress",
    domain: "actions",
    description: "Fetch streak, completion count, and recent progress summary for an Action.",
    inputSchema: {
      type: "object",
      properties: {
        actionId: { type: "string", description: "Canonical Action ID." },
      },
      required: ["actionId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Action Progress"),
  },
  {
    name: "get_action_about",
    domain: "actions",
    description: "Fetch overview, rules, linked rooms, and creator info for an Action.",
    inputSchema: {
      type: "object",
      properties: {
        actionId: { type: "string", description: "Canonical Action ID." },
      },
      required: ["actionId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Action About"),
  },
];
