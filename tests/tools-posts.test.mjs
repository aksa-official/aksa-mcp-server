import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("post tools", () => {
  const tools = listToolsByDomain("posts");
  const byName = new Map(tools.map((t) => [t.name, t]));

  it("registers comment_post and react_post without list_posts", () => {
    assert.equal(byName.has("list_posts"), false);
    assert.deepEqual([...byName.keys()].sort(), ["comment_post", "react_post"]);
  });

  it("marks both post tools as non-read-only", () => {
    for (const tool of tools) {
      assert.equal(tool.annotations.readOnlyHint, false);
      assert.equal(tool.inputSchema.type, "object");
    }
  });
});
