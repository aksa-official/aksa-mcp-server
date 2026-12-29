import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AksaMcpError } from "../dist/errors.js";
import { AksaMcpServer } from "../dist/server.js";
import { AKSA_TOOL_DOMAINS, AKSA_TOTAL_TOOLS } from "../dist/tools/index.js";

function createMockFetch(handler) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    if (handler) {
      return handler(url, init);
    }
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        result: { content: [{ type: "text", text: "ok" }] },
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  };
  return { calls, fetchImpl };
}

describe("AksaMcpServer edge cases", () => {
  it("preserves id=0, string ids, and defaults missing id to null", async () => {
    const { fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const zeroId = await server.handleRequest({ jsonrpc: "2.0", id: 0, method: "ping" });
    assert.equal(zeroId.id, 0);

    const strId = await server.handleRequest({ jsonrpc: "2.0", id: "req-abc", method: "ping" });
    assert.equal(strId.id, "req-abc");

    const noId = await server.handleRequest({ jsonrpc: "2.0", method: "ping" });
    assert.equal(noId.id, null);
  });

  it("rejects whitespace-only, non-string tool names and missing params in tools/call", async () => {
    const { calls, fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const missingParams = await server.handleRequest({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
    });
    assert.equal(missingParams.error.code, -32602);
    assert.equal(missingParams.error.data.code, "VALIDATION_ERROR");

    const whitespaceName = await server.handleRequest({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "   ", arguments: {} },
    });
    assert.equal(whitespaceName.error.code, -32602);
    assert.equal(whitespaceName.error.data.code, "VALIDATION_ERROR");

    const numericName = await server.handleRequest({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: 42, arguments: {} },
    });
    assert.equal(numericName.error.code, -32602);
    assert.equal(numericName.error.data.code, "VALIDATION_ERROR");

    assert.equal(calls.length, 0);
  });

  it("rejects null and primitive arguments in tools/call without calling fetch", async () => {
    const { calls, fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    for (const badArg of [null, "str", 123, true]) {
      const res = await server.handleRequest({
        jsonrpc: "2.0",
        id: 10,
        method: "tools/call",
        params: { name: "get_room", arguments: badArg },
      });
      assert.equal(res.error.code, -32602);
      assert.equal(res.error.data.code, "VALIDATION_ERROR");
    }

    assert.equal(calls.length, 0);
  });

  it("returns -32000 TOOL_NOT_FOUND for all removed and unknown tools without calling fetch", async () => {
    const { calls, fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    for (const name of ["leave_room", "list_posts", "get_mini_app_analytics", "nonexistent_tool"]) {
      const res = await server.handleRequest({
        jsonrpc: "2.0",
        id: 20,
        method: "tools/call",
        params: { name, arguments: {} },
      });
      assert.equal(res.error.code, -32000);
      assert.equal(res.error.data.code, "TOOL_NOT_FOUND");
      assert.ok(res.error.message.includes(name));
    }

    assert.equal(calls.length, 0);
  });

  it("maps AksaMcpError, generic Error, and non-Error throws to MCP error codes", async () => {
    const validationServer = new AksaMcpServer({ token: "aksa_test_token" }, async () => {
      throw new AksaMcpError({
        code: "VALIDATION_ERROR",
        message: "bad input",
        statusCode: 400,
      });
    });
    const valRes = await validationServer.handleRequest({
      jsonrpc: "2.0",
      id: 30,
      method: "tools/call",
      params: { name: "get_room", arguments: { roomId: "room_1" } },
    });
    assert.equal(valRes.error.code, -32602);
    assert.equal(valRes.error.data.code, "VALIDATION_ERROR");
    assert.equal(valRes.error.message, "bad input");

    const authServer = new AksaMcpServer({ token: "aksa_test_token" }, async () => {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });
    });
    const authRes = await authServer.handleRequest({
      jsonrpc: "2.0",
      id: 31,
      method: "tools/call",
      params: { name: "get_room", arguments: { roomId: "room_1" } },
    });
    assert.equal(authRes.error.code, -32000);
    assert.ok(authRes.error.data);

    const errServer = new AksaMcpServer({ token: "aksa_test_token" }, async () => {
      return new Response("{}", { status: 200 });
    });
    errServer.client.callTool = async () => {
      throw new Error("boom error");
    };
    const errRes = await errServer.handleRequest({
      jsonrpc: "2.0",
      id: 32,
      method: "tools/call",
      params: { name: "get_room", arguments: { roomId: "room_1" } },
    });
    assert.equal(errRes.error.code, -32603);
    assert.equal(errRes.error.message, "boom error");

    const nonErrServer = new AksaMcpServer({ token: "aksa_test_token" }, async () => {
      return new Response("{}", { status: 200 });
    });
    nonErrServer.client.callTool = async () => {
      throw "string failure";
    };
    const nonErrRes = await nonErrServer.handleRequest({
      jsonrpc: "2.0",
      id: 33,
      method: "tools/call",
      params: { name: "get_room", arguments: { roomId: "room_1" } },
    });
    assert.equal(nonErrRes.error.code, -32603);
    assert.equal(nonErrRes.error.message, "string failure");
  });

  it("handles resources/read and prompts/get edge cases cleanly", async () => {
    const { fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const rNoParams = await server.handleRequest({
      jsonrpc: "2.0",
      id: 40,
      method: "resources/read",
    });
    assert.ok(rNoParams.error);

    const rBadUri = await server.handleRequest({
      jsonrpc: "2.0",
      id: 41,
      method: "resources/read",
      params: { uri: 123 },
    });
    assert.ok(rBadUri.error);

    const pNoParams = await server.handleRequest({
      jsonrpc: "2.0",
      id: 42,
      method: "prompts/get",
    });
    assert.ok(pNoParams.error);

    const pList = await server.handleRequest({ jsonrpc: "2.0", id: 43, method: "prompts/list" });
    const firstPrompt = pList.result.prompts[0].name;

    const pNullArgs = await server.handleRequest({
      jsonrpc: "2.0",
      id: 44,
      method: "prompts/get",
      params: { name: firstPrompt, arguments: null },
    });
    assert.ok(pNullArgs.result);
  });

  it("aligns tools/list with 42 bounded unique tools across 9 domains", async () => {
    const { fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const domainKeys = Object.keys(AKSA_TOOL_DOMAINS);
    assert.equal(domainKeys.length, 9);
    const domainSum = Object.values(AKSA_TOOL_DOMAINS).reduce((acc, n) => acc + n, 0);
    assert.equal(domainSum, 42);
    assert.equal(AKSA_TOTAL_TOOLS, 42);

    const res = await server.handleRequest({ jsonrpc: "2.0", id: 50, method: "tools/list" });
    const tools = res.result.tools;
    assert.equal(tools.length, 42);

    const names = tools.map((t) => t.name);
    assert.equal(new Set(names).size, 42);
    assert.equal(names.includes("leave_room"), false);
    assert.equal(names.includes("list_posts"), false);
    assert.equal(names.includes("get_mini_app_analytics"), false);

    for (const tool of tools) {
      assert.equal(typeof tool.name, "string");
      assert.equal(typeof tool.description, "string");
      assert.equal(typeof tool.inputSchema, "object");
      assert.equal(typeof tool.annotations, "object");
    }
  });
});
