import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listToolsByDomain } from "../dist/tools/index.js";

describe("notification tools", () => {
  const tools = listToolsByDomain("notifications");
  const byName = new Map(tools.map((t) => [t.name, t]));

  it("registers all 5 notification tools", () => {
    assert.equal(tools.length, 5);
    assert.ok(byName.has("get_unread_counts"));
    assert.ok(byName.has("list_notifications"));
    assert.ok(byName.has("mark_notifications_read"));
    assert.ok(byName.has("get_notification_settings"));
    assert.ok(byName.has("update_notification_settings"));
  });

  it("marks read tools with readOnlyHint", () => {
    for (const name of ["get_unread_counts", "list_notifications", "get_notification_settings"]) {
      assert.equal(byName.get(name).annotations.readOnlyHint, true);
      assert.equal(byName.get(name).annotations.idempotentHint, true);
    }
  });

  it("includes bounded pagination properties on list_notifications", () => {
    const schema = byName.get("list_notifications").inputSchema;
    assert.ok(schema.properties.limit);
    assert.ok(schema.properties.cursor);
  });
});
