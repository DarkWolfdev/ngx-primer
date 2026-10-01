// @ts-check
// Seam 3: templates that must not compile fail exactly where their fixtures say, and the
// matching of errors to `@expect-error` markers reports both directions of a mismatch.

import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  checkFixtures,
  formatFailures,
  matchErrors,
  parseExpectations,
} from '../compile-checks.mjs';

const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const TSCONFIG = fileURLToPath(new URL('../fixtures/tsconfig.json', import.meta.url));

describe('parseExpectations', () => {
  it('expects each marker on the next line that is not a marker', () => {
    const text = [
      '<!-- @expect-error NG8008 Required input -->',
      '<!-- @expect-error TS2322 -->',
      '<button prIconButton></button>',
      '// @expect-error TS2345 not assignable',
      'call(1);',
    ].join('\n');

    assert.deepEqual(parseExpectations('a.ts', text), [
      { file: 'a.ts', line: 3, markerLine: 1, code: 'NG8008', message: 'Required input' },
      { file: 'a.ts', line: 3, markerLine: 2, code: 'TS2322', message: '' },
      { file: 'a.ts', line: 5, markerLine: 4, code: 'TS2345', message: 'not assignable' },
    ]);
  });
});

describe('matchErrors', () => {
  const error = { file: 'a.ts', line: 3, code: 'NG8008', message: "Required input 'icon'" };

  it('pairs an error with the marker for its line, code, and message', () => {
    const expectation = { file: 'a.ts', line: 3, markerLine: 2, code: 'NG8008', message: "'icon'" };

    assert.deepEqual(matchErrors([expectation], [error]), { unexpected: [], unmet: [] });
  });

  it('reports an error without a marker and a marker without an error', () => {
    const wrongLine = { file: 'a.ts', line: 4, markerLine: 3, code: 'NG8008', message: '' };
    const wrongMessage = { file: 'a.ts', line: 3, markerLine: 2, code: 'NG8008', message: 'label' };

    const result = matchErrors([wrongLine, wrongMessage], [error]);

    assert.deepEqual(result, { unexpected: [error], unmet: [wrongLine, wrongMessage] });
    assert.match(formatFailures(result), /a\.ts:3 unexpected NG8008/);
    assert.match(formatFailures(result), /a\.ts:3 expected NG8008 on line 4, but it compiled/);
  });

  it('needs one error per marker', () => {
    const marker = { file: 'a.ts', line: 3, markerLine: 2, code: 'NG8008', message: '' };

    assert.deepEqual(matchErrors([marker, marker], [error]).unmet, [marker]);
  });
});

describe('fixtures', () => {
  it('fail to compile exactly where their markers say, and nowhere else', () => {
    const result = checkFixtures(TSCONFIG, ROOT);

    assert.ok(result.files.length > 0, 'no fixtures compiled');
    assert.ok(result.expectations.length > 0, 'no @expect-error markers found');
    assert.equal(formatFailures(result), '');
  });
});
