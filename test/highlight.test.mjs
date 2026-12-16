import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, highlight } from '../js/highlight.js';

test('escapes HTML', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
});

test('wraps Liquid tags, outputs and comments', () => {
  const out = highlight(`{%- comment -%} hi {%- endcomment -%}<img src="{{ a | b }}">{% if x %}`, 'liquid');
  assert.equal(
    out,
    '<span class="tok-comment">{%- comment -%} hi {%- endcomment -%}</span>&lt;img src=&quot;' +
      '<span class="tok-out">{{ a | b }}</span>&quot;&gt;<span class="tok-tag">{% if x %}</span>',
  );
});

test('script content cannot break out', () => {
  assert.doesNotMatch(highlight('</pre><script>alert(1)</script>', 'liquid'), /<script>|<\/pre>/);
});

test('JS line comments but not URLs', () => {
  assert.equal(
    highlight("// note\nfetch('https://x')", 'js'),
    "<span class=\"tok-comment\">// note</span>\nfetch(&#39;https://x&#39;)",
  );
});
