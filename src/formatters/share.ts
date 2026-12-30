/**
 * Markdown response formatter for Aksa share and invite links.
 */

export interface ShareLinkSummary {
  url: string;
  entityType?: string;
  entityId?: string;
  label?: string;
  expiresAt?: string;
}

export function formatShareLinksMarkdown(links: readonly ShareLinkSummary[]): string {
  if (links.length === 0) {
    return "No share links found.";
  }
  const lines = ["## Share Links", ""];
  for (const link of links) {
    const label = link.label?.trim() || link.entityType?.trim() || "Link";
    const type = link.entityType?.trim() && link.label?.trim() ? ` [${link.entityType.trim()}]` : "";
    const id = link.entityId?.trim() ? ` \`${link.entityId.trim()}\`` : "";
    const expires = link.expiresAt?.trim() ? ` (expires ${link.expiresAt.trim()})` : "";
    lines.push(`- **${label}**${type}${id}${expires}: ${link.url.trim()}`);
  }
  return lines.join("\n");
}
