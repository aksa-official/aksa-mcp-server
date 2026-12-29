/**
 * Lightweight JSON Schema validator for Aksa MCP tool arguments.
 */

import type { JsonSchemaObject } from "./tools/types.js";

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export function validateToolArgs(
  schema: JsonSchemaObject,
  args: Record<string, unknown>,
): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (args === null || typeof args !== "object" || Array.isArray(args)) {
    return { valid: false, issues: [{ path: "$", message: "Arguments must be a JSON object." }] };
  }

  for (const reqKey of schema.required ?? []) {
    if (args[reqKey] === undefined || args[reqKey] === null) {
      issues.push({ path: reqKey, message: `Missing required property "${reqKey}".` });
    }
  }

  if (schema.additionalProperties === false) {
    for (const key of Object.keys(args)) {
      if (!(key in schema.properties)) {
        issues.push({ path: key, message: `Unexpected property "${key}".` });
      }
    }
  }

  for (const [key, rawRule] of Object.entries(schema.properties)) {
    const value = args[key];
    if (value === undefined) continue;
    const rule = rawRule as Record<string, unknown>;
    const expectedType = rule.type;

    if (expectedType === "string") {
      if (typeof value !== "string") {
        issues.push({ path: key, message: `Expected string for "${key}".` });
        continue;
      }
      if (typeof rule.minLength === "number" && value.length < rule.minLength) {
        issues.push({ path: key, message: `"${key}" must be at least ${rule.minLength} characters.` });
      }
      if (typeof rule.maxLength === "number" && value.length > rule.maxLength) {
        issues.push({ path: key, message: `"${key}" must be at most ${rule.maxLength} characters.` });
      }
    } else if (expectedType === "integer" || expectedType === "number") {
      if (typeof value !== "number" || !Number.isFinite(value)) {
        issues.push({ path: key, message: `Expected number for "${key}".` });
        continue;
      }
      if (expectedType === "integer" && !Number.isInteger(value)) {
        issues.push({ path: key, message: `Expected integer for "${key}".` });
      }
      if (typeof rule.minimum === "number" && value < rule.minimum) {
        issues.push({ path: key, message: `"${key}" must be >= ${rule.minimum}.` });
      }
      if (typeof rule.maximum === "number" && value > rule.maximum) {
        issues.push({ path: key, message: `"${key}" must be <= ${rule.maximum}.` });
      }
    } else if (expectedType === "boolean") {
      if (typeof value !== "boolean") {
        issues.push({ path: key, message: `Expected boolean for "${key}".` });
      }
    } else if (expectedType === "array") {
      if (!Array.isArray(value)) {
        issues.push({ path: key, message: `Expected array for "${key}".` });
      }
    }

    if (Array.isArray(rule.enum) && !rule.enum.includes(value)) {
      issues.push({
        path: key,
        message: `"${key}" must be one of: ${rule.enum.map(String).join(", ")}.`,
      });
    }
  }

  return { valid: issues.length === 0, issues };
}
