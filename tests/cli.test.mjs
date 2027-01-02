import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatCliHelp, parseCliArgs } from "../dist/cli.js";

describe("cli flag parser", () => {
  it("parses default options", () => {
    const opts = parseCliArgs([]);
    assert.equal(opts.transport, "stdio");
    assert.equal(opts.help, false);
    assert.equal(opts.version, false);
  });

  it("parses --transport, --base-url, --timeout, --verbose, --help, --version", () => {
    const opts = parseCliArgs([
      "--transport=http",
      "--base-url", "https://example.com/api/mcp",
      "--timeout=5000",
      "--verbose",
      "--help",
      "--version",
    ]);
    assert.equal(opts.transport, "http");
    assert.equal(opts.baseUrl, "https://example.com/api/mcp");
    assert.equal(opts.timeoutMs, 5000);
    assert.equal(opts.verbose, true);
    assert.equal(opts.help, true);
    assert.equal(opts.version, true);
  });

  it("rejects unknown flags and invalid transport", () => {
    assert.throws(() => parseCliArgs(["--unknown"]));
    assert.throws(() => parseCliArgs(["--transport", "ws"]));
  });

  it("formats help text", () => {
    const help = formatCliHelp("1.2.3");
    assert.match(help, /--transport/);
    assert.match(help, /--base-url/);
  });
});
