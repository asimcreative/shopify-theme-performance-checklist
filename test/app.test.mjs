import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

// Runs the real page script against index.html in jsdom.
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const dom = new JSDOM(html, { url: 'https://example.com/' });
const { window } = dom;
const { document } = window;
globalThis.window = window;
globalThis.document = document;
globalThis.location = window.location;
await import('../js/app.js');
after(() => window.close());

const $ = (selector) => document.querySelector(selector);
const visibleItems = () => [...document.querySelectorAll('.item:not([hidden])')];

function filter(selector, value) {
  $(selector).value = value;
  $(selector).dispatchEvent(new window.Event('change', { bubbles: true }));
}

test('an area link brings back an area that the filters hide', () => {
  const total = visibleItems().length;
  filter('#status-filter', 'done');
  assert.equal(visibleItems().length, 0);
  assert.equal($('#cat-fonts').hidden, true);

  $('.bar-link[href="#cat-fonts"]').click();
  assert.equal($('#cat-fonts').hidden, false);
  assert.equal($('#status-filter').value, 'all');
  assert.equal(visibleItems().length, total);
});

test('an area link keeps the filters when the area is visible', () => {
  filter('#impact-filter', 'high');
  const shown = visibleItems().length;
  $('.bar-link[href="#cat-images"]').click();
  assert.equal($('#impact-filter').value, 'high');
  assert.equal(visibleItems().length, shown);
  filter('#impact-filter', 'all');
});
