# Security

## Best Practices

- Never hardcode or commit `AKSA_MCP_TOKEN` or `aksa_pat_...` keys.
- Use environment variables or OS secret stores for local stdio clients.
- Prefer OAuth 2.1 with PKCE for interactive clients.
- Review `annotations` (`readOnlyHint`, `destructiveHint`, `openWorldHint`) before auto-approving tool calls.
- High-impact writes (`archive_action`, `submit_mini_app_for_review`) require `confirmed: true`.

## Docker Hardening

The provided `Dockerfile` uses a multi-stage Alpine build and runs as the unprivileged `node` user.
