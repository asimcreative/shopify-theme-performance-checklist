import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categories, items, IMPACT_WEIGHTS, METRICS } from '../js/checklist-data.js';
import { checkOutputs, checkTags } from '../scripts/lib/liquid.mjs';

const LANGS = new Set(['liquid', 'js']);

test('categories have ids, titles, summaries and items', () => {
  const ids = new Set();
  for (const category of categories) {
    assert.match(category.id, /^[a-z]+$/, category.id);
    assert.ok(!ids.has(category.id), `duplicate category ${category.id}`);
    ids.add(category.id);
    assert.ok(category.title && category.summary, category.id);
    assert.ok(category.items.length >= 3, `${category.id} has fewer than 3 items`);
  }
});

test('items are complete and ids are unique kebab-case', () => {
  const ids = new Set();
  for (const item of items) {
    const at = item.id;
    assert.match(item.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, at);
    assert.ok(!ids.has(item.id), `duplicate item ${item.id}`);
    ids.add(item.id);
    assert.ok(item.title.length > 10 && item.title.length <= 90, `${at} title length`);
    assert.ok(item.impact in IMPACT_WEIGHTS, `${at} impact`);
    assert.ok(item.metrics.length > 0 && item.metrics.every((m) => m in METRICS), `${at} metrics`);
    assert.ok(item.why.length > 40, `${at} why is too short`);
    assert.ok(Array.isArray(item.steps) && item.steps.length > 0, `${at} steps`);
    assert.equal(Boolean(item.before), Boolean(item.after), `${at} needs both before and after`);
    if (item.before) assert.ok(LANGS.has(item.lang), `${at} lang`);
    if (item.before) assert.notEqual(item.before, item.after, `${at} before and after are identical`);
  }
  assert.ok(items.length >= 40, 'at least 40 items');
});

test('the checklist covers every metric and mostly has code', () => {
  for (const metric of Object.keys(METRICS)) {
    assert.ok(items.some((item) => item.metrics.includes(metric)), `no item for ${metric}`);
  }
  const withCode = items.filter((item) => item.before).length;
  assert.ok(withCode / items.length > 0.6, `only ${withCode} items have before/after code`);
});

test('every Liquid sample has balanced tags and closed outputs', () => {
  for (const item of items.filter((i) => i.lang === 'liquid')) {
    for (const side of ['before', 'after']) {
      let errors = [...checkTags(item[side]), ...checkOutputs(item[side])];
      // "Before" samples may show the deprecated {% include %} on purpose.
      if (side === 'before') errors = errors.filter((e) => !e.includes('deprecated'));
      assert.deepEqual(errors, [], `${item.id} (${side})`);
    }
  }
});

test('"after" samples do not reintroduce what the checklist warns about', () => {
  for (const item of items.filter((i) => i.after)) {
    assert.doesNotMatch(item.after, /\bimg_url\b/, `${item.id} uses img_url`);
    assert.doesNotMatch(item.after, /\{%-?\s*include\s/, `${item.id} uses include`);
    assert.doesNotMatch(item.after, /fonts\.googleapis\.com/, `${item.id} uses Google Fonts`);
    assert.doesNotMatch(item.after, /<script src="[^"]*"><\/script>/, `${item.id} has a blocking script`);
  }
});

test('JavaScript samples parse', () => {
  for (const item of items.filter((i) => i.lang === 'js')) {
    for (const side of ['before', 'after']) {
      // Wrap in an async function so top-level await and return are allowed.
      assert.doesNotThrow(() => new Function(`return async () => {\n${item[side]}\n};`), `${item.id} (${side})`);
    }
  }
});
