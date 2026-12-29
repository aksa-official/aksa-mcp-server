/**
 * Markdown response formatter for Aksa posts.
 */

export interface PostItem {
  id: string;
  author?: string;
  body?: string;
  reactionCount?: number;
  commentCount?: number;
  createdAt?: string;
}

const MAX_BODY_LENGTH = 160;

function truncate(text: string, max = MAX_BODY_LENGTH): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

export function formatPostsMarkdown(posts: readonly PostItem[]): string {
  if (posts.length === 0) {
    return "No posts found.";
  }
  const lines = ["## Posts", ""];
  for (const post of posts) {
    const author = post.author?.trim() || "Unknown";
    const time = post.createdAt ? ` (${post.createdAt})` : "";
    const stats: string[] = [];
    if (typeof post.reactionCount === "number") stats.push(`${post.reactionCount} reactions`);
    if (typeof post.commentCount === "number") stats.push(`${post.commentCount} comments`);
    const meta = stats.length > 0 ? ` · ${stats.join(" · ")}` : "";
    lines.push(`- **${author}**${time}${meta} — \`${post.id}\``);
    if (post.body?.trim()) {
      lines.push(`  ${truncate(post.body)}`);
    }
  }
  return lines.join("\n");
}
