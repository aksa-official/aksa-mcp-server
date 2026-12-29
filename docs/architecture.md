# Architecture

Aksa MCP Server is organized into small, zero-runtime-dependency TypeScript modules designed for reliability, bounded responses, and notification-first agent workflows.

## Module Layout

| Module | Responsibility |
|---|---|
| `src/config.ts` | Environment configuration, defaults, and URL validation |
| `src/errors.ts` | Structured `AksaMcpError` types with HTTP status mapping and recovery hints |
| `src/pagination.ts` | Cursor/limit normalization (`1–50`, default `20`) and page metadata helpers |
| `src/annotations.ts` | MCP tool annotations (`readOnlyHint`, `idempotentHint`, `destructiveHint`, `openWorldHint`) |
| `src/client.ts` | HTTP + OAuth bearer client with timeout and exponential backoff retries |
| `src/tools/` | Domain tool modules and central registry (`src/tools/index.ts`) |
| `src/resources.ts` | Native MCP documentation resources (`aksa://docs/...`) |
| `src/prompts.ts` | Native MCP workflow prompts |
| `src/server.ts` | JSON-RPC 2.0 dispatcher implementing MCP capabilities |
| `src/stdio.ts` | Newline-delimited stdio transport for local MCP clients |

## Tool Surface

See [Tool Scopes](scopes.md) and [Tools Reference](tools-reference.md) for the **35 default + 7 `mini_apps:dev` = 42 total** tool breakdown.
