import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig, validateMcpUrl } from "../dist/config.js";

describe("config validation edge cases", () => {
  it("rejects zero timeoutMs override", () => {
    assert.throws(() => loadConfig({ timeoutMs: 0 }, {}));
  });

  it("rejects negative maxRetries env var", () => {
    assert.throws(() => loadConfig({}, { AKSA_MCP_MAX_RETRIES: "-1" }));
  });

  it("rejects non-numeric timeout env var", () => {
    assert.throws(() => loadConfig({}, { AKSA_MCP_TIMEOUT_MS: "abc" }));
  });

  it("accepts http:// localhost URLs for local testing", () => {
    assert.equal(validateMcpUrl("http://localhost:3000/api/mcp/"), "http://localhost:3000/api/mcp");
  });
});
