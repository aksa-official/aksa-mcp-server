import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig } from "../dist/config.js";
import { checkHealth } from "../dist/health.js";

describe("health check edge cases", () => {
  it("treats HTTP 4xx as reachable (ok: true) and HTTP 5xx as unhealthy (ok: false)", async () => {
    const config = loadConfig({ mcpUrl: "https://example.com/api/mcp" }, {});

    const unauthorized = await checkHealth(config, {
      fetchImpl: async () => new Response("unauthorized", { status: 401 }),
    });
    assert.equal(unauthorized.ok, true);
    assert.equal(unauthorized.statusCode, 401);
    assert.equal(unauthorized.hasToken, false);

    const serverError = await checkHealth(config, {
      fetchImpl: async () => new Response("error", { status: 503 }),
    });
    assert.equal(serverError.ok, false);
    assert.equal(serverError.statusCode, 503);
  });

  it("sends user-agent and authorization headers only when token is configured", async () => {
    const withToken = loadConfig({ mcpUrl: "https://example.com/api/mcp", token: "aksa_pat_secret" }, {});
    let seenHeaders;
    await checkHealth(withToken, {
      fetchImpl: async (_url, init) => {
        seenHeaders = init?.headers;
        return new Response("ok", { status: 200 });
      },
    });
    assert.equal(seenHeaders["user-agent"], withToken.userAgent);
    assert.equal(seenHeaders.authorization, "Bearer aksa_pat_secret");

    const withoutToken = loadConfig({ mcpUrl: "https://example.com/api/mcp" }, {});
    await checkHealth(withoutToken, {
      fetchImpl: async (_url, init) => {
        seenHeaders = init?.headers;
        return new Response("ok", { status: 200 });
      },
    });
    assert.equal(seenHeaders.authorization, undefined);
  });

  it("formats non-Error throws and records endpoint/checkedAt/latencyMs", async () => {
    const config = loadConfig({ mcpUrl: "https://example.com/api/mcp" }, {});
    const result = await checkHealth(config, {
      fetchImpl: async () => {
        throw "socket hang up";
      },
    });
    assert.equal(result.ok, false);
    assert.equal(result.endpoint, "https://example.com/api/mcp");
    assert.equal(result.error, "socket hang up");
    assert.equal(typeof result.latencyMs, "number");
    assert.ok(result.latencyMs >= 0);
    assert.match(result.checkedAt, /^\d{4}-\d{2}-\d{2}T/);
  });

  it("aborts and reports ok: false when request exceeds timeoutMs", async () => {
    const config = loadConfig({ mcpUrl: "https://example.com/api/mcp" }, {});
    const result = await checkHealth(config, {
      timeoutMs: 15,
      fetchImpl: async (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted.", "AbortError"));
          });
        }),
    });
    assert.equal(result.ok, false);
    assert.match(result.error, /aborted/i);
  });
});
