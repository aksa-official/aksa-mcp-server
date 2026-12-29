import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildPageMeta,
  MAX_PAGE_LIMIT,
  MIN_PAGE_LIMIT,
  normalizePagination,
} from "../dist/pagination.js";

describe("pagination edge cases", () => {
  it("floors floating-point limits", () => {
    assert.equal(normalizePagination({ limit: 12.9 }).limit, 12);
  });

  it("clamps zero and negative limits to MIN_PAGE_LIMIT", () => {
    assert.equal(normalizePagination({ limit: 0 }).limit, MIN_PAGE_LIMIT);
    assert.equal(normalizePagination({ limit: -10 }).limit, MIN_PAGE_LIMIT);
  });

  it("clamps huge limits to MAX_PAGE_LIMIT", () => {
    assert.equal(normalizePagination({ limit: 10000 }).limit, MAX_PAGE_LIMIT);
  });

  it("throws on NaN or Infinity limits", () => {
    assert.throws(() => normalizePagination({ limit: Number.NaN }));
    assert.throws(() => normalizePagination({ limit: Number.POSITIVE_INFINITY }));
  });

  it("sets hasMore false when nextCursor is empty or whitespace", () => {
    const meta = buildPageMeta(5, 20, "   ");
    assert.equal(meta.hasMore, false);
    assert.equal(meta.nextCursor, null);
  });
});
