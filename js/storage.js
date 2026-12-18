// Saving checklist progress in localStorage, and exporting / importing it as
// a small JSON file. Storage is passed in so the tests can use a fake one.

import { STATUSES } from './score.js';

export const STORAGE_KEY = 'stpc-progress-v1';
const FORMAT = 'shopify-theme-performance-checklist';

/** Keeps only known item ids with a valid status. */
export function sanitize(raw, validIds) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [id, status] of Object.entries(raw)) {
    if (validIds.has(id) && STATUSES.has(status)) clean[id] = status;
  }
  return clean;
}

/** Reads saved progress. Never throws: broken or blocked storage gives {}. */
export function loadState(storage, validIds) {
  try {
    const text = storage?.getItem(STORAGE_KEY);
    if (!text) return {};
    const parsed = JSON.parse(text);
    return sanitize(parsed.items ?? parsed, validIds);
  } catch {
    return {};
  }
}

/** Saves progress. Returns false when storage is full or blocked. */
export function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, items: state }));
    return true;
  } catch {
    return false;
  }
}

/** JSON text for the "Export progress" download. */
export function exportState(state, now = new Date()) {
  return JSON.stringify({ format: FORMAT, version: 1, savedAt: now.toISOString(), items: state }, null, 2) + '\n';
}

/** Parses an exported file. Throws an Error with a readable message. */
export function importState(text, validIds) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('This file is not valid JSON.');
  }
  if (!data || data.format !== FORMAT) {
    throw new Error('This file was not exported from this checklist.');
  }
  // Without an items object, importing would silently clear the current progress.
  if (!data.items || typeof data.items !== 'object' || Array.isArray(data.items)) {
    throw new Error('This file has no checklist progress in it. Your current progress was kept.');
  }
  return sanitize(data.items, validIds);
}
