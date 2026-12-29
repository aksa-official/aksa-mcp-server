import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createAksaError, errorFromHttpStatus, isRetryableError } from "../dist/errors.js";

describe("error recovery hints", () => {
  it("provides actionable recovery hints for all HTTP error mappings", () => {
    for (const status of [400, 401, 403, 404, 409, 422, 429, 500, 503]) {
      const err = errorFromHttpStatus(status, "boom");
      assert.equal(err.statusCode, status);
      assert.ok(err.recoveryHint.length > 10);
    }
  });

  it("serializes errors cleanly with toJSON()", () => {
    const err = createAksaError("AUTH_REQUIRED", "Missing token", { statusCode: 401 });
    const json = err.toJSON();
    assert.equal(json.code, "AUTH_REQUIRED");
    assert.equal(json.statusCode, 401);
    assert.equal(json.retryable, false);
    assert.ok(typeof json.recoveryHint === "string");
  });

  it("treats non-Aksa errors as non-retryable", () => {
    assert.equal(isRetryableError(new Error("generic")), false);
    assert.equal(isRetryableError(null), false);
  });
});
