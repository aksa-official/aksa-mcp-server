/**
 * Markdown response formatters for Aksa utility and health/status responses.
 */

import type { HealthCheckResult } from "../health.js";

export interface ProblemReportReceipt {
  id: string;
  summary?: string;
  category?: string;
  status?: string;
  submittedAt?: string;
}

const MAX_SUMMARY_LENGTH = 140;

function truncate(text: string, max = MAX_SUMMARY_LENGTH): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

export function formatProblemReportMarkdown(
  report: ProblemReportReceipt | null | undefined,
): string {
  if (!report) {
    return "No problem report submitted.";
  }
  const category = report.category?.trim() ? ` [${report.category.trim()}]` : "";
  const status = report.status?.trim() ? ` · ${report.status.trim()}` : "";
  const submittedAt = report.submittedAt?.trim() ? ` (${report.submittedAt.trim()})` : "";
  const lines = [
    "## Problem Report",
    "",
    `- **Report**${category}${status}${submittedAt} — \`${report.id}\``,
  ];
  if (report.summary?.trim()) {
    lines.push(`  ${truncate(report.summary)}`);
  }
  return lines.join("\n");
}

export function formatHealthStatusMarkdown(
  health: HealthCheckResult | null | undefined,
): string {
  if (!health) {
    return "No health check result available.";
  }
  const state = health.ok ? "ok" : "error";
  const status = typeof health.statusCode === "number" ? ` · HTTP ${health.statusCode}` : "";
  const token = health.hasToken ? "configured" : "missing";
  const lines = [
    "## Health Status",
    "",
    `- **${state}**${status} · ${health.latencyMs} ms · token ${token}`,
    `  Endpoint: ${health.endpoint}`,
    `  Checked: ${health.checkedAt}`,
  ];
  if (health.error?.trim()) {
    lines.push(`  Error: ${truncate(health.error)}`);
  }
  return lines.join("\n");
}
