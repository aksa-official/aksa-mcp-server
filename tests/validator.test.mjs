import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateToolArgs } from "../dist/validator.js";

describe("schema validator", () => {
  const schema = {
    type: "object",
    required: ["title"],
    additionalProperties: false,
    properties: {
      title: { type: "string", minLength: 2, maxLength: 50 },
      limit: { type: "integer", minimum: 1, maximum: 50 },
    },
  };

  it("accepts valid arguments", () => {
    const res = validateToolArgs(schema, { title: "Read", limit: 10 });
    assert.equal(res.valid, true);
    assert.equal(res.issues.length, 0);
  });

  it("reports missing required, out-of-range, and unexpected properties", () => {
    const res = validateToolArgs(schema, { limit: 100, extra: true });
    assert.equal(res.valid, false);
    assert.equal(res.issues.length, 3);
  });
});
