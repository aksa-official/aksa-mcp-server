/**
 * Markdown response formatter for Aksa discover & search results.
 */

export interface DiscoverItem {
  id: string;
  type?: string;
  title?: string;
  subtitle?: string;
  summary?: string;
}

const MAX_SUMMARY_LENGTH = 140;

function truncate(text: string, max = MAX_SUMMARY_LENGTH): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

export function formatDiscoverMarkdown(items: readonly DiscoverItem[]): string {
  if (items.length === 0) {
    return "No discover results found.";
  }
  const lines = ["## Discover", ""];
  for (const item of items) {
    const title = item.title?.trim() || "Untitled";
    const type = item.type ? ` [${item.type}]` : "";
    const subtitle = item.subtitle?.trim() ? ` · ${item.subtitle.trim()}` : "";
    lines.push(`- **${title}**${type}${subtitle} — \`${item.id}\``);
    if (item.summary?.trim()) {
      lines.push(`  ${truncate(item.summary)}`);
    }
  }
  return lines.join("\n");
}
