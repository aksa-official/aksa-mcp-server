import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AKSA_PROMPTS, getPrompt, listPrompts } from "../dist/prompts.js";

describe("prompts", () => {
  it("lists all prompts without buildMessages functions", () => {
    const listed = listPrompts();
    assert.equal(listed.length, AKSA_PROMPTS.length);
    assert.ok(listed.length >= 4);
    for (const item of listed) {
      assert.equal(typeof item.name, "string");
      assert.equal(typeof item.description, "string");
      assert.equal("buildMessages" in item, false);
    }
  });

  it("uses notification-first guidance in daily_check_in", () => {
    const prompt = getPrompt("daily_check_in");
    assert.equal(prompt.messages.length, 1);
    assert.equal(prompt.messages[0].role, "user");
    assert.match(prompt.messages[0].content.text, /get_unread_counts/);
  });

  it("interpolates arguments into create_habit_action", () => {
    const prompt = getPrompt("create_habit_action", { goal: "Read 20 pages daily" });
    assert.match(prompt.messages[0].content.text, /Read 20 pages daily/);
    assert.match(prompt.messages[0].content.text, /create_action/);
  });

  it("interpolates arguments into triage_room_updates", () => {
    const prompt = getPrompt("triage_room_updates", { roomId: "room_123" });
    assert.match(prompt.messages[0].content.text, /room_123/);
    assert.match(prompt.messages[0].content.text, /list_room_messages/);
  });

  it("interpolates arguments into review_mini_app_status", () => {
    const prompt = getPrompt("review_mini_app_status", { miniAppId: "app_456" });
    assert.match(prompt.messages[0].content.text, /app_456/);
    assert.match(prompt.messages[0].content.text, /get_mini_app/);
    assert.match(prompt.messages[0].content.text, /check_mini_app_live/);
  });

  it("throws NOT_FOUND for unknown prompts", () => {
    assert.throws(
      () => getPrompt("nonexistent_prompt"),
      (err) => err.code === "NOT_FOUND" && /nonexistent_prompt/.test(err.message),
    );
  });

  it("does not reference excluded tools", () => {
    const excluded = ["leave_room", "list_posts", "get_mini_app_analytics"];
    for (const prompt of AKSA_PROMPTS) {
      const built = prompt.buildMessages({ goal: "x", roomId: "r", miniAppId: "m" });
      const text = built.map((m) => m.content.text).join(" ");
      for (const tool of excluded) {
        assert.equal(text.includes(tool), false, `prompt ${prompt.name} referenced ${tool}`);
      }
    }
  });
});
