import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeScore, grade, nextSteps } from '../js/score.js';
import { items, IMPACT_WEIGHTS } from '../js/checklist-data.js';

const W = { high: 3, medium: 2, low: 1 };
const sample = [
  { id: 'a', category: 'x', impact: 'high' },
  { id: 'b', category: 'x', impact: 'medium' },
  { id: 'c', category: 'y', impact: 'low' },
  { id: 'd', category: 'y', impact: 'high' },
];

test('empty state scores zero', () => {
  const r = computeScore(sample, {}, W);
  assert.equal(r.score, 0);
  assert.equal(r.possible, 9);
  assert.equal(r.applicable, 4);
  assert.equal(r.byCategory.x.percent, 0);
});

test('weights by impact', () => {
  const r = computeScore(sample, { a: 'done', c: 'done' }, W);
  assert.equal(r.earned, 4);
  assert.equal(r.score, 44); // 4 / 9
  assert.equal(r.done, 2);
  assert.deepEqual(
    { done: r.byCategory.y.done, percent: r.byCategory.y.percent },
    { done: 1, percent: 25 },
  );
});

test('not applicable items leave the score', () => {
  const r = computeScore(sample, { a: 'done', b: 'na', c: 'na', d: 'done' }, W);
  assert.equal(r.score, 100);
  assert.equal(r.applicable, 2);
  assert.equal(r.byCategory.x.total, 2);
});

test('everything not applicable gives no score', () => {
  const all = Object.fromEntries(sample.map((i) => [i.id, 'na']));
  const r = computeScore(sample, all, W);
  assert.equal(r.score, null);
  assert.equal(r.byCategory.x.percent, null);
  assert.equal(grade(r.score).letter, '-');
});

test('grades', () => {
  assert.deepEqual([100, 90, 89, 75, 74, 50, 49, 25, 24, 0].map((s) => grade(s).letter),
    ['A', 'A', 'B', 'B', 'C', 'C', 'D', 'D', 'E', 'E']);
});

test('next steps prefer high impact, then checklist order', () => {
  assert.deepEqual(nextSteps(sample, {}, W).map((i) => i.id), ['a', 'd', 'b']);
  assert.deepEqual(nextSteps(sample, { a: 'done', d: 'na' }, W, 5).map((i) => i.id), ['b', 'c']);
});

test('the real checklist completes to 100', () => {
  const all = Object.fromEntries(items.map((i) => [i.id, 'done']));
  assert.equal(computeScore(items, all, IMPACT_WEIGHTS).score, 100);
});
