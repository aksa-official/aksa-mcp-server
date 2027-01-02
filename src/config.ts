/**
 * Runtime configuration for the Aksa MCP Server.
 *
 * All settings can be supplied via environment variables or programmatic
 * overrides passed to `loadConfig()`.
 */

import { getPackageVersion } from "./version.js";

export const DEFAULT_AKSA_MCP_URL = "https://aksaspace.com/api/mcp";
export const DEFAULT_TIMEOUT_MS = 30_000;
export const DEFAULT_MAX_RETRIES = 2;
export const DEFAULT_RETRY_BASE_DELAY_MS = 250;

export interface AksaConfig {
  /** Remote Streamable HTTP MCP endpoint. */
  mcpUrl: string;
  /** Personal Access Key (`aksa_pat_...`) or OAuth 2.1 access token. */
  token?: string;
  /** Per-request timeout in milliseconds. */
  timeoutMs: number;
  /** Maximum number of retry attempts for transient failures. */
  maxRetries: number;
  /** Base delay in milliseconds for exponential backoff retries. */
  retryBaseDelayMs: number;
  /** User-Agent header sent with outbound HTTP requests. */
  userAgent: string;
}

export interface ConfigOverrides {
  mcpUrl?: string;
  token?: string;
  timeoutMs?: number;
  maxRetries?: number;
  retryBaseDelayMs?: number;
  userAgent?: string;
}

function parsePositiveInt(
  raw: string | undefined,
  fallback: number,
  name: string,
): number {
  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`Invalid ${name}: expected a non-negative integer, got "${raw}".`);
  }
  return parsed;
}

export function validateMcpUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid AKSA_MCP_URL: "${rawUrl}" is not a valid URL.`);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(
      `Invalid AKSA_MCP_URL protocol "${parsed.protocol}". Expected https: or http:.`,
    );
  }
  return parsed.toString().replace(/\/+$/, "");
}

/**
 * Load and validate configuration from environment variables and optional overrides.
 */
export function loadConfig(
  overrides: ConfigOverrides = {},
  env: NodeJS.ProcessEnv = process.env,
): AksaConfig {
  const rawUrl = overrides.mcpUrl ?? env.AKSA_MCP_URL ?? DEFAULT_AKSA_MCP_URL;
  const mcpUrl = validateMcpUrl(rawUrl);

  const rawToken = overrides.token ?? env.AKSA_MCP_TOKEN;
  const token = rawToken && rawToken.trim().length > 0 ? rawToken.trim() : undefined;

  const timeoutMs =
    overrides.timeoutMs ??
    parsePositiveInt(env.AKSA_MCP_TIMEOUT_MS, DEFAULT_TIMEOUT_MS, "AKSA_MCP_TIMEOUT_MS");

  if (timeoutMs <= 0) {
    throw new Error(`Invalid timeoutMs: expected a positive integer, got ${timeoutMs}.`);
  }

  const maxRetries =
    overrides.maxRetries ??
    parsePositiveInt(env.AKSA_MCP_MAX_RETRIES, DEFAULT_MAX_RETRIES, "AKSA_MCP_MAX_RETRIES");

  const retryBaseDelayMs =
    overrides.retryBaseDelayMs ??
    parsePositiveInt(
      env.AKSA_MCP_RETRY_BASE_DELAY_MS,
      DEFAULT_RETRY_BASE_DELAY_MS,
      "AKSA_MCP_RETRY_BASE_DELAY_MS",
    );

  const userAgent = overrides.userAgent ?? `aksa-mcp-server/${getPackageVersion()}`;

  return {
    mcpUrl,
    token,
    timeoutMs,
    maxRetries,
    retryBaseDelayMs,
    userAgent,
  };
}
