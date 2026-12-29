import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { redactValue } from "../dist/logger.js";

describe("logger redaction edge cases", () => {
  it("stops recursion beyond max depth", () => {
    let obj = { leaf: "ok" };
    for (let i = 0; i < 12; i++) obj = { child: obj };
    const out = redactValue(obj);
    assert.match(JSON.stringify(out), /\[MAX_DEPTH\]/);
  });

  it("redacts secrets inside arrays", () => {
    const out = redactValue(["aksa_pat_1234567890", 42, null]);
    assert.deepEqual(out, ["[REDACTED]", 42, null]);
  });
});
