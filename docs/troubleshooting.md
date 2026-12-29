# Troubleshooting

## 401 AUTH_REQUIRED
Ensure `AKSA_MCP_TOKEN` is set to a valid Personal Access Key (`aksa_pat_...`) or complete OAuth 2.1 sign-in.

## 403 FORBIDDEN
Your token may be revoked or missing the required scope (for example, `mini_apps:dev` is required for the 7 mini-app tools).

## 429 RATE_LIMITED
Reduce polling frequency and call `get_unread_counts` before listing rooms, notifications, or actions. Use `TokenBucketRateLimiter` and `computeBackoffDelayMs`.

## TIMEOUT / NETWORK_ERROR
Verify connectivity to `https://aksaspace.com/api/mcp` and consider increasing `AKSA_MCP_TIMEOUT_MS`.

## TOOL_NOT_FOUND
Call `tools/list` to inspect the 38 supported tools (31 default + 7 behind `mini_apps:dev`).
