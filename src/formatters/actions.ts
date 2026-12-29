/**
 * Markdown response formatter for Aksa actions.
 */

export interface ActionSummary {
  id: string;
  title?: string;
  status?: string;
  progress?: number;
  dueDate?: string;
}

export function formatActionsMarkdown(actions: readonly ActionSummary[]): string {
  if (actions.length === 0) {
    return "No actions found.";
  }
  const lines = ["## Actions", ""];
  for (const action of actions) {
    const title = action.title ?? "Untitled Action";
    const status = action.status ? `[${action.status}]` : "";
    const progress = typeof action.progress === "number" ? ` · ${action.progress}%` : "";
    const due = action.dueDate ? ` · due ${action.dueDate}` : "";
    lines.push(`- **${title}** ${status}${progress}${due} — \`${action.id}\``);
  }
  return lines.join("\n");
}
