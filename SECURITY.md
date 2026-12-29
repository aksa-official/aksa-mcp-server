# Security Policy

## Supported Versions

Security fixes are applied to the latest release on `main`.

## Reporting a Vulnerability

If you discover a security issue in Aksa MCP Server, please do not open a public issue with exploit details.

Report it privately through [aksaspace.com/docs](https://aksaspace.com/docs) or via the in-app `report_problem` flow.

## Token Handling

- Never commit `AKSA_MCP_TOKEN` or any `aksa_pat_...` key to source control.
- Revoke compromised keys immediately in the Aksa mobile app under **Settings → Connect Your Agent → Connected**.
- Prefer **OAuth 2.1 with PKCE** for interactive clients (**ChatGPT**, **Claude**).
- Request the `mini_apps:dev` scope only for agents managing mini-apps.

For transport and validation details, see [docs/security.md](docs/security.md).
