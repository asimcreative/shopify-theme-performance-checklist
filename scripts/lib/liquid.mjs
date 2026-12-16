// Small, dependency-free checks for Liquid samples in the checklist.
//
// Not a full Liquid parser: it catches unbalanced block tags (if/endif,
// for/endfor, case/when, capture, ...), stray else/when tags, unclosed
// output tags and the deprecated {% include %} tag.

export const BLOCK_TAGS = new Set([
  'if', 'unless', 'case', 'for', 'tablerow', 'capture', 'form', 'paginate',
  'comment', 'raw', 'schema', 'style', 'stylesheet', 'javascript', 'doc',
]);

// Tags whose body is not Liquid: skip everything until the matching end tag.
export const OPAQUE_TAGS = new Set(['comment', 'raw', 'schema', 'stylesheet', 'javascript', 'doc']);

/** 1-based line number of a character offset. */
export function lineOf(source, index) {
  return source.slice(0, index).split('\n').length;
}

/**
 * Yields { name, markup, index } for every {% tag %} outside opaque blocks.
 * Lines inside {% liquid %} are yielded as tags of their own.
 */
export function* tags(source) {
  const re = /\{%-?\s*([\s\S]*?)\s*-?%\}/g;
  let match;
  let opaque = null;
  while ((match = re.exec(source))) {
    const markup = match[1].trim();
    const name = markup.split(/\s+/)[0];
    if (opaque) {
      if (name === `end${opaque}`) {
        opaque = null;
        yield { name, markup, index: match.index };
      }
      continue;
    }
    if (name === 'liquid') {
      // Track where each line starts so errors point at the right line.
      let offset = match.index + match[0].indexOf('liquid') + 'liquid'.length;
      for (const line of markup.slice('liquid'.length).split('\n')) {
        const lineStart = offset;
        offset += line.length + 1;
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        yield { name: trimmed.split(/\s+/)[0], markup: trimmed, index: lineStart };
      }
      continue;
    }
    if (name.startsWith('#')) continue; // inline comment tag {% # note %}
    yield { name, markup, index: match.index };
    if (OPAQUE_TAGS.has(name)) opaque = name;
  }
  if (opaque) {
    yield { name: `__unclosed_${opaque}`, markup: '', index: source.length };
  }
}

/** Returns a list of error strings for unbalanced or deprecated tags. */
export function checkTags(source) {
  const errors = [];
  const stack = [];
  for (const { name, index } of tags(source)) {
    if (name.startsWith('__unclosed_')) {
      errors.push(`{% ${name.slice('__unclosed_'.length)} %} is never closed`);
      return errors;
    }
    if (name === 'include') {
      errors.push(`line ${lineOf(source, index)}: {% include %} is deprecated, use {% render %}`);
    }
    if (BLOCK_TAGS.has(name)) {
      stack.push({ name, index });
    } else if (name.startsWith('end') && BLOCK_TAGS.has(name.slice(3))) {
      const open = stack.pop();
      if (!open || open.name !== name.slice(3)) {
        errors.push(
          `line ${lineOf(source, index)}: {% ${name} %} does not match ` +
            (open ? `{% ${open.name} %} opened on line ${lineOf(source, open.index)}` : 'any open tag'),
        );
        return errors;
      }
    } else if (['else', 'elsif', 'when'].includes(name)) {
      const open = stack[stack.length - 1];
      const allowed = name === 'when' ? ['case'] : name === 'else' ? ['if', 'unless', 'case', 'for'] : ['if', 'unless'];
      if (!open || !allowed.includes(open.name)) {
        errors.push(`line ${lineOf(source, index)}: {% ${name} %} outside of ${allowed.join('/')}`);
      }
    }
  }
  for (const open of stack) {
    errors.push(`line ${lineOf(source, open.index)}: {% ${open.name} %} is never closed`);
  }
  return errors;
}

/** Output tags {{ }} must be closed on the same tag, never nested. */
export function checkOutputs(source) {
  const errors = [];
  const stripped = source.replace(/\{%-?\s*(raw|comment|schema|javascript|stylesheet)\s*-?%\}[\s\S]*?\{%-?\s*end\1\s*-?%\}/g, (m) =>
    m.replace(/[^\n]/g, ' '),
  );
  let depth = 0;
  for (let i = 0; i < stripped.length - 1; i += 1) {
    const pair = stripped[i] + stripped[i + 1];
    if (pair === '{{') {
      if (depth > 0) {
        errors.push(`line ${lineOf(stripped, i)}: "{{" opened inside another output tag`);
        return errors;
      }
      depth = 1;
      i += 1;
    } else if (pair === '}}' && depth > 0) {
      depth = 0;
      i += 1;
    }
  }
  if (depth > 0) errors.push('an output tag "{{" is never closed');
  return errors;
}
