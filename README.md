# Aksa MCP Server

[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-blue)](https://modelcontextprotocol.io)
[![OAuth 2.1](https://img.shields.io/badge/Auth-OAuth%202.1%20%2B%20PKCE-green)](https://aksaspace.com/docs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Tools](https://img.shields.io/badge/Tools-42%20across%209%20domains-blueviolet)](#tools-by-domain-42)

Official Model Context Protocol (MCP) server for [Aksa](https://aksaspace.com) — connect **Claude Desktop**, **Cursor**, **ChatGPT**, **Codex**, and any MCP-compatible client to your Aksa account, Actions, Rooms, Notifications, and Mini Apps.

- **Remote MCP URL:** `https://aksaspace.com/api/mcp`
- **Documentation:** [aksaspace.com/docs](https://aksaspace.com/docs)
- **Authentication:** OAuth 2.1 with PKCE (browser sign-in) or Personal Access Key (`aksa_pat_...`)

---

## Quickstart

### Claude Desktop

Add Aksa as a remote MCP server in **Settings → Connectors** (or via your MCP config):

1. Open **Settings → Connectors → Add custom connector**.
2. Enter the server URL: `https://aksaspace.com/api/mcp`.
3. Sign in with Google on the Aksa consent page and tap **Allow**.

For Claude Code with OAuth:

```bash
claude mcp add --transport http aksa https://aksaspace.com/api/mcp
```

Or with a Personal Access Key:

```bash
claude mcp add --transport http aksa https://aksaspace.com/api/mcp \
  --header "Authorization: Bearer aksa_pat_YOUR_KEY"
```

### Cursor

Create or update `~/.cursor/mcp.json` (or `.cursor/mcp.json` in your project):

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

### ChatGPT

ChatGPT discovers Aksa automatically via OAuth 2.1:

1. In the Aksa mobile app, open **Settings → Connect Your Agent** and tap **ChatGPT**, or add `https://aksaspace.com/api/mcp` directly in ChatGPT's MCP connector settings.
2. Complete the OAuth consent prompt in your browser.
3. No Personal Access Key is required.

### Codex

Using an environment variable:

```bash
export AKSA_MCP_TOKEN="aksa_pat_YOUR_KEY"
codex mcp add aksa --url https://aksaspace.com/api/mcp --bearer-token-env-var AKSA_MCP_TOKEN
```

Or in `~/.codex/config.toml`:

```toml
[mcp_servers.aksa]
url = "https://aksaspace.com/api/mcp"
http_headers = { Authorization = "Bearer aksa_pat_YOUR_KEY" }
```

### Getting a Personal Access Key

1. Open the Aksa mobile app.
2. Go to **Settings → Connect Your Agent**.
3. Tap **Other** (or your client) to copy your `aksa_pat_...` key.
4. Revoke any key immediately from **Settings → Connect Your Agent → Connected**.

---

## Architecture Overview

Aksa's MCP server is designed to be **notification-first, bounded, and safe by default**:

- **Check unread counts first.** Agents call `get_unread_counts` before listing rooms or notifications rather than polling list tools repeatedly.
- **Hard-bounded pagination.** Every list tool enforces compact fields with `limit` and `cursor` pagination so tool responses stay small and predictable.
- **1-step proactive Actions with Undo.** `create_action` executes immediately (supporting all 24 Aksa proof types) and can be undone in 1 tap from Agent Activity.
- **Two-step confirmations for high-impact writes.** Sensitive operations return `409 confirmation_required` before executing with `confirmed: true`.
- **3-tier notification policy.** Actions are classified into `push_and_in_app`, `in_app_only`, or `activity_only` with 60-second deduplication scoped per `(connection, tool, targetId)`.
- **Native MCP Resources & Prompts.** Advertises `capabilities: { tools: {}, resources: {}, prompts: {} }` with 5 documentation resources (`aksa://docs/...`) and 4 workflow prompts.
- **OAuth 2.1 Discovery.** Exposes standard metadata at:
  - `https://aksaspace.com/.well-known/oauth-protected-resource`
  - `https://aksaspace.com/.well-known/oauth-authorization-server`

---

## Tools by Domain (42)

All 42 tools are organized across 9 domains:

| Domain | Count | Tools |
|---|---|---|
| **Profile** | 3 | `get_me`, `get_profile`, `update_profile` |
| **Notifications** | 5 | `get_unread_counts`, `list_notifications`, `mark_notifications_read`, `get_notification_settings`, `update_notification_settings` |
| **Social / Rooms** | 10 | `list_rooms`, `get_room`, `list_room_messages`, `send_room_message`, `join_room`, `archive_room`, `unarchive_room`, `list_archived_rooms`, `create_room`, `search_rooms` |
| **Discover & Search** | 3 | `discover`, `search`, `get_follow_suggestions` |
| **Actions & Habits** | 8 | `list_actions`, `get_action`, `create_action`, `edit_action`, `archive_action`, `submit`, `get_action_progress`, `get_action_about` |
| **Share** | 3 | `get_invite_link`, `get_action_link`, `get_share_link` |
| **Posts** | 2 | `comment_post`, `react_post` |
| **Utility** | 1 | `report_problem` |
| **Mini Apps (Developer)** | 7 | `list_my_mini_apps`, `get_mini_app`, `check_mini_app_live`, `create_mini_app`, `update_mini_app`, `upload_mini_app_bundle`, `submit_mini_app_for_review` |

For detailed parameter schemas, proof types, and Mini App bridge documentation, see [aksaspace.com/docs](https://aksaspace.com/docs).

---

## Local Development

This repository contains the public TypeScript starter scaffold for integrating with the Aksa MCP endpoint.

```bash
npm install
npm run build
npm start
```

Set your token via environment variable when calling the remote endpoint:

```bash
export AKSA_MCP_TOKEN="aksa_pat_YOUR_KEY"
```

---

## License

MIT — see [LICENSE](LICENSE).
