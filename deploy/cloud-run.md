# Deploying Aksa MCP Server on Google Cloud Run

1. Build and push the container image from the repository `Dockerfile`.
2. Deploy with `--set-env-vars AKSA_MCP_URL=https://aksaspace.com/api/mcp`.
3. Store `AKSA_MCP_TOKEN` in Secret Manager and bind it with `--set-secrets`.
4. Configure health checks against the MCP endpoint using `checkHealth()`.
5. Set concurrency and minimum instances according to your expected agent traffic.
