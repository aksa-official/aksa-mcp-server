# Markdown Response Formatters

The `src/formatters/` directory provides concise Markdown formatters for read-only Aksa responses:

- `formatUnreadCountsMarkdown()` — summarizes total, notification, room, and action unread counts.
- `formatNotificationsMarkdown()` — renders unread/read notification triage lists.
- `formatRoomsMarkdown()` — renders rooms with unread counts, member counts, and archived flags.
- `formatActionsMarkdown()` — renders actions with status, progress percentage, and due date.
- `formatDiscoverMarkdown()` — renders discover and search results with type, subtitle, and truncated summary.
- `formatPostsMarkdown()` — renders posts with author, timestamp, reaction/comment counts, and truncated body.
- `formatProfileMarkdown()` — renders user profiles with handle, truncated bio, and follower/following/action counts.
- `formatMiniAppsMarkdown()` — renders developer Mini Apps with slug, status, version, live state, and truncated description.
- `formatShareLinksMarkdown()` — renders shareable invite, action, and entity links with optional expiry.
- `formatProblemReportMarkdown()` — renders `report_problem` submission receipts with category, status, timestamp, and truncated summary.
- `formatHealthStatusMarkdown()` — renders `checkHealth()` status, HTTP code, latency, token state, endpoint, and optional error.
