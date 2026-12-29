# Connect Codex to Aksa MCP Server

Set your Personal Access Key in an environment variable:

```bash
export AKSA_MCP_TOKEN="aksa_pat_YOUR_KEY"
codex mcp add aksa --url https://aksaspace.com/api/mcp --bearer-token-env-var AKSA_MCP_TOKEN
```

Or add it to `~/.codex/config.toml`:

```toml
[mcp_servers.aksa]
url = "https://aksaspace.com/api/mcp"
http_headers = { Authorization = "Bearer aksa_pat_YOUR_KEY" }
```
