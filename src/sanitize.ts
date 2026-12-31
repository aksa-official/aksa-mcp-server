/**
 * Input sanitization helpers for Aksa MCP Server arguments.
 */

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SAFE_ID_RE = /^[A-Za-z0-9._:-]{1,128}$/;
/** Keys stripUnsafeKeys removes. Shared with the validator, which must not reject what sanitising will drop. */
export const UNSAFE_KEYS: ReadonlySet<string> = new Set(["__proto__", "constructor", "prototype"]);

/** Strip ASCII control characters (preserving tabs/newlines) and trim. */
export function sanitizeText(input: string, maxLength = 4000): string {
  const cleaned = input.replace(CONTROL_CHARS_RE, "").trim();
  if (maxLength > 0 && cleaned.length > maxLength) {
    return cleaned.slice(0, maxLength);
  }
  return cleaned;
}

/** Validate that an opaque identifier matches safe characters and length. */
export function isSafeId(value: unknown): value is string {
  return typeof value === "string" && SAFE_ID_RE.test(value);
}

/** Validate that a URL string uses https: or http:. */
export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Recursively strip prototype-pollution keys from plain objects. */
export function stripUnsafeKeys<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripUnsafeKeys(item)) as unknown as T;
  }
  if (input !== null && typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (UNSAFE_KEYS.has(key)) continue;
      out[key] = stripUnsafeKeys(val);
    }
    return out as T;
  }
  return input;
}
