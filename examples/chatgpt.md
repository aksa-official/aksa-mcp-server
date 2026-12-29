# Connect ChatGPT to Aksa MCP Server

ChatGPT connects to Aksa via Streamable HTTP using **OAuth 2.1 with PKCE**:

1. In the Aksa mobile app, open **Settings → Connect Your Agent** and tap **ChatGPT**, or add `https://aksaspace.com/api/mcp` as a remote MCP connector in ChatGPT.
2. Complete the OAuth consent prompt in your browser.
3. No Personal Access Key is required.

> **Tip:** Verify connectivity by asking ChatGPT to call `get_unread_counts`. See [docs/clients/chatgpt.md](../docs/clients/chatgpt.md).
