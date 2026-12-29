import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isSafeHttpUrl, isSafeId, sanitizeText, stripUnsafeKeys } from "../dist/sanitize.js";

describe("sanitize helpers", () => {
  it("strips control characters and enforces maxLength", () => {
    assert.equal(sanitizeText("  hi\u0000there  ", 5), "hithe");
  });

  it("validates safe IDs", () => {
    assert.equal(isSafeId("room_123:abc"), true);
    assert.equal(isSafeId("../etc/passwd"), false);
  });

  it("validates HTTP/HTTPS URLs only", () => {
    assert.equal(isSafeHttpUrl("https://aksaspace.com"), true);
    assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  });

  it("strips prototype-pollution keys", () => {
    const input = JSON.parse('{"ok":1,"__proto__":{"polluted":true}}');
    const clean = stripUnsafeKeys(input);
    assert.equal(clean.ok, 1);
    assert.equal(Object.prototype.hasOwnProperty.call(clean, "__proto__"), false);
  });
});
