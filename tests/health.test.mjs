import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig } from "../dist/config.js";
import { checkHealth } from "../dist/health.js";

describe("health check", () => {
  it("reports ok when upstream returns HTTP 200", async () => {
    const config = loadConfig({ mcpUrl: "https://example.com/api/mcp", token: "aksa_pat_demo12345" }, {});
    const result = await checkHealth(config, {
      fetchImpl: async () => new Response("ok", { status: 200 }),
    });
    assert.equal(result.ok, true);
    assert.equal(result.statusCode, 200);
    assert.equal(result.hasToken, true);
  });

  it("reports not ok on network failure", async () => {
    const config = loadConfig({ mcpUrl: "https://example.com/api/mcp" }, {});
    const result = await checkHealth(config, {
      fetchImpl: async () => {
        throw new Error("ECONNREFUSED");
      },
    });
    assert.equal(result.ok, false);
    assert.match(result.error, /ECONNREFUSED/);
  });
});
