#!/usr/bin/env node
/**
 * Programmatic SDK embed example.
 *
 * Run: npm run build, then
 *   AKSA_MCP_TOKEN=aksa_pat_... node examples/sdk-embed.mjs
 */
import {
  AKSA_TOOL_DOMAINS,
  AksaMcpClient,
  AksaMcpError,
  formatUnreadCountsMarkdown,
  listToolsByDomain,
} from "../dist/index.js";

async function main() {
  const token = process.env.AKSA_MCP_TOKEN;
  if (!token) {
    console.error("Missing AKSA_MCP_TOKEN.");
    console.error("Get a Personal Access Key in the Aksa app (Settings -> Connect Your Agent), then run:");
    console.error("  AKSA_MCP_TOKEN=aksa_pat_... node examples/sdk-embed.mjs");
    process.exit(1);
  }

  const client = new AksaMcpClient({ token });

  // 1. List the remote tool surface, grouped by domain via the local registry.
  const listing = await client.listTools();
  const remoteTools = Array.isArray(listing?.tools) ? listing.tools : [];
  const nameToDomain = new Map(
    Object.keys(AKSA_TOOL_DOMAINS).flatMap((domain) =>
      listToolsByDomain(domain).map((tool) => [tool.name, domain]),
    ),
  );
  const grouped = new Map();
  for (const tool of remoteTools) {
    const domain = nameToDomain.get(tool.name) ?? "other";
    if (!grouped.has(domain)) grouped.set(domain, []);
    grouped.get(domain).push(tool.name);
  }
  console.log(`Tools (${remoteTools.length}):`);
  for (const [domain, names] of grouped) {
    console.log(`  ${domain}: ${names.join(", ")}`);
  }

  // 2. Call one harmless read-only tool: get_unread_counts.
  const result = await client.callTool("get_unread_counts", {});
  console.log("\nRaw JSON result:");
  console.log(JSON.stringify(result, null, 2));

  // 3. Render the same result as markdown. Missing fields fall back to zero.
  let counts = {};
  try {
    const text = result?.content?.find((part) => part.type === "text")?.text;
    if (typeof text === "string") counts = JSON.parse(text);
  } catch {
    // Not JSON — the formatter defaults handle empty input.
  }
  console.log("\nFormatted markdown:");
  console.log(formatUnreadCountsMarkdown(counts));
}

main().catch((error) => {
  if (error instanceof AksaMcpError) {
    console.error(`[${error.code}] ${error.message}`);
    console.error(`Recovery hint: ${error.recoveryHint}`);
  } else {
    console.error(error instanceof Error ? error.message : String(error));
  }
  process.exit(1);
});
