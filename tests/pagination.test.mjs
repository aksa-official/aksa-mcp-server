import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
  MIN_PAGE_LIMIT,
  buildPageMeta,
  normalizePagination,
} from "../dist/pagination.js";

describe("pagination", () => {
  it("uses default limit when omitted", () => {
    assert.deepEqual(normalizePagination(), { limit: DEFAULT_PAGE_LIMIT });
  });

  it("clamps limits to [1, 50]", () => {
    assert.equal(normalizePagination({ limit: 0 }).limit, MIN_PAGE_LIMIT);
    assert.equal(normalizePagination({ limit: 999 }).limit, MAX_PAGE_LIMIT);
    assert.equal(normalizePagination({ limit: 12.9 }).limit, 12);
  });

  it("trims cursor and omits blank cursor", () => {
    assert.deepEqual(normalizePagination({ cursor: "  abc  " }), {
      limit: DEFAULT_PAGE_LIMIT,
      cursor: "abc",
    });
    assert.deepEqual(normalizePagination({ cursor: "   " }), {
      limit: DEFAULT_PAGE_LIMIT,
    });
  });

  it("builds consistent page metadata", () => {
    assert.deepEqual(buildPageMeta(20, 20, "next"), {
      limit: 20,
      count: 20,
      hasMore: true,
      nextCursor: "next",
    });
    assert.deepEqual(buildPageMeta(5, 20, null), {
      limit: 20,
      count: 5,
      hasMore: false,
      nextCursor: null,
    });
  });
});
