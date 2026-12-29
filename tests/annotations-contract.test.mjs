import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ALL_TOOLS } from "../dist/tools/index.js";

describe("tool annotations contract", () => {
  it("every tool defines boolean readOnlyHint, destructiveHint, idempotentHint, and openWorldHint", () => {
    for (const tool of ALL_TOOLS) {
      assert.equal(typeof tool.annotations.readOnlyHint, "boolean", `${tool.name}.readOnlyHint`);
      assert.equal(typeof tool.annotations.destructiveHint, "boolean", `${tool.name}.destructiveHint`);
      assert.equal(typeof tool.annotations.idempotentHint, "boolean", `${tool.name}.idempotentHint`);
      assert.equal(typeof tool.annotations.openWorldHint, "boolean", `${tool.name}.openWorldHint`);
    }
  });

  it("no read-only tool is marked destructive", () => {
    for (const tool of ALL_TOOLS) {
      if (tool.annotations.readOnlyHint) {
        assert.equal(tool.annotations.destructiveHint, false, tool.name);
      }
    }
  });
});
