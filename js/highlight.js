// Minimal, safe highlighting for the code samples: HTML is escaped first,
// then Liquid tags, output tags and comments are wrapped in spans.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

const LIQUID = /(\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\})|(\{%[\s\S]*?%\})|(\{\{[\s\S]*?\}\})|(&lt;!--[\s\S]*?--&gt;)/g;

export function highlight(code, lang) {
  const escaped = escapeHtml(code);
  if (lang === 'liquid') {
    return escaped.replace(LIQUID, (match, comment, tag, output, html) => {
      const kind = comment || html ? 'comment' : tag ? 'tag' : 'out';
      return `<span class="tok-${kind}">${match}</span>`;
    });
  }
  if (lang === 'js') {
    return escaped.replace(/(^|[^:])(\/\/[^\n]*)/g, '$1<span class="tok-comment">$2</span>');
  }
  return escaped;
}
