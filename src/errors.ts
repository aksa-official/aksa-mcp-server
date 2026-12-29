/**
 * Structured error types with actionable recovery hints for Aksa MCP Server.
 */

export type AksaErrorCode =
  | "AUTH_REQUIRED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFIRMATION_REQUIRED"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "UPSTREAM_ERROR"
  | "TOOL_NOT_FOUND"
  | "UNKNOWN_ERROR";

export interface AksaErrorDetails {
  code: AksaErrorCode;
  message: string;
  statusCode?: number;
  recoveryHint: string;
  retryable: boolean;
  cause?: unknown;
}

const DEFAULT_RECOVERY_HINTS: Record<AksaErrorCode, string> = {
  AUTH_REQUIRED:
    "Set AKSA_MCP_TOKEN to a valid Personal Access Key (aksa_pat_...) or complete OAuth 2.1 sign-in.",
  FORBIDDEN:
    "Verify that your token has permission for this resource and that it has not been revoked in Settings > Connect Your Agent.",
  NOT_FOUND:
    "Verify the resource ID exists and belongs to the authenticated Aksa account.",
  CONFIRMATION_REQUIRED:
    "This high-impact write requires explicit confirmation. Re-invoke the tool with confirmed: true after reviewing the impact.",
  VALIDATION_ERROR:
    "Check the tool input schema and correct missing or invalid arguments before retrying.",
  RATE_LIMITED:
    "Slow down requests, prefer get_unread_counts over polling list tools, and retry after a brief backoff.",
  TIMEOUT:
    "The request timed out. Retry with a narrower limit or increase AKSA_MCP_TIMEOUT_MS.",
  NETWORK_ERROR:
    "Check network connectivity and verify AKSA_MCP_URL is reachable.",
  UPSTREAM_ERROR:
    "The Aksa API returned a server error. Retry shortly with exponential backoff.",
  TOOL_NOT_FOUND:
    "Call tools/list to inspect the 42 supported Aksa MCP tools.",
  UNKNOWN_ERROR:
    "Inspect the error details and retry the request if appropriate.",
};

export class AksaMcpError extends Error {
  public readonly code: AksaErrorCode;
  public readonly statusCode?: number;
  public readonly recoveryHint: string;
  public readonly retryable: boolean;

  constructor(details: AksaErrorDetails) {
    super(details.message, details.cause !== undefined ? { cause: details.cause } : undefined);
    this.name = "AksaMcpError";
    this.code = details.code;
    this.statusCode = details.statusCode;
    this.recoveryHint = details.recoveryHint;
    this.retryable = details.retryable;
  }

  toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      ...(this.statusCode !== undefined ? { statusCode: this.statusCode } : {}),
      recoveryHint: this.recoveryHint,
      retryable: this.retryable,
    };
  }
}

export function createAksaError(
  code: AksaErrorCode,
  message: string,
  options: {
    statusCode?: number;
    recoveryHint?: string;
    retryable?: boolean;
    cause?: unknown;
  } = {},
): AksaMcpError {
  return new AksaMcpError({
    code,
    message,
    statusCode: options.statusCode,
    recoveryHint: options.recoveryHint ?? DEFAULT_RECOVERY_HINTS[code],
    retryable:
      options.retryable ??
      (code === "RATE_LIMITED" ||
        code === "TIMEOUT" ||
        code === "NETWORK_ERROR" ||
        code === "UPSTREAM_ERROR"),
    cause: options.cause,
  });
}

export function errorFromHttpStatus(
  status: number,
  bodyText: string,
): AksaMcpError {
  const snippet = bodyText.trim().slice(0, 300);
  const suffix = snippet ? `: ${snippet}` : "";

  switch (status) {
    case 400:
    case 422:
      return createAksaError("VALIDATION_ERROR", `Invalid request (${status})${suffix}`, {
        statusCode: status,
      });
    case 401:
      return createAksaError("AUTH_REQUIRED", `Authentication required (${status})${suffix}`, {
        statusCode: status,
      });
    case 403:
      return createAksaError("FORBIDDEN", `Access denied (${status})${suffix}`, {
        statusCode: status,
      });
    case 404:
      return createAksaError("NOT_FOUND", `Resource not found (${status})${suffix}`, {
        statusCode: status,
      });
    case 409:
      return createAksaError(
        "CONFIRMATION_REQUIRED",
        `Confirmation required (${status})${suffix}`,
        { statusCode: status },
      );
    case 429:
      return createAksaError("RATE_LIMITED", `Rate limit exceeded (${status})${suffix}`, {
        statusCode: status,
      });
    default:
      if (status >= 500) {
        return createAksaError("UPSTREAM_ERROR", `Upstream server error (${status})${suffix}`, {
          statusCode: status,
        });
      }
      return createAksaError("UNKNOWN_ERROR", `Request failed (${status})${suffix}`, {
        statusCode: status,
      });
  }
}

export function isRetryableError(error: unknown): boolean {
  if (error instanceof AksaMcpError) {
    return error.retryable;
  }
  return false;
}
