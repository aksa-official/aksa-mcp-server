import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("mini-app tools (mini_apps:dev scope)", () => {
  const tools = listToolsByDomain("miniApps");
  const byName = new Map(tools.map((t) => [t.name, t]));

  it("registers exactly 7 mini-app tools behind mini_apps:dev scope", () => {
    assert.equal(tools.length, 7);
    assert.equal(byName.has("get_mini_app_analytics"), false);
  });

  it("includes lifecycle tools for mini-apps", () => {
    for (const name of [
      "list_my_mini_apps",
      "get_mini_app",
      "check_mini_app_live",
      "create_mini_app",
      "update_mini_app",
      "upload_mini_app_bundle",
      "submit_mini_app_for_review",
    ]) {
      assert.ok(byName.has(name), `expected ${name}`);
    }
  });
});
