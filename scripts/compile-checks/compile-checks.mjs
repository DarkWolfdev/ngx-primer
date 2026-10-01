// @ts-check
// Compile checks: templates that must NOT compile. `@ts-expect-error` does not work in Angular
// templates, so this script compiles the fixtures in `fixtures/` with the Angular compiler
// (the same template type-checking an app's `ng build` runs, `strictTemplates` on) and compares
// the errors with markers written in the fixtures:
//
//   <!-- @expect-error NG8008 Required input 'icon' -->      (in a template)
//   // @expect-error TS2322                                  (in TypeScript)
//
// A marker expects one error with that code on the next line that is not a marker; the text
// after the code, if any, must be part of the error message. Several markers in a row expect
// several errors on the same line. Every error without a marker and every marker without an
// error is a failure, so the fixtures also prove that the valid usages next to them compile.
//
// Usage: node scripts/compile-checks/compile-checks.mjs (or `npm run test:compile-checks`)

import * as compilerCli from '@angular/compiler-cli';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// The package's type declarations use extensionless relative imports, which `nodenext`
// resolution cannot follow, so the two functions used here are typed by hand.
/**
 * @typedef {import('typescript').Diagnostic} Diagnostic
 * @typedef {{
 *   rootNames: string[],
 *   options: import('typescript').CompilerOptions,
 *   emitFlags: number,
 *   errors: Diagnostic[],
 * }} ParsedConfiguration
 * @typedef {{
 *   diagnostics: readonly Diagnostic[],
 *   program?: { getTsProgram(): import('typescript').Program },
 * }} CompilationResult
 */
const { readConfiguration, performCompilation } =
  /** @type {{
   *   readConfiguration(project: string): ParsedConfiguration,
   *   performCompilation(input: { rootNames: string[], options: import('typescript').CompilerOptions, emitFlags: number }): CompilationResult,
   * }} */ (/** @type {unknown} */ (compilerCli));

/**
 * @typedef {{ file: string, line: number, code: string, message: string }} CompileError
 * @typedef {{ file: string, line: number, markerLine: number, code: string, message: string }} Expectation
 */

const MARKER = /@expect-error\s+((?:NG|TS)\d+)\b(.*)$/;

/**
 * Reads the `@expect-error` markers of one fixture.
 *
 * @param {string} file
 * @param {string} text
 * @returns {Expectation[]}
 */
export function parseExpectations(file, text) {
  const lines = text.split(/\r?\n/);
  /** @type {Expectation[]} */
  const expectations = [];
  /** @type {Expectation[]} */
  let pending = [];
  lines.forEach((content, index) => {
    const line = index + 1;
    const marker = MARKER.exec(content);
    if (marker) {
      const message = marker[2].replace(/-->.*$/, '').trim();
      pending.push({ file, line: 0, markerLine: line, code: marker[1], message });
      return;
    }
    for (const expectation of pending) expectations.push({ ...expectation, line });
    pending = [];
  });
  for (const expectation of pending) expectations.push({ ...expectation, line: -1 });
  return expectations;
}

/**
 * Pairs every expectation with one error on its line.
 *
 * @param {Expectation[]} expectations
 * @param {CompileError[]} errors
 * @returns {{ unexpected: CompileError[], unmet: Expectation[] }}
 */
export function matchErrors(expectations, errors) {
  const remaining = [...errors];
  /** @type {Expectation[]} */
  const unmet = [];
  for (const expectation of expectations) {
    const index = remaining.findIndex(
      (error) =>
        error.file === expectation.file &&
        error.line === expectation.line &&
        error.code === expectation.code &&
        error.message.includes(expectation.message),
    );
    if (index === -1) unmet.push(expectation);
    else remaining.splice(index, 1);
  }
  return { unexpected: remaining, unmet };
}

/**
 * Compiles the project with the Angular compiler (no emit) and returns its errors with file
 * (relative to `root`), 1-based line, code (`NG8008`, `TS2322`), and flattened message.
 *
 * @param {string} tsconfig
 * @param {string} root
 * @returns {{ errors: CompileError[], files: { file: string, text: string }[] }}
 */
export function compile(tsconfig, root) {
  const config = readConfiguration(tsconfig);
  if (config.errors.length) {
    throw new Error(config.errors.map((d) => flatten(d.messageText)).join('\n'));
  }
  const result = performCompilation({
    rootNames: config.rootNames,
    options: { ...config.options, noEmit: true },
    emitFlags: config.emitFlags,
  });
  const fixtureNames = new Set(config.rootNames.map((name) => resolve(name)));
  const program = result.program?.getTsProgram();
  const files = (program?.getSourceFiles() ?? [])
    .filter((sf) => fixtureNames.has(resolve(sf.fileName)))
    .map((sf) => ({ file: relative(root, sf.fileName).replaceAll('\\', '/'), text: sf.text }));
  const errors = result.diagnostics
    .filter((d) => d.category === 1)
    .map((d) => {
      const file = d.file ? relative(root, d.file.fileName).replaceAll('\\', '/') : '<global>';
      const line =
        d.file && d.start !== undefined
          ? d.file.getLineAndCharacterOfPosition(d.start).line + 1
          : 0;
      return { file, line, code: codeName(d.code), message: flatten(d.messageText) };
    });
  return { errors, files };
}

/**
 * Compiles the fixtures and matches their errors against their markers.
 *
 * @param {string} tsconfig
 * @param {string} root
 */
export function checkFixtures(tsconfig, root) {
  const { errors, files } = compile(tsconfig, root);
  const expectations = files.flatMap(({ file, text }) => parseExpectations(file, text));
  return { files, expectations, ...matchErrors(expectations, errors) };
}

/** @param {number} code */
function codeName(code) {
  // The Angular compiler reports its codes negated with a `-99` prefix: NG8008 is -998008.
  const text = String(code);
  return text.startsWith('-99') ? `NG${text.slice(3)}` : `TS${code}`;
}

/**
 * @param {string | import('typescript').DiagnosticMessageChain} message
 * @returns {string}
 */
function flatten(message) {
  if (typeof message === 'string') return message;
  return [message.messageText, ...(message.next ?? []).map(flatten)].join(' ');
}

/** @param {{ unexpected: CompileError[], unmet: Expectation[] }} result */
export function formatFailures({ unexpected, unmet }) {
  return [
    ...unexpected.map((e) => `${e.file}:${e.line} unexpected ${e.code}: ${e.message}`),
    ...unmet.map(
      (e) =>
        `${e.file}:${e.markerLine} expected ${e.code}${e.message ? ` "${e.message}"` : ''} on line ${e.line}, but it compiled`,
    ),
  ].join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
  const result = checkFixtures(
    fileURLToPath(new URL('./fixtures/tsconfig.json', import.meta.url)),
    root,
  );
  if (result.unexpected.length || result.unmet.length) {
    console.error(formatFailures(result));
    process.exit(1);
  }
  console.log(
    `${result.expectations.length} expected errors in ${result.files.length} fixtures, nothing else.`,
  );
}
