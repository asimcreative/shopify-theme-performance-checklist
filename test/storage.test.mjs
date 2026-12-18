import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_KEY, exportState, importState, loadState, saveState, sanitize } from '../js/storage.js';

const ids = new Set(['a', 'b', 'c']);

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
}

test('sanitize keeps known ids with valid statuses', () => {
  assert.deepEqual(sanitize({ a: 'done', b: 'na', c: 'maybe', z: 'done' }, ids), { a: 'done', b: 'na' });
  assert.deepEqual(sanitize(['a'], ids), {});
  assert.deepEqual(sanitize(null, ids), {});
});

test('save and load round trip', () => {
  const storage = fakeStorage();
  assert.equal(saveState(storage, { a: 'done' }), true);
  assert.match(storage.data[STORAGE_KEY], /"version":1/);
  assert.deepEqual(loadState(storage, ids), { a: 'done' });
});

test('load survives broken or missing storage', () => {
  assert.deepEqual(loadState(fakeStorage({ [STORAGE_KEY]: '{not json' }), ids), {});
  assert.deepEqual(loadState(undefined, ids), {});
  const throwing = { getItem() { throw new Error('blocked'); } };
  assert.deepEqual(loadState(throwing, ids), {});
});

test('save reports a full or blocked storage', () => {
  const full = { setItem() { throw new Error('QuotaExceededError'); } };
  assert.equal(saveState(full, { a: 'done' }), false);
});

test('export and import round trip', () => {
  const text = exportState({ a: 'done', c: 'na' }, new Date('2026-12-16T10:00:00Z'));
  assert.match(text, /"savedAt": "2026-12-16T10:00:00.000Z"/);
  assert.deepEqual(importState(text, ids), { a: 'done', c: 'na' });
});

test('import rejects other files with a readable message', () => {
  assert.throws(() => importState('nope', ids), /not valid JSON/);
  assert.throws(() => importState('{"items":{}}', ids), /not exported from this checklist/);
});

test('import refuses a checklist file without items instead of clearing progress', () => {
  const header = '"format":"shopify-theme-performance-checklist","version":1';
  assert.throws(() => importState(`{${header}}`, ids), /no checklist progress/);
  assert.throws(() => importState(`{${header},"items":null}`, ids), /no checklist progress/);
  assert.throws(() => importState(`{${header},"items":["a"]}`, ids), /no checklist progress/);
  assert.deepEqual(importState(`{${header},"items":{}}`, ids), {});
});
