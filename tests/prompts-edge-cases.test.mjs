import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AKSA_PROMPTS, getPrompt, listPrompts } from "../dist/prompts.js";
import {
  AKSA_TOOL_DOMAINS,
  AKSA_TOTAL_TOOLS,
  ALL_TOOLS,
} from "../dist/tools/index.js";

describe("prompts edge cases", () => {
  it("falls back to empty string when required arguments are omitted", () => {
    for (const name of [
      "create_habit_action",
      "triage_room_updates",
      "review_mini_app_status",
    ]) {
      const prompt = getPrompt(name);
      assert.equal(prompt.messages.length, 1);
      const text = prompt.messages[0].content.text;
      assert.match(text, /""/);
      assert.equal(text.includes("undefined"), false);
      assert.equal(text.includes("null"), false);
    }
  });

  it("handles explicitly empty string arguments cleanly", () => {
    const habit = getPrompt("create_habit_action", { goal: "" });
    assert.match(habit.messages[0].content.text, /goal: ""/);

    const triage = getPrompt("triage_room_updates", { roomId: "" });
    assert.match(triage.messages[0].content.text, /room ""/);

    const miniApp = getPrompt("review_mini_app_status", { miniAppId: "" });
    assert.match(miniApp.messages[0].content.text, /for ""/);
  });

  it("ignores extra unexpected arguments", () => {
    const prompt = getPrompt("daily_check_in", {
      unexpected: "SHOULD_NOT_APPEAR",
    });
    assert.equal(
      prompt.messages[0].content.text.includes("SHOULD_NOT_APPEAR"),
      false,
    );

    const habit = getPrompt("create_habit_action", {
      goal: "Walk 10k steps",
      extra: "IGNORED_VALUE",
    });
    assert.match(habit.messages[0].content.text, /Walk 10k steps/);
    assert.equal(
      habit.messages[0].content.text.includes("IGNORED_VALUE"),
      false,
    );
  });

  it("preserves whitespace, unicode, quotes, and long boundary inputs", () => {
    const unicodeGoal = 'Meditation "zen" — 10 min\n🧘';
    const habit = getPrompt("create_habit_action", { goal: unicodeGoal });
    assert.ok(habit.messages[0].content.text.includes(unicodeGoal));

    const whitespaceId = "   ";
    const triage = getPrompt("triage_room_updates", { roomId: whitespaceId });
    assert.ok(triage.messages[0].content.text.includes(`"${whitespaceId}"`));

    const longId = "a".repeat(256);
    const miniApp = getPrompt("review_mini_app_status", { miniAppId: longId });
    assert.ok(miniApp.messages[0].content.text.includes(longId));
  });

  it("throws NOT_FOUND for empty, whitespace, wrong-case, and prototype-key prompt names", () => {
    const invalidNames = [
      "",
      "   ",
      "DAILY_CHECK_IN",
      "daily-check-in",
      "__proto__",
      "constructor",
      "toString",
    ];
    for (const name of invalidNames) {
      assert.throws(
        () => getPrompt(name),
        (err) => err.code === "NOT_FOUND",
        `expected NOT_FOUND for prompt name ${JSON.stringify(name)}`,
      );
    }
  });

  it("enforces prompt metadata invariants and returns detached list copies", () => {
    const listed = listPrompts();
    const seenNames = new Set();

    for (const prompt of listed) {
      assert.match(prompt.name, /^[a-z][a-z0-9_]*$/);
      assert.equal(seenNames.has(prompt.name), false, `duplicate prompt ${prompt.name}`);
      seenNames.add(prompt.name);

      assert.ok(prompt.description.trim().length > 0);
      assert.equal(prompt.description, prompt.description.trim());

      if (prompt.arguments) {
        for (const arg of prompt.arguments) {
          assert.ok(arg.name.trim().length > 0);
          assert.ok(arg.description.trim().length > 0);
          assert.equal(typeof arg.required, "boolean");
        }
      }
    }

    const originalLength = AKSA_PROMPTS.length;
    listed.pop();
    assert.equal(AKSA_PROMPTS.length, originalLength);
  });

  it("references only Aksa's 42 bounded tools across 9 domains and excludes removed tools", () => {
    assert.equal(AKSA_TOTAL_TOOLS, 42);
    assert.equal(Object.keys(AKSA_TOOL_DOMAINS).length, 9);

    const validToolNames = new Set(ALL_TOOLS.map((tool) => tool.name));
    const excludedTools = ["leave_room", "list_posts", "get_mini_app_analytics"];
    for (const excluded of excludedTools) {
      assert.equal(validToolNames.has(excluded), false);
    }

    const knownToolReferences = [
      "get_unread_counts",
      "create_action",
      "list_room_messages",
      "get_mini_app",
      "check_mini_app_live",
    ];
    for (const toolName of knownToolReferences) {
      assert.equal(validToolNames.has(toolName), true, `missing tool ${toolName}`);
    }

    const combinedTexts = [];
    for (const prompt of AKSA_PROMPTS) {
      combinedTexts.push(prompt.description);
      const messages = prompt.buildMessages({
        goal: "sample goal",
        roomId: "room_1",
        miniAppId: "app_1",
      });
      for (const message of messages) {
        combinedTexts.push(message.content.text);
      }
    }

    const allText = combinedTexts.join("\n");
    for (const excluded of excludedTools) {
      assert.equal(allText.includes(excluded), false, `prompt text referenced excluded tool ${excluded}`);
    }

    const snakeCaseTokens = new Set(allText.match(/\b[a-z]+(?:_[a-z]+)+\b/g) ?? []);
    for (const token of snakeCaseTokens) {
      assert.equal(
        validToolNames.has(token),
        true,
        `prompt text referenced unknown tool-like identifier "${token}"`,
      );
    }
  });
});
