/**
 * Lightweight JSON Schema validator for Aksa MCP tool arguments.
 */

import { UNSAFE_KEYS } from "./sanitize.js";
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
      // Own keys only: `key in properties` walks the prototype chain, so "toString" would count as declared and slip
      // past a closed object. Prototype-pollution names are the exception: stripUnsafeKeys removes them right after
      // validation, so rejecting them here would turn a stripped key into a failed call.
      if (!Object.hasOwn(schema.properties, key) && !UNSAFE_KEYS.has(key)) {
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
    } else if (expectedType === "object") {
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        issues.push({ path: key, message: `Expected object for "${key}".` });
      }
    } else if (expectedType === "array") {
      if (!Array.isArray(value)) {
        issues.push({ path: key, message: `Expected array for "${key}".` });
        continue;
      }
      if (typeof rule.maxItems === "number" && value.length > rule.maxItems) {
        issues.push({ path: key, message: `"${key}" must contain at most ${rule.maxItems} items.` });
      }
      if (rule.items && typeof rule.items === "object" && !Array.isArray(rule.items)) {
        const itemRule = rule.items as Record<string, unknown>;
        if (typeof itemRule.type === "string") {
          for (let i = 0; i < value.length; i++) {
            const item = value[i];
            let validItem = true;
            if (itemRule.type === "string") {
              validItem = typeof item === "string";
            } else if (itemRule.type === "number") {
              validItem = typeof item === "number" && Number.isFinite(item);
            } else if (itemRule.type === "integer") {
              validItem = typeof item === "number" && Number.isInteger(item);
            } else if (itemRule.type === "boolean") {
              validItem = typeof item === "boolean";
            } else if (itemRule.type === "object") {
              validItem = typeof item === "object" && item !== null && !Array.isArray(item);
            }
            if (!validItem) {
              issues.push({
                path: `${key}[${i}]`,
                message: `Expected ${itemRule.type} at "${key}[${i}]".`,
              });
            }
          }
        }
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
