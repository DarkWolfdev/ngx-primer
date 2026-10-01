// @ts-check
// Choosing and recognizing the Storybook build the Reference Comparison runs against.

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { defaultBaseline, MARKER, readMarker, storybookDir } from '../storybook.mjs';

describe('Reference Storybook', () => {
  /** @type {string} */
  let root;

  /**
   * @param {string} entry
   * @param {string} component
   * @param {string} portBaseline
   */
  const manifest = (entry, component, portBaseline) => {
    const dir = join(root, 'projects', 'ngx-primer', entry);
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'port.json'),
      JSON.stringify({
        component,
        status: 'experimental',
        portBaseline,
        cssModules: [],
        metadata: [],
      }),
    );
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'reference-storybook-'));
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('builds the Port Baseline most Components share', () => {
    manifest('button', 'Button', '38.40.0');
    manifest('banner', 'Banner', '38.40.0');
    manifest('spinner', 'Spinner', '38.41.0');
    assert.equal(defaultBaseline(root), '38.40.0');
  });

  it('prefers the newer Port Baseline on a tie', () => {
    manifest('button', 'Button', '38.9.0');
    manifest('banner', 'Banner', '38.10.0');
    assert.equal(defaultBaseline(root), '38.10.0');
  });

  it('fails without a Port Manifest', () => {
    assert.throws(() => defaultBaseline(root), /Port Manifest is empty/);
  });

  it('treats a cache folder without the marker as not built', () => {
    const dir = storybookDir(root, '38.40.0');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'iframe.html'), '');
    assert.equal(readMarker(dir), undefined);
    writeFileSync(
      join(dir, MARKER),
      JSON.stringify({ package: '@primer/react', version: '38.40.0' }),
    );
    assert.equal(readMarker(dir)?.version, '38.40.0');
  });
});
