import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateToolArgs } from "../dist/validator.js";

describe("validator edge cases", () => {
  const schema = {
    type: "object",
    properties: {
      enabled: { type: "boolean" },
      tags: { type: "array" },
      mode: { type: "string", enum: ["fast", "full"] },
      count: { type: "integer" },
    },
  };

  it("catches wrong boolean, array, enum, and non-integer types", () => {
    const res = validateToolArgs(schema, {
      enabled: "yes",
      tags: "not-array",
      mode: "invalid",
      count: 1.5,
    });
    assert.equal(res.valid, false);
    assert.equal(res.issues.length, 4);
  });
});
