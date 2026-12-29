import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));

test('package distribution contract', async (t) => {
  await t.test('declares required ESM and TypeScript entry points that exist after build', () => {
    assert.equal(pkg.type, 'module');
    assert.ok(existsSync(resolve(root, pkg.main)), `missing main: ${pkg.main}`);
    assert.ok(existsSync(resolve(root, pkg.types)), `missing types: ${pkg.types}`);
  });

  await t.test('declares bin entrypoints that exist after build', () => {
    assert.ok(pkg.bin && typeof pkg.bin === 'object');
    for (const [name, target] of Object.entries(pkg.bin)) {
      assert.ok(existsSync(resolve(root, target)), `missing bin ${name}: ${target}`);
    }
  });

  await t.test('declares Node >=20 engine, MIT license, and publishable files list', () => {
    assert.equal(pkg.engines?.node, '>=20.0.0');
    assert.equal(pkg.license, 'MIT');
    assert.ok(Array.isArray(pkg.files) && pkg.files.includes('dist'));
    assert.ok(pkg.files.includes('README.md'));
    assert.ok(pkg.files.includes('LICENSE'));
  });
});
