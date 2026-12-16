import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('page has SEO and social meta tags', () => {
  assert.match(html, /<html lang="en"/);
  assert.match(html, /<title>[^<]{20,70}<\/title>/);
  const description = html.match(/<meta name="description" content="([^"]+)"/);
  assert.ok(description && description[1].length >= 70 && description[1].length <= 300, 'meta description length');
  assert.match(html, /<link rel="canonical" href="https:\/\/asimcreative\.github\.io\/shopify-theme-performance-checklist\/">/);
  for (const prop of ['og:title', 'og:description', 'og:url', 'og:type']) {
    assert.match(html, new RegExp(`<meta property="${prop}" content="[^"]+">`), prop);
  }
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
});

test('no CDNs or trackers: scripts and styles are local', () => {
  for (const [, src] of html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) assert.doesNotMatch(src, /^(https?:)?\/\//, src);
  for (const [, href] of html.matchAll(/<link[^>]*rel="(?:stylesheet|icon|preload)"[^>]*href="([^"]+)"/g)) {
    assert.doesNotMatch(href, /^(https?:)?\/\//, href);
  }
  assert.doesNotMatch(html, /google-analytics|googletagmanager|gtag\(|fbq\(/);
});

test('every relative asset exists', async () => {
  const refs = [...html.matchAll(/\s(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]).filter((p) => p !== './');
  assert.ok(refs.length >= 3);
  for (const ref of refs) await access(new URL(`../${ref}`, import.meta.url));
});

test('module imports between js files resolve', async () => {
  const files = [
    ...(await readdir(new URL('../js', import.meta.url))).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`),
    ...(await readdir(new URL('../js/data', import.meta.url))).map((f) => `js/data/${f}`),
  ];
  for (const file of files) {
    const source = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    for (const [, spec] of source.matchAll(/from '(\.[^']+)'/g)) {
      await access(new URL(spec, new URL(`../${file}`, import.meta.url)));
    }
  }
  assert.ok(root);
});

test('credits the author and links the repository', () => {
  assert.match(html, /Built by <a href="https:\/\/www\.asimsaleem\.dev">Asim Saleem<\/a>/);
  assert.match(html, /href="https:\/\/github\.com\/asimcreative\/shopify-theme-performance-checklist"/);
});

test('form controls have labels', () => {
  for (const [, id] of html.matchAll(/<(?:input|select)[^>]*\sid="([^"]+)"/g)) {
    assert.match(html, new RegExp(`<label[^>]*for="${id}"`), `label for #${id}`);
  }
});
