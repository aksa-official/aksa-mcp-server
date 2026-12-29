# Helm Deployment Notes

Use `values.yaml` as a starting point for deploying the Aksa MCP bridge in Kubernetes.

- Store `AKSA_MCP_TOKEN` in a Kubernetes `Secret` (never in `values.yaml`).
- Keep `AKSA_MCP_URL` pointed at `https://aksaspace.com/api/mcp`.
- Review `resources` limits and tune `AKSA_MCP_TIMEOUT_MS` for your cluster latency.
