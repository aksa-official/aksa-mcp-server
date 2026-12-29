# Changelog

All notable changes to `@aksa-official/aksa-mcp-server` are documented in this file.

## [0.2.0] - 2026-12-29

### Added
- Modular TypeScript architecture: `config`, `client`, `errors`, `pagination`, `annotations`.
- Complete 9-domain tool registry covering all 42 bounded notification-first tools.
- Native MCP resources (`aksa://docs/...`) and workflow prompts.
- JSON-RPC 2.0 request dispatcher (`src/server.ts`) and stdio transport (`src/stdio.ts`).
- `Dockerfile`, `.dockerignore`, `.env.example`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`.
- Client configuration examples under `examples/` and reference documentation under `docs/`.
- Unit test suite under `tests/` using Node's built-in test runner.

## [0.1.0] - 2026-12-29

### Added
- Initial public TypeScript starter scaffold for the Aksa MCP server.
