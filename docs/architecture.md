# Architecture

The Aksa MCP Server is organized into small, zero-runtime-dependency TypeScript modules designed for reliability, bounded responses, and notification-first agent workflows.

## Module Layout

- `src/config.ts` — Environment configuration, defaults, and URL validation.
- `src/errors.ts` — Structured `AksaMcpError` types with HTTP status mapping and recovery hints.
- `src/pagination.ts` — Cursor/limit normalization (`1–50`, default `20`) and page metadata helpers.
- `src/annotations.ts` — MCP tool annotation helpers (`readOnlyHint`, `idempotentHint`, `destructiveHint`, `openWorldHint`).
- `src/client.ts` — HTTP + OAuth bearer client with AbortController timeout and exponential backoff retries.
- `src/tools/` — 9 domain modules exporting all 42 bounded tools plus the central registry (`src/tools/index.ts`).
- `src/resources.ts` — 5 native MCP documentation resources (`aksa://docs/...`).
- `src/prompts.ts` — 4 native MCP workflow prompts.
- `src/server.ts` — JSON-RPC 2.0 dispatcher implementing MCP capabilities.
- `src/stdio.ts` — Newline-delimited stdio transport for local MCP clients.
