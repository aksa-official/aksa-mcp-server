# Rate Limiting & Backoff

Use `TokenBucketRateLimiter` and `computeBackoffDelayMs` from `src/rate-limiter.ts` to keep agents courteous under bursty workloads.

- Prefer `get_unread_counts` over polling `list_notifications` or `list_rooms`.
- Keep list `limit` values bounded (default 20, max 50).
- On HTTP `429 RATE_LIMITED`, retry with exponential backoff and jitter.
