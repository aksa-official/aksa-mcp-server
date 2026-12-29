/**
 * HTTP + OAuth bearer client for the remote Aksa MCP server with timeout and retry.
 */

import { loadConfig, type AksaConfig, type ConfigOverrides } from "./config.js";
import { createAksaError, errorFromHttpStatus, isRetryableError } from "./errors.js";

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id: number | string;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcSuccess<T = unknown> {
  jsonrpc: "2.0";
  id: number | string | null;
  result: T;
}

export interface JsonRpcFailure {
  jsonrpc: "2.0";
  id: number | string | null;
  error: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export type JsonRpcResponse<T = unknown> = JsonRpcSuccess<T> | JsonRpcFailure;

export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  maxRetries?: number;
  headers?: Record<string, string>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class AksaMcpClient {
  public readonly config: AksaConfig;
  private readonly fetchImpl: typeof fetch;
  private nextId = 1;

  constructor(
    overrides: ConfigOverrides = {},
    fetchImpl: typeof fetch = globalThis.fetch,
  ) {
    this.config = loadConfig(overrides);
    this.fetchImpl = fetchImpl;
  }

  private getAuthHeader(): string {
    if (!this.config.token) {
      throw createAksaError(
        "AUTH_REQUIRED",
        "Missing AKSA_MCP_TOKEN. Provide a Personal Access Key (aksa_pat_...) or OAuth 2.1 access token.",
      );
    }
    return `Bearer ${this.config.token}`;
  }

  /**
   * Send a raw JSON-RPC 2.0 request to the Aksa MCP endpoint with timeout and retries.
   */
  async send<T = unknown>(
    request: JsonRpcRequest,
    options: RequestOptions = {},
  ): Promise<JsonRpcResponse<T>> {
    const authHeader = this.getAuthHeader();
    const timeoutMs = options.timeoutMs ?? this.config.timeoutMs;
    const maxRetries = options.maxRetries ?? this.config.maxRetries;

    let attempt = 0;
    while (true) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      const onExternalAbort = (): void => controller.abort();
      if (options.signal) {
        options.signal.addEventListener("abort", onExternalAbort, { once: true });
      }

      try {
        const response = await this.fetchImpl(this.config.mcpUrl, {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json",
            Accept: "application/json",
            "User-Agent": this.config.userAgent,
            ...(options.headers ?? {}),
          },
          body: JSON.stringify(request),
          signal: controller.signal,
        });

        if (!response.ok) {
          const bodyText = await response.text().catch(() => "");
          throw errorFromHttpStatus(response.status, bodyText);
        }

        const payload = (await response.json()) as JsonRpcResponse<T>;
        return payload;
      } catch (err: unknown) {
        const isAbort =
          err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError");

        const wrapped = isAbort
          ? createAksaError("TIMEOUT", `Aksa MCP request timed out after ${timeoutMs}ms.`, {
              cause: err,
            })
          : err instanceof Error && err.name === "AksaMcpError"
            ? err
            : createAksaError(
                "NETWORK_ERROR",
                `Network error calling Aksa MCP: ${err instanceof Error ? err.message : String(err)}`,
                { cause: err },
              );

        if (attempt < maxRetries && isRetryableError(wrapped) && !options.signal?.aborted) {
          const delayMs = this.config.retryBaseDelayMs * 2 ** attempt;
          attempt += 1;
          await sleep(delayMs);
          continue;
        }

        throw wrapped;
      } finally {
        clearTimeout(timer);
        if (options.signal) {
          options.signal.removeEventListener("abort", onExternalAbort);
        }
      }
    }
  }

  /**
   * Call a remote MCP tool by name and return its JSON-RPC result.
   */
  async callTool<T = unknown>(
    name: string,
    args: Record<string, unknown> = {},
    options: RequestOptions = {},
  ): Promise<T> {
    const response = await this.send<T>(
      {
        jsonrpc: "2.0",
        id: this.nextId++,
        method: "tools/call",
        params: { name, arguments: args },
      },
      options,
    );

    if ("error" in response) {
      throw createAksaError(
        "UPSTREAM_ERROR",
        `MCP error (${response.error.code}): ${response.error.message}`,
      );
    }

    return response.result;
  }

  /**
   * List all tools exposed by the remote Aksa MCP server.
   */
  async listTools(options: RequestOptions = {}): Promise<unknown> {
    const response = await this.send(
      {
        jsonrpc: "2.0",
        id: this.nextId++,
        method: "tools/list",
      },
      options,
    );

    if ("error" in response) {
      throw createAksaError(
        "UPSTREAM_ERROR",
        `MCP error (${response.error.code}): ${response.error.message}`,
      );
    }

    return response.result;
  }
}
