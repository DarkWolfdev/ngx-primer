// @ts-check
// The Reference Implementation side of the Reference Comparison: Primer React's Storybook,
// built from the git tag of a Port Baseline (`@primer/react@<version>`) and cached as static
// files in `.cache/reference-storybook/<version>/`.
//
// Why a local build: primer.style/react/storybook is built from Primer React's main branch,
// so it drifts away from the Port Baseline with every release. Building the tag takes about
// two minutes once per Port Baseline and gives an exact match.
//
// Usage: npm run reference:storybook -- [--version <version>] [--docker] [--force]
//
// On Linux the build runs directly (needs git and Node.js); elsewhere it runs in the official
// Playwright image (needs Docker), because Primer React's repo does not check out on Windows.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { readManifests } from '../port-drift/manifest.mjs';

/** Marker file written after a successful build; a cache folder without it is incomplete. */
export const MARKER = 'reference-storybook.json';
const REPOSITORY = 'https://github.com/primer/react.git';

/**
 * @typedef {object} StorybookMarker
 * @property {string} package Always `@primer/react`.
 * @property {string} version The Port Baseline the Storybook was built from.
 * @property {string} tag The git tag that was built.
 * @property {string} builtAt ISO date of the build.
 */

/**
 * Folder of the cached Storybook for a Port Baseline.
 *
 * @param {string} root Repo root.
 * @param {string} version
 */
export function storybookDir(root, version) {
  return join(root, '.cache', 'reference-storybook', version);
}

/**
 * Reads the marker of a built Storybook folder, or `undefined` if the build is missing.
 *
 * @param {string} dir
 * @returns {StorybookMarker | undefined}
 */
export function readMarker(dir) {
  const file = join(dir, MARKER);
  if (!existsSync(file) || !existsSync(join(dir, 'iframe.html'))) return undefined;
  return JSON.parse(readFileSync(file, 'utf8'));
}

/**
 * The Port Baseline most Components in the Port Manifest share (the highest on a tie).
 *
 * @param {string} root Repo root.
 */
export function defaultBaseline(root) {
  /** @type {Map<string, number>} */
  const counts = new Map();
  for (const entry of readManifests(root).entries) {
    counts.set(entry.portBaseline, (counts.get(entry.portBaseline) ?? 0) + 1);
  }
  const [best] = [...counts].sort(
    ([a, countA], [b, countB]) =>
      countB - countA || b.localeCompare(a, undefined, { numeric: true }),
  );
  if (!best) throw new Error('The Port Manifest is empty: no port.json found below projects/.');
  return best[0];
}

/**
 * Shell script that clones the tag, installs, and builds Storybook the way Primer's own
 * visual tests do (`--test` skips the docs pages, not stories), then copies it to `$OUT`.
 *
 * @param {string} version
 */
function buildScript(version) {
  return [
    'set -eu',
    `git clone --quiet --depth 1 --branch "@primer/react@${version}" ${REPOSITORY} "$WORK/primer-react"`,
    'cd "$WORK/primer-react"',
    'npm ci --no-audit --no-fund --loglevel=error',
    'npx turbo run build:storybook --filter=@primer/react -- --test',
    'cp -R packages/react/storybook-static/. "$OUT"',
  ].join('\n');
}

/**
 * Builds Primer React's Storybook at `@primer/react@<version>` into `dir`.
 *
 * @param {object} options
 * @param {string} options.root Repo root.
 * @param {string} options.version
 * @param {boolean} [options.docker] Build in Docker even on Linux.
 * @param {(text: string) => void} [options.log]
 */
export function buildStorybook({ root, version, docker = process.platform !== 'linux', log }) {
  const say = log ?? ((text) => process.stderr.write(`${text}\n`));
  const dir = storybookDir(root, version);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const script = buildScript(version);
  say(`Building Primer React's Storybook at @primer/react@${version} into ${dir} ...`);

  let result;
  if (docker) {
    const playwright = JSON.parse(
      readFileSync(join(root, 'node_modules/@playwright/test/package.json'), 'utf8'),
    ).version;
    const image = `mcr.microsoft.com/playwright:v${playwright}-noble`;
    try {
      execFileSync('docker', ['version', '--format', '{{.Server.Version}}'], { stdio: 'ignore' });
    } catch {
      throw new Error(
        'Building the Storybook needs Docker on this OS, and the Docker engine is not reachable. ' +
          'Start Docker, or pass --storybook <url> to use a hosted Storybook.',
      );
    }
    say(`(in Docker, ${image})`);
    result = spawnSync(
      'docker',
      [
        'run',
        '--rm',
        '--volume',
        `${dir}:/out`,
        '--env',
        'OUT=/out',
        '--env',
        'WORK=/tmp',
        image,
        'bash',
        '-c',
        script,
      ],
      // Git Bash on Windows would rewrite `/out` into a Windows path.
      { stdio: 'inherit', env: { ...process.env, MSYS_NO_PATHCONV: '1' } },
    );
  } else {
    const work = mkdtempSync(join(tmpdir(), 'ngx-primer-reference-'));
    try {
      result = spawnSync('bash', ['-c', script], {
        stdio: 'inherit',
        env: { ...process.env, OUT: dir, WORK: work },
      });
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
  if (result.status !== 0) {
    throw new Error(`Building the Storybook failed (exit code ${result.status ?? result.signal}).`);
  }
  /** @type {StorybookMarker} */
  const marker = {
    package: '@primer/react',
    version,
    tag: `@primer/react@${version}`,
    builtAt: new Date().toISOString(),
  };
  writeFileSync(join(dir, MARKER), `${JSON.stringify(marker, null, 2)}\n`);
  say(`Storybook ready: ${dir}`);
  return dir;
}

/**
 * Returns the cached Storybook for `version`, building it first if it is missing.
 *
 * @param {object} options
 * @param {string} options.root
 * @param {string} options.version
 * @param {(text: string) => void} [options.log]
 */
export function ensureStorybook({ root, version, log }) {
  const dir = storybookDir(root, version);
  if (readMarker(dir)) return dir;
  return buildStorybook({ root, version, log });
}

const HELP = `Usage: npm run reference:storybook -- [options]

Builds Primer React's Storybook from the tag @primer/react@<version> into
.cache/reference-storybook/<version>/ for the Reference Comparison.

Options:
  --version <version>   Port Baseline to build (default: the one most port.json files use)
  --docker              Build in Docker even on Linux (default on Windows and macOS)
  --force               Rebuild even if the folder already holds a complete build
  -h, --help            Show this help
`;

/**
 * @param {string[]} argv
 * @param {string} root
 */
function cli(argv, root) {
  let args;
  try {
    args = parseArgs({
      args: argv,
      options: {
        version: { type: 'string' },
        docker: { type: 'boolean', default: false },
        force: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    }).values;
  } catch (error) {
    process.stderr.write(`${/** @type {Error} */ (error).message}\n\n${HELP}`);
    return 2;
  }
  if (args.help) {
    process.stdout.write(HELP);
    return 0;
  }
  try {
    const version = args.version ?? defaultBaseline(root);
    const dir = storybookDir(root, version);
    if (!args.force && readMarker(dir)) {
      process.stdout.write(`Already built: ${dir} (use --force to rebuild)\n`);
      return 0;
    }
    buildStorybook({ root, version, docker: args.docker || process.platform !== 'linux' });
    return 0;
  } catch (error) {
    process.stderr.write(`${/** @type {Error} */ (error).message}\n`);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = cli(process.argv.slice(2), resolve(import.meta.dirname, '../..'));
}
