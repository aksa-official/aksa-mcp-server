/**
 * MCP tool annotation helpers following the Model Context Protocol specification.
 *
 * Annotations help MCP clients (Claude Desktop, Cursor, ChatGPT, Codex) decide
 * when to auto-execute read-only calls or prompt users before mutations.
 */

export interface ToolAnnotations {
  /** Human-readable display title for the tool. */
  title?: string;
  /** True if the tool does not modify any state. */
  readOnlyHint: boolean;
  /** True if the tool may perform destructive or hard-to-reverse updates. */
  destructiveHint: boolean;
  /** True if calling the tool repeatedly with the same input has the same effect. */
  idempotentHint: boolean;
  /** True if the tool interacts with external entities beyond the local store. */
  openWorldHint: boolean;
}

export function readOnlyAnnotations(title?: string): ToolAnnotations {
  return {
    ...(title ? { title } : {}),
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  };
}

export function idempotentWriteAnnotations(title?: string): ToolAnnotations {
  return {
    ...(title ? { title } : {}),
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  };
}

export function writeAnnotations(title?: string): ToolAnnotations {
  return {
    ...(title ? { title } : {}),
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  };
}

export function destructiveAnnotations(title?: string): ToolAnnotations {
  return {
    ...(title ? { title } : {}),
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  };
}

export function externalWriteAnnotations(title?: string): ToolAnnotations {
  return {
    ...(title ? { title } : {}),
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  };
}
