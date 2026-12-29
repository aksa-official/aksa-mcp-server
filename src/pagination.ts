/**
 * Cursor and limit pagination helpers for hard-bounded Aksa list tools.
 */

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 50;
export const MIN_PAGE_LIMIT = 1;

export interface PaginationInput {
  limit?: number;
  cursor?: string;
}

export interface NormalizedPagination {
  limit: number;
  cursor?: string;
}

export interface PageMeta {
  limit: number;
  count: number;
  hasMore: boolean;
  nextCursor: string | null;
}

/**
 * Normalize and clamp pagination parameters so list responses stay bounded.
 */
export function normalizePagination(
  input: PaginationInput = {},
  options: { defaultLimit?: number; maxLimit?: number } = {},
): NormalizedPagination {
  const defaultLimit = options.defaultLimit ?? DEFAULT_PAGE_LIMIT;
  const maxLimit = options.maxLimit ?? MAX_PAGE_LIMIT;

  let limit = input.limit ?? defaultLimit;
  if (typeof limit !== "number" || !Number.isFinite(limit)) {
    throw new Error(`Invalid pagination limit: expected a finite number.`);
  }
  limit = Math.floor(limit);
  if (limit < MIN_PAGE_LIMIT) {
    limit = MIN_PAGE_LIMIT;
  } else if (limit > maxLimit) {
    limit = maxLimit;
  }

  const cursor =
    typeof input.cursor === "string" && input.cursor.trim().length > 0
      ? input.cursor.trim()
      : undefined;

  return cursor !== undefined ? { limit, cursor } : { limit };
}

/**
 * Build consistent pagination metadata for a list response.
 */
export function buildPageMeta(
  count: number,
  limit: number,
  nextCursor?: string | null,
): PageMeta {
  const normalizedNext =
    typeof nextCursor === "string" && nextCursor.trim().length > 0
      ? nextCursor.trim()
      : null;
  return {
    limit,
    count,
    hasMore: normalizedNext !== null,
    nextCursor: normalizedNext,
  };
}

/**
 * Shared JSON Schema properties for paginated list tools.
 */
export const PAGINATION_SCHEMA_PROPERTIES = {
  limit: {
    type: "integer",
    minimum: MIN_PAGE_LIMIT,
    maximum: MAX_PAGE_LIMIT,
    default: DEFAULT_PAGE_LIMIT,
    description: "Maximum number of items to return (1-50, default 20).",
  },
  cursor: {
    type: "string",
    description: "Opaque pagination cursor returned by a previous call.",
  },
} as const;
