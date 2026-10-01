// @ts-check
// Parses the header comments of ported CSS files.
//
// Every ported CSS Module starts with a header comment like this (CONTRIBUTING.md,
// "Styling and theming"); a file that merges several modules has one header per module:
//
//   /*
//    * Port Baseline: @primer/react@38.40.0
//    * Source: packages/react/src/Button/ButtonBase.module.css
//    * https://github.com/primer/react/blob/%40primer/react%4038.40.0/packages/react/src/Button/ButtonBase.module.css
//    * ...
//    */

/**
 * @typedef {object} PortHeader
 * @property {number} line 1-based line of the comment's first line.
 * @property {string | undefined} portBaseline Version after `Port Baseline: @primer/react@`.
 * @property {string | undefined} source CSS Module path below `packages/react/src/`.
 * @property {string | undefined} url The GitHub URL line, if any.
 */

const COMMENT = /\/\*[\s\S]*?\*\//g;
const BASELINE = /^[\s*]*Port Baseline:\s*@primer\/react@(\S+)\s*$/m;
const SOURCE = /^[\s*]*Source:\s*packages\/react\/src\/(\S+)\s*$/m;
const URL_LINE = /^[\s*]*(https:\/\/github\.com\/primer\/react\/\S+)\s*$/m;

/**
 * Returns every Port header (a comment containing `Port Baseline:`) in a CSS file.
 *
 * @param {string} css
 * @returns {PortHeader[]}
 */
export function parsePortHeaders(css) {
  /** @type {PortHeader[]} */
  const headers = [];
  for (const match of css.matchAll(COMMENT)) {
    const comment = match[0];
    if (!comment.includes('Port Baseline:')) continue;
    headers.push({
      line: css.slice(0, match.index).split('\n').length,
      portBaseline: BASELINE.exec(comment)?.[1],
      source: SOURCE.exec(comment)?.[1],
      url: URL_LINE.exec(comment)?.[1],
    });
  }
  return headers;
}

/**
 * The GitHub URL a header must name for a CSS Module at a version.
 *
 * @param {string} version
 * @param {string} source CSS Module path below `packages/react/src/`.
 */
export function sourceUrl(version, source) {
  return `https://github.com/primer/react/blob/%40primer/react%40${version}/packages/react/src/${source}`;
}
