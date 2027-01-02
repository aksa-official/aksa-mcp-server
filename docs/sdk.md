# Programmatic SDK Usage

`@aksa-official/aksa-mcp-server` is more than a CLI and stdio bridge: it is also a TypeScript SDK you can embed in your own Node.js (>= 20.0.0) application to call the Aksa MCP endpoint directly — no subprocess required.

- **Package:** `@aksa-official/aksa-mcp-server` (pure ESM)
- **Endpoint:** `https://aksaspace.com/api/mcp` (Streamable HTTP)
- **Auth:** Personal Access Key (`aksa_pat_...`) or OAuth 2.1 access token

## Install

```bash
npm install @aksa-official/aksa-mcp-server
```

Import everything from the package root:

```js
import {
  AksaMcpClient,
  AksaMcpError,
  callAksaMcp,
  formatUnreadCountsMarkdown,
} from "@aksa-official/aksa-mcp-server";
```

## Connect

`AksaMcpClient` accepts programmatic overrides that mirror the CLI environment variables:

| Option | Environment variable | Default |
|---|---|---|
| `mcpUrl` | `AKSA_MCP_URL` | `https://aksaspace.com/api/mcp` |
| `token` | `AKSA_MCP_TOKEN` | — |
| `timeoutMs` | `AKSA_MCP_TIMEOUT_MS` | `30000` |
| `maxRetries` | `AKSA_MCP_MAX_RETRIES` | `2` |
| `retryBaseDelayMs` | `AKSA_MCP_RETRY_BASE_DELAY_MS` | `250` |
| `userAgent` | — | `aksa-mcp-server/<package version>` (sourced from package.json at runtime) |

```js
const client = new AksaMcpClient({
  token: process.env.AKSA_MCP_TOKEN,
  mcpUrl: "https://aksaspace.com/api/mcp",
});

// The resolved settings are exposed on the instance.
console.log(client.config.mcpUrl);
```

When `token` is omitted, the client falls back to `AKSA_MCP_TOKEN`. Sending a request without any token throws `AksaMcpError` with code `AUTH_REQUIRED` before any HTTP call is made.

## List tools

`listTools()` issues an MCP `tools/list` request and returns the result (an object with a `tools` array):

```js
const listing = await client.listTools();
for (const tool of listing.tools) {
  console.log(tool.name, "—", tool.description);
}
```

## Send a request

There are three ways to reach the same tools:

| API | Input | Returns |
|---|---|---|
| `client.send(request, options?)` | Raw JSON-RPC 2.0 request | Full `JsonRpcResponse` envelope: `{ result }` on success or `{ error: { code, message } }` on failure |
| `client.callTool(name, args?, options?)` | Tool name + arguments object | The tool result payload; throws `AksaMcpError` on JSON-RPC errors |
| `callAksaMcp(request, { token, url }?)` | Raw JSON-RPC 2.0 request | Full `JsonRpcResponse` envelope from a one-shot client |

```js
// Raw JSON-RPC, useful when you already have MCP-shaped traffic:
const response = await client.send({
  jsonrpc: "2.0",
  id: 1,
  method: "tools/call",
  params: { name: "get_unread_counts", arguments: {} },
});
if ("error" in response) {
  throw new Error(`MCP error (${response.error.code}): ${response.error.message}`);
}
console.log(JSON.stringify(response.result, null, 2));
```

```js
// Or let the client build the request for you:
const result = await client.callTool("get_unread_counts", {});
```

All three accept per-call `RequestOptions`: `signal` (AbortSignal), `timeoutMs`, `maxRetries`, and extra `headers`.

## The tool surface

Embedding goes through the **same 42 bounded, notification-first tools across 9 domains** as the CLI and stdio bridge. There are no embed-only aliases or hidden tools — see [docs/tools-reference.md](tools-reference.md) for the complete list.

| Domain | Tools | Examples |
|---|---|---|
| `profile` | 3 | `get_me`, `get_profile`, `update_profile` |
| `notifications` | 5 | `get_unread_counts`, `list_notifications`, `mark_notifications_read` |
| `rooms` | 10 | `list_rooms`, `get_room`, `list_room_messages`, `send_room_message` |
| `discover` | 3 | `discover`, `search`, `get_follow_suggestions` |
| `actions` | 8 | `list_actions`, `get_action`, `create_action`, `submit` |
| `share` | 3 | `get_invite_link`, `get_action_link`, `get_share_link` |
| `posts` | 2 | `comment_post`, `react_post` |
| `utility` | 1 | `report_problem` |
| `miniApps` | 7 (`mini_apps:dev` scope) | `list_my_mini_apps`, `create_mini_app`, `check_mini_app_live` |

The local registry is exported too, so you can inspect the surface without a network call:

```js
import {
  AKSA_TOOL_DOMAINS,
  AKSA_TOTAL_TOOLS,
  getToolDefinition,
  listToolsByDomain,
} from "@aksa-official/aksa-mcp-server";

console.log(AKSA_TOTAL_TOOLS); // 42
const roomTools = listToolsByDomain("rooms").map((tool) => tool.name);
const schema = getToolDefinition("get_unread_counts")?.inputSchema;
```

## Render tool output

Tool results are JSON; the package root also exports markdown formatters for the read-only responses so you can render them for humans:

| Formatter | Renders |
|---|---|
| `formatUnreadCountsMarkdown` | Total/notification/room/action unread counts |
| `formatNotificationsMarkdown` | Notification triage lists |
| `formatRoomsMarkdown` | Rooms with unread and member counts |
| `formatActionsMarkdown` | Actions with status, progress, and due dates |
| `formatDiscoverMarkdown` | Discover and search results |
| `formatPostsMarkdown` | Posts with author and engagement counts |
| `formatProfileMarkdown` | User profiles with handle and stats |
| `formatMiniAppsMarkdown` | Developer mini apps with slug and status |
| `formatShareLinksMarkdown` | Invite, action, and entity share links |
| `formatHealthStatusMarkdown` | `checkHealth()` status output |
| `formatProblemReportMarkdown` | `report_problem` submission receipts |

```js
const result = await client.callTool("get_unread_counts", {});
const text = result.content?.find((part) => part.type === "text")?.text;
const counts = text ? JSON.parse(text) : {};
console.log(formatUnreadCountsMarkdown(counts));
```

## Handle errors

Every failure is normalized into `AksaMcpError` with `code`, `message`, optional `statusCode`, `recoveryHint`, and `retryable` — see [docs/errors.md](errors.md) for the full code table.

```js
import { AksaMcpError, isRetryableError } from "@aksa-official/aksa-mcp-server";

try {
  const result = await client.callTool("get_me");
} catch (error) {
  if (error instanceof AksaMcpError) {
    console.error(`[${error.code}] ${error.message}`);
    console.error(error.recoveryHint);
    if (isRetryableError(error)) {
      // schedule a retry with backoff — see the next section
    }
  } else {
    throw error;
  }
}
```

The client already retries retryable failures (`RATE_LIMITED`, `TIMEOUT`, `NETWORK_ERROR`, `UPSTREAM_ERROR`) up to `maxRetries` with exponential backoff based on `retryBaseDelayMs`.

## Rate limiting

The client bounds timeouts and retries, but it does not throttle your call rate — pace bursts yourself with the exported token bucket:

```js
import { TokenBucketRateLimiter, computeBackoffDelayMs } from "@aksa-official/aksa-mcp-server";

const limiter = new TokenBucketRateLimiter({ capacity: 5, refillPerSecond: 1 });

async function acquireToken() {
  while (!limiter.tryAcquire()) {
    await new Promise((resolve) => setTimeout(resolve, limiter.getWaitTimeMs()));
  }
}
```

Prefer `get_unread_counts` over polling list tools, and when you do receive `RATE_LIMITED`, back off exponentially (`computeBackoffDelayMs(attempt)` returns the delay in milliseconds for a 0-indexed attempt). See [docs/rate-limiting.md](rate-limiting.md).

## Runnable example

[examples/sdk-embed.mjs](../examples/sdk-embed.mjs) is a small runnable script that connects with `AKSA_MCP_TOKEN`, lists the tool surface grouped by domain, calls the read-only `get_unread_counts` tool, and prints both the raw JSON result and the formatted markdown:

```bash
npm install
npm run build
AKSA_MCP_TOKEN=aksa_pat_YOUR_KEY node examples/sdk-embed.mjs
```

The example imports `../dist/index.js`, so build first as shown. In your own project, import `@aksa-official/aksa-mcp-server` instead.
