/**
 * CLI flag parser for Aksa MCP Server (`--transport`, `--base-url`, `--help`, `--version`).
 */

import { getPackageVersion } from "./version.js";

export type TransportMode = "stdio" | "http";

export interface CliOptions {
  transport: TransportMode;
  baseUrl?: string;
  timeoutMs?: number;
  verbose: boolean;
  help: boolean;
  version: boolean;
}

export function parseCliArgs(argv: readonly string[]): CliOptions {
  const options: CliOptions = {
    transport: "stdio",
    verbose: false,
    help: false,
    version: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--version" || arg === "-v") {
      options.version = true;
    } else if (arg === "--verbose") {
      options.verbose = true;
    } else if (arg === "--transport" || arg === "-t") {
      const next = argv[++i];
      if (next !== "stdio" && next !== "http") {
        throw new Error(`Invalid --transport value "${next ?? ""}". Expected "stdio" or "http".`);
      }
      options.transport = next;
    } else if (arg.startsWith("--transport=")) {
      const val = arg.slice("--transport=".length);
      if (val !== "stdio" && val !== "http") {
        throw new Error(`Invalid --transport value "${val}". Expected "stdio" or "http".`);
      }
      options.transport = val;
    } else if (arg === "--base-url") {
      const next = argv[++i];
      if (!next) {
        throw new Error("Missing value for --base-url.");
      }
      options.baseUrl = next;
    } else if (arg.startsWith("--base-url=")) {
      const val = arg.slice("--base-url=".length);
      if (!val) {
        throw new Error("Missing value for --base-url.");
      }
      options.baseUrl = val;
    } else if (arg === "--timeout") {
      const next = argv[++i];
      const parsed = Number.parseInt(next ?? "", 10);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error(`Invalid --timeout value "${next ?? ""}". Expected a positive integer (ms).`);
      }
      options.timeoutMs = parsed;
    } else if (arg.startsWith("--timeout=")) {
      const val = arg.slice("--timeout=".length);
      const parsed = Number.parseInt(val, 10);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error(`Invalid --timeout value "${val}". Expected a positive integer (ms).`);
      }
      options.timeoutMs = parsed;
    } else {
      throw new Error(`Unknown CLI flag "${arg}". Run with --help for usage.`);
    }
  }

  return options;
}

export function formatCliHelp(version = getPackageVersion()): string {
  return [
    `aksa-mcp-server v${version}`,
    "",
    "Usage: aksa-mcp-stdio [options]",
    "",
    "Options:",
    "  -t, --transport <mode>   Transport mode: stdio | http (default: stdio)",
    "      --base-url <url>     Override AKSA_MCP_URL endpoint",
    "      --timeout <ms>       Request timeout in milliseconds",
    "      --verbose            Enable debug logging (secrets redacted)",
    "  -h, --help               Show this help message",
    "  -v, --version            Print version and exit",
  ].join("\n");
}
