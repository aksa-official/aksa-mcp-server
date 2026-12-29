import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeBackoffDelayMs, TokenBucketRateLimiter } from "../dist/rate-limiter.js";

describe("rate-limiter", () => {
  it("allows burst up to capacity and refills over time", () => {
    let clock = 1000;
    const limiter = new TokenBucketRateLimiter({ capacity: 2, refillPerSecond: 1, now: () => clock });
    assert.equal(limiter.tryAcquire(), true);
    assert.equal(limiter.tryAcquire(), true);
    assert.equal(limiter.tryAcquire(), false);
    assert.equal(limiter.getWaitTimeMs(), 1000);
    clock += 1000;
    assert.equal(limiter.tryAcquire(), true);
  });

  it("computes bounded exponential backoff delay deterministically", () => {
    const d0 = computeBackoffDelayMs(0, { baseDelayMs: 200, maxDelayMs: 2000, jitterRatio: 0, random: () => 0.5 });
    const d1 = computeBackoffDelayMs(1, { baseDelayMs: 200, maxDelayMs: 2000, jitterRatio: 0, random: () => 0.5 });
    const d9 = computeBackoffDelayMs(9, { baseDelayMs: 200, maxDelayMs: 2000, jitterRatio: 0, random: () => 0.5 });
    assert.equal(d0, 200);
    assert.equal(d1, 400);
    assert.equal(d9, 2000);
  });
});
