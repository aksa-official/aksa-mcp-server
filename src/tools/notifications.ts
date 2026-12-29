/**
 * Notifications domain tools (5):
 * get_unread_counts, list_notifications, mark_notifications_read,
 * get_notification_settings, update_notification_settings
 */

import { idempotentWriteAnnotations, readOnlyAnnotations } from "../annotations.js";
import { PAGINATION_SCHEMA_PROPERTIES } from "../pagination.js";
import type { ToolDefinition } from "./types.js";

export const notificationTools: readonly ToolDefinition[] = [
  {
    name: "get_unread_counts",
    domain: "notifications",
    description:
      "Check unread notification and room message counts first before calling list tools.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Unread Counts"),
  },
  {
    name: "list_notifications",
    domain: "notifications",
    description:
      "List recent notifications for the authenticated user with bounded cursor pagination.",
    inputSchema: {
      type: "object",
      properties: {
        ...PAGINATION_SCHEMA_PROPERTIES,
        unreadOnly: {
          type: "boolean",
          default: false,
          description: "When true, return only unread notifications.",
        },
        category: {
          type: "string",
          enum: ["all", "actions", "rooms", "social", "system"],
          description: "Optional notification category filter.",
        },
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("List Notifications"),
  },
  {
    name: "mark_notifications_read",
    domain: "notifications",
    description:
      "Mark one or more notifications as read, or mark all notifications read when markAll is true.",
    inputSchema: {
      type: "object",
      properties: {
        notificationIds: {
          type: "array",
          items: { type: "string" },
          maxItems: 100,
          description: "Specific notification IDs to mark as read.",
        },
        markAll: {
          type: "boolean",
          default: false,
          description: "Set true to mark all unread notifications as read.",
        },
      },
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("Mark Notifications Read"),
    notificationTier: "activity_only",
  },
  {
    name: "get_notification_settings",
    domain: "notifications",
    description:
      "Read the current push and in-app notification preferences for the authenticated user.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Notification Settings"),
  },
  {
    name: "update_notification_settings",
    domain: "notifications",
    description:
      "Update notification preference flags for push and in-app alerts.",
    inputSchema: {
      type: "object",
      properties: {
        pushEnabled: { type: "boolean", description: "Enable or disable push notifications." },
        roomsEnabled: { type: "boolean", description: "Enable or disable room message alerts." },
        actionsEnabled: { type: "boolean", description: "Enable or disable Action alerts." },
        quietHoursEnabled: { type: "boolean", description: "Enable or disable quiet hours." },
      },
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("Update Notification Settings"),
    notificationTier: "activity_only",
  },
];
