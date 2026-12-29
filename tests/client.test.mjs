import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AksaMcpClient } from "../dist/client.js";

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("AksaMcpClient", () => {
  it("constructs with default config when no overrides are given", () => {
    const client = new AksaMcpClient({ token: "aksa_pat_testtoken1234" });
    assert.ok(client);
  });

  it("exposes callTool, listTools, and send methods", () => {
    const client = new AksaMcpClient({ token: "aksa_pat_testtoken1234" });
    assert.equal(typeof client.callTool, "function");
    assert.equal(typeof client.listTools, "function");
    assert.equal(typeof client.send, "function");
  });

  it("throws AUTH_REQUIRED without calling fetch when token is missing", async () => {
    let called = false;
    const prevToken = process.env.AKSA_MCP_TOKEN;
    delete process.env.AKSA_MCP_TOKEN;
    try {
      const client = new AksaMcpClient({ token: "" }, async () => {
        called = true;
        return jsonResponse({ jsonrpc: "2.0", id: 1, result: {} });
      });

      await assert.rejects(
        () => client.send({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
        (err) => err.name === "AksaMcpError" && err.code === "AUTH_REQUIRED",
      );
      assert.equal(called, false);
    } finally {
      if (prevToken !== undefined) process.env.AKSA_MCP_TOKEN = prevToken;
    }
  });

  it("sends Authorization bearer header, default headers, custom headers, and JSON-RPC body", async () => {
    let capturedUrl;
    let capturedInit;
    const client = new AksaMcpClient(
      {
        token: "aksa_pat_secret_123",
        mcpUrl: "https://example.test/mcp",
        userAgent: "aksa-test/1.0",
        maxRetries: 0,
      },
      async (url, init) => {
        capturedUrl = url;
        capturedInit = init;
        return jsonResponse({ jsonrpc: "2.0", id: 42, result: { ok: true } });
      },
    );

    const request = { jsonrpc: "2.0", id: 42, method: "ping", params: { a: 1 } };
    const result = await client.send(request, { headers: { "X-Trace-Id": "trace-9" } });

    assert.equal(capturedUrl, "https://example.test/mcp");
    assert.equal(capturedInit.method, "POST");
    assert.equal(capturedInit.headers.Authorization, "Bearer aksa_pat_secret_123");
    assert.equal(capturedInit.headers["Content-Type"], "application/json");
    assert.equal(capturedInit.headers.Accept, "application/json");
    assert.equal(capturedInit.headers["User-Agent"], "aksa-test/1.0");
    assert.equal(capturedInit.headers["X-Trace-Id"], "trace-9");
    assert.deepEqual(JSON.parse(capturedInit.body), request);
    assert.deepEqual(result, { jsonrpc: "2.0", id: 42, result: { ok: true } });
  });

  it("callTool sends tools/call with incrementing ids and returns result", async () => {
    const bodies = [];
    const client = new AksaMcpClient(
      { token: "aksa_pat_testtoken1234", maxRetries: 0 },
      async (_url, init) => {
        const parsed = JSON.parse(init.body);
        bodies.push(parsed);
        return jsonResponse({ jsonrpc: "2.0", id: parsed.id, result: { items: [parsed.id] } });
      },
    );

    const r1 = await client.callTool("get_profile", { handle: "haris" });
    const r2 = await client.callTool("list_notifications");

    assert.equal(bodies.length, 2);
    assert.equal(bodies[0].method, "tools/call");
    assert.deepEqual(bodies[0].params, { name: "get_profile", arguments: { handle: "haris" } });
    assert.equal(bodies[1].method, "tools/call");
    assert.deepEqual(bodies[1].params, { name: "list_notifications", arguments: {} });
    assert.equal(bodies[1].id, bodies[0].id + 1);
    assert.deepEqual(r1, { items: [bodies[0].id] });
    assert.deepEqual(r2, { items: [bodies[1].id] });
  });

  it("callTool throws UPSTREAM_ERROR on JSON-RPC error response", async () => {
    const client = new AksaMcpClient(
      { token: "aksa_pat_testtoken1234", maxRetries: 0 },
      async () =>
        jsonResponse({
          jsonrpc: "2.0",
          id: 1,
          error: { code: -32602, message: "Invalid params" },
        }),
    );

    await assert.rejects(
      () => client.callTool("get_profile", {}),
      (err) =>
        err.name === "AksaMcpError" &&
        err.code === "UPSTREAM_ERROR" &&
        err.message.includes("-32602") &&
        err.message.includes("Invalid params"),
    );
  });

  it("listTools sends tools/list and returns result or throws on JSON-RPC error", async () => {
    let shouldFail = false;
    let lastBody;
    const client = new AksaMcpClient(
      { token: "aksa_pat_testtoken1234", maxRetries: 0 },
      async (_url, init) => {
        lastBody = JSON.parse(init.body);
        if (shouldFail) {
          return jsonResponse({
            jsonrpc: "2.0",
            id: lastBody.id,
            error: { code: -32000, message: "Server unavailable" },
          });
        }
        return jsonResponse({
          jsonrpc: "2.0",
          id: lastBody.id,
          result: { tools: [{ name: "get_profile" }] },
        });
      },
    );

    const ok = await client.listTools();
    assert.equal(lastBody.method, "tools/list");
    assert.deepEqual(ok, { tools: [{ name: "get_profile" }] });

    shouldFail = true;
    await assert.rejects(
      () => client.listTools(),
      (err) =>
        err.name === "AksaMcpError" &&
        err.code === "UPSTREAM_ERROR" &&
        err.message.includes("Server unavailable"),
    );
  });

  it("does not retry non-retryable HTTP errors like 401", async () => {
    let attempts = 0;
    const client = new AksaMcpClient(
      { token: "aksa_pat_bad", maxRetries: 3, retryBaseDelayMs: 1 },
      async () => {
        attempts += 1;
        return new Response("unauthorized", { status: 401 });
      },
    );

    await assert.rejects(
      () => client.send({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      (err) => err.name === "AksaMcpError" && err.code === "AUTH_REQUIRED" && err.statusCode === 401,
    );
    assert.equal(attempts, 1);
  });

  it("retries retryable HTTP 503 errors and succeeds on subsequent attempt", async () => {
    let attempts = 0;
    const client = new AksaMcpClient(
      { token: "aksa_pat_testtoken1234", maxRetries: 2, retryBaseDelayMs: 1 },
      async () => {
        attempts += 1;
        if (attempts < 3) {
          return new Response("temporary outage", { status: 503 });
        }
        return jsonResponse({ jsonrpc: "2.0", id: 1, result: { recovered: true } });
      },
    );

    const res = await client.send({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    assert.equal(attempts, 3);
    assert.deepEqual(res, { jsonrpc: "2.0", id: 1, result: { recovered: true } });
  });

  it("throws after exhausting maxRetries on retryable HTTP 429 errors", async () => {
    let attempts = 0;
    const client = new AksaMcpClient(
      { token: "aksa_pat_testtoken1234", maxRetries: 2, retryBaseDelayMs: 1 },
      async () => {
        attempts += 1;
        return new Response("rate limited", { status: 429 });
      },
    );

    await assert.rejects(
      () => client.send({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      (err) => err.name === "AksaMcpError" && err.code === "RATE_LIMITED",
    );
    assert.equal(attempts, 3);
  });

  it("wraps network errors as NETWORK_ERROR and retries up to maxRetries", async () => {
    let attempts = 0;
    const client = new AksaMcpClient(
      { token: "aksa_pat_testtoken1234", maxRetries: 1, retryBaseDelayMs: 1 },
      async () => {
        attempts += 1;
        throw new TypeError("fetch failed");
      },
    );

    await assert.rejects(
      () => client.send({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      (err) =>
        err.name === "AksaMcpError" &&
        err.code === "NETWORK_ERROR" &&
        err.message.includes("fetch failed"),
    );
    assert.equal(attempts, 2);
  });

  it("wraps AbortError timeouts as TIMEOUT", async () => {
    const client = new AksaMcpClient(
      { token: "aksa_pat_testtoken1234", maxRetries: 0, retryBaseDelayMs: 1 },
      async (_url, init) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener("abort", () => {
            const abortErr = new Error("aborted");
            abortErr.name = "AbortError";
            reject(abortErr);
          });
        }),
    );

    await assert.rejects(
      () => client.send({ jsonrpc: "2.0", id: 1, method: "tools/list" }, { timeoutMs: 20 }),
      (err) =>
        err.name === "AksaMcpError" &&
        err.code === "TIMEOUT" &&
        err.message.includes("20ms"),
    );
  });

  it("does not retry when external AbortSignal is already aborted", async () => {
    let attempts = 0;
    const external = new AbortController();
    external.abort();

    const client = new AksaMcpClient(
      { token: "aksa_pat_testtoken1234", maxRetries: 3, retryBaseDelayMs: 1 },
      async () => {
        attempts += 1;
        return new Response("service unavailable", { status: 503 });
      },
    );

    await assert.rejects(
      () =>
        client.send(
          { jsonrpc: "2.0", id: 1, method: "tools/list" },
          { signal: external.signal },
        ),
      (err) => err.name === "AksaMcpError",
    );
    assert.equal(attempts, 1);
  });
});
