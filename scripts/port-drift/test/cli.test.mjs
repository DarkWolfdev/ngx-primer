// @ts-check
// Seam 3: the Port Drift CLI against two fixture packages (1.0.0 = every fixture
// Component's Port Baseline, 1.1.0 = `latest`), served by a fake registry.
//
// Changes from 1.0.0 to 1.1.0:
// - Button: a changed and a new CSS rule, a changed mixin; props added, removed, changed
//   (`block` only changes its description, which is not drift)
// - Spinner: nothing
// - Banner: a new CSS Module in its folder, a changed subcomponent prop, Primer status
// - Label: its CSS Module and metadata entry are gone

import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { REGISTRY, WORKSPACE, fakeRegistry, hashTree, runCli } from './helpers.mjs';

/**
 * @param {string} report
 * @param {string} component
 */
function section(report, component) {
  const start = report.indexOf(`\n${component} (Port Baseline`);
  assert.notEqual(start, -1, `no section for ${component}`);
  const end = report.indexOf('\n\n', start + 1);
  return report.slice(start + 1, end);
}

describe('port-drift CLI', () => {
  it('compares against the latest version by default', async () => {
    const { code, stdout, requests } = await runCli([]);
    assert.equal(code, 0);
    assert.match(stdout, /^Port Drift against @primer\/react@1\.1\.0\n/);
    assert.ok(requests.includes(`${REGISTRY}/@primer/react/latest`));
  });

  it('reports changed CSS rules with the rule they belong to', async () => {
    const button = section((await runCli([])).stdout, 'Button');
    assert.match(
      button,
      /^Button \(Port Baseline 1\.0\.0, projects\/ngx-primer\/button\/port\.json\): drift$/m,
    );
    assert.match(
      button,
      /CSS Button\/ButtonBase\.module\.css \(ported to projects\/ngx-primer\/button\/button\.css\): changed \(\+5 -1\)/,
    );
    assert.match(button, /@@ -8,10 \+8,14 @@ &:where\(\[data-size='small'\]\) \{/);
    assert.match(button, /^ +- {4}padding: 0 var\(--control-small-paddingInline-condensed\);$/m);
    assert.match(button, /^ +\+ {4}padding: 0 var\(--control-small-paddingInline-normal\);$/m);
    assert.match(button, /^ +\+ {2}&:where\(\[data-label-wrap='true'\]\) \{$/m);
  });

  it('reports changes to the postcss mixins a CSS Module uses', async () => {
    const button = section((await runCli([])).stdout, 'Button');
    assert.match(button, /mixin focusOutline: changed \(\+1 -1\)/);
    assert.match(
      button,
      /^ +\+ {2}outline: 2px solid var\(--focus-outline-color, var\(--focus-outlineColor\)\);$/m,
    );
  });

  it('reports new, removed, and changed props, but not description changes', async () => {
    const button = section((await runCli([])).stdout, 'Button');
    assert.match(button, /^ {6}\+ labelWrap: boolean = false$/m);
    assert.match(button, /^ {6}- sx: SystemStyleObject \(deprecated\)$/m);
    assert.match(button, /^ {6}~ size: defaultValue 'medium' -> 'small'$/m);
    assert.match(
      button,
      /^ {6}~ variant: type 'default' \| 'primary' \| 'danger' \| 'invisible' -> 'default' \| 'primary' \| 'danger' \| 'invisible' \| 'link'$/m,
    );
    assert.doesNotMatch(button, /block/);
  });

  it('reports an unchanged Component as "no drift"', async () => {
    const { stdout } = await runCli([]);
    assert.match(
      stdout,
      /^Spinner \(Port Baseline 1\.0\.0, projects\/ngx-primer\/spinner\/port\.json\): no drift$/m,
    );
    assert.match(stdout, /^Drift in 3 of 4 Components: Banner, Button, Label\.$/m);
  });

  it('reports new CSS Modules, subcomponent props, and Primer status', async () => {
    const banner = section((await runCli([])).stdout, 'Banner');
    assert.doesNotMatch(banner, /Banner\.module\.css/);
    assert.match(
      banner,
      /CSS Banner\/BannerTitle\.module\.css: new in 1\.1\.0, not in the Port Manifest/,
    );
    assert.match(banner, /Primer status: alpha -> beta/);
    assert.match(
      banner,
      /^ {4}Banner\.Title:\n {6}~ as: type 'h2' \| 'h3' -> 'h2' \| 'h3' \| 'h4'$/m,
    );
  });

  it('reports CSS Modules and metadata removed from the Reference Implementation', async () => {
    const label = section((await runCli([])).stdout, 'Label');
    assert.match(
      label,
      /CSS Label\/Label\.module\.css \(ported to projects\/ngx-primer\/label\/label\.css\): removed in 1\.1\.0/,
    );
    assert.match(label, /Props "label": removed from generated\/components\.json in 1\.1\.0/);
  });

  it('reports no drift for any Component when the target is their Port Baseline', async () => {
    const { code, stdout } = await runCli(['--target', '1.0.0']);
    assert.equal(code, 0);
    for (const component of ['Banner', 'Button', 'Label', 'Spinner']) {
      assert.match(
        stdout,
        new RegExp(`^${component} \\(Port Baseline 1\\.0\\.0, .*\\): no drift$`, 'm'),
      );
    }
    assert.match(stdout, /^No drift in 4 Components\.$/m);
  });

  it('reports a primerStatus in port.json that differs from the Port Baseline', async () => {
    const root = mkdtempSync(join(tmpdir(), 'port-drift-'));
    try {
      cpSync(WORKSPACE, root, { recursive: true });
      const file = join(root, 'projects/ngx-primer/spinner/port.json');
      writeFileSync(
        file,
        JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), primerStatus: 'stable' }),
      );
      const { code, stdout } = await runCli(['--target', '1.0.0', '--json'], { root });
      assert.equal(code, 0);
      const spinner = JSON.parse(stdout).components.find(
        (/** @type {{ component: string }} */ c) => c.component === 'Spinner',
      );
      assert.equal(spinner.drift, true);
      assert.deepEqual(spinner.primerStatusMismatch, { recorded: 'stable', baseline: 'alpha' });
      const text = (await runCli(['--target', '1.0.0', '--component', 'Spinner'], { root })).stdout;
      assert.match(
        text,
        /^ {2}primerStatus: projects\/ngx-primer\/spinner\/port\.json records "stable", but @primer\/react@1\.0\.0 says "alpha"$/m,
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('prints the report as JSON', async () => {
    const { code, stdout } = await runCli(['--json']);
    assert.equal(code, 0);
    const report = JSON.parse(stdout);
    assert.equal(report.target, '1.1.0');
    const button = report.components.find(
      (/** @type {{ component: string }} */ c) => c.component === 'Button',
    );
    assert.equal(button.drift, true);
    assert.equal(button.cssModules[0].status, 'changed');
    assert.deepEqual(button.metadata[0].props, [
      {
        owner: 'Button',
        status: 'changed',
        added: [{ name: 'labelWrap', type: 'boolean', defaultValue: 'false' }],
        removed: [{ name: 'sx', type: 'SystemStyleObject', deprecated: true }],
        changed: [
          {
            name: 'variant',
            changes: {
              type: {
                from: "'default' | 'primary' | 'danger' | 'invisible'",
                to: "'default' | 'primary' | 'danger' | 'invisible' | 'link'",
              },
            },
          },
          { name: 'size', changes: { defaultValue: { from: "'medium'", to: "'small'" } } },
        ],
      },
    ]);
    const spinner = report.components.find(
      (/** @type {{ component: string }} */ c) => c.component === 'Spinner',
    );
    assert.equal(spinner.drift, false);
  });

  it('reports only the Components passed with --component', async () => {
    const { code, stdout } = await runCli(['--component', 'Spinner']);
    assert.equal(code, 0);
    assert.match(stdout, /^Spinner .*: no drift$/m);
    assert.doesNotMatch(stdout, /Button/);
  });

  it('rewrites nothing and downloads each version once', async () => {
    const before = hashTree(WORKSPACE);
    const { requests } = await runCli([]);
    assert.deepEqual(hashTree(WORKSPACE), before);
    assert.equal(requests.filter((url) => url.endsWith('.tgz')).length, 2);
  });

  it('fails for an unknown target version', async () => {
    const { code, stderr } = await runCli(['--target', '9.9.9']);
    assert.equal(code, 1);
    assert.match(stderr, /@primer\/react@9\.9\.9 does not exist/);
  });

  it('fails for a Component that is not in the Port Manifest', async () => {
    const { code, stderr } = await runCli(['--component', 'Tooltip']);
    assert.equal(code, 1);
    assert.match(stderr, /Not in the Port Manifest: Tooltip/);
  });

  it('fails when a downloaded tarball does not match its integrity hash', async () => {
    const registry = fakeRegistry({
      tamper: (_version, data) => Buffer.concat([data, Buffer.from([0])]),
    });
    const { code, stderr } = await runCli([], { registry });
    assert.equal(code, 1);
    assert.match(stderr, /does not match its integrity hash/);
  });
});
