/**
 * The validator is a hand-rolled JSON Schema subset, so these tests pin the subset it actually implements: what it
 * accepts, what it rejects, the boundaries, and the places a subset usually gets it wrong. Nothing here changes
 * behaviour; where the subset is shallower than full JSON Schema, the test says so in a comment so that changing it
 * later is a decision rather than a surprise.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateToolArgs } from "../dist/validator.js";

const schema = (over = {}) => ({ type: "object", properties: {}, ...over });
const paths = (result) => result.issues.map((i) => i.path);

describe("arguments that are not an object", () => {
  for (const [label, args] of [
    ["null", null],
    ["an array", []],
    ["a string", "nope"],
    ["a number", 7],
  ]) {
    it(`rejects ${label} with one issue at $`, () => {
      const result = validateToolArgs(schema(), args);
      assert.equal(result.valid, false);
      assert.deepEqual(paths(result), ["$"]);
      assert.match(result.issues[0].message, /JSON object/);
    });
  }

  it("accepts an empty object against an empty schema", () => {
    assert.deepEqual(validateToolArgs(schema(), {}), { valid: true, issues: [] });
  });
});

describe("required", () => {
  const s = schema({ properties: { a: { type: "string" }, b: { type: "number" } }, required: ["a", "b"] });

  it("accepts when every required key is present", () => {
    assert.equal(validateToolArgs(s, { a: "x", b: 1 }).valid, true);
  });

  it("reports each missing key by name", () => {
    const result = validateToolArgs(s, {});
    assert.deepEqual(paths(result), ["a", "b"]);
    assert.match(result.issues[0].message, /Missing required property "a"/);
  });

  it("treats an explicit null as missing, and still checks its type, so it reports both", () => {
    const result = validateToolArgs(s, { a: null, b: 1 });
    assert.deepEqual(paths(result), ["a", "a"]);
    assert.match(result.issues[0].message, /Missing required property "a"/);
    assert.match(result.issues[1].message, /Expected string for "a"/);
  });

  it("does not require a key twice when it is also typed", () => {
    const result = validateToolArgs(s, { b: 1 });
    assert.deepEqual(paths(result), ["a"]);
  });
});

describe("additionalProperties", () => {
  const s = schema({ properties: { a: { type: "string" } }, additionalProperties: false });

  it("rejects an unknown key when the schema closes the object", () => {
    const result = validateToolArgs(s, { a: "x", nope: 1 });
    assert.deepEqual(paths(result), ["nope"]);
    assert.match(result.issues[0].message, /Unexpected property "nope"/);
  });

  it("accepts unknown keys when the schema does not close the object", () => {
    const open = schema({ properties: { a: { type: "string" } } });
    assert.equal(validateToolArgs(open, { a: "x", nope: 1 }).valid, true);
  });

  it("accepts unknown keys when additionalProperties is true", () => {
    const open = schema({ properties: {}, additionalProperties: true });
    assert.equal(validateToolArgs(open, { anything: 1 }).valid, true);
  });

  it("rejects every key when the object is closed and declares no properties", () => {
    const closed = schema({ additionalProperties: false });
    assert.deepEqual(paths(validateToolArgs(closed, { anything: 1 })), ["anything"]);
  });
});

describe("string", () => {
  const s = schema({ properties: { name: { type: "string", minLength: 2, maxLength: 4 } } });

  it("accepts a string inside the length bounds, including both edges", () => {
    for (const value of ["ab", "abcd"]) assert.equal(validateToolArgs(s, { name: value }).valid, true, value);
  });

  it("rejects a non-string", () => {
    const result = validateToolArgs(s, { name: 5 });
    assert.deepEqual(paths(result), ["name"]);
    assert.match(result.issues[0].message, /Expected string/);
  });

  it("rejects one character under the minimum and one over the maximum", () => {
    assert.match(validateToolArgs(s, { name: "a" }).issues[0].message, /at least 2/);
    assert.match(validateToolArgs(s, { name: "abcde" }).issues[0].message, /at most 4/);
  });

  it("counts an empty string as zero characters, so a minLength of 1 rejects it", () => {
    const one = schema({ properties: { name: { type: "string", minLength: 1 } } });
    assert.equal(validateToolArgs(one, { name: "" }).valid, false);
  });

  it("accepts a string where the schema asks for a string, even if it looks like a number", () => {
    assert.equal(validateToolArgs(s, { name: "12" }).valid, true);
  });
});

describe("number and integer", () => {
  const num = schema({ properties: { n: { type: "number", minimum: 0, maximum: 10 } } });
  const int = schema({ properties: { n: { type: "integer" } } });

  it("accepts numbers on both bounds", () => {
    for (const value of [0, 10, 5.5]) assert.equal(validateToolArgs(num, { n: value }).valid, true, String(value));
  });

  it("rejects numbers outside the bounds", () => {
    assert.match(validateToolArgs(num, { n: -1 }).issues[0].message, />= 0/);
    assert.match(validateToolArgs(num, { n: 11 }).issues[0].message, /<= 10/);
  });

  it("rejects NaN and Infinity, which are numbers to typeof", () => {
    for (const value of [NaN, Infinity, -Infinity]) {
      const result = validateToolArgs(num, { n: value });
      assert.equal(result.valid, false, String(value));
      assert.match(result.issues[0].message, /Expected number/);
    }
  });

  it("rejects a numeric string", () => {
    assert.match(validateToolArgs(num, { n: "5" }).issues[0].message, /Expected number/);
  });

  it("accepts an integer and a whole-valued float, and rejects a fraction", () => {
    for (const value of [3, 3.0]) assert.equal(validateToolArgs(int, { n: value }).valid, true, String(value));
    assert.match(validateToolArgs(int, { n: 3.5 }).issues[0].message, /Expected integer/);
  });

  it("does not apply the integer check to a plain number", () => {
    assert.equal(validateToolArgs(schema({ properties: { n: { type: "number" } } }), { n: 3.5 }).valid, true);
  });
});

describe("boolean and object", () => {
  it("accepts true and false, rejects their string and number spellings", () => {
    const s = schema({ properties: { flag: { type: "boolean" } } });
    assert.equal(validateToolArgs(s, { flag: true }).valid, true);
    assert.equal(validateToolArgs(s, { flag: false }).valid, true);
    for (const value of ["true", 1, 0]) assert.equal(validateToolArgs(s, { flag: value }).valid, false, String(value));
  });

  it("accepts a plain object and rejects null and an array for an object field", () => {
    const s = schema({ properties: { cfg: { type: "object" } } });
    assert.equal(validateToolArgs(s, { cfg: {} }).valid, true);
    assert.equal(validateToolArgs(s, { cfg: null }).valid, false);
    assert.equal(validateToolArgs(s, { cfg: [] }).valid, false);
  });

  it("does not look inside a nested object, which is how the shipped schemas use it (free-form schedule, manifest)", () => {
    // Current behaviour: `type: "object"` is a type check only. Nested properties are never walked, so a schema that
    // declared them would not be enforced. Every shipped nested object is deliberately free-form, so nothing is
    // unenforced today - but a schema that starts declaring nested properties would need this to become a decision.
    const s = schema({ properties: { cfg: { type: "object", properties: { deep: { type: "string" } }, required: ["deep"] } } });
    assert.equal(validateToolArgs(s, { cfg: {} }).valid, true);
  });
});

describe("array", () => {
  const s = schema({ properties: { ids: { type: "array", items: { type: "string" }, maxItems: 2 } } });

  it("accepts an array of the declared item type, including the maxItems edge", () => {
    assert.equal(validateToolArgs(s, { ids: [] }).valid, true);
    assert.equal(validateToolArgs(s, { ids: ["a", "b"] }).valid, true);
  });

  it("rejects a non-array", () => {
    assert.match(validateToolArgs(s, { ids: "a" }).issues[0].message, /Expected array/);
  });

  it("rejects one item over maxItems", () => {
    assert.match(validateToolArgs(s, { ids: ["a", "b", "c"] }).issues[0].message, /at most 2/);
  });

  it("reports each wrong item by index and leaves the right ones alone", () => {
    const result = validateToolArgs(s, { ids: ["a", 2] });
    assert.deepEqual(paths(result), ["ids[1]"]);
    assert.match(result.issues[0].message, /Expected string at "ids\[1\]"/);
  });

  it("checks integer and object items too", () => {
    const ints = schema({ properties: { n: { type: "array", items: { type: "integer" } } } });
    assert.deepEqual(paths(validateToolArgs(ints, { n: [1, 2.5] })), ["n[1]"]);
    const objects = schema({ properties: { o: { type: "array", items: { type: "object" } } } });
    assert.deepEqual(paths(validateToolArgs(objects, { o: [{}, null, []] })), ["o[1]", "o[2]"]);
  });

  it("accepts any items when the schema gives no item type", () => {
    const any = schema({ properties: { list: { type: "array", items: {} } } });
    assert.equal(validateToolArgs(any, { list: [1, "two", null] }).valid, true);
  });
});

describe("enum", () => {
  const s = schema({ properties: { mode: { type: "string", enum: ["fast", "slow"] } } });

  it("accepts a listed value and rejects an unlisted one", () => {
    assert.equal(validateToolArgs(s, { mode: "fast" }).valid, true);
    const result = validateToolArgs(s, { mode: "medium" });
    assert.equal(result.valid, false);
    assert.match(result.issues[0].message, /must be one of: fast, slow/);
  });

  it("does not apply the enum to an absent optional field", () => {
    assert.equal(validateToolArgs(s, {}).valid, true);
  });

  it("applies the enum to numbers as well as strings", () => {
    const n = schema({ properties: { n: { type: "number", enum: [1, 2] } } });
    assert.equal(validateToolArgs(n, { n: 1 }).valid, true);
    assert.equal(validateToolArgs(n, { n: 3 }).valid, false);
  });

  it("reports only the type when the value is the wrong type: a type failure skips the enum check", () => {
    const result = validateToolArgs(s, { mode: 5 });
    assert.deepEqual(paths(result), ["mode"]);
    assert.match(result.issues[0].message, /Expected string/);
  });
});

describe("issues and the valid flag", () => {
  const s = schema({
    properties: { a: { type: "string", minLength: 2 }, b: { type: "integer" } },
    required: ["a", "b"],
    additionalProperties: false,
  });

  it("collects every problem in one pass instead of stopping at the first", () => {
    const result = validateToolArgs(s, { a: "x", b: 1.5, extra: true });
    assert.equal(result.valid, false);
    assert.deepEqual(paths(result), ["extra", "a", "b"]);
  });

  it("returns no issues at all when the arguments are valid", () => {
    assert.deepEqual(validateToolArgs(s, { a: "ok", b: 2 }), { valid: true, issues: [] });
  });

  it("gives every issue a path and a message", () => {
    for (const issue of validateToolArgs(s, { a: 1, b: "x", extra: 1 }).issues) {
      assert.equal(typeof issue.path, "string");
      assert.ok(issue.path.length > 0);
      assert.equal(typeof issue.message, "string");
      assert.ok(issue.message.length > 0);
    }
  });
});

describe("a key that exists only on Object.prototype", () => {
  it("is rejected by a closed object, because only the schema's own keys are declared", () => {
    // `key in schema.properties` walked the prototype chain, so "toString" and "constructor" counted as declared and
    // slipped past additionalProperties: false: a validation bypass for any caller that sends one.
    const s = schema({ properties: { a: { type: "string" } }, additionalProperties: false });
    const result = validateToolArgs(s, { a: "x", toString: "surprise" });
    assert.deepEqual(paths(result), ["toString"]);
    assert.match(result.issues[0].message, /Unexpected property "toString"/);
  });

  it("tolerates a prototype-pollution name, because stripUnsafeKeys removes it right after validation", () => {
    // tools/index.ts validates first and sanitises second, so rejecting these would turn a key that is stripped today
    // into a failed call. The closed-object check skips exactly the three names the sanitiser drops.
    const s = schema({ properties: { a: { type: "string" } }, additionalProperties: false });
    for (const key of ["__proto__", "constructor", "prototype"]) {
      const args = JSON.parse(`{"a":"x","${key}":"surprise"}`);
      assert.equal(validateToolArgs(s, args).valid, true, key);
    }
  });

  it("still accepts an own property whose name shadows nothing", () => {
    const s = schema({ properties: { constructorId: { type: "string" } }, additionalProperties: false });
    assert.equal(validateToolArgs(s, { constructorId: "c1" }).valid, true);
  });
});
