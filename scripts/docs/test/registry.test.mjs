// @ts-check
// Seam 3: the docs registry combines each Component's docs file, Port Manifest entry, and
// extracted API, and refuses Component pages that lack one of them.

import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildRegistry } from '../registry.mjs';

const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url));

describe('buildRegistry', () => {
  /** @type {string} */
  let root;
  const build = () =>
    buildRegistry({
      root,
      docsDir: join(root, 'component-docs'),
      libraryDir: join(root, 'library'),
      importPrefix: 'ngx-sample',
    });
  /**
   * @param {string} file
   * @param {(json: Record<string, unknown>) => Record<string, unknown>} change
   */
  const editJson = (file, change) => {
    const path = join(root, file);
    writeFileSync(path, JSON.stringify(change(JSON.parse(readFileSync(path, 'utf8')))));
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'docs-registry-'));
    cpSync(FIXTURES, root, { recursive: true });
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('combines docs, Port Manifest entry, and API per Component page', () => {
    const { source, slugs } = build();
    assert.deepEqual(slugs, ['sample']);
    assert.match(source, /^import \{ docs as sample \} from '\.\/sample\/sample\.docs';$/m);
    assert.match(source, /slug: 'sample',\n {4}docs: sample,/);
    assert.match(source, /"status": "experimental"/);
    assert.match(source, /"reference": "https:\/\/primer\.style\/product\/components\/sample\/"/);
    assert.match(source, /"primerStatus": "alpha"/);
    assert.match(
      source,
      /"url": "https:\/\/github\.com\/primer\/react\/blob\/%40primer\/react%401\.0\.0\/packages\/react\/src\/Sample\/Sample\.module\.css"/,
    );
    assert.match(source, /"importPath": "ngx-sample\/sample"/);
    assert.match(source, /"name": "PrSample"/);
  });

  it('lists slug and title of every page in a separate index, without the content', () => {
    const { indexSource } = build();
    assert.match(
      indexSource,
      /^export const COMPONENT_PAGE_INDEX: readonly ComponentPageLink\[\] = \[$/m,
    );
    assert.match(indexSource, /^ {2}\{ slug: 'sample', title: "Sample" \},$/m);
    assert.doesNotMatch(indexSource, /\.docs'/);
  });

  it('requires a port.json with a reference next to the entry point', () => {
    editJson('library/sample/port.json', ({ reference: _reference, ...rest }) => rest);
    assert.throws(build, /library\/sample\/port\.json: "reference" .* is required/);
    rmSync(join(root, 'library/sample/port.json'));
    assert.throws(build, /library\/sample\/port\.json: missing/);
  });

  it('rejects an invalid port.json', () => {
    editJson('library/sample/port.json', (json) => ({ ...json, status: 'beta' }));
    assert.throws(build, /"status" must be the Component's Status/);
  });

  it('requires a docs file that exports docs and an entry point of the same name', () => {
    writeFileSync(join(root, 'component-docs/sample/sample.docs.ts'), 'export const other = 1;\n');
    assert.throws(build, /component-docs\/sample\/sample\.docs\.ts: must `export const docs/);
    cpSync(join(root, 'component-docs/sample'), join(root, 'component-docs/unknown'), {
      recursive: true,
    });
    assert.throws(build, /component-docs\/unknown: no entry point ngx-sample\/unknown/);
  });
});
