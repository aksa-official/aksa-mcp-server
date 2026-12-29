# Frequently Asked Questions

## How many tools does Aksa MCP expose?
42 tools in total: 35 default tools for every connected agent, plus 7 mini-app tools behind the `mini_apps:dev` scope.

## Which clients are supported?
ChatGPT, Claude, Grok Bot, Instinct, and Cursor.

## How do I authenticate?
Use a Personal Access Key (`aksa_pat_...`) from **Settings > Connect Your Agent**, or OAuth 2.1 where supported.

## Why should I call `get_unread_counts` first?
It is a lightweight read that lets your agent check for changes before making paginated list calls.

## Does the logger ever print my token?
No. `AksaLogger` automatically redacts `aksa_pat_...` keys, `Bearer` headers, and sensitive object keys.
