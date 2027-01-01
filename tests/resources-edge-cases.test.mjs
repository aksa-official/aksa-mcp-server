import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AKSA_RESOURCES,
  listResources,
  readResource,
} from "../dist/resources.js";
import {
  AKSA_TOOL_DOMAINS,
  AKSA_TOTAL_TOOLS,
  ALL_TOOLS,
} from "../dist/tools/index.js";

describe("resources edge cases", () => {
  it("rejects empty, whitespace, wrong-case, query, fragment, trailing-slash, and encoded URIs", () => {
    const invalidUris = [
      "",
      "   ",
      "aksa://docs/",
      "aksa://docs//overview",
      "aksa://DOCS/overview",
      "aksa://docs/OVERVIEW",
      "aksa://docs/overview/",
      "aksa://docs/overview?foo=bar",
      "aksa://docs/overview#section",
      "aksa://docs/%6fverview",
      "aksa://docs/../overview",
      "aksa://docs/overview/extra",
      "https://aksaspace.com/docs/overview",
      "http://aksaspace.com/docs/overview",
      "file:///etc/passwd",
      "overview",
      "  aksa://docs/overview  ",
    ];

    for (const badUri of invalidUris) {
      assert.throws(
        () => readResource(badUri),
        (err) =>
          err.code === "NOT_FOUND" &&
          typeof err.message === "string" &&
          err.message.includes(badUri) &&
          typeof err.recoveryHint === "string" &&
          err.recoveryHint.length > 0 &&
          err.retryable === false,
        `expected structured NOT_FOUND error for URI ${JSON.stringify(badUri)}`,
      );
    }
  });

  it("handles prototype-key URIs safely without resolving inherited properties", () => {
    const protoKeys = [
      "__proto__",
      "constructor",
      "toString",
      "valueOf",
      "hasOwnProperty",
      "aksa://docs/__proto__",
      "aksa://docs/constructor",
      "aksa://docs/toString",
      "aksa://docs/hasOwnProperty",
    ];

    for (const key of protoKeys) {
      assert.throws(
        () => readResource(key),
        (err) => err.code === "NOT_FOUND" && err.retryable === false,
        `expected NOT_FOUND for prototype key ${JSON.stringify(key)}`,
      );
    }
  });

  it("returns detached copies from listResources() and readResource()", () => {
    const originalLength = AKSA_RESOURCES.length;
    const originalName = AKSA_RESOURCES[0].name;
    const originalContent = AKSA_RESOURCES[0].content;

    const listed = listResources();
    listed[0].name = "MUTATED";
    listed.pop();
    assert.equal(AKSA_RESOURCES.length, originalLength);
    assert.equal(AKSA_RESOURCES[0].name, originalName);

    const read = readResource(AKSA_RESOURCES[0].uri);
    read.contents[0].text = "MUTATED_TEXT";
    read.contents.pop();
    const readAgain = readResource(AKSA_RESOURCES[0].uri);
    assert.equal(readAgain.contents.length, 1);
    assert.equal(readAgain.contents[0].text, originalContent);
  });

  it("enforces MIME type, trimmed metadata, and unique URI invariants", () => {
    const listed = listResources();
    const seen = new Set();

    for (const meta of listed) {
      assert.match(meta.uri, /^aksa:\/\/docs\/[a-z0-9-]+$/);
      assert.equal(seen.has(meta.uri), false, `duplicate URI ${meta.uri}`);
      seen.add(meta.uri);

      assert.equal(meta.mimeType, "text/markdown");
      assert.equal("content" in meta, false);
      assert.ok(meta.name.trim().length > 0);
      assert.equal(meta.name, meta.name.trim());
      assert.ok(meta.description.trim().length > 0);
      assert.equal(meta.description, meta.description.trim());

      const read = readResource(meta.uri);
      assert.equal(read.contents.length, 1);
      assert.equal(read.contents[0].uri, meta.uri);
      assert.equal(read.contents[0].mimeType, "text/markdown");
      assert.ok(read.contents[0].text.trim().length > 0);
    }
  });

  it("stays consistent with 42 bounded notification-first tools across 9 domains", () => {
    assert.equal(AKSA_TOTAL_TOOLS, 42);
    assert.equal(Object.keys(AKSA_TOOL_DOMAINS).length, 9);

    const validToolNames = new Set(ALL_TOOLS.map((tool) => tool.name));
    const excludedTools = [
      "leave_room",
      "list_posts",
      "get_mini_app_analytics",
    ];
    for (const excluded of excludedTools) {
      assert.equal(
        validToolNames.has(excluded),
        false,
        `excluded tool ${excluded} must not be registered`,
      );
    }

    assert.equal(validToolNames.has("get_unread_counts"), true);

    for (const resource of AKSA_RESOURCES) {
      const combined = `${resource.name}\n${resource.description}\n${resource.content}`;
      for (const excluded of excludedTools) {
        assert.equal(
          combined.includes(excluded),
          false,
          `resource ${resource.uri} referenced excluded tool ${excluded}`,
        );
      }
    }

    const overview = readResource("aksa://docs/overview").contents[0].text;
    assert.match(overview, /42 bounded notification-first tools across 9 domains/);
    assert.match(overview, /get_unread_counts/);
  });
});
