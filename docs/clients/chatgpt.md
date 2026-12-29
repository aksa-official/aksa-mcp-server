# ChatGPT Setup Guide

Connect ChatGPT to Aksa via Streamable HTTP MCP (or run the local stdio bridge with `npx @aksa-official/aksa-mcp-server` for compatible MCP hosts).

## Steps

1. Open your ChatGPT connector settings and add a new remote MCP server.
2. Enter `https://aksaspace.com/api/mcp` as the endpoint URL.
3. Authenticate with OAuth 2.1 or paste your Personal Access Key (`aksa_pat_...`).
4. Verify by asking ChatGPT to check your unread counts (`get_unread_counts`).

## Notes

- Use `get_unread_counts` before polling list tools to stay well within rate limits.
- Default access exposes 35 tools; `mini_apps:dev` adds 7 mini-app tools (42 total).
