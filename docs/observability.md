# Observability & Health Checks

## Structured Logging
`createLogger()` emits newline-delimited JSON to `stderr` so `stdout` stays clean for stdio MCP transport. All secrets (`aksa_pat_...`, `Bearer` tokens, sensitive keys) are redacted automatically.

## Health Checks
`checkHealth(config)` probes the configured MCP endpoint, measures latency in milliseconds, and reports status code and token presence without exposing the token value.
