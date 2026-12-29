import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ALL_TOOLS } from "../dist/tools/index.js";

describe("tool inputSchema contract", () => {
  it("every tool defines an object inputSchema with properties map", () => {
    for (const tool of ALL_TOOLS) {
      assert.equal(tool.inputSchema.type, "object", tool.name);
      assert.equal(typeof tool.inputSchema.properties, "object", tool.name);
      assert.ok(tool.inputSchema.properties !== null, tool.name);
    }
  });

  it("every tool has a non-empty description", () => {
    for (const tool of ALL_TOOLS) {
      assert.ok(typeof tool.description === "string" && tool.description.trim().length > 5, tool.name);
    }
  });
});
