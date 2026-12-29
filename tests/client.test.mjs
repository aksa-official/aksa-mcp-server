import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AksaMcpClient } from "../dist/client.js";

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
});
