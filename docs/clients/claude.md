# Claude Setup Guide

Connect Claude to the Aksa MCP server using `npx @aksa-official/aksa-mcp-server` (stdio bridge) or Streamable HTTP with a Personal Access Key (`aksa_pat_...`) or OAuth 2.1.

## Quick Setup

1. Generate a Personal Access Key in **Aksa > Settings > Connect Your Agent**.
2. Add the configuration from `examples/claude.json` (uses `npx -y @aksa-official/aksa-mcp-server`) to your Claude MCP config.
3. Restart your client and call `get_unread_counts` to verify connectivity.

## Available Tools

By default, your agent receives **35 notification-first tools**. Adding the `mini_apps:dev` scope unlocks **7 additional mini-app tools** (42 total).
