/**
 * Health check helper for verifying Aksa MCP Server configuration and reachability.
 */

import type { AksaConfig } from "./config.js";

export interface HealthCheckResult {
  ok: boolean;
  endpoint: string;
  hasToken: boolean;
  latencyMs: number;
  statusCode?: number;
  error?: string;
  checkedAt: string;
}

export interface HealthCheckOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export async function checkHealth(
  config: AksaConfig,
  options: HealthCheckOptions = {},
): Promise<HealthCheckResult> {
  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? Math.min(config.timeoutMs, 5_000);
  const start = Date.now();
  const checkedAt = new Date().toISOString();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(config.mcpUrl, {
      method: "GET",
      headers: {
        "user-agent": config.userAgent,
        ...(config.token ? { authorization: `Bearer ${config.token}` } : {}),
      },
      signal: controller.signal,
    });
    const latencyMs = Math.max(0, Date.now() - start);
    const ok = response.status >= 200 && response.status < 500;
    return {
      ok,
      endpoint: config.mcpUrl,
      hasToken: Boolean(config.token),
      latencyMs,
      statusCode: response.status,
      checkedAt,
    };
  } catch (err) {
    const latencyMs = Math.max(0, Date.now() - start);
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      endpoint: config.mcpUrl,
      hasToken: Boolean(config.token),
      latencyMs,
      error: message,
      checkedAt,
    };
  } finally {
    clearTimeout(timer);
  }
}
