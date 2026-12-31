import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { AksaMcpServer, MCP_PROTOCOL_VERSION, SERVER_INFO } from "../dist/server.js";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

function createMockFetch() {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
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

describe("AksaMcpServer", () => {
  it("handles initialize, lifecycle notifications, and ping", async () => {
    const { fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const initRes = await server.handleRequest({ jsonrpc: "2.0", id: 1, method: "initialize" });
    assert.equal(initRes.result.protocolVersion, MCP_PROTOCOL_VERSION);
    assert.deepEqual(initRes.result.serverInfo, SERVER_INFO);
    assert.ok(initRes.result.capabilities.tools);

    const notifInit = await server.handleRequest({
      jsonrpc: "2.0",
      method: "notifications/initialized",
    });
    assert.deepEqual(notifInit.result, {});

    const notifCancel = await server.handleRequest({
      jsonrpc: "2.0",
      method: "notifications/cancelled",
    });
    assert.deepEqual(notifCancel.result, {});

    const pingRes = await server.handleRequest({ jsonrpc: "2.0", id: 2, method: "ping" });
    assert.deepEqual(pingRes.result, {});
  });

  it("lists exactly 42 tools excluding removed tools", async () => {
    const { fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);
    const res = await server.handleRequest({ jsonrpc: "2.0", id: 3, method: "tools/list" });
    const names = res.result.tools.map((t) => t.name);
    assert.equal(names.length, 42);
    assert.equal(names.includes("leave_room"), false);
    assert.equal(names.includes("list_posts"), false);
    assert.equal(names.includes("get_mini_app_analytics"), false);
  });

  it("rejects missing/invalid name and non-object arguments in tools/call without calling fetch", async () => {
    const { calls, fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const missingName = await server.handleRequest({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: {},
    });
    assert.equal(missingName.error.code, -32602);
    assert.equal(missingName.error.data.code, "VALIDATION_ERROR");

    const badArgs = await server.handleRequest({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "get_room", arguments: ["bad"] },
    });
    assert.equal(badArgs.error.code, -32602);
    assert.equal(badArgs.error.data.code, "VALIDATION_ERROR");
    assert.equal(calls.length, 0);
  });

  it("rejects invalid tool arguments locally before calling fetch", async () => {
    const { calls, fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const res = await server.handleRequest({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: { name: "get_room", arguments: {} },
    });
    assert.equal(res.error.code, -32602);
    assert.equal(res.error.data.code, "VALIDATION_ERROR");
    assert.equal(calls.length, 0);
  });

  it("returns -32000 TOOL_NOT_FOUND for unknown or forbidden tools without calling fetch", async () => {
    const { calls, fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const res = await server.handleRequest({
      jsonrpc: "2.0",
      id: 7,
      method: "tools/call",
      params: { name: "leave_room", arguments: {} },
    });
    assert.equal(res.error.code, -32000);
    assert.equal(res.error.data.code, "TOOL_NOT_FOUND");
    assert.equal(calls.length, 0);
  });

  it("forwards valid tools/call with bearer auth and strips unsafe keys", async () => {
    const { calls, fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const args = JSON.parse('{"roomId":"room_1","__proto__":{"polluted":true}}');
    const res = await server.handleRequest({
      jsonrpc: "2.0",
      id: 8,
      method: "tools/call",
      params: { name: "get_room", arguments: args },
    });

    assert.ok(res.result);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].init.headers.authorization ?? calls[0].init.headers.Authorization, "Bearer aksa_test_token");
    const sentBody = JSON.parse(calls[0].init.body);
    assert.equal(Object.prototype.hasOwnProperty.call(sentBody.params.arguments, "__proto__"), false);
    assert.equal(sentBody.params.arguments.roomId, "room_1");
  });

  it("handles resources/list, resources/read, prompts/list, prompts/get, and unknown methods", async () => {
    const { fetchImpl } = createMockFetch();
    const server = new AksaMcpServer({ token: "aksa_test_token" }, fetchImpl);

    const rList = await server.handleRequest({ jsonrpc: "2.0", id: 9, method: "resources/list" });
    assert.ok(Array.isArray(rList.result.resources) && rList.result.resources.length > 0);
    const firstUri = rList.result.resources[0].uri;

    const rHit = await server.handleRequest({
      jsonrpc: "2.0",
      id: 10,
      method: "resources/read",
      params: { uri: firstUri },
    });
    assert.ok(rHit.result);

    const rMiss = await server.handleRequest({
      jsonrpc: "2.0",
      id: 11,
      method: "resources/read",
      params: { uri: "aksa://does-not-exist" },
    });
    assert.ok(rMiss.error);

    const pList = await server.handleRequest({ jsonrpc: "2.0", id: 12, method: "prompts/list" });
    assert.ok(Array.isArray(pList.result.prompts) && pList.result.prompts.length > 0);
    const firstPrompt = pList.result.prompts[0].name;

    const pHit = await server.handleRequest({
      jsonrpc: "2.0",
      id: 13,
      method: "prompts/get",
      params: { name: firstPrompt, arguments: ["not-an-object"] },
    });
    assert.ok(pHit.result);

    const pMiss = await server.handleRequest({
      jsonrpc: "2.0",
      id: 14,
      method: "prompts/get",
      params: { name: "no_such_prompt" },
    });
    assert.ok(pMiss.error);

    const unknown = await server.handleRequest({
      jsonrpc: "2.0",
      id: 15,
      method: "no/such/method",
    });
    assert.equal(unknown.error.code, -32601);
  });
});

describe("server identity", () => {
  it("reports the version the package publishes, never a second literal that can drift", () => {
    assert.equal(SERVER_INFO.version, pkg.version);
  });
});
