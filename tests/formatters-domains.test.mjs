import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatDiscoverMarkdown,
  formatMiniAppsMarkdown,
  formatPostsMarkdown,
  formatProfileMarkdown,
  formatShareLinksMarkdown,
} from "../dist/formatters/index.js";

describe("discover, posts, and profile formatters", () => {
  it("formats discover items (empty, valid, truncated)", () => {
    assert.equal(formatDiscoverMarkdown([]), "No discover results found.");

    const md = formatDiscoverMarkdown([
      { id: "d1", type: "room", title: "Morning Walk", subtitle: "Fitness", summary: "Daily accountability." },
    ]);
    assert.match(md, /## Discover/);
    assert.match(md, /\*\*Morning Walk\*\* \[room\] · Fitness — `d1`/);
    assert.match(md, /Daily accountability\./);

    const long = "a".repeat(200);
    const truncated = formatDiscoverMarkdown([{ id: "d2", title: "Long", summary: long }]);
    assert.match(truncated, /…/);
    assert.ok(truncated.length < long.length);
  });

  it("formats posts (empty, valid, truncated)", () => {
    assert.equal(formatPostsMarkdown([]), "No posts found.");

    const md = formatPostsMarkdown([
      {
        id: "p1",
        author: "Han",
        createdAt: "2026-12-29",
        reactionCount: 4,
        commentCount: 2,
        body: "Shipped the update.",
      },
    ]);
    assert.match(md, /## Posts/);
    assert.match(md, /\*\*Han\*\* \(2026-12-29\) · 4 reactions · 2 comments — `p1`/);
    assert.match(md, /Shipped the update\./);

    const long = "b".repeat(220);
    const truncated = formatPostsMarkdown([{ id: "p2", author: "Aksa", body: long }]);
    assert.match(truncated, /…/);
    assert.ok(truncated.length < long.length);
  });

  it("formats profile (empty, valid, truncated)", () => {
    assert.equal(formatProfileMarkdown(null), "No profile found.");
    assert.equal(formatProfileMarkdown(undefined), "No profile found.");

    const md = formatProfileMarkdown({
      id: "u1",
      username: "haris",
      displayName: "Haris",
      bio: "Building Aksa.",
      followersCount: 12,
      followingCount: 8,
      actionsCount: 5,
    });
    assert.match(md, /## Profile/);
    assert.match(md, /\*\*Haris\*\* \(@haris\) — `u1`/);
    assert.match(md, /Building Aksa\./);
    assert.match(md, /12 followers · 8 following · 5 actions/);

    const long = "c".repeat(220);
    const truncated = formatProfileMarkdown({ username: "longbio", bio: long });
    assert.match(truncated, /…/);
    assert.ok(truncated.length < long.length);
  });

  it("formats mini apps (empty, valid, truncated)", () => {
    assert.equal(formatMiniAppsMarkdown([]), "No mini apps found.");

    const md = formatMiniAppsMarkdown([
      {
        id: "m1",
        name: "Habit Timer",
        slug: "habit-timer",
        status: "approved",
        version: "1.2.0",
        live: true,
        description: "Lightweight focus timer.",
      },
    ]);
    assert.match(md, /## Mini Apps/);
    assert.match(md, /\*\*Habit Timer\*\* \(habit-timer\) \[approved\] · v1\.2\.0 · live — `m1`/);
    assert.match(md, /Lightweight focus timer\./);

    const long = "d".repeat(200);
    const truncated = formatMiniAppsMarkdown([{ id: "m2", name: "Long App", description: long }]);
    assert.match(truncated, /…/);
    assert.ok(truncated.length < long.length);
  });

  it("formats share links (empty, valid)", () => {
    assert.equal(formatShareLinksMarkdown([]), "No share links found.");

    const md = formatShareLinksMarkdown([
      {
        label: "Invite",
        entityType: "room",
        entityId: "r1",
        expiresAt: "2027-01-15",
        url: "https://aksa.app/invite/r1",
      },
      {
        entityType: "action",
        entityId: "a1",
        url: "https://aksa.app/a/a1",
      },
    ]);
    assert.match(md, /## Share Links/);
    assert.match(md, /\*\*Invite\*\* \[room\] `r1` \(expires 2027-01-15\): https:\/\/aksa\.app\/invite\/r1/);
    assert.match(md, /\*\*action\*\* `a1`: https:\/\/aksa\.app\/a\/a1/);
  });
});
