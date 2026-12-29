# Contributing to Aksa MCP Server

Thank you for contributing to `@aksa-official/aksa-mcp-server`.

## Development Setup

Requires Node.js >= 20.0.0.

```bash
npm run typecheck
npm run build
npm test
```

## Guidelines

- Keep tool definitions strictly bounded (`limit` 1–50, default 20) and notification-first.
- Do not add excluded tools (`leave_room`, `list_posts`, `get_mini_app_analytics`).
- Never commit secrets, API keys, Personal Access Keys (`aksa_pat_...`), private emails, or internal IP addresses.
- Keep commits atomic with clear Conventional Commit messages.
- Ensure `npm run typecheck`, `npm run build`, and `npm test` all pass before opening a pull request.
