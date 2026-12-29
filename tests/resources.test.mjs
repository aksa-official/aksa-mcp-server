import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AKSA_RESOURCES, listResources, readResource } from "../dist/resources.js";

describe("resources", () => {
  it("defines unique aksa://docs/ URIs with markdown metadata and content", () => {
    assert.equal(AKSA_RESOURCES.length, 5);
    const seen = new Set();
    for (const resource of AKSA_RESOURCES) {
      assert.match(resource.uri, /^aksa:\/\/docs\/[a-z0-9-]+$/);
      assert.equal(seen.has(resource.uri), false, `duplicate URI ${resource.uri}`);
      seen.add(resource.uri);
      assert.equal(typeof resource.name, "string");
      assert.ok(resource.name.length > 0);
      assert.equal(typeof resource.description, "string");
      assert.ok(resource.description.length > 0);
      assert.equal(resource.mimeType, "text/markdown");
      assert.equal(typeof resource.content, "string");
      assert.ok(resource.content.length > 0);
    }
  });

  it("lists all resources without inline content", () => {
    const listed = listResources();
    assert.equal(listed.length, AKSA_RESOURCES.length);
    for (let i = 0; i < listed.length; i += 1) {
      assert.equal(listed[i].uri, AKSA_RESOURCES[i].uri);
      assert.equal(listed[i].name, AKSA_RESOURCES[i].name);
      assert.equal(listed[i].description, AKSA_RESOURCES[i].description);
      assert.equal(listed[i].mimeType, AKSA_RESOURCES[i].mimeType);
      assert.equal("content" in listed[i], false);
    }
  });

  it("reads every listed resource URI with matching mimeType and text", () => {
    for (const resource of AKSA_RESOURCES) {
      const result = readResource(resource.uri);
      assert.equal(result.contents.length, 1);
      assert.deepEqual(result.contents[0], {
        uri: resource.uri,
        mimeType: resource.mimeType,
        text: resource.content,
      });
    }
  });

  it("documents 42 bounded notification-first tools across 9 domains in overview", () => {
    const overview = readResource("aksa://docs/overview");
    const text = overview.contents[0].text;
    assert.match(text, /https:\/\/aksaspace\.com\/api\/mcp/);
    assert.match(text, /42 bounded notification-first tools across 9 domains/);
    assert.match(text, /get_unread_counts/);
    assert.match(text, /aksa_pat_/);
  });

  it("documents OAuth discovery, pagination, notifications, and error recovery", () => {
    const auth = readResource("aksa://docs/auth").contents[0].text;
    assert.match(auth, /\.well-known\/oauth-protected-resource/);
    assert.match(auth, /\.well-known\/oauth-authorization-server/);

    const pagination = readResource("aksa://docs/pagination").contents[0].text;
    assert.match(pagination, /1-50/);
    assert.match(pagination, /hasMore/);
    assert.match(pagination, /nextCursor/);

    const notifications = readResource("aksa://docs/notifications").contents[0].text;
    assert.match(notifications, /push_and_in_app/);
    assert.match(notifications, /in_app_only/);
    assert.match(notifications, /activity_only/);
    assert.match(notifications, /60-second/);

    const errors = readResource("aksa://docs/errors").contents[0].text;
    assert.match(errors, /recoveryHint/);
    assert.match(errors, /retryable/);
    assert.match(errors, /409 confirmation_required/);
  });

  it("throws NOT_FOUND for unknown, empty, or malformed URIs", () => {
    for (const badUri of [
      "aksa://docs/nonexistent",
      "aksa://docs/",
      "https://example.com/docs/overview",
      "",
    ]) {
      assert.throws(
        () => readResource(badUri),
        (err) => err.code === "NOT_FOUND" && err.message.includes(badUri),
      );
    }
  });

  it("does not reference excluded tools in any resource", () => {
    const excluded = ["leave_room", "list_posts", "get_mini_app_analytics"];
    for (const resource of AKSA_RESOURCES) {
      for (const tool of excluded) {
        assert.equal(
          resource.content.includes(tool),
          false,
          `resource ${resource.uri} referenced ${tool}`,
        );
      }
    }
  });
});
