// @ts-check
// Generates the Octicon constants from `@primer/octicons` (`build/data.json`):
//
// - `projects/ngx-primer/octicons/icons.generated.ts`: one typed constant per Octicon
//   (`CheckIcon`, `XCircleFillIcon`, … named as in @primer/octicons-react) with its name and
//   every natural height (width and path data). `ngx-primer/octicons` re-exports them. They are
//   plain object literals, so an app's bundle keeps only the constants it imports.
// - `projects/docs/src/app/component-docs/octicons/octicon-catalog.generated.ts`: every
//   constant with its keywords, for the docs' searchable overview (loaded lazily there).
//
// Both files are git-ignored. `@primer/octicons` is a devDependency of the workspace only: the
// published package contains the generated constants, so apps never install it.
//
// Runs on `npm ci`/`npm install` (`prepare`) and before every build, test, typecheck, and docs
// run (`npm run octicons`). Writes a file only when its content changed, so builds stay cached.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * @typedef {object} OcticonPath
 * @property {string} d
 * @property {'evenodd' | 'nonzero'} [fillRule]
 * @property {'evenodd' | 'nonzero'} [clipRule]
 * @property {string} [fill]
 */

/**
 * @typedef {object} OcticonHeight
 * @property {number} height Natural height.
 * @property {number} width Natural width at that height.
 * @property {OcticonPath[]} paths
 */

/**
 * @typedef {object} Octicon
 * @property {string} name Kebab-case name, e.g. `x-circle-fill`.
 * @property {string} constant Name of the generated constant, e.g. `XCircleFillIcon`.
 * @property {string[]} keywords
 * @property {OcticonHeight[]} heights Ascending.
 */

const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const PATH_ATTRIBUTES = ['d', 'fillRule', 'clipRule', 'fill'];
const RULES = new Set(['evenodd', 'nonzero']);

/**
 * `x-circle-fill` -> `XCircleFillIcon`, as in @primer/octicons-react.
 *
 * @param {string} name
 */
export function constantName(name) {
  return `${name.replace(/(?:^|-)([a-z0-9])/g, (_, /** @type {string} */ c) => c.toUpperCase())}Icon`;
}

/**
 * Reads and validates `build/data.json`. Throws on anything the generator does not know, so a
 * new `@primer/octicons` release cannot silently produce broken icons.
 *
 * @param {Record<string, any>} data
 * @returns {Octicon[]}
 */
export function readIcons(data) {
  /** @type {Octicon[]} */
  const icons = [];
  for (const key of Object.keys(data).sort()) {
    const entry = data[key];
    const name = entry?.name;
    if (name !== key || !NAME.test(name)) {
      throw new Error(`Octicons: "${key}": not a valid Octicon name (expected ${NAME}).`);
    }
    const heights = Object.keys(entry.heights ?? {})
      .map(Number)
      .sort((a, b) => a - b)
      .map((height) => readHeight(name, height, entry.heights[height]));
    if (heights.length === 0) throw new Error(`Octicons: ${name}: no heights.`);
    const keywords = Array.isArray(entry.keywords) ? entry.keywords.map(String) : [];
    icons.push({ name, constant: constantName(name), keywords, heights });
  }
  const constants = new Set(icons.map((icon) => icon.constant));
  if (constants.size !== icons.length) throw new Error('Octicons: two names map to one constant.');
  return icons;
}

/**
 * @param {string} name
 * @param {number} height
 * @param {any} data
 * @returns {OcticonHeight}
 */
function readHeight(name, height, data) {
  const where = `Octicons: ${name} (${height})`;
  const width = Number(data?.width);
  if (!Number.isInteger(height) || height <= 0 || !(width > 0)) {
    throw new Error(`${where}: invalid height or width.`);
  }
  const ast = data.ast;
  if (ast?.name !== 'svg' || !Array.isArray(ast.children)) {
    throw new Error(`${where}: expected an <svg> AST.`);
  }
  if (ast.attributes?.viewBox !== `0 0 ${width} ${height}`) {
    throw new Error(
      `${where}: viewBox "${ast.attributes?.viewBox}" does not match ${width}x${height}.`,
    );
  }
  const paths = ast.children.map((/** @type {any} */ child) => {
    if (child.name !== 'path') throw new Error(`${where}: unsupported element <${child.name}>.`);
    if (child.children?.length) throw new Error(`${where}: <path> with children.`);
    const attributes = child.attributes ?? {};
    for (const attribute of Object.keys(attributes)) {
      if (!PATH_ATTRIBUTES.includes(attribute)) {
        throw new Error(`${where}: unsupported attribute "${attribute}".`);
      }
    }
    if (typeof attributes.d !== 'string' || attributes.d === '') {
      throw new Error(`${where}: <path> without d.`);
    }
    for (const rule of ['fillRule', 'clipRule']) {
      if (attributes[rule] !== undefined && !RULES.has(attributes[rule])) {
        throw new Error(`${where}: unsupported ${rule} "${attributes[rule]}".`);
      }
    }
    /** @type {OcticonPath} */
    const path = { d: attributes.d };
    if (attributes.fillRule) path.fillRule = attributes.fillRule;
    if (attributes.clipRule) path.clipRule = attributes.clipRule;
    if (attributes.fill) path.fill = String(attributes.fill);
    return path;
  });
  if (paths.length === 0) throw new Error(`${where}: no paths.`);
  return { height, width, paths };
}

/**
 * @param {OcticonPath} path
 */
function pathSource(path) {
  return `{ ${Object.entries(path)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join(', ')} }`;
}

/**
 * The object literal of one Octicon, its lines after the first indented by `indent`.
 *
 * @param {Octicon} icon
 * @param {string} indent
 */
function iconSource(icon, indent) {
  return [
    '{',
    `  name: ${JSON.stringify(icon.name)},`,
    '  heights: {',
    ...icon.heights.map(
      ({ height, width, paths }) =>
        `    ${height}: { width: ${width}, paths: [${paths.map(pathSource).join(', ')}] },`,
    ),
    '  },',
    '}',
  ].join(`\n${indent}`);
}

/**
 * Source of `icons.generated.ts`.
 *
 * @param {Octicon[]} icons
 * @param {string} version `@primer/octicons` version the data comes from.
 */
export function buildIconsModule(icons, version) {
  const constants = icons.map((icon) =>
    [
      // `@ignore`: the docs API table leaves the constants out; the Octicon page lists them
      // in its own searchable overview.
      `/** The \`${icon.name}\` Octicon. Natural heights: ${icon.heights.map((h) => h.height).join(', ')}.`,
      ' * @ignore */',
      `export const ${icon.constant}: PrOcticonData = ${iconSource(icon, '')};`,
    ].join('\n'),
  );
  return [
    `// Generated by scripts/octicons/generate.mjs from @primer/octicons ${version}. Do not edit.`,
    '// Octicons: Copyright (c) GitHub, Inc. MIT License, see THIRD_PARTY_LICENSES.',
    '',
    "import type { PrOcticonData } from './octicon';",
    '',
    constants.join('\n\n'),
    '',
  ].join('\n');
}

/**
 * Source of the docs' `octicon-catalog.generated.ts`: every Octicon with its constant name and
 * keywords. It carries its own copy of the data instead of importing the library's constants:
 * bundlers split code by file, so importing all constants here would put the whole
 * `icons.generated.ts` into the chunk this lazy overview shares with the docs' eager examples.
 *
 * @param {Octicon[]} icons
 * @param {string} version
 */
export function buildCatalogModule(icons, version) {
  return [
    `// Generated by scripts/octicons/generate.mjs from @primer/octicons ${version}. Do not edit.`,
    '// All Octicons: only the lazily loaded overview on the Octicon page may import this file.',
    '',
    "import type { PrOcticonData } from 'ngx-primer/octicons';",
    '',
    'export interface OcticonCatalogEntry {',
    '  readonly icon: PrOcticonData;',
    '  /** Name of the constant to import from `ngx-primer/octicons`. */',
    '  readonly constant: string;',
    '  readonly keywords: readonly string[];',
    '}',
    '',
    `export const OCTICONS_VERSION = '${version}';`,
    '',
    'export const OCTICON_CATALOG: readonly OcticonCatalogEntry[] = [',
    ...icons.map((icon) =>
      [
        '  {',
        `    constant: ${JSON.stringify(icon.constant)},`,
        `    keywords: ${JSON.stringify(icon.keywords)},`,
        `    icon: ${iconSource(icon, '    ')},`,
        '  },',
      ].join('\n'),
    ),
    '];',
    '',
  ].join('\n');
}

/**
 * @param {string} file
 * @param {string} content
 */
function writeIfChanged(file, content) {
  if (existsSync(file) && readFileSync(file, 'utf8') === content) return false;
  writeFileSync(file, content);
  return true;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), '../../..');
  const require = createRequire(join(root, 'package.json'));
  try {
    const version = require('@primer/octicons/package.json').version;
    const icons = readIcons(require('@primer/octicons/build/data.json'));
    const outputs = [
      [
        join(root, 'projects/ngx-primer/octicons/icons.generated.ts'),
        buildIconsModule(icons, version),
      ],
      [
        join(root, 'projects/docs/src/app/component-docs/octicons/octicon-catalog.generated.ts'),
        buildCatalogModule(icons, version),
      ],
    ];
    const written = outputs.filter(([file, content]) => writeIfChanged(file, content)).length;
    console.log(
      `octicons: ${icons.length} Octicons from @primer/octicons ${version}` +
        (written ? ` (${written} file(s) written)` : ' (up to date)'),
    );
  } catch (error) {
    console.error(/** @type {Error} */ (error).message);
    process.exitCode = 1;
  }
}
