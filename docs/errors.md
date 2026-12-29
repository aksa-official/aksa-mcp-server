# Error Handling

Aksa MCP Server normalizes HTTP, network, timeout, and validation errors into `AksaMcpError` objects with:

- `code` — Stable machine-readable code (`AUTH_REQUIRED`, `FORBIDDEN`, `NOT_FOUND`, `CONFIRMATION_REQUIRED`, `VALIDATION_ERROR`, `RATE_LIMITED`, `TIMEOUT`, `NETWORK_ERROR`, `UPSTREAM_ERROR`, `TOOL_NOT_FOUND`, `UNKNOWN_ERROR`).
- `message` — Concise human-readable description.
- `statusCode` — Optional HTTP status code.
- `recoveryHint` — Actionable next step for the agent or user.
- `retryable` — Boolean indicating whether automatic backoff retry is safe.

## HTTP Status Mapping

| Status | Error Code | Retryable |
|---|---|---|
| 400 / 422 | `VALIDATION_ERROR` | No |
| 401 | `AUTH_REQUIRED` | No |
| 403 | `FORBIDDEN` | No |
| 404 | `NOT_FOUND` | No |
| 409 | `CONFIRMATION_REQUIRED` | No |
| 429 | `RATE_LIMITED` | Yes |
| 5xx | `UPSTREAM_ERROR` | Yes |
