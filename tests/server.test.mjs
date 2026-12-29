import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as serverMod from "../dist/server.js";

describe("server module", () => {
  it("exports server construction or handler helpers", () => {
    assert.ok(Object.keys(serverMod).length > 0);
  });
});
