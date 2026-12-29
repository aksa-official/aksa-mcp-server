import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";

describe("stdio bridge entrypoint", () => {
  it("builds dist/stdio.js entrypoint", () => {
    const entry = resolve("dist/stdio.js");
    assert.equal(existsSync(entry), true);
  });
});
