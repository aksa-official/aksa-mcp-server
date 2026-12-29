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
