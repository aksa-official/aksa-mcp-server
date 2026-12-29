import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("room tools", () => {
  const tools = listToolsByDomain("rooms");
  const byName = new Map(tools.map((t) => [t.name, t]));

  it("does not include excluded leave_room tool", () => {
    assert.equal(byName.has("leave_room"), false);
  });

  it("includes core room read and write tools", () => {
    for (const name of ["list_rooms", "get_room", "list_room_messages", "send_room_message", "create_room", "search_rooms"]) {
      assert.ok(byName.has(name), `expected ${name} to be registered`);
    }
  });

  it("marks list_rooms and get_room as read-only", () => {
    for (const name of ["list_rooms", "get_room", "list_room_messages", "list_archived_rooms", "search_rooms"]) {
      assert.equal(byName.get(name).annotations.readOnlyHint, true);
    }
  });
});
