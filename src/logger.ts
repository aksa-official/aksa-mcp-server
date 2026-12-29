/**
 * Structured logger with automatic secret redaction for Aksa MCP Server.
 *
 * Ensures Personal Access Keys (`aksa_pat_...`), Bearer tokens, and sensitive
 * header/field values are never leaked into stdout, stderr, or log aggregators.
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const SENSITIVE_KEY_PATTERN =
  /^(authorization|token|access[_-]?token|refresh[_-]?token|api[_-]?key|secret|password|cookie|x-api-key)$/i;

const SECRET_VALUE_PATTERNS: readonly RegExp[] = [
  /aksa_pat_[A-Za-z0-9_-]{8,}/g,
  /Bearer\s+[A-Za-z0-9._~+/=-]{8,}/gi,
];

export function redactString(value: string): string {
  let out = value;
  for (const pattern of SECRET_VALUE_PATTERNS) {
    out = out.replace(pattern, "[REDACTED]");
  }
  return out;
}

export function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 8) return "[MAX_DEPTH]";
  if (typeof value === "string") {
    return redactString(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, depth + 1));
  }
  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        result[key] = "[REDACTED]";
      } else {
        result[key] = redactValue(val, depth + 1);
      }
    }
    return result;
  }
  return value;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  meta?: Record<string, unknown>;
}

export interface LoggerOptions {
  level?: LogLevel;
  sink?: (entry: LogEntry) => void;
}

export class AksaLogger {
  private readonly minPriority: number;
  private readonly sink: (entry: LogEntry) => void;

  constructor(options: LoggerOptions = {}) {
    const level = options.level ?? "info";
    this.minPriority = LEVEL_PRIORITY[level];
    this.sink =
      options.sink ??
      ((entry) => {
        process.stderr.write(`${JSON.stringify(entry)}\n`);
      });
  }

  private write(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
    if (LEVEL_PRIORITY[level] < this.minPriority) return;
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message: redactString(message),
      ...(meta ? { meta: redactValue(meta) as Record<string, unknown> } : {}),
    };
    this.sink(entry);
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    this.write("debug", message, meta);
  }

  info(message: string, meta?: Record<string, unknown>): void {
    this.write("info", message, meta);
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    this.write("warn", message, meta);
  }

  error(message: string, meta?: Record<string, unknown>): void {
    this.write("error", message, meta);
  }
}

export function createLogger(options: LoggerOptions = {}): AksaLogger {
  return new AksaLogger(options);
}
