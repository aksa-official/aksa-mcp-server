import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isSafeHttpUrl, isSafeId, stripUnsafeKeys } from "../dist/sanitize.js";

describe("sanitize edge cases", () => {
  it("rejects empty and oversized IDs", () => {
    assert.equal(isSafeId(""), false);
    assert.equal(isSafeId("a".repeat(200)), false);
  });

  it("rejects malformed URLs", () => {
    assert.equal(isSafeHttpUrl("not a url"), false);
  });

  it("sanitizes arrays of objects recursively", () => {
    const clean = stripUnsafeKeys([{ a: 1 }, { b: 2 }]);
    assert.deepEqual(clean, [{ a: 1 }, { b: 2 }]);
  });
});
