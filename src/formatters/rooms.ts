/**
 * Markdown response formatter for Aksa rooms.
 */

export interface RoomSummary {
  id: string;
  name?: string;
  description?: string;
  memberCount?: number;
  unreadCount?: number;
  archived?: boolean;
}

export function formatRoomsMarkdown(rooms: readonly RoomSummary[]): string {
  if (rooms.length === 0) {
    return "No rooms found.";
  }
  const lines = ["## Rooms", ""];
  for (const room of rooms) {
    const name = room.name ?? "Untitled Room";
    const unread = room.unreadCount && room.unreadCount > 0 ? ` (${room.unreadCount} unread)` : "";
    const archived = room.archived ? " [archived]" : "";
    const members = typeof room.memberCount === "number" ? ` · ${room.memberCount} members` : "";
    lines.push(`- **${name}**${unread}${archived}${members} — \`${room.id}\``);
    if (room.description) {
      lines.push(`  ${room.description.trim()}`);
    }
  }
  return lines.join("\n");
}
