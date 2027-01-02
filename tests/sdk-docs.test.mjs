import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as aksa from '../dist/index.js';

const root = resolve(import.meta.dirname, '..');
const docText = readFileSync(resolve(root, 'docs/sdk.md'), 'utf8');
const examplePath = resolve(root, 'examples/sdk-embed.mjs');
const exampleText = readFileSync(examplePath, 'utf8');

const DOC_SPEC = '@aksa-official/aksa-mcp-server';
const EXAMPLE_SPEC = '../dist/index.js';

/** Extract value identifiers imported from a given module specifier. */
function extractImportedNames(source, moduleSpec) {
  const names = new Set();
  const pattern = /import\s*\{([^}]+)\}\s*from\s*["']([^"']+)["']/g;
  for (const match of source.matchAll(pattern)) {
    if (match[2] !== moduleSpec) continue;
    for (const piece of match[1].split(',')) {
      const name = piece.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim();
      if (name) names.add(name);
    }
  }
  return [...names];
}

test('sdk docs contract', async (t) => {
  await t.test('every identifier docs/sdk.md imports is exported from the package root', () => {
    const names = extractImportedNames(docText, DOC_SPEC);
    assert.ok(names.length >= 5, 'docs/sdk.md should import from the package root');
    for (const name of names) {
      assert.ok(name in aksa, `docs/sdk.md references unexported identifier: ${name}`);
    }
  });

  await t.test('every identifier examples/sdk-embed.mjs imports is exported', () => {
    const names = extractImportedNames(exampleText, EXAMPLE_SPEC);
    assert.ok(names.length >= 3, 'the embed example should import from the package root');
    for (const name of names) {
      assert.ok(name in aksa, `examples/sdk-embed.mjs references unexported identifier: ${name}`);
    }
  });

  await t.test('core SDK API referenced by the guide is actually exported', () => {
    const documented = [
      'AksaMcpClient',
      'AksaMcpError',
      'AKSA_TOOL_DOMAINS',
      'AKSA_TOTAL_TOOLS',
      'TokenBucketRateLimiter',
      'callAksaMcp',
      'computeBackoffDelayMs',
      'formatUnreadCountsMarkdown',
      'getToolDefinition',
      'isRetryableError',
      'listToolsByDomain',
    ];
    for (const name of documented) {
      assert.ok(name in aksa, `documented identifier is not exported: ${name}`);
      assert.match(docText, new RegExp(`\\b${name}\\b`), `docs/sdk.md no longer references ${name}`);
    }
  });

  await t.test('guide and example never mention tools that do not exist', () => {
    for (const phantom of ['leave_room', 'list_posts', 'get_mini_app_analytics']) {
      const pattern = new RegExp(`\\b${phantom}\\b`);
      assert.doesNotMatch(docText, pattern, `docs/sdk.md documents phantom tool: ${phantom}`);
      assert.doesNotMatch(exampleText, pattern, `example references phantom tool: ${phantom}`);
    }
  });

  await t.test('the example only calls read-only tools that exist in the registry', () => {
    const called = [...exampleText.matchAll(/callTool\(\s*"([^"]+)"/g)].map((m) => m[1]);
    assert.ok(called.length >= 1, 'the example should call at least one tool');
    for (const name of called) {
      const tool = aksa.getToolDefinition(name);
      assert.ok(tool, `example calls unknown tool: ${name}`);
      assert.equal(tool.annotations?.readOnlyHint, true, `example tool is not read-only: ${name}`);
    }
  });

  await t.test('guide reflects the 42-tool registry across 9 domains', () => {
    assert.equal(aksa.AKSA_TOTAL_TOOLS, 42);
    assert.equal(Object.keys(aksa.AKSA_TOOL_DOMAINS).length, 9);
    assert.match(docText, /42/, 'docs/sdk.md should mention the 42-tool surface');
  });

  await t.test('guide does not hardcode a stale User-Agent version literal', () => {
    assert.doesNotMatch(
      docText,
      /aksa-mcp-server\/\d+\.\d+\.\d+/,
      'docs/sdk.md should describe the package.json-sourced default instead of a pinned version',
    );
    assert.match(docText, /package\.json/, 'docs/sdk.md should say the UA default is sourced from package.json');
    const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
    assert.equal(typeof aksa.getPackageVersion, 'function');
    assert.equal(aksa.getPackageVersion(), pkg.version);
  });

  await t.test('examples/sdk-embed.mjs parses as ESM', () => {
    const result = spawnSync(process.execPath, ['--check', examplePath], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  });
});
