/* global module */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuizMasterHighlighter = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const KEYWORDS = new Set([
    'var',
    'let',
    'const',
    'function',
    'return',
    'if',
    'else',
    'for',
    'while',
    'do',
    'break',
    'continue',
    'switch',
    'case',
    'default',
    'typeof',
    'true',
    'false',
    'null',
    'undefined',
    'new',
    'try',
    'catch',
  ]);

  const BUILTINS = new Set([
    'console',
    'log',
    'Math',
    'Number',
    'String',
    'Boolean',
    'Array',
    'length',
  ]);

  /**
   * Escapes HTML special characters so code renders safely inside <pre>/<code>.
   * @param {string} text
   * @returns {string}
   */
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Highlights JavaScript source code into safe HTML spans using a single-pass scanner.
   * Preserves special blank placeholders like ___0___ if present.
   * @param {string} code
   * @returns {string}
   */
  function highlightJS(code) {
    const src = String(code || '');
    let out = '';
    let i = 0;
    const len = src.length;

    while (i < len) {
      const ch = src[i];
      const next = src[i + 1];

      // Single-line comment
      if (ch === '/' && next === '/') {
        const end = src.indexOf('\n', i);
        const slice = end === -1 ? src.slice(i) : src.slice(i, end);
        out += `<span class="tok-comment">${escapeHtml(slice)}</span>`;
        i += slice.length;
        continue;
      }

      // Multi-line comment
      if (ch === '/' && next === '*') {
        const end = src.indexOf('*/', i + 2);
        const slice = end === -1 ? src.slice(i) : src.slice(i, end + 2);
        out += `<span class="tok-comment">${escapeHtml(slice)}</span>`;
        i += slice.length;
        continue;
      }

      // Strings: ', ", `
      if (ch === "'" || ch === '"' || ch === '`') {
        const quote = ch;
        let j = i + 1;
        while (j < len) {
          if (src[j] === '\\') {
            j += 2;
            continue;
          }
          if (src[j] === quote) {
            j += 1;
            break;
          }
          j += 1;
        }
        const slice = src.slice(i, j);
        out += `<span class="tok-string">${escapeHtml(slice)}</span>`;
        i = j;
        continue;
      }

      // Blank placeholder marker: ___0___, ___1___
      if (ch === '_' && src.slice(i).match(/^___\d+___/)) {
        const match = src.slice(i).match(/^___\d+___/)[0];
        out += match;
        i += match.length;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch)) {
        const match = src.slice(i).match(/^\d+(?:\.\d+)?/)[0];
        out += `<span class="tok-number">${escapeHtml(match)}</span>`;
        i += match.length;
        continue;
      }

      // Identifiers & Keywords
      if (/[a-zA-Z_$]/.test(ch)) {
        const match = src.slice(i).match(/^[a-zA-Z_$][a-zA-Z0-9_$]*/)[0];
        const after = src[i + match.length];
        if (KEYWORDS.has(match)) {
          const cls =
            match === 'true' || match === 'false' || match === 'null' || match === 'undefined'
              ? 'tok-literal'
              : 'tok-keyword';
          out += `<span class="${cls}">${escapeHtml(match)}</span>`;
        } else if (BUILTINS.has(match)) {
          out += `<span class="tok-builtin">${escapeHtml(match)}</span>`;
        } else if (after === '(') {
          out += `<span class="tok-fn">${escapeHtml(match)}</span>`;
        } else {
          out += escapeHtml(match);
        }
        i += match.length;
        continue;
      }

      // Operators
      if (/[+\-*/%=<>!&|]/.test(ch)) {
        const match = src.slice(i).match(/^[+\-*/%=<>!&|]+/)[0];
        out += `<span class="tok-op">${escapeHtml(match)}</span>`;
        i += match.length;
        continue;
      }

      out += escapeHtml(ch);
      i += 1;
    }

    return out;
  }

  return {
    escapeHtml,
    highlightJS,
  };
});
