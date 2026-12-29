# Authentication

Aksa MCP Server supports two authentication mechanisms:

## 1. OAuth 2.1 with PKCE (Recommended for Interactive Clients)

Discovery metadata is published at:

- `https://aksaspace.com/.well-known/oauth-protected-resource`
- `https://aksaspace.com/.well-known/oauth-authorization-server`

Clients such as Claude Desktop and ChatGPT complete sign-in in the browser without storing long-lived keys.

## 2. Personal Access Key (`aksa_pat_...`)

For CLI tools, automation, or local stdio bridges:

1. Open the Aksa mobile app.
2. Navigate to **Settings → Connect Your Agent**.
3. Copy your `aksa_pat_...` key and set `AKSA_MCP_TOKEN`.
4. Revoke any key immediately from **Settings → Connect Your Agent → Connected**.
