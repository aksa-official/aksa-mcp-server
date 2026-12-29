# Security Policy

## Supported Versions

Security fixes are applied to the latest release on `main`.

## Reporting a Vulnerability

If you discover a security issue in Aksa MCP Server, please do not open a public issue with exploit details.

Instead, report it privately through the Aksa documentation portal at [https://aksaspace.com/docs](https://aksaspace.com/docs) or via the in-app **report_problem** flow.

## Token Handling

- Never commit `AKSA_MCP_TOKEN` or any `aksa_pat_...` key to source control.
- Revoke compromised keys immediately in the Aksa mobile app under **Settings → Connect Your Agent → Connected**.
- Prefer OAuth 2.1 with PKCE for interactive clients (Claude Desktop, ChatGPT).
