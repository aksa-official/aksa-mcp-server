/**
 * Markdown response formatter for Aksa unread counts.
 */

export interface UnreadCounts {
  notifications?: number;
  rooms?: number;
  actions?: number;
  total?: number;
}

export function formatUnreadCountsMarkdown(counts: UnreadCounts): string {
  const notifications = counts.notifications ?? 0;
  const rooms = counts.rooms ?? 0;
  const actions = counts.actions ?? 0;
  const total = counts.total ?? notifications + rooms + actions;

  return [
    "## Unread Counts",
    "",
    `- **Total**: ${total}`,
    `- **Notifications**: ${notifications}`,
    `- **Rooms**: ${rooms}`,
    `- **Actions**: ${actions}`,
  ].join("\n");
}
