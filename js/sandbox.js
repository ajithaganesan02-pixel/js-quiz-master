/* global module */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuizMasterSandbox = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const MAX_LOOP_TICKS = 10000;

  /**
   * Formats any JS value cleanly for simulated console output.
   * @param {*} value
   * @returns {string}
   */
  function formatValue(value) {
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
    }
    if (typeof value === 'function') {
      return `[Function: ${value.name || 'anonymous'}]`;
    }
    try {
      return JSON.stringify(value);
    } catch (_err) {
      return String(value);
    }
  }

  /**
   * Deep equality check for test-case assertions (primitives, arrays, plain objects).
   * @param {*} actual
   * @param {*} expected
   * @returns {boolean}
   */
  function deepEqual(actual, expected) {
    if (Object.is(actual, expected)) return true;
    if (typeof actual !== typeof expected || actual === null || expected === null) {
      return false;
    }
    if (Array.isArray(actual) && Array.isArray(expected)) {
      if (actual.length !== expected.length) return false;
      return actual.every((item, idx) => deepEqual(item, expected[idx]));
    }
    if (typeof actual === 'object' && typeof expected === 'object') {
      const keysA = Object.keys(actual);
      const keysB = Object.keys(expected);
      if (keysA.length !== keysB.length) return false;
      return keysA.every(
        (key) =>
          Object.prototype.hasOwnProperty.call(expected, key) &&
          deepEqual(actual[key], expected[key])
      );
    }
    return false;
  }

  /**
   * Skips string literals and comments starting at index i.
   * Returns new index after literal/comment, or -1 if index i is not one.
   */
  function skipLiteralOrComment(src, i) {
    const ch = src[i];
    const next = src[i + 1];

    if (ch === '/' && next === '/') {
      const end = src.indexOf('\n', i);
      return end === -1 ? src.length : end + 1;
    }
    if (ch === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2);
      return end === -1 ? src.length : end + 2;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') {
          j += 2;
          continue;
        }
        if (src[j] === ch) {
          return j + 1;
        }
        j += 1;
      }
      return src.length;
    }
    return -1;
  }

  /**
   * Finds matching closing ')' starting from the '(' at openIdx.
   */
  function findMatchingParen(src, openIdx) {
    let depth = 0;
    let i = openIdx;
    while (i < src.length) {
      const skipped = skipLiteralOrComment(src, i);
      if (skipped !== -1) {
        i = skipped;
        continue;
      }
      if (src[i] === '(') depth += 1;
      else if (src[i] === ')') {
        depth -= 1;
        if (depth === 0) return i;
      }
      i += 1;
    }
    return -1;
  }

  /**
   * Instruments `for`, `while`, and `do` loops with a `__tick()` guard
   * so beginner infinite loops never freeze the browser tab.
   * @param {string} code
   * @returns {string}
   */
  function instrumentLoopGuard(code) {
    const src = String(code || '');
    let out = '';
    let i = 0;

    while (i < src.length) {
      const skipped = skipLiteralOrComment(src, i);
      if (skipped !== -1) {
        out += src.slice(i, skipped);
        i = skipped;
        continue;
      }

      if (/[a-zA-Z_$]/.test(src[i])) {
        const prev = i > 0 ? src[i - 1] : '';
        const match = src.slice(i).match(/^[a-zA-Z_$][a-zA-Z0-9_$]*/)[0];
        const isWordStart = !/[a-zA-Z0-9_$]/.test(prev);

        if (isWordStart && (match === 'for' || match === 'while')) {
          let afterKw = i + match.length;
          while (afterKw < src.length && /\s/.test(src[afterKw])) afterKw += 1;
          if (src[afterKw] === '(') {
            const closeIdx = findMatchingParen(src, afterKw);
            if (closeIdx !== -1) {
              let afterParen = closeIdx + 1;
              while (afterParen < src.length && /\s/.test(src[afterParen])) {
                afterParen += 1;
              }
              if (src[afterParen] === '{') {
                out += src.slice(i, afterParen + 1) + ' __tick();';
                i = afterParen + 1;
                continue;
              }
              // Guard braceless while(cond) or for(init;cond;step)
              if (match === 'while') {
                const cond = src.slice(afterKw + 1, closeIdx).trim();
                const guarded = cond ? `(__tick(), (${cond}))` : '__tick()';
                out += src.slice(i, afterKw + 1) + guarded + ')';
                i = closeIdx + 1;
                continue;
              }
            }
          }
        }

        if (isWordStart && match === 'do') {
          let afterKw = i + 2;
          while (afterKw < src.length && /\s/.test(src[afterKw])) afterKw += 1;
          if (src[afterKw] === '{') {
            out += src.slice(i, afterKw + 1) + ' __tick();';
            i = afterKw + 1;
            continue;
          }
        }

        out += match;
        i += match.length;
        continue;
      }

      out += src[i];
      i += 1;
    }

    return out;
  }

  /**
   * Translates raw JS exceptions into beginner-friendly explanations.
   * @param {Error} err
   * @returns {string}
   */
  function explainError(err) {
    const name = err && err.name ? err.name : 'Error';
    const msg = err && err.message ? err.message : String(err);

    if (msg.includes('Infinite loop detected')) {
      return (
        'Infinite loop detected! Your loop ran over ' +
        MAX_LOOP_TICKS +
        ' times without stopping. Check your loop condition (for example `i < 5`) and update step (`i++`).'
      );
    }
    if (name === 'SyntaxError') {
      if (msg.includes('Unexpected end of input')) {
        return 'SyntaxError: A bracket `{ }`, parenthesis `( )`, or quote is missing at the end of your code.';
      }
      if (msg.includes('Unexpected token') || msg.includes('Unexpected identifier')) {
        return `SyntaxError (${msg}): Check for missing semicolons, quotes around text, commas, or misspelled keywords.`;
      }
      if (msg.includes('Missing initializer in const declaration')) {
        return 'SyntaxError: A `const` variable must be given a value right when you declare it (e.g., `const x = 10;`).';
      }
      return `SyntaxError: ${msg}. Double-check your spelling, quotes, and brackets.`;
    }
    if (name === 'ReferenceError') {
      const match = msg.match(/^(\S+) is not defined/);
      if (match) {
        return `ReferenceError: "${match[1]}" is not defined. Did you forget to declare it with \`let\`/\`const\`, forget quotes around a string, or misspell its name?`;
      }
      if (msg.includes('before initialization')) {
        return 'ReferenceError: You tried to use a `let` or `const` variable before the line where it was declared.';
      }
      return `ReferenceError: ${msg}`;
    }
    if (name === 'TypeError') {
      if (msg.includes('Assignment to constant variable')) {
        return 'TypeError: You tried to change the value of a `const` variable. Use `let` if the value needs to change later!';
      }
      if (msg.includes('is not a function')) {
        return `TypeError: ${msg}. Check that the function name is spelled right and you used \`()\` only on functions.`;
      }
      return `TypeError: ${msg}`;
    }
    return `${name}: ${msg}`;
  }

  /**
   * Executes beginner JavaScript safely in an isolated Function scope.
   * @param {string} code
   * @param {{ testCases?: Array<object> }} [options]
   */
  function runCode(code, options) {
    const opts = options || {};
    const logs = [];
    let ticks = 0;

    function __tick() {
      ticks += 1;
      if (ticks > MAX_LOOP_TICKS) {
        throw new Error('Infinite loop detected');
      }
      return true;
    }

    const fakeConsole = {
      log: function () {
        const line = Array.prototype.slice.call(arguments).map(formatValue).join(' ');
        logs.push(line);
      },
      error: function () {
        const line = Array.prototype.slice.call(arguments).map(formatValue).join(' ');
        logs.push('[Error] ' + line);
      },
      warn: function () {
        const line = Array.prototype.slice.call(arguments).map(formatValue).join(' ');
        logs.push('[Warn] ' + line);
      },
    };

    const guardedCode = instrumentLoopGuard(code);
    const exprCases = Array.isArray(opts.testCases)
      ? opts.testCases.filter((tc) => tc.type === 'expr')
      : [];

    let fnBody = guardedCode + '\n';
    if (exprCases.length > 0) {
      fnBody += 'return [\n';
      fnBody += exprCases
        .map(
          (tc) =>
            `  (function(){ try { return { ok: true, value: (${tc.expr}) }; } catch (e) { return { ok: false, error: e.message }; } })()`
        )
        .join(',\n');
      fnBody += '\n];';
    }

    let compiled;
    try {
      compiled = new Function('console', '__tick', fnBody);
    } catch (syntaxErr) {
      return {
        ok: false,
        logs,
        output: logs.join('\n'),
        error: syntaxErr.name + ': ' + syntaxErr.message,
        friendlyError: explainError(syntaxErr),
        testResults: [],
      };
    }

    let exprOutputs = [];
    try {
      const result = compiled(fakeConsole, __tick);
      if (Array.isArray(result)) {
        exprOutputs = result;
      }
    } catch (runtimeErr) {
      return {
        ok: false,
        logs,
        output: logs.join('\n'),
        error: runtimeErr.name + ': ' + runtimeErr.message,
        friendlyError: explainError(runtimeErr),
        testResults: [],
      };
    }

    const testResults = [];
    let exprIdx = 0;
    const allCases = Array.isArray(opts.testCases) ? opts.testCases : [];

    for (const tc of allCases) {
      if (tc.type === 'logs') {
        const actualOutput = logs.join('\n').trim();
        const expectedOutput = Array.isArray(tc.expected)
          ? tc.expected.join('\n').trim()
          : String(tc.expected).trim();
        const passed = actualOutput === expectedOutput;
        testResults.push({
          description: tc.description || 'Console output matches expected',
          passed,
          expected: expectedOutput || '(no output)',
          actual: actualOutput || '(no output)',
        });
      } else if (tc.type === 'logsIncludes') {
        const actualOutput = logs.join('\n').trim();
        const expectedText = String(tc.expected).trim();
        const passed = actualOutput.includes(expectedText);
        testResults.push({
          description: tc.description || `Output contains "${expectedText}"`,
          passed,
          expected: `Contains "${expectedText}"`,
          actual: actualOutput || '(no output)',
        });
      } else if (tc.type === 'logsCount') {
        const passed = logs.length === tc.expected;
        testResults.push({
          description: tc.description || `Prints ${tc.expected} line(s)`,
          passed,
          expected: `${tc.expected} line(s)`,
          actual: `${logs.length} line(s)`,
        });
      } else if (tc.type === 'expr') {
        const res = exprOutputs[exprIdx++];
        if (!res || !res.ok) {
          testResults.push({
            description: tc.description || tc.expr,
            passed: false,
            expected: formatValue(tc.expected),
            actual: res && res.error ? 'Error: ' + res.error : 'Not evaluated',
          });
        } else {
          const passed = deepEqual(res.value, tc.expected);
          testResults.push({
            description: tc.description || tc.expr,
            passed,
            expected: formatValue(tc.expected),
            actual: formatValue(res.value),
          });
        }
      } else if (tc.type === 'pattern') {
        const regex = tc.regex instanceof RegExp ? tc.regex : new RegExp(tc.regex);
        const passed = regex.test(code);
        testResults.push({
          description: tc.description || 'Required JavaScript pattern used',
          passed,
          expected: tc.expectedHint || 'Matches requirement',
          actual: passed ? 'Found' : 'Missing in code',
        });
      }
    }

    const allPassed = testResults.length === 0 || testResults.every((item) => item.passed);

    return {
      ok: allPassed,
      logs,
      output: logs.join('\n'),
      error: null,
      friendlyError: null,
      testResults,
    };
  }

  return {
    MAX_LOOP_TICKS,
    formatValue,
    deepEqual,
    instrumentLoopGuard,
    explainError,
    runCode,
  };
});
