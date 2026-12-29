# Contributing to Aksa MCP Server

Thank you for contributing to `@aksa-official/aksa-mcp-server`.

## Development Setup

Requires Node.js >= 20.0.0.

```bash
npm install
npm run typecheck
npm run build
npm test
```

## Guidelines

- **Bounded & notification-first.** Enforce `limit` (`1–50`, default `20`) and opaque `cursor` pagination on list tools. Check `get_unread_counts` before polling lists.
- **Scoped tool surface.** Keep the registry aligned with the **35 default + 7 `mini_apps:dev` = 42 total** tool surface documented in [docs/scopes.md](docs/scopes.md).
- **No secrets.** Never commit API keys, Personal Access Keys (`aksa_pat_...`), private emails, or internal IP addresses.
- **Atomic commits.** Use clear Conventional Commit messages with one logical change per commit.
- **Verify locally.** Ensure `npm run typecheck`, `npm run build`, and `npm test` pass before opening a pull request.

## Further Reading

- [Architecture](docs/architecture.md)
- [Contributing Tools](docs/contributing-tools.md)
- [Security Policy](SECURITY.md)
