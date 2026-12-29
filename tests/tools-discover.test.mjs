import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("discover tools", () => {
  const tools = listToolsByDomain("discover");
  const byName = new Map(tools.map((t) => [t.name, t]));

  it("registers discover, search, and get_follow_suggestions", () => {
    assert.deepEqual([...byName.keys()].sort(), ["discover", "get_follow_suggestions", "search"]);
  });

  it("marks all discover tools as read-only and idempotent", () => {
    for (const tool of tools) {
      assert.equal(tool.annotations.readOnlyHint, true);
      assert.equal(tool.annotations.idempotentHint, true);
      assert.equal(tool.annotations.destructiveHint, false);
    }
  });
});
