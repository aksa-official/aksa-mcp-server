import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatActionsMarkdown,
  formatNotificationsMarkdown,
  formatRoomsMarkdown,
  formatUnreadCountsMarkdown,
} from "../dist/formatters/index.js";

describe("markdown response formatters", () => {
  it("formats notifications", () => {
    const md = formatNotificationsMarkdown([{ id: "n1", title: "Ping", read: false }]);
    assert.match(md, /\[unread\] Ping/);
    assert.equal(formatNotificationsMarkdown([]), "No notifications found.");
  });

  it("formats rooms", () => {
    const md = formatRoomsMarkdown([{ id: "r1", name: "Daily", unreadCount: 3 }]);
    assert.match(md, /Daily/);
    assert.match(md, /3 unread/);
  });

  it("formats actions", () => {
    const md = formatActionsMarkdown([{ id: "a1", title: "Walk", status: "active", progress: 50 }]);
    assert.match(md, /Walk/);
    assert.match(md, /50%/);
  });

  it("formats unread counts", () => {
    const md = formatUnreadCountsMarkdown({ notifications: 2, rooms: 1, actions: 4 });
    assert.match(md, /\*\*Total\*\*: 7/);
  });
});
