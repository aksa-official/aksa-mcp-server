# Cursor Setup Guide

Connect Cursor to Aksa MCP via `.cursor/mcp.json`.

## Steps

1. Create `.cursor/mcp.json` in your workspace (or global Cursor config) using `examples/cursor-mcp.json`.
2. Set your Personal Access Key (`aksa_pat_...`).
3. Reload Cursor and verify `aksa` appears in MCP tools with `get_unread_counts`.

## Tool Coverage

31 default tools, plus 7 mini-app tools when `mini_apps:dev` is enabled (38 total).
