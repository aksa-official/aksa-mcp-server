import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  destructiveAnnotations,
  externalWriteAnnotations,
  idempotentWriteAnnotations,
  readOnlyAnnotations,
  writeAnnotations,
} from "../dist/annotations.js";

describe("annotations", () => {
  it("sets readOnlyHint and idempotentHint for read-only tools", () => {
    const ann = readOnlyAnnotations("Get Me");
    assert.equal(ann.title, "Get Me");
    assert.equal(ann.readOnlyHint, true);
    assert.equal(ann.idempotentHint, true);
    assert.equal(ann.destructiveHint, false);
    assert.equal(ann.openWorldHint, false);
  });

  it("sets destructiveHint for destructive tools", () => {
    const ann = destructiveAnnotations("Archive Action");
    assert.equal(ann.readOnlyHint, false);
    assert.equal(ann.destructiveHint, true);
    assert.equal(ann.idempotentHint, false);
  });

  it("sets idempotentHint for idempotent writes", () => {
    const ann = idempotentWriteAnnotations();
    assert.equal(ann.readOnlyHint, false);
    assert.equal(ann.idempotentHint, true);
  });

  it("sets openWorldHint for external writes", () => {
    const ann = externalWriteAnnotations();
    assert.equal(ann.openWorldHint, true);
  });

  it("sets write annotations correctly", () => {
    const ann = writeAnnotations();
    assert.equal(ann.readOnlyHint, false);
    assert.equal(ann.destructiveHint, false);
    assert.equal(ann.idempotentHint, false);
  });
});
