import test from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { readFile, readdir } from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';

// Package sources resolve their preview's React under plain Node. Next dedupes
// React when bundling; inject the consumer's React for this isolated SSR check.
const hookSource = await readFile(new URL('../../esoko-design-system/src/hooks/use-reduced-motion.tsx', import.meta.url), 'utf8');
const hookExports = {};
vm.runInNewContext(ts.transpileModule(hookSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, {
  exports: hookExports,
  require: name => { assert.equal(name, 'react'); return React; },
});
const { useReducedMotion } = hookExports;

test('motion preference has a deterministic server snapshot without browser globals', () => {
  function Probe() {
    return createElement('span', { 'data-reduced': useReducedMotion() }, 'Motion');
  }
  assert.equal(renderToString(createElement(Probe)), '<span data-reduced="false">Motion</span>');
});

test('the hydration-safe preference subscribes to browser changes with cleanup', async () => {
  const source = await readFile(new URL('../../esoko-design-system/src/hooks/use-reduced-motion.tsx', import.meta.url), 'utf8');
  assert.match(source, /useSyncExternalStore\(subscribe, clientSnapshot, serverSnapshot\)/);
  assert.match(source, /const serverSnapshot = \(\) => false/);
  assert.match(source, /window\.matchMedia\(query\)\.matches/);
  assert.match(source, /addEventListener\('change', onChange\)/);
  assert.match(source, /removeEventListener\('change', onChange\)/);
});

test('no migrated component reads Framer Motion reduced-motion state during hydration', async () => {
  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
      if (entry.isDirectory()) await inspect(url);
      else if (/\.tsx?$/.test(entry.name)) {
        const source = await readFile(url, 'utf8');
        assert.doesNotMatch(source, /import\s*\{[^}]*useReducedMotion[^}]*\}\s*from\s*['"]framer-motion['"]/, url.pathname);
      }
    }
  }
  await inspect(new URL('../src/components/', import.meta.url));
  await inspect(new URL('../../esoko-design-system/src/components/', import.meta.url));
});
