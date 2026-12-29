import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateToolArgs } from "../dist/validator.js";

describe("validator edge cases", () => {
  const schema = {
    type: "object",
    properties: {
      enabled: { type: "boolean" },
      tags: { type: "array" },
      mode: { type: "string", enum: ["fast", "full"] },
      count: { type: "integer" },
    },
  };

  it("catches wrong boolean, array, enum, and non-integer types", () => {
    const res = validateToolArgs(schema, {
      enabled: "yes",
      tags: "not-array",
      mode: "invalid",
      count: 1.5,
    });
    assert.equal(res.valid, false);
    assert.equal(res.issues.length, 4);
  });

  it("validates object type rejecting non-objects, null, and arrays", () => {
    const objSchema = {
      type: "object",
      properties: {
        payload: { type: "object" },
      },
    };
    assert.equal(validateToolArgs(objSchema, { payload: { a: 1 } }).valid, true);
    for (const bad of ["str", 42, true, null, []]) {
      const res = validateToolArgs(objSchema, { payload: bad });
      assert.equal(res.valid, false);
      assert.equal(res.issues[0].path, "payload");
    }
  });

  it("enforces array maxItems", () => {
    const arrSchema = {
      type: "object",
      properties: {
        tags: { type: "array", maxItems: 2 },
      },
    };
    assert.equal(validateToolArgs(arrSchema, { tags: ["a", "b"] }).valid, true);
    const res = validateToolArgs(arrSchema, { tags: ["a", "b", "c"] });
    assert.equal(res.valid, false);
    assert.equal(res.issues[0].path, "tags");
  });

  it("validates array items.type with indexed paths", () => {
    const arrSchema = {
      type: "object",
      properties: {
        strings: { type: "array", items: { type: "string" } },
        numbers: { type: "array", items: { type: "number" } },
        ints: { type: "array", items: { type: "integer" } },
        bools: { type: "array", items: { type: "boolean" } },
        objs: { type: "array", items: { type: "object" } },
      },
    };
    assert.equal(
      validateToolArgs(arrSchema, {
        strings: ["ok"],
        numbers: [1.5, 2],
        ints: [1, 2],
        bools: [true, false],
        objs: [{ x: 1 }],
      }).valid,
      true,
    );

    const res = validateToolArgs(arrSchema, {
      strings: ["ok", 123],
      numbers: [Number.NaN],
      ints: [1.5],
      bools: ["true"],
      objs: [[]],
    });
    assert.equal(res.valid, false);
    assert.deepEqual(
      res.issues.map((i) => i.path),
      ["strings[1]", "numbers[0]", "ints[0]", "bools[0]", "objs[0]"],
    );
  });
});
