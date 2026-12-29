# Instinct Setup Guide

Connect Instinct to Aksa using `npx @aksa-official/aksa-mcp-server` (stdio bridge) or Streamable HTTP MCP.

## Steps

1. Open Instinct's MCP integration settings.
2. Import the structure from `examples/instinct.json`.
3. Provide your Personal Access Key (`aksa_pat_...`) from Aksa Settings.
4. Test with `get_unread_counts`.

## Scope

35 default tools are available; add `mini_apps:dev` for the 7 mini-app developer tools (42 total).
