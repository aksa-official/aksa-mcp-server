# Cursor Setup Guide

Connect Cursor to Aksa MCP using `npx @aksa-official/aksa-mcp-server` (stdio bridge) or Streamable HTTP via `.cursor/mcp.json`.

## Steps

1. Create `.cursor/mcp.json` in your workspace (or global Cursor config) using `examples/cursor-mcp.json`, or configure the stdio bridge with `npx -y @aksa-official/aksa-mcp-server`.
2. Set your Personal Access Key (`aksa_pat_...`).
3. Reload Cursor and verify `aksa` appears in MCP tools with `get_unread_counts`.

## Tool Coverage

35 default tools, plus 7 mini-app tools when `mini_apps:dev` is enabled (42 total).
