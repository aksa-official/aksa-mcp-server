import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TokenBucketRateLimiter } from "../dist/rate-limiter.js";

describe("rate-limiter edge cases", () => {
  it("rejects invalid capacity or refillPerSecond", () => {
    assert.throws(() => new TokenBucketRateLimiter({ capacity: 0, refillPerSecond: 1 }));
    assert.throws(() => new TokenBucketRateLimiter({ capacity: 1, refillPerSecond: -2 }));
  });

  it("allows zero-cost acquire without consuming tokens", () => {
    const limiter = new TokenBucketRateLimiter({ capacity: 1, refillPerSecond: 1 });
    assert.equal(limiter.tryAcquire(0), true);
    assert.equal(limiter.getWaitTimeMs(0), 0);
    assert.equal(limiter.getAvailableTokens(), 1);
  });
});
