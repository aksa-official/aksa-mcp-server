# Contributing Tool Definitions & Tests

When adding or updating tool documentation and tests:

1. Keep descriptions aligned with Aksa's 42-tool surface (35 default + 7 `mini_apps:dev`).
2. Set accurate MCP annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`).
3. Include bounded pagination (`limit` 1-50, `cursor`) on list tools.
4. Add unit tests under `tests/` and verify `npm run typecheck`, `npm run build`, and `npm test`.
