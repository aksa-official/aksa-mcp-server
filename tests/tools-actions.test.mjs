import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("action tools", () => {
  const tools = listToolsByDomain("actions");
  const byName = new Map(tools.map((t) => [t.name, t]));

  it("registers all 8 action tools", () => {
    assert.equal(tools.length, 8);
    for (const name of ["list_actions", "get_action", "create_action", "edit_action", "archive_action", "submit", "get_action_progress", "get_action_about"]) {
      assert.ok(byName.has(name), `expected ${name}`);
    }
  });

  it("marks archive_action as destructive", () => {
    assert.equal(byName.get("archive_action").annotations.destructiveHint, true);
  });

  it("marks read action tools as read-only", () => {
    for (const name of ["list_actions", "get_action", "get_action_progress", "get_action_about"]) {
      assert.equal(byName.get(name).annotations.readOnlyHint, true);
    }
  });
});
