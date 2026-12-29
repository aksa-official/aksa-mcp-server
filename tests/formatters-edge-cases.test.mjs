import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatActionsMarkdown,
  formatRoomsMarkdown,
  formatUnreadCountsMarkdown,
} from "../dist/formatters/index.js";

describe("formatter edge cases", () => {
  it("handles empty lists cleanly", () => {
    assert.equal(formatRoomsMarkdown([]), "No rooms found.");
    assert.equal(formatActionsMarkdown([]), "No actions found.");
  });

  it("respects explicit total in unread counts", () => {
    const md = formatUnreadCountsMarkdown({ notifications: 1, rooms: 1, actions: 1, total: 9 });
    assert.match(md, /\*\*Total\*\*: 9/);
  });
});
