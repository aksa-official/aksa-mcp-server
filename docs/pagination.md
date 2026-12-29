# Pagination

Every list tool in Aksa MCP Server is hard-bounded to keep responses fast and predictable for LLM context windows.

## Parameters

- `limit` — Integer between `1` and `50` (default `20`). Out-of-range values are clamped by `normalizePagination()`.
- `cursor` — Opaque string cursor returned by a previous call.

## Response Metadata

`buildPageMeta(count, limit, nextCursor)` returns:

```json
{
  "limit": 20,
  "count": 20,
  "hasMore": true,
  "nextCursor": "eyJvZmZzZXQiOjIwfQ=="
}
```

Stop paginating once `hasMore` is `false` or `nextCursor` is `null`.
