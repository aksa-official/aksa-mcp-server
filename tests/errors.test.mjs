import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AksaMcpError,
  createAksaError,
  errorFromHttpStatus,
  isRetryableError,
} from "../dist/errors.js";

describe("errors", () => {
  it("creates structured errors with recovery hints", () => {
    const err = createAksaError("AUTH_REQUIRED", "Missing token");
    assert.ok(err instanceof AksaMcpError);
    assert.equal(err.code, "AUTH_REQUIRED");
    assert.equal(err.retryable, false);
    assert.ok(err.recoveryHint.length > 0);
  });

  it("maps HTTP status codes accurately", () => {
    assert.equal(errorFromHttpStatus(401, "nope").code, "AUTH_REQUIRED");
    assert.equal(errorFromHttpStatus(403, "denied").code, "FORBIDDEN");
    assert.equal(errorFromHttpStatus(404, "missing").code, "NOT_FOUND");
    assert.equal(errorFromHttpStatus(409, "confirm").code, "CONFIRMATION_REQUIRED");
    assert.equal(errorFromHttpStatus(429, "slow down").code, "RATE_LIMITED");
    assert.equal(errorFromHttpStatus(503, "down").code, "UPSTREAM_ERROR");
  });

  it("identifies retryable errors", () => {
    assert.equal(isRetryableError(errorFromHttpStatus(429, "")), true);
    assert.equal(isRetryableError(errorFromHttpStatus(502, "")), true);
    assert.equal(isRetryableError(errorFromHttpStatus(400, "")), false);
    assert.equal(isRetryableError(new Error("plain")), false);
  });
});
