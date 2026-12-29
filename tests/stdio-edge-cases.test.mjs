import assert from "node:assert/strict";
import { PassThrough } from "node:stream";
import { describe, it } from "node:test";
import { startStdioServer } from "../dist/stdio.js";

function createIo() {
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
  return { input, output, lines };
}

async function flush(ms = 60) {
  await new Promise((r) => setTimeout(r, ms));
}

describe("stdio edge cases", () => {
  it("preserves string and numeric id on invalid request and coerces invalid id types to null", async () => {
    const { input, output, lines } = createIo();
    const handle = startStdioServer({ input, output });

    input.write(JSON.stringify({ jsonrpc: "2.0", id: "req-1", method: 123 }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 42 }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: true }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: { nested: 1 } }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: [1] }) + "\n");
    input.write('"just-a-string"\n');
    input.write("99\n");
    input.write("false\n");
    input.end();

    await flush();
    handle.close();

    assert.equal(lines.length, 8);
    assert.equal(lines[0].id, "req-1");
    assert.equal(lines[0].error.code, -32600);
    assert.equal(lines[1].id, 42);
    assert.equal(lines[1].error.code, -32600);
    for (let i = 2; i < 8; i++) {
      assert.equal(lines[i].id, null);
      assert.equal(lines[i].error.code, -32600);
    }
  });

  it("formats Error and non-Error throws from handleRequest as -32603 and suppresses notification errors", async () => {
    const fakeServer = {
      async handleRequest(req) {
        if (req.method === "throw-error") {
          throw new Error("boom error");
        }
        if (req.method === "throw-string") {
          throw "boom string";
        }
        if (req.method === "notify-throw") {
          throw new Error("ignored notification error");
        }
        if (req.method === "notify-ok") {
          return { jsonrpc: "2.0", id: null, result: { ignored: true } };
        }
        return { jsonrpc: "2.0", id: req.id ?? null, result: { ok: true, method: req.method } };
      },
    };

    const { input, output, lines } = createIo();
    const handle = startStdioServer({ input, output, server: fakeServer });
    assert.equal(handle.server, fakeServer);

    input.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "throw-error" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: "two", method: "throw-string" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", method: "notify-throw" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", method: "notify-ok" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 3, method: "after-errors" }) + "\n");
    input.end();

    await flush();
    handle.close();

    assert.equal(lines.length, 3);
    assert.deepEqual(lines[0], {
      jsonrpc: "2.0",
      id: 1,
      error: { code: -32603, message: "boom error" },
    });
    assert.deepEqual(lines[1], {
      jsonrpc: "2.0",
      id: "two",
      error: { code: -32603, message: "boom string" },
    });
    assert.deepEqual(lines[2], {
      jsonrpc: "2.0",
      id: 3,
      result: { ok: true, method: "after-errors" },
    });
  });

  it("serializes async responses in strict input order even when earlier calls are slower", async () => {
    const fakeServer = {
      async handleRequest(req) {
        if (req.id === 1) {
          await new Promise((r) => setTimeout(r, 40));
        } else if (req.id === 2) {
          await new Promise((r) => setTimeout(r, 5));
        }
        return { jsonrpc: "2.0", id: req.id, result: { order: req.id } };
      },
    };

    const { input, output, lines } = createIo();
    const handle = startStdioServer({ input, output, server: fakeServer });

    input.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "slow" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "fast" }) + "\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 3, method: "instant" }) + "\n");
    input.end();

    await flush(120);
    handle.close();

    assert.deepEqual(
      lines.map((l) => l.id),
      [1, 2, 3],
    );
  });

  it("handles CRLF line endings, surrounding whitespace, and stops cleanly on close", async () => {
    const { input, output, lines } = createIo();
    const handle = startStdioServer({ input, output });

    input.write("  " + JSON.stringify({ jsonrpc: "2.0", id: 10, method: "ping" }) + "  \r\n");
    input.write("\r\n");
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 11, method: "tools/list" }) + "\r\n");
    await flush();

    handle.close();
    input.write(JSON.stringify({ jsonrpc: "2.0", id: 12, method: "ping" }) + "\n");
    await flush();

    assert.equal(lines.length, 2);
    assert.equal(lines[0].id, 10);
    assert.deepEqual(lines[0].result, {});
    assert.equal(lines[1].id, 11);
    const toolNames = lines[1].result.tools.map((t) => t.name);
    assert.equal(toolNames.length, 42);
    assert.equal(toolNames.includes("leave_room"), false);
    assert.equal(toolNames.includes("list_posts"), false);
    assert.equal(toolNames.includes("get_mini_app_analytics"), false);
  });
});
