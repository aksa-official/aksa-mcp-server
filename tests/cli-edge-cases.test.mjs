import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { formatCliHelp, parseCliArgs } from "../dist/cli.js";

describe("cli edge cases", () => {
  it("returns complete defaults including undefined optional fields", () => {
    const opts = parseCliArgs([]);
    assert.deepEqual(opts, {
      transport: "stdio",
      verbose: false,
      help: false,
      version: false,
    });
    assert.equal(opts.baseUrl, undefined);
    assert.equal(opts.timeoutMs, undefined);
  });

  it("supports short flags -h, -v, and -t", () => {
    const opts = parseCliArgs(["-h", "-v", "-t", "http"]);
    assert.equal(opts.help, true);
    assert.equal(opts.version, true);
    assert.equal(opts.transport, "http");
    assert.equal(opts.verbose, false);

    assert.equal(parseCliArgs(["-t", "stdio"]).transport, "stdio");
  });

  it("rejects missing, empty, invalid, and wrong-case --transport values", () => {
    for (const argv of [
      ["--transport"],
      ["-t"],
      ["--transport="],
      ["--transport", ""],
      ["--transport=grpc"],
      ["-t", "HTTP"],
      ["--transport=STDIO"],
    ]) {
      assert.throws(() => parseCliArgs(argv), /Invalid --transport value/);
    }
  });

  it("handles --base-url= with embedded equals and rejects missing or empty values", () => {
    const opts = parseCliArgs(["--base-url=https://example.com/api/mcp?a=1&b=2"]);
    assert.equal(opts.baseUrl, "https://example.com/api/mcp?a=1&b=2");

    for (const argv of [
      ["--base-url"],
      ["--base-url="],
      ["--base-url", ""],
    ]) {
      assert.throws(() => parseCliArgs(argv), /Missing value for --base-url\./);
    }
  });

  it("parses space-separated --timeout and rejects missing, empty, zero, negative, or non-numeric values", () => {
    assert.equal(parseCliArgs(["--timeout", "2500"]).timeoutMs, 2500);
    assert.equal(parseCliArgs(["--timeout=1"]).timeoutMs, 1);

    for (const argv of [
      ["--timeout"],
      ["--timeout="],
      ["--timeout", ""],
      ["--timeout", "0"],
      ["--timeout=0"],
      ["--timeout", "-100"],
      ["--timeout=-5"],
      ["--timeout", "abc"],
      ["--timeout=NaN"],
    ]) {
      assert.throws(() => parseCliArgs(argv), /Invalid --timeout value/);
    }
  });

  it("uses last-flag-wins semantics for repeated value flags", () => {
    const opts = parseCliArgs([
      "--transport", "http",
      "--transport=stdio",
      "--base-url", "https://first.example.com",
      "--base-url=https://second.example.com",
      "--timeout", "1000",
      "--timeout=2000",
    ]);
    assert.equal(opts.transport, "stdio");
    assert.equal(opts.baseUrl, "https://second.example.com");
    assert.equal(opts.timeoutMs, 2000);
  });

  it("rejects positional args, bare --, and unknown short flags with helpful message", () => {
    for (const bad of ["positional", "--", "-x", "--foo=bar"]) {
      assert.throws(
        () => parseCliArgs([bad]),
        (err) =>
          err instanceof Error &&
          err.message.includes(`Unknown CLI flag "${bad}"`) &&
          err.message.includes("--help"),
      );
    }
  });

  it("does not mutate the input argv array", () => {
    const argv = Object.freeze(["--transport", "http", "--timeout=3000", "--verbose"]);
    const opts = parseCliArgs(argv);
    assert.equal(opts.transport, "http");
    assert.equal(opts.timeoutMs, 3000);
    assert.equal(opts.verbose, true);
  });

  it("formats help text with default and custom versions and all documented flags", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    const defaultHelp = formatCliHelp();
    assert.ok(
      defaultHelp.split("\n").includes(`aksa-mcp-server v${pkg.version}`),
      `default help header should show the package.json version, got: ${defaultHelp.split("\n")[0]}`,
    );
    assert.match(defaultHelp, /Usage: aksa-mcp-stdio \[options\]/);
    for (const flag of ["-t, --transport", "--base-url", "--timeout", "--verbose", "-h, --help", "-v, --version"]) {
      assert.ok(defaultHelp.includes(flag), `expected help text to include ${flag}`);
    }

    const customHelp = formatCliHelp("1.2.3-rc.1");
    assert.match(customHelp, /^aksa-mcp-server v1\.2\.3-rc\.1/m);
  });
});
