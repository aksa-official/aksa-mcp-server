import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("profile tools", () => {
  const tools = listToolsByDomain("profile");
  const byName = new Map(tools.map((t) => [t.name, t]));

  it("registers get_me, get_profile, and update_profile", () => {
    assert.deepEqual([...byName.keys()].sort(), ["get_me", "get_profile", "update_profile"]);
  });

  it("marks get_me and get_profile as read-only and idempotent", () => {
    for (const name of ["get_me", "get_profile"]) {
      const tool = byName.get(name);
      assert.equal(tool.annotations.readOnlyHint, true);
      assert.equal(tool.annotations.idempotentHint, true);
      assert.equal(tool.annotations.destructiveHint, false);
    }
  });

  it("marks update_profile as a non-read-only write", () => {
    const tool = byName.get("update_profile");
    assert.equal(tool.annotations.readOnlyHint, false);
    assert.equal(tool.annotations.destructiveHint, false);
    assert.equal(tool.inputSchema.type, "object");
  });
});
