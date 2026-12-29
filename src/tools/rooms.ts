/**
 * Social / Rooms domain tools (10):
 * list_rooms, get_room, list_room_messages, send_room_message, join_room,
 * archive_room, unarchive_room, list_archived_rooms, create_room, search_rooms
 *
 * Intentionally excludes `leave_room`.
 */

import {
  idempotentWriteAnnotations,
  readOnlyAnnotations,
  writeAnnotations,
} from "../annotations.js";
import { PAGINATION_SCHEMA_PROPERTIES } from "../pagination.js";
import type { ToolDefinition } from "./types.js";

export const roomTools: readonly ToolDefinition[] = [
  {
    name: "list_rooms",
    domain: "rooms",
    description: "List active rooms the user belongs to with compact unread metadata.",
    inputSchema: {
      type: "object",
      properties: {
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("List Rooms"),
  },
  {
    name: "get_room",
    domain: "rooms",
    description: "Fetch metadata, linked Action IDs, and summary info for a single room.",
    inputSchema: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Target room ID." },
      },
      required: ["roomId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Room"),
  },
  {
    name: "list_room_messages",
    domain: "rooms",
    description: "List recent messages inside a room with bounded cursor pagination.",
    inputSchema: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Target room ID." },
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      required: ["roomId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("List Room Messages"),
  },
  {
    name: "send_room_message",
    domain: "rooms",
    description: "Send a text message to a room the user belongs to.",
    inputSchema: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Target room ID." },
        text: { type: "string", minLength: 1, maxLength: 2000, description: "Message text." },
        replyToId: { type: "string", description: "Optional message ID to reply to." },
        clientId: { type: "string", description: "Optional idempotency key for deduplication." },
      },
      required: ["roomId", "text"],
      additionalProperties: false,
    },
    annotations: writeAnnotations("Send Room Message"),
    notificationTier: "push_and_in_app",
  },
  {
    name: "join_room",
    domain: "rooms",
    description: "Join a public or invited room by roomId or invite code.",
    inputSchema: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Room ID to join." },
        inviteCode: { type: "string", description: "Optional invite code." },
      },
      required: ["roomId"],
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("Join Room"),
    notificationTier: "in_app_only",
  },
  {
    name: "archive_room",
    domain: "rooms",
    description: "Archive a room so it moves out of the active rooms list.",
    inputSchema: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Room ID to archive." },
      },
      required: ["roomId"],
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("Archive Room"),
    notificationTier: "activity_only",
  },
  {
    name: "unarchive_room",
    domain: "rooms",
    description: "Restore an archived room back to the active rooms list.",
    inputSchema: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Room ID to unarchive." },
      },
      required: ["roomId"],
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("Unarchive Room"),
    notificationTier: "activity_only",
  },
  {
    name: "list_archived_rooms",
    domain: "rooms",
    description: "List rooms archived by the authenticated user with bounded pagination.",
    inputSchema: {
      type: "object",
      properties: {
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("List Archived Rooms"),
  },
  {
    name: "create_room",
    domain: "rooms",
    description: "Create a new room and optionally link canonical Action IDs.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", minLength: 1, maxLength: 80, description: "Room name." },
        description: { type: "string", maxLength: 400, description: "Optional room description." },
        visibility: {
          type: "string",
          enum: ["public", "private"],
          default: "public",
          description: "Room visibility.",
        },
        linkedActionIds: {
          type: "array",
          items: { type: "string" },
          description: "Optional canonical Action IDs to link to this room.",
        },
      },
      required: ["name"],
      additionalProperties: false,
    },
    annotations: writeAnnotations("Create Room"),
    notificationTier: "in_app_only",
  },
  {
    name: "search_rooms",
    domain: "rooms",
    description: "Search public and joined rooms by keyword with bounded pagination.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", minLength: 1, maxLength: 120, description: "Search query." },
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Search Rooms"),
  },
];
