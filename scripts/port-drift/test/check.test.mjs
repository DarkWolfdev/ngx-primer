// @ts-check
// The lint check that keeps the Port Manifest and the ported CSS headers in sync.

import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { checkPortManifest } from '../check.mjs';
import { WORKSPACE } from './helpers.mjs';

describe('Port Manifest check', () => {
  /** @type {string} */
  let root;
  const button = 'projects/ngx-primer/button';

  /**
   * @param {string} file
   * @param {(text: string) => string} change
   */
  const edit = (file, change) => {
    const path = join(root, file);
    writeFileSync(path, change(readFileSync(path, 'utf8')));
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'port-manifest-'));
    cpSync(WORKSPACE, root, { recursive: true });
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('accepts headers and manifest entries that agree', () => {
    assert.deepEqual(checkPortManifest(root), []);
  });

  it('rejects a header whose Port Baseline differs from the manifest', () => {
    edit(`${button}/button.css`, (css) =>
      css.replaceAll('1.0.0', '1.1.0').replaceAll('%401.0.0', '%401.1.0'),
    );
    assert.deepEqual(checkPortManifest(root), [
      `${button}/button.css:1: header says Port Baseline 1.1.0, but ${button}/port.json (Button) says 1.0.0`,
    ]);
  });

  it('rejects a manifest Port Baseline that the header does not name', () => {
    edit(`${button}/port.json`, (json) => json.replace('"1.0.0"', '"1.1.0"'));
    assert.match(
      checkPortManifest(root).join('\n'),
      /header says Port Baseline 1\.0\.0, but .* says 1\.1\.0/,
    );
  });

  it('rejects a header whose URL names another version or path', () => {
    edit(`${button}/button.css`, (css) => css.replace('react%401.0.0/', 'react%400.9.0/'));
    assert.deepEqual(checkPortManifest(root), [
      `${button}/button.css:1: header URL must be https://github.com/primer/react/blob/%40primer/react%401.0.0/packages/react/src/Button/ButtonBase.module.css`,
    ]);
  });

  it('rejects a ported file whose header is not in the manifest', () => {
    edit(
      `${button}/button.css`,
      (css) => `${css}\n${css.replaceAll('Button/ButtonBase', 'Button/Extra')}`,
    );
    assert.match(
      checkPortManifest(root).join('\n'),
      /button\.css:\d+: Button\/Extra\.module\.css is not listed in any port\.json/,
    );
  });

  it('rejects a manifest CSS Module without a header in its ported file', () => {
    edit(`${button}/button.css`, (css) => css.replace(/\/\*[\s\S]*?\*\//, ''));
    assert.deepEqual(checkPortManifest(root), [
      `${button}/port.json: ${button}/button.css has no header for Source: packages/react/src/Button/ButtonBase.module.css`,
    ]);
  });

  it('rejects a manifest whose ported file does not exist', () => {
    edit(`${button}/port.json`, (json) => json.replace('"button.css"', '"missing.css"'));
    assert.match(
      checkPortManifest(root).join('\n'),
      /ported file projects\/ngx-primer\/button\/missing\.css .* does not exist/,
    );
  });

  it('rejects invalid manifest entries', () => {
    writeFileSync(
      join(root, `${button}/port.json`),
      JSON.stringify({
        component: 'button',
        portBaseline: 'v1',
        cssModules: [{ source: 'x.css' }],
        tags: [],
      }),
    );
    const problems = checkPortManifest(root).join('\n');
    assert.match(problems, /unknown key "tags"/);
    assert.match(problems, /"component" must be the Component name in PascalCase/);
    assert.match(problems, /"portBaseline" must be a @primer\/react version/);
    assert.match(problems, /"cssModules\[0\]"\.source must be a CSS Module path/);
    assert.match(problems, /"metadata" must be an array/);
  });

  it('rejects a missing or unknown Status, a missing Primer status, and a non-primer.style reference', () => {
    edit(`${button}/port.json`, (json) => {
      const { status: _status, primerStatus: _primerStatus, ...rest } = JSON.parse(json);
      return JSON.stringify({ ...rest, reference: 'https://example.com/button' });
    });
    edit('projects/ngx-primer/spinner/port.json', (json) =>
      JSON.stringify({ ...JSON.parse(json), status: 'beta' }),
    );
    const problems = checkPortManifest(root).join('\n');
    assert.match(problems, /button\/port\.json: "status" must be the Component's Status/);
    assert.match(problems, /spinner\/port\.json: "status" must be the Component's Status/);
    assert.match(problems, /button\/port\.json: "primerStatus" must be the "status" of the first/);
    assert.match(problems, /button\/port\.json: "reference" must be a primer\.style URL/);
  });

  it('accepts a primer.style reference and rejects a Primer status without metadata', () => {
    edit(`${button}/port.json`, (json) =>
      JSON.stringify({
        ...JSON.parse(json),
        reference: 'https://primer.style/product/components/button/',
      }),
    );
    edit('projects/ngx-primer/spinner/port.json', (json) =>
      JSON.stringify({ ...JSON.parse(json), metadata: [] }),
    );
    const problems = checkPortManifest(root);
    assert.ok(problems.every((problem) => !problem.startsWith(`${button}/`)));
    assert.ok(
      problems.includes(
        'projects/ngx-primer/spinner/port.json: "primerStatus" needs a "metadata" id to come from; remove it or add the id',
      ),
    );
  });

  it('rejects the same Component in two manifest entries', () => {
    edit('projects/ngx-primer/spinner/port.json', (json) => json.replace('"Spinner"', '"Button"'));
    assert.match(
      checkPortManifest(root).join('\n'),
      /Component "Button" is also listed in projects\/ngx-primer\/button\/port\.json/,
    );
  });
});
