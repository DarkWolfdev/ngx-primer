// @ts-check
// Seam 3: the Octicon generator turns `@primer/octicons`' `build/data.json` into one typed
// constant per Octicon (library) and a searchable catalog (docs), and refuses data it does not
// understand instead of generating something half right.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildCatalogModule, buildIconsModule, constantName, readIcons } from '../generate.mjs';

/** A trimmed-down `build/data.json` in the format of @primer/octicons 19. */
const DATA = {
  'x-circle-fill': {
    name: 'x-circle-fill',
    keywords: ['error', 'close'],
    heights: {
      24: {
        width: 24,
        path: '<path d="M2 2Z"></path>',
        ast: svg(24, 24, [{ d: 'M2 2Z' }]),
      },
      12: {
        width: 12,
        path: '<path d="M1 1Z"></path>',
        ast: svg(12, 12, [{ d: 'M1 1Z' }]),
      },
      16: {
        width: 16,
        path: '<path d="M1 2Z"></path>',
        ast: svg(16, 16, [{ d: 'M1 2Z' }]),
      },
    },
  },
  'logo-github': {
    name: 'logo-github',
    keywords: [],
    heights: {
      16: {
        width: 49,
        path: '<path fill-rule="evenodd" d="M3 3Z"></path><path d="M4 4Z"></path>',
        ast: svg(49, 16, [{ d: 'M3 3Z', fillRule: 'evenodd' }, { d: 'M4 4Z' }]),
      },
    },
  },
};

/**
 * @param {number} width
 * @param {number} height
 * @param {Record<string, string>[]} paths
 */
function svg(width, height, paths) {
  return {
    name: 'svg',
    attributes: {
      xmlns: 'http://www.w3.org/2000/svg',
      width: String(width),
      height: String(height),
      viewBox: `0 0 ${width} ${height}`,
    },
    children: paths.map((attributes) => ({ name: 'path', attributes, children: [] })),
  };
}

/** @param {unknown} value */
const clone = (value) => JSON.parse(JSON.stringify(value));

describe('constantName', () => {
  it('names constants like @primer/octicons-react', () => {
    assert.equal(constantName('check'), 'CheckIcon');
    assert.equal(constantName('x-circle-fill'), 'XCircleFillIcon');
    assert.equal(constantName('mark-github'), 'MarkGithubIcon');
    assert.equal(constantName('number'), 'NumberIcon');
    assert.equal(constantName('feed-issue-reopen'), 'FeedIssueReopenIcon');
  });
});

describe('readIcons', () => {
  it('sorts Octicons by name and natural heights ascending', () => {
    const icons = readIcons(DATA);

    assert.deepEqual(
      icons.map((icon) => icon.name),
      ['logo-github', 'x-circle-fill'],
    );
    assert.deepEqual(
      icons[1].heights.map((height) => height.height),
      [12, 16, 24],
    );
  });

  it('keeps the natural width, every path, and its fill rule', () => {
    const [logo] = readIcons(DATA);

    assert.deepEqual(logo.heights, [
      { height: 16, width: 49, paths: [{ d: 'M3 3Z', fillRule: 'evenodd' }, { d: 'M4 4Z' }] },
    ]);
    assert.equal(logo.constant, 'LogoGithubIcon');
  });

  it('rejects elements other than <path>', () => {
    const data = clone(DATA);
    data['logo-github'].heights[16].ast.children[0].name = 'circle';

    assert.throws(() => readIcons(data), /logo-github \(16\): unsupported element <circle>/);
  });

  it('rejects path attributes it does not know', () => {
    const data = clone(DATA);
    data['logo-github'].heights[16].ast.children[0].attributes.transform = 'scale(2)';

    assert.throws(() => readIcons(data), /logo-github \(16\): unsupported attribute "transform"/);
  });

  it('rejects names that do not make a valid constant', () => {
    const data = clone(DATA);
    data['1password'] = { ...data['logo-github'], name: '1password' };

    assert.throws(() => readIcons(data), /"1password": not a valid Octicon name/);
  });

  it('rejects an Octicon without heights', () => {
    const data = clone(DATA);
    data['logo-github'].heights = {};

    assert.throws(() => readIcons(data), /logo-github: no heights/);
  });
});

describe('buildIconsModule', () => {
  const source = buildIconsModule(readIcons(DATA), '19.38.0');

  it('exports one typed constant per Octicon with its name and every natural height', () => {
    assert.match(source, /^import type \{ PrOcticonData \} from '\.\/octicon';$/m);
    assert.match(
      source,
      /export const XCircleFillIcon: PrOcticonData = \{\n {2}name: "x-circle-fill",\n {2}heights: \{\n {4}12: \{ width: 12, paths: \[\{ d: "M1 1Z" \}\] \},\n {4}16: \{ width: 16, paths: \[\{ d: "M1 2Z" \}\] \},\n {4}24: \{ width: 24, paths: \[\{ d: "M2 2Z" \}\] \},\n {2}\},\n\};/,
    );
    assert.match(
      source,
      /16: \{ width: 49, paths: \[\{ d: "M3 3Z", fillRule: "evenodd" \}, \{ d: "M4 4Z" \}\] \}/,
    );
  });

  it('names the source version and keeps the constants out of the generated API table', () => {
    assert.match(source, /@primer\/octicons 19\.38\.0/);
    assert.match(
      source,
      /\/\*\* The `logo-github` Octicon\. Natural heights: 16\.\n \* @ignore \*\//,
    );
  });
});

describe('buildCatalogModule', () => {
  const source = buildCatalogModule(readIcons(DATA), '19.38.0');

  it('lists every Octicon with its constant name and keywords for the docs overview', () => {
    assert.match(source, /export const OCTICONS_VERSION = '19\.38\.0';/);
    assert.match(
      source,
      /\{\n {4}constant: "XCircleFillIcon",\n {4}keywords: \["error","close"\],\n {4}icon: \{\n {6}name: "x-circle-fill",\n {6}heights: \{\n {8}12: \{ width: 12, paths: \[\{ d: "M1 1Z" \}\] \},/,
    );
  });

  it("carries its own copy of the data instead of importing the library's constants", () => {
    assert.doesNotMatch(source, /^import \{/m);
    assert.match(source, /^import type \{ PrOcticonData \} from 'ngx-primer\/octicons';$/m);
  });
});
