// @ts-check
// Port Drift report: for every Component in the Port Manifest (`port.json` files), lists
// the changes to its CSS Modules and props in Primer React between the Component's Port
// Baseline and a target version. Reads only; never rewrites anything.
//
// Usage: npm run port:drift -- [--target <version|dist-tag>] [--component <Name>]... [--json]

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { computePortDrift } from './drift.mjs';
import { loadManifests } from './manifest.mjs';
import { createRegistry, DEFAULT_REGISTRY, PACKAGE_NAME } from './package.mjs';
import { formatReport } from './report.mjs';

const HELP = `Usage: npm run port:drift -- [options]

Reports the Port Drift of every Component listed in a port.json: the changes to its
CSS Modules and props in ${PACKAGE_NAME} since its Port Baseline. Rewrites nothing.

Options:
  --target <version>    Version or dist-tag to compare against (default: latest)
  --component <Name>    Only report this Component (repeatable)
  --json                Print the report as JSON
  --registry <url>      npm registry (default: ${DEFAULT_REGISTRY})
  -h, --help            Show this help
`;

/**
 * Runs the CLI. Returns the exit code.
 *
 * @param {object} options
 * @param {string[]} options.argv Arguments after the script name.
 * @param {string} options.root Repo root holding the Port Manifest.
 * @param {typeof fetch} [options.fetch] Injected for tests; defaults to the global `fetch`.
 * @param {(text: string) => void} [options.stdout]
 * @param {(text: string) => void} [options.stderr]
 * @returns {Promise<number>}
 */
export async function main({
  argv,
  root,
  fetch = globalThis.fetch,
  stdout = (text) => process.stdout.write(text),
  stderr = (text) => process.stderr.write(text),
}) {
  let args;
  try {
    args = parseArgs({
      args: argv,
      options: {
        target: { type: 'string', default: 'latest' },
        component: { type: 'string', multiple: true },
        json: { type: 'boolean', default: false },
        registry: { type: 'string', default: DEFAULT_REGISTRY },
        help: { type: 'boolean', short: 'h', default: false },
      },
    }).values;
  } catch (error) {
    stderr(`${/** @type {Error} */ (error).message}\n\n${HELP}`);
    return 2;
  }
  if (args.help) {
    stdout(HELP);
    return 0;
  }

  try {
    let manifests = loadManifests(root);
    if (args.component) {
      const unknown = args.component.filter((name) => !manifests.some((m) => m.component === name));
      if (unknown.length > 0) throw new Error(`Not in the Port Manifest: ${unknown.join(', ')}`);
      manifests = manifests.filter((m) => args.component?.includes(m.component));
    }
    const registry = createRegistry({ fetch, registry: args.registry });
    const target = await registry.resolveVersion(args.target);
    const report = await computePortDrift({ manifests, target, loadPackage: registry.loadPackage });
    stdout(args.json ? `${JSON.stringify(report, null, 2)}\n` : `${formatReport(report)}\n`);
    return 0;
  } catch (error) {
    stderr(`port-drift: ${/** @type {Error} */ (error).message}\n`);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main({
    argv: process.argv.slice(2),
    root: resolve(fileURLToPath(import.meta.url), '../../..'),
  });
}
