/**
 * Markdown response formatter for Aksa notification lists.
 */

export interface NotificationItem {
  id: string;
  type?: string;
  title?: string;
  body?: string;
  read?: boolean;
  createdAt?: string;
}

export function formatNotificationsMarkdown(items: readonly NotificationItem[]): string {
  if (items.length === 0) {
    return "No notifications found.";
  }
  const lines = ["## Notifications", ""];
  for (const item of items) {
    const marker = item.read ? "[read]" : "[unread]";
    const title = item.title ?? item.type ?? "Notification";
    const time = item.createdAt ? ` (${item.createdAt})` : "";
    lines.push(`- **${marker} ${title}**${time} — \`${item.id}\``);
    if (item.body) {
      lines.push(`  ${item.body.trim()}`);
    }
  }
  return lines.join("\n");
}
