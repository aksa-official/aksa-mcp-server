/**
 * Markdown response formatter for Aksa Mini Apps.
 */

export interface MiniAppSummary {
  id: string;
  name?: string;
  slug?: string;
  version?: string;
  status?: string;
  live?: boolean;
  description?: string;
}

const MAX_DESCRIPTION_LENGTH = 140;

function truncate(text: string, max = MAX_DESCRIPTION_LENGTH): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

export function formatMiniAppsMarkdown(apps: readonly MiniAppSummary[]): string {
  if (apps.length === 0) {
    return "No mini apps found.";
  }
  const lines = ["## Mini Apps", ""];
  for (const app of apps) {
    const name = app.name?.trim() || "Untitled Mini App";
    const slug = app.slug?.trim() ? ` (${app.slug.trim()})` : "";
    const status = app.status?.trim() ? ` [${app.status.trim()}]` : "";
    const version = app.version?.trim() ? ` · v${app.version.trim()}` : "";
    const live = typeof app.live === "boolean" ? ` · ${app.live ? "live" : "offline"}` : "";
    lines.push(`- **${name}**${slug}${status}${version}${live} — \`${app.id}\``);
    if (app.description?.trim()) {
      lines.push(`  ${truncate(app.description)}`);
    }
  }
  return lines.join("\n");
}
