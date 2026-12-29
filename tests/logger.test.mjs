import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createLogger, redactString, redactValue } from "../dist/logger.js";

describe("logger secret redaction", () => {
  it("redacts aksa_pat_ tokens and Bearer headers in strings", () => {
    const out = redactString("Using aksa_pat_1234567890abcdef and Bearer secret_token_xyz");
    assert.equal(out.includes("aksa_pat_"), false);
    assert.equal(out.includes("secret_token_xyz"), false);
  });

  it("redacts sensitive keys recursively in objects", () => {
    const out = redactValue({ authorization: "Bearer abc", nested: { apiKey: "123", ok: "yes" } });
    assert.equal(out.authorization, "[REDACTED]");
    assert.equal(out.nested.apiKey, "[REDACTED]");
    assert.equal(out.nested.ok, "yes");
  });

  it("filters log entries below minimum level", () => {
    const entries = [];
    const logger = createLogger({ level: "warn", sink: (e) => entries.push(e) });
    logger.info("ignored");
    logger.warn("kept", { token: "aksa_pat_secretvalue123" });
    assert.equal(entries.length, 1);
    assert.equal(entries[0].meta.token, "[REDACTED]");
  });
});
