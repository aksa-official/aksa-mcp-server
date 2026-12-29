/**
 * Token-bucket rate limiter and exponential backoff helper for Aksa MCP Server.
 *
 * Helps agents respect Aksa API rate limits and avoid aggressive polling of
 * list tools when `get_unread_counts` is sufficient.
 */

export interface RateLimiterOptions {
  /** Maximum number of tokens available in the bucket. */
  capacity: number;
  /** Number of tokens refilled per second. */
  refillPerSecond: number;
  /** Optional clock override for deterministic tests (returns ms). */
  now?: () => number;
}

export interface BackoffOptions {
  /** Base delay in milliseconds. */
  baseDelayMs?: number;
  /** Maximum delay cap in milliseconds. */
  maxDelayMs?: number;
  /** Optional jitter ratio in [0, 1]. Default 0.2. */
  jitterRatio?: number;
  /** Optional random function in [0, 1) for deterministic tests. */
  random?: () => number;
}

export const DEFAULT_BACKOFF_BASE_MS = 250;
export const DEFAULT_BACKOFF_MAX_MS = 10_000;
export const DEFAULT_JITTER_RATIO = 0.2;

export class TokenBucketRateLimiter {
  private readonly capacity: number;
  private readonly refillPerSecond: number;
  private readonly now: () => number;
  private tokens: number;
  private lastRefillMs: number;

  constructor(options: RateLimiterOptions) {
    if (!Number.isFinite(options.capacity) || options.capacity <= 0) {
      throw new Error("RateLimiter capacity must be a positive finite number.");
    }
    if (!Number.isFinite(options.refillPerSecond) || options.refillPerSecond <= 0) {
      throw new Error("RateLimiter refillPerSecond must be a positive finite number.");
    }
    this.capacity = options.capacity;
    this.refillPerSecond = options.refillPerSecond;
    this.now = options.now ?? (() => Date.now());
    this.tokens = options.capacity;
    this.lastRefillMs = this.now();
  }

  private refill(): void {
    const current = this.now();
    const elapsedMs = Math.max(0, current - this.lastRefillMs);
    if (elapsedMs === 0) return;
    const added = (elapsedMs / 1000) * this.refillPerSecond;
    this.tokens = Math.min(this.capacity, this.tokens + added);
    this.lastRefillMs = current;
  }

  /** Attempt to consume `cost` tokens immediately. Returns true if allowed. */
  tryAcquire(cost = 1): boolean {
    if (cost <= 0) return true;
    this.refill();
    if (this.tokens >= cost) {
      this.tokens -= cost;
      return true;
    }
    return false;
  }

  /** Returns milliseconds until `cost` tokens will be available (0 if ready now). */
  getWaitTimeMs(cost = 1): number {
    if (cost <= 0) return 0;
    this.refill();
    if (this.tokens >= cost) return 0;
    const deficit = cost - this.tokens;
    return Math.ceil((deficit / this.refillPerSecond) * 1000);
  }

  /** Current available tokens after refilling. */
  getAvailableTokens(): number {
    this.refill();
    return this.tokens;
  }
}

/**
 * Compute exponential backoff delay with optional bounded jitter.
 * Attempt is 0-indexed (0 = first retry).
 */
export function computeBackoffDelayMs(
  attempt: number,
  options: BackoffOptions = {},
): number {
  const safeAttempt = Math.max(0, Math.floor(attempt));
  const baseDelayMs = Math.max(0, options.baseDelayMs ?? DEFAULT_BACKOFF_BASE_MS);
  const maxDelayMs = Math.max(baseDelayMs, options.maxDelayMs ?? DEFAULT_BACKOFF_MAX_MS);
  const jitterRatio = Math.min(1, Math.max(0, options.jitterRatio ?? DEFAULT_JITTER_RATIO));
  const random = options.random ?? Math.random;

  const exponential = Math.min(maxDelayMs, baseDelayMs * Math.pow(2, safeAttempt));
  const jitterSpan = exponential * jitterRatio;
  const jitter = (random() * 2 - 1) * jitterSpan;
  return Math.max(0, Math.min(maxDelayMs, Math.round(exponential + jitter)));
}
