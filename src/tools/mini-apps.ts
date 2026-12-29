/**
 * Mini Apps (Developer) domain tools (7):
 * list_my_mini_apps, get_mini_app, check_mini_app_live, create_mini_app,
 * update_mini_app, upload_mini_app_bundle, submit_mini_app_for_review
 *
 * Intentionally excludes `get_mini_app_analytics`.
 */

import {
  externalWriteAnnotations,
  idempotentWriteAnnotations,
  readOnlyAnnotations,
  writeAnnotations,
} from "../annotations.js";
import { PAGINATION_SCHEMA_PROPERTIES } from "../pagination.js";
import type { ToolDefinition } from "./types.js";

export const miniAppTools: readonly ToolDefinition[] = [
  {
    name: "list_my_mini_apps",
    domain: "miniApps",
    description: "List Mini Apps owned by the authenticated developer account.",
    inputSchema: {
      type: "object",
      properties: {
        ...PAGINATION_SCHEMA_PROPERTIES,
      },
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("List My Mini Apps"),
  },
  {
    name: "get_mini_app",
    domain: "miniApps",
    description: "Fetch metadata, review status, and manifest summary for a Mini App.",
    inputSchema: {
      type: "object",
      properties: {
        miniAppId: { type: "string", description: "Target Mini App ID." },
      },
      required: ["miniAppId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Get Mini App"),
  },
  {
    name: "check_mini_app_live",
    domain: "miniApps",
    description: "Check whether a Mini App is currently live and passing health checks.",
    inputSchema: {
      type: "object",
      properties: {
        miniAppId: { type: "string", description: "Target Mini App ID." },
      },
      required: ["miniAppId"],
      additionalProperties: false,
    },
    annotations: readOnlyAnnotations("Check Mini App Live"),
  },
  {
    name: "create_mini_app",
    domain: "miniApps",
    description: "Register a new Mini App draft under the authenticated developer account.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", minLength: 1, maxLength: 60, description: "Mini App display name." },
        slug: { type: "string", minLength: 1, maxLength: 60, description: "URL-safe slug." },
        description: { type: "string", maxLength: 500, description: "Short description." },
      },
      required: ["name", "slug"],
      additionalProperties: false,
    },
    annotations: writeAnnotations("Create Mini App"),
    notificationTier: "activity_only",
  },
  {
    name: "update_mini_app",
    domain: "miniApps",
    description: "Update metadata or configuration for an existing Mini App.",
    inputSchema: {
      type: "object",
      properties: {
        miniAppId: { type: "string", description: "Target Mini App ID." },
        name: { type: "string", minLength: 1, maxLength: 60, description: "Updated name." },
        description: { type: "string", maxLength: 500, description: "Updated description." },
        manifest: { type: "object", description: "Optional manifest overrides." },
      },
      required: ["miniAppId"],
      additionalProperties: false,
    },
    annotations: idempotentWriteAnnotations("Update Mini App"),
    notificationTier: "activity_only",
  },
  {
    name: "upload_mini_app_bundle",
    domain: "miniApps",
    description: "Upload a versioned bundle artifact for a Mini App draft.",
    inputSchema: {
      type: "object",
      properties: {
        miniAppId: { type: "string", description: "Target Mini App ID." },
        version: { type: "string", description: "Semantic version string (e.g. 1.0.0)." },
        bundleUrl: { type: "string", description: "Signed HTTPS URL of the bundle archive." },
        sha256: { type: "string", description: "Optional SHA-256 integrity digest." },
      },
      required: ["miniAppId", "version", "bundleUrl"],
      additionalProperties: false,
    },
    annotations: externalWriteAnnotations("Upload Mini App Bundle"),
    notificationTier: "activity_only",
  },
  {
    name: "submit_mini_app_for_review",
    domain: "miniApps",
    description:
      "Submit a Mini App version for Aksa review. Requires confirmed: true for high-impact submission.",
    inputSchema: {
      type: "object",
      properties: {
        miniAppId: { type: "string", description: "Target Mini App ID." },
        version: { type: "string", description: "Version string to submit for review." },
        notes: { type: "string", maxLength: 1000, description: "Optional reviewer notes." },
        confirmed: {
          type: "boolean",
          default: false,
          description: "Set true to confirm submission for review.",
        },
      },
      required: ["miniAppId", "version"],
      additionalProperties: false,
    },
    annotations: externalWriteAnnotations("Submit Mini App for Review"),
    notificationTier: "in_app_only",
    requiresConfirmation: true,
  },
];
