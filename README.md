# Aksa MCP Server

[![npm version](https://img.shields.io/npm/v/@aksa-official/aksa-mcp-server.svg)](https://www.npmjs.com/package/@aksa-official/aksa-mcp-server)
[![CI](https://github.com/aksa-official/aksa-mcp-server/actions/workflows/ci.yml/badge.svg)](https://github.com/aksa-official/aksa-mcp-server/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[![Add to Cursor](https://img.shields.io/badge/Add%20to-Cursor-000000?logo=cursor&logoColor=white)](cursor://anysphere.cursor-deeplink/mcp/install?name=aksa&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIkBha3NhLW9mZmljaWFsL2Frc2EtbWNwLXNlcnZlciJdfQ==)
[![Add to VS Code](https://img.shields.io/badge/Add%20to-VS%20Code-007ACC?logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=aksa&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22%40aksa-official%2Faksa-mcp-server%22%5D%7D)
[![Claude MCP](https://img.shields.io/badge/Works%20with-Claude%20%2F%20ChatGPT%20%2F%20Grok%20Bot%20%2F%20Instinct-111827)](docs/clients/claude.md)


[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-blue)](https://modelcontextprotocol.io)
[![OAuth 2.1](https://img.shields.io/badge/Auth-OAuth%202.1%20%2B%20PKCE-green)](docs/authentication.md)
[![Tools](https://img.shields.io/badge/Tools-35%20default%20%2B%207%20mini__apps%3Adev%20%3D%2042-blueviolet)](#tools-by-domain)
[![Node](https://img.shields.io/badge/Node-%3E%3D20.0.0-brightgreen)](CONTRIBUTING.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Official Model Context Protocol (MCP) server for [Aksa](https://aksaspace.com). Connect **ChatGPT**, **Claude**, **Grok Bot**, **Instinct**, **Cursor**, and any MCP-compatible client to your Aksa profile, notifications, rooms, actions, and mini-apps.

- **Package:** `npx -y @aksa-official/aksa-mcp-server` (Node.js >= 20.0.0)
- **Remote MCP URL:** `https://aksaspace.com/api/mcp`
- **Transport:** Stdio bridge (`npx @aksa-official/aksa-mcp-server`) or Streamable HTTP
- **Authentication:** OAuth 2.1 with PKCE or Personal Access Key (`aksa_pat_...`)
- **Documentation:** [docs/](docs/architecture.md) · [aksaspace.com/docs](https://aksaspace.com/docs)

---

## Quickstart

| Client | Transport | Auth | Setup Guide |
|---|---|---|---|
| **ChatGPT** | Streamable HTTP | OAuth 2.1 (PKCE) | [docs/clients/chatgpt.md](docs/clients/chatgpt.md) · [examples/chatgpt.md](examples/chatgpt.md) |
| **Claude** | Streamable HTTP | OAuth 2.1 or `aksa_pat_...` | [docs/clients/claude.md](docs/clients/claude.md) · [examples/claude.json](examples/claude.json) |
| **Grok Bot** | Streamable HTTP | OAuth 2.1 or `aksa_pat_...` | [docs/clients/grok-bot.md](docs/clients/grok-bot.md) · [examples/grok-bot.json](examples/grok-bot.json) |
| **Instinct** | Streamable HTTP | OAuth 2.1 or `aksa_pat_...` | [docs/clients/instinct.md](docs/clients/instinct.md) · [examples/instinct.json](examples/instinct.json) |
| **Cursor** | Streamable HTTP | `aksa_pat_...` | [docs/clients/cursor.md](docs/clients/cursor.md) · [examples/cursor-mcp.json](examples/cursor-mcp.json) |

> **Tip:** Getting a Personal Access Key (`aksa_pat_...`) takes two taps: open the Aksa mobile app → **Settings → Connect Your Agent**. Revoke any key immediately under **Connected**.

### ChatGPT

1. In the Aksa mobile app, open **Settings → Connect Your Agent** and tap **ChatGPT**, or add `https://aksaspace.com/api/mcp` as a remote MCP connector in ChatGPT.
2. Complete the OAuth 2.1 consent prompt in your browser.
3. No Personal Access Key is required.

### Claude

```bash
# OAuth 2.1 (recommended)
claude mcp add --transport http aksa https://aksaspace.com/api/mcp

# Personal Access Key
claude mcp add --transport http aksa https://aksaspace.com/api/mcp \
  --header "Authorization: Bearer aksa_pat_YOUR_KEY"
```

### Cursor

Create or update `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "aksa": {
      "url": "https://aksaspace.com/api/mcp",
      "headers": {
        "Authorization": "Bearer aksa_pat_YOUR_KEY"
      }
    }
  }
}
```

### Grok Bot & Instinct

Add `https://aksaspace.com/api/mcp` in the client's MCP settings using OAuth 2.1 or a Personal Access Key (`aksa_pat_...`) in the `Authorization: Bearer` header. See [examples/grok-bot.json](examples/grok-bot.json) and [examples/instinct.json](examples/instinct.json).

### Local Stdio Bridge (`npx` & Docker)

If your MCP client requires a local stdio process instead of Streamable HTTP, run the bridge with `npx` or Docker:

```bash
# npx (Node.js >= 20.0.0)
AKSA_MCP_TOKEN="aksa_pat_YOUR_KEY" npx -y @aksa-official/aksa-mcp-server

# Docker
docker build -t aksa-mcp-server .
docker run --rm -i -e AKSA_MCP_TOKEN="aksa_pat_YOUR_KEY" aksa-mcp-server
```

#### CLI Options

| Flag | Description | Default |
|---|---|---|
| `-t, --transport <mode>` | Transport mode: `stdio` or `http` | `stdio` |
| `--base-url <url>` | Override `AKSA_MCP_URL` endpoint | `https://aksaspace.com/api/mcp` |
| `--timeout <ms>` | Request timeout in milliseconds | `30000` |
| `--verbose` | Enable debug logging (secrets redacted) | `false` |
| `-h, --help` | Show help message and exit | — |
| `-v, --version` | Print version and exit | — |

See [docs/cli-reference.md](docs/cli-reference.md) for full CLI usage.

#### Environment Variables

| Variable | Description | Default |
|---|---|---|
| `AKSA_MCP_URL` | Remote Streamable HTTP MCP endpoint | `https://aksaspace.com/api/mcp` |
| `AKSA_MCP_TOKEN` | Personal Access Key (`aksa_pat_...`) or OAuth 2.1 access token | — |
| `AKSA_MCP_TIMEOUT_MS` | Per-request timeout in milliseconds | `30000` |
| `AKSA_MCP_MAX_RETRIES` | Maximum retry attempts for transient failures | `2` |
| `AKSA_MCP_RETRY_BASE_DELAY_MS` | Base delay in milliseconds for exponential backoff | `250` |

See [examples/env.example](examples/env.example) for a starter template.

---

## Tools by Domain

Aksa MCP exposes **42 total tools** across two scope tiers: **35 default tools** for general-purpose agents, plus **7 developer tools** gated behind the `mini_apps:dev` scope. See [docs/scopes.md](docs/scopes.md) and [docs/tools-reference.md](docs/tools-reference.md).

| Domain | Scope | Count | Key Tools |
|---|---|---|---|
| **Profile** | Default | 3 | `get_me`, `get_profile`, `update_profile` |
| **Notifications** | Default | 5 | `get_unread_counts`, `list_notifications`, `mark_notifications_read`, `get_notification_settings`, `update_notification_settings` |
| **Rooms** | Default | 10 | `list_rooms`, `get_room`, `list_room_messages`, `send_room_message`, `join_room`, `archive_room`, `unarchive_room`, `list_archived_rooms`, `create_room`, `search_rooms` |
| **Discover & Search** | Default | 3 | `discover`, `search`, `get_follow_suggestions` |
| **Actions & Habits** | Default | 8 | `list_actions`, `get_action`, `create_action`, `edit_action`, `archive_action`, `submit`, `get_action_progress`, `get_action_about` |
| **Share** | Default | 3 | `get_invite_link`, `get_action_link`, `get_share_link` |
| **Posts** | Default | 2 | `comment_post`, `react_post` |
| **Utility** | Default | 1 | `report_problem` |
| **Mini Apps (Developer)** | `mini_apps:dev` | 7 | `list_my_mini_apps`, `get_mini_app`, `check_mini_app_live`, `create_mini_app`, `update_mini_app`, `upload_mini_app_bundle`, `submit_mini_app_for_review` |

| Tier | Tools | Purpose |
|---|---|---|
| **Default** | **35** | Core profile, notifications, rooms, discover, actions, share, posts, and utility |
| **`mini_apps:dev`** | **+7** | Mini-app creation, bundle upload, live checks, and review submission |
| **Total** | **42** | Full Aksa MCP surface |

---

## Core Design Principles

- **Notification-first.** Call `get_unread_counts` before listing rooms or notifications instead of polling list endpoints.
- **Hard-bounded pagination.** List tools enforce `limit` (`1–50`, default `20`) and opaque `cursor` pagination.
- **Two-step confirmation.** High-impact writes return `409 confirmation_required` before executing with `confirmed: true`.
- **OAuth 2.1 discovery.** Standard metadata is served at:
  - `https://aksaspace.com/.well-known/oauth-protected-resource`
  - `https://aksaspace.com/.well-known/oauth-authorization-server`
- **Native MCP primitives.** Advertises `tools`, `resources` (`aksa://docs/...`), and `prompts`.

---

## Documentation

| Topic | Link |
|---|---|
| Architecture | [docs/architecture.md](docs/architecture.md) |
| Authentication | [docs/authentication.md](docs/authentication.md) |
| Tool Scopes | [docs/scopes.md](docs/scopes.md) |
| Tools Reference | [docs/tools-reference.md](docs/tools-reference.md) |
| Programmatic SDK | [docs/sdk.md](docs/sdk.md) |
| Migration Guide | [docs/migration-guide.md](docs/migration-guide.md) |
| Pagination | [docs/pagination.md](docs/pagination.md) |
| Rate Limiting | [docs/rate-limiting.md](docs/rate-limiting.md) |
| Errors | [docs/errors.md](docs/errors.md) |
| Input Validation | [docs/input-validation.md](docs/input-validation.md) |
| Security | [SECURITY.md](SECURITY.md) · [docs/security.md](docs/security.md) |
| Contributing | [CONTRIBUTING.md](CONTRIBUTING.md) · [docs/contributing-tools.md](docs/contributing-tools.md) |
| Changelog | [CHANGELOG.md](CHANGELOG.md) |

---

## Local Development

Requires Node.js >= 20.0.0.

```bash
npm install
npm run typecheck
npm run build
npm test
```

```bash
export AKSA_MCP_TOKEN="aksa_pat_YOUR_KEY"
npm start
```

---

## License

MIT — see [LICENSE](LICENSE).
