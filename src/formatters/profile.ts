/**
 * Markdown response formatter for Aksa user profiles.
 */

export interface ProfileSummary {
  id?: string;
  username?: string;
  displayName?: string;
  bio?: string;
  followersCount?: number;
  followingCount?: number;
  actionsCount?: number;
}

const MAX_BIO_LENGTH = 160;

function truncate(text: string, max = MAX_BIO_LENGTH): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

export function formatProfileMarkdown(profile: ProfileSummary | null | undefined): string {
  if (!profile) {
    return "No profile found.";
  }
  const name = profile.displayName?.trim() || profile.username?.trim() || "Unknown User";
  const handle = profile.username?.trim() ? ` (@${profile.username.trim()})` : "";
  const idPart = profile.id ? ` — \`${profile.id}\`` : "";
  const lines = [`## Profile`, "", `- **${name}**${handle}${idPart}`];

  if (profile.bio?.trim()) {
    lines.push(`  ${truncate(profile.bio)}`);
  }

  const stats: string[] = [];
  if (typeof profile.followersCount === "number") stats.push(`${profile.followersCount} followers`);
  if (typeof profile.followingCount === "number") stats.push(`${profile.followingCount} following`);
  if (typeof profile.actionsCount === "number") stats.push(`${profile.actionsCount} actions`);
  if (stats.length > 0) {
    lines.push(`- ${stats.join(" · ")}`);
  }

  return lines.join("\n");
}
