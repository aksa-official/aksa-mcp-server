import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  DEFAULT_AKSA_MCP_URL,
  DEFAULT_MAX_RETRIES,
  DEFAULT_TIMEOUT_MS,
  loadConfig,
  validateMcpUrl,
} from "../dist/config.js";

describe("config", () => {
  it("loads defaults when env is empty", () => {
    const cfg = loadConfig({}, {});
    assert.equal(cfg.mcpUrl, DEFAULT_AKSA_MCP_URL);
    assert.equal(cfg.timeoutMs, DEFAULT_TIMEOUT_MS);
    assert.equal(cfg.maxRetries, DEFAULT_MAX_RETRIES);
    assert.equal(cfg.token, undefined);
  });

  it("defaults the User-Agent to aksa-mcp-server/<package.json version>", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    const cfg = loadConfig({}, {});
    assert.equal(cfg.userAgent, `aksa-mcp-server/${pkg.version}`);
  });

  it("strips trailing slashes and trims token", () => {
    const cfg = loadConfig(
      {},
      { AKSA_MCP_URL: "https://example.com/api/mcp///", AKSA_MCP_TOKEN: "  aksa_pat_demo  " },
    );
    assert.equal(cfg.mcpUrl, "https://example.com/api/mcp");
    assert.equal(cfg.token, "aksa_pat_demo");
  });

  it("rejects invalid URL protocols", () => {
    assert.throws(() => validateMcpUrl("ftp://example.com/mcp"), /protocol/i);
  });

  it("rejects invalid URL strings", () => {
    assert.throws(() => validateMcpUrl("not-a-url"), /not a valid URL/i);
  });
});
