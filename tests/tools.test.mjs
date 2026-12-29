import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AKSA_TOOL_DOMAINS,
  AKSA_TOTAL_TOOLS,
  ALL_TOOLS,
  getToolDefinition,
} from "../dist/tools/index.js";
import { AKSA_RESOURCES } from "../dist/resources.js";
import { AKSA_PROMPTS } from "../dist/prompts.js";

const EXCLUDED_TOOLS = ["leave_room", "list_posts", "get_mini_app_analytics"];

describe("tool registry", () => {
  it("registers exactly 42 tools across 9 domains", () => {
    assert.equal(AKSA_TOTAL_TOOLS, 42);
    assert.equal(ALL_TOOLS.length, 42);
    assert.equal(Object.keys(AKSA_TOOL_DOMAINS).length, 9);
    assert.deepEqual(AKSA_TOOL_DOMAINS, {
      profile: 3,
      notifications: 5,
      rooms: 10,
      discover: 3,
      actions: 8,
      share: 3,
      posts: 2,
      utility: 1,
      miniApps: 7,
    });
  });

  it("contains no duplicate tool names", () => {
    const names = ALL_TOOLS.map((tool) => tool.name);
    assert.equal(new Set(names).size, names.length);
  });

  it("excludes forbidden tools", () => {
    for (const excluded of EXCLUDED_TOOLS) {
      assert.equal(
        getToolDefinition(excluded),
        undefined,
        `Expected ${excluded} to be excluded`,
      );
    }
  });

  it("registers 5 documentation resources and 4 workflow prompts", () => {
    assert.equal(AKSA_RESOURCES.length, 5);
    assert.equal(AKSA_PROMPTS.length, 4);
  });
});
