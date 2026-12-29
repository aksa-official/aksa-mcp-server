import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

describe("client docs alignment", () => {
  const dir = "docs/clients";
  const files = readdirSync(dir).filter((f) => f.endsWith(".md"));

  it("does not mention Codex or Claude Desktop in new client guides", () => {
    for (const file of files) {
      const content = readFileSync(join(dir, file), "utf8");
      assert.equal(/codex/i.test(content), false, `${file} mentions Codex`);
      assert.equal(/claude desktop/i.test(content), false, `${file} mentions Claude Desktop`);
    }
  });
});

describe("tool count docs alignment", () => {
  const files = ["README.md", "docs/scopes.md", "docs/tools-reference.md"];

  it("reflects 35 default + 7 mini_apps:dev = 42 total tools without stale 31/38 counts", () => {
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      assert.match(content, /42/, `${file} should mention 42 total tools`);
      assert.match(content, /35/, `${file} should mention 35 default tools`);
      assert.match(content, /7/, `${file} should mention 7 mini_apps:dev tools`);
      assert.equal(/\b31\s+default\b/i.test(content), false, `${file} mentions stale 31 default count`);
      assert.equal(/\b38\b/.test(content), false, `${file} mentions stale 38 tool count`);
    }
  });
});
