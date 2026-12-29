import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { PassThrough } from "node:stream";
import { describe, it } from "node:test";
import * as indexMod from "../dist/index.js";
import { startStdioServer } from "../dist/stdio.js";

describe("stdio bridge entrypoint", () => {
  it("builds dist/stdio.js entrypoint and imports cleanly without attaching stdin", () => {
    const entry = resolve("dist/stdio.js");
    assert.equal(existsSync(entry), true);
    assert.equal(indexMod.AKSA_TOTAL_TOOLS, 42);
    assert.equal(typeof startStdioServer, "function");
  });

  it("handles ordered requests, notifications, blank lines, parse errors, and invalid requests", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const lines = [];
    output.setEncoding("utf8");
    output.on("data", (chunk) => {
      for (const line of chunk.split("\n")) {
        if (line.trim()) {
          lines.push(JSON.parse(line));
        }
      }
    });

    const handle = startStdioServer({ input, output });

    input.write("   \n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "ping" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/list" }) + "\n");
    input.write("{not valid json\n");
    input.write("[]\n");
    input.write("null\n");
    input.write("{}\n");
    input.end();

    await new Promise((r) => setTimeout(r, 50));
    handle.close();

    assert.equal(lines.length, 7);
    assert.equal(lines[0].id, 1);
    assert.ok(lines[0].result.protocolVersion);
    assert.equal(lines[1].id, 2);
    assert.deepEqual(lines[1].result, {});
    assert.equal(lines[2].id, 3);
    assert.equal(lines[2].result.tools.length, 42);
    assert.equal(lines[3].error.code, -32700);
    assert.equal(lines[4].error.code, -32600);
    assert.equal(lines[5].error.code, -32600);
    assert.equal(lines[6].error.code, -32600);
  });
});
