import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkOutputs, checkTags } from '../scripts/lib/liquid.mjs';

test('balanced tags pass, including {% liquid %} lines', () => {
  assert.deepEqual(checkTags('{% if a %}{% for x in y %}{% else %}{% endfor %}{% endif %}'), []);
  assert.deepEqual(checkTags('{%- liquid\n  if a\n    echo b\n  endif\n-%}'), []);
});

test('mismatched and unclosed tags are reported', () => {
  assert.match(checkTags('{% if a %}\n{% endfor %}')[0], /line 2: \{% endfor %\} does not match \{% if %\}/);
  assert.match(checkTags('{% capture x %}')[0], /never closed/);
  assert.match(checkTags('{% raw %}{{')[0], /raw %\} is never closed/);
});

test('include and stray branches are rejected', () => {
  assert.match(checkTags("{% include 'a' %}")[0], /deprecated/);
  assert.match(checkTags('{% when 1 %}')[0], /outside/);
});

test('output tags', () => {
  assert.deepEqual(checkOutputs('{{ a | b: "c" }}'), []);
  assert.match(checkOutputs('{{ a')[0], /never closed/);
});
