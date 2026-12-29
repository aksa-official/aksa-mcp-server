import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("share tools", () => {
  const tools = listToolsByDomain("share");
  const byName = new Map(tools.map((t) => [t.name, t]));

  it("registers get_invite_link, get_action_link, and get_share_link", () => {
    assert.deepEqual([...byName.keys()].sort(), ["get_action_link", "get_invite_link", "get_share_link"]);
  });

  it("marks share link tools as read-only and idempotent", () => {
    for (const tool of tools) {
      assert.equal(tool.annotations.readOnlyHint, true);
      assert.equal(tool.annotations.idempotentHint, true);
    }
  });
});
