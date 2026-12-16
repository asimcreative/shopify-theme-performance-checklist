import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildMarkdown, inline, slugify } from '../scripts/build-markdown.mjs';
import { categories } from '../js/checklist-data.js';

test('CHECKLIST.md is up to date with the data (run npm run build)', async () => {
  const file = (await readFile(new URL('../CHECKLIST.md', import.meta.url), 'utf8')).replace(/\r\n/g, '\n');
  assert.equal(file, buildMarkdown());
});

test('table of contents links match headings', () => {
  const md = buildMarkdown();
  const headings = new Set([...md.matchAll(/^## (.+)$/gm)].map((m) => slugify(m[1])));
  for (const category of categories) {
    assert.ok(md.includes(`(#${slugify(category.title)})`));
    assert.ok(headings.has(slugify(category.title)));
  }
});

test('slugify follows GitHub anchors', () => {
  assert.equal(slugify('LCP: Largest Contentful Paint'), 'lcp-largest-contentful-paint');
  assert.equal(slugify('Apps and third-party scripts'), 'apps-and-third-party-scripts');
});

test('code fences are balanced', () => {
  const fences = buildMarkdown().match(/^```/gm) ?? [];
  assert.equal(fences.length % 2, 0);
});

test('HTML and Liquid tags in prose are shown as code', () => {
  assert.equal(inline('Use <details> and {% render %}.'), 'Use `<details>` and `{% render %}`.');
  const prose = buildMarkdown().replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`]*`/g, '');
  assert.doesNotMatch(prose, /<(img|script|details|dialog|link|noscript)\b/);
});
