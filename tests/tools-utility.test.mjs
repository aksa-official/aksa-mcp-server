import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("utility tools", () => {
  const tools = listToolsByDomain("utility");

  it("registers report_problem", () => {
    assert.equal(tools.length, 1);
    assert.equal(tools[0].name, "report_problem");
    assert.equal(tools[0].annotations.readOnlyHint, false);
    assert.equal(tools[0].inputSchema.type, "object");
  });
});
