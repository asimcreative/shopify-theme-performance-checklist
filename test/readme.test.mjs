import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { checkOutputs, checkTags } from '../scripts/lib/liquid.mjs';
import { items } from '../js/checklist-data.js';

const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');

test('README Liquid samples are balanced', () => {
  const blocks = [...readme.matchAll(/```liquid\n([\s\S]*?)```/g)].map((m) => m[1]);
  assert.ok(blocks.length >= 3);
  for (const code of blocks) assert.deepEqual([...checkTags(code), ...checkOutputs(code)], []);
});

test('README item count matches the data', () => {
  assert.match(readme, new RegExp(`${items.length} fixes`));
  assert.match(readme, new RegExp(`checklist-${items.length}%20items`));
});

test('README links the live demo', () => {
  assert.match(readme, /https:\/\/asimcreative\.github\.io\/shopify-theme-performance-checklist\//);
});
