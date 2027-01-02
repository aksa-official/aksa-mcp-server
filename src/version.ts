/**
 * Single source of truth for the package's own version, read once from
 * package.json (always shipped with the package). Used by SERVER_INFO and the
 * default User-Agent so neither drifts a release behind what npm publishes.
 *
 * This module must stay a leaf: it is imported by config.ts, which server.ts
 * depends on.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FALLBACK_VERSION = "0.0.0";

let cachedVersion: string | undefined;

/**
 * The package's own version from package.json, or "0.0.0" when it cannot be read.
 */
export function getPackageVersion(): string {
  if (cachedVersion !== undefined) {
    return cachedVersion;
  }
  try {
    const pkg = JSON.parse(
      readFileSync(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8"),
    ) as {
      version?: unknown;
    };
    cachedVersion =
      typeof pkg.version === "string" && pkg.version.length > 0 ? pkg.version : FALLBACK_VERSION;
  } catch {
    cachedVersion = FALLBACK_VERSION;
  }
  return cachedVersion;
}
