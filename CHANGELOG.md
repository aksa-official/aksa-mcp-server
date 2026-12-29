# Changelog

All notable changes to `@aksa-official/aksa-mcp-server` are documented in this file.

## [0.2.0] - 2026-12-29

### Added
- Modular TypeScript architecture: `config`, `client`, `errors`, `pagination`, `annotations`, `logger`, `rate-limiter`, `sanitize`, and `validator`.
- Scoped tool registry exposing **31 default tools + 7 `mini_apps:dev` tools (38 total)**.
- Native MCP resources (`aksa://docs/...`) and workflow prompts.
- JSON-RPC 2.0 request dispatcher (`src/server.ts`) and stdio transport (`src/stdio.ts`).
- Client configuration guides and examples for **ChatGPT**, **Claude**, **Grok Bot**, **Instinct**, and **Cursor**.
- `Dockerfile`, `.dockerignore`, `.env.example`, `CONTRIBUTING.md`, `SECURITY.md`, and `CHANGELOG.md`.
- Unit test suite under `tests/` using Node's built-in test runner.

## [0.1.0] - 2026-12-29

### Added
- Initial public TypeScript starter scaffold for the Aksa MCP server.
