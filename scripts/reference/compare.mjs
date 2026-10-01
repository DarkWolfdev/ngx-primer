// @ts-check
// Reference Comparison: renders every docs example next to its Reference Story (the matching
// story in Primer React's Storybook, at the Port Baseline) in the same Theme and viewport,
// and writes an HTML report with both screenshots, a diff image, and the share of differing
// pixels. Manual and informative only: it is not part of CI and never fails on differences.
//
// Usage: npm run reference -- [options]   (builds the docs app first)
//
// Both sides render in the same local browser, so they use the same fonts on any OS.

import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { readManifests } from '../port-drift/manifest.mjs';
import { captureExample, captureStory, VIEWPORT } from './capture.mjs';
import { diffPngs, THRESHOLD } from './diff.mjs';
import { formatRatio, writeReport } from './report.mjs';
import { defaultBaseline, ensureStorybook, readMarker } from './storybook.mjs';

/** @import { Browser } from '@playwright/test' */
/** @import { Comparison, ExampleRef, Report, ReferenceSource } from './report.mjs' */

/** Themes of Seam 2 (`e2e/docs-examples.ts`); the docs app supports these via `?theme=`. */
const THEMES = ['light', 'dark', 'light_high_contrast'];
/** Base href of the docs build (GitHub Pages), as in `playwright.config.ts`. */
const DOCS_BASE = '/ngx-primer/';
/** Default ports of the two local servers; override them with the environment variables below. */
const DEFAULT_PORTS = { docs: 4331, storybook: 4332 };
const PARALLEL = 4;

const HELP = `Usage: npm run reference -- [options]
       node scripts/reference/compare.mjs [options]   (without rebuilding the docs app)

Renders every docs example next to its Reference Story in Primer React's Storybook,
in the same Theme and viewport, and writes an HTML report with both screenshots,
a diff image, and the share of differing pixels. Never fails on differences.

By default the Storybook is built from the tag of the Port Baseline (once, cached in
.cache/reference-storybook/<version>/; needs Docker on Windows and macOS).

Options:
  --storybook <url|dir>   Use this Storybook instead, e.g. a folder with a static build or
                          https://primer.style/react/storybook/ (built from Primer React's main
                          branch, so not pinned to the Port Baseline)
  --version <version>     Port Baseline to compare at (default: the one most port.json files use)
  --component <slug>      Only compare this Component's examples, e.g. button (repeatable)
  --theme <name>          Only compare in this Theme (repeatable; default: ${THEMES.join(', ')})
  --out <dir>             Report folder (default: reference-report)
  -h, --help              Show this help

Environment:
  REFERENCE_DOCS_PORT       Port of the local docs server (default: ${DEFAULT_PORTS.docs})
  REFERENCE_STORYBOOK_PORT  Port of the local Storybook server (default: ${DEFAULT_PORTS.storybook})
                            Set both when several checkouts compare at the same time.
`;

/**
 * Ports of the local docs and Storybook servers: `REFERENCE_DOCS_PORT` and
 * `REFERENCE_STORYBOOK_PORT`, else 4331 and 4332 (like `E2E_PORT` for Seam 2).
 *
 * @param {Record<string, string | undefined>} env
 * @returns {{ docs: number, storybook: number }}
 */
export function serverPorts(env) {
  /** @param {string} name @param {number} fallback */
  const port = (name, fallback) => {
    const value = env[name];
    if (value === undefined || value === '') return fallback;
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1 || number > 65535) {
      throw new Error(`${name} must be a port number (1-65535), not "${value}".`);
    }
    return number;
  };
  const ports = {
    docs: port('REFERENCE_DOCS_PORT', DEFAULT_PORTS.docs),
    storybook: port('REFERENCE_STORYBOOK_PORT', DEFAULT_PORTS.storybook),
  };
  if (ports.docs === ports.storybook) {
    throw new Error(
      `REFERENCE_DOCS_PORT and REFERENCE_STORYBOOK_PORT must differ (${ports.docs}).`,
    );
  }
  return ports;
}

/**
 * Every example the docs build prerendered: `examples/<component>/<id>/index.html`.
 *
 * @param {string} dist `dist/docs/browser`
 * @returns {ExampleRef[]}
 */
export function listExamples(dist) {
  const root = join(dist, 'examples');
  if (!existsSync(root)) {
    throw new Error(`No prerendered examples in ${root}. Run \`npm run build:docs\` first.`);
  }
  const dirs = (/** @type {string} */ path) =>
    readdirSync(path, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  return dirs(root).flatMap((component) =>
    dirs(join(root, component))
      .filter((id) => existsSync(join(root, component, id, 'index.html')))
      .map((id) => ({ component, id })),
  );
}

/**
 * Port Baseline per Component slug, from the `port.json` next to each entry point.
 *
 * @param {string} root
 * @returns {Map<string, string>}
 */
function baselinesBySlug(root) {
  const map = new Map();
  for (const entry of readManifests(root).entries) {
    const match = /^projects\/ngx-primer\/([^/]+)\/port\.json$/.exec(entry.file);
    if (match) map.set(match[1], entry.portBaseline);
  }
  return map;
}

/**
 * Starts `e2e/serve-dist.mjs` for a folder and waits until it answers.
 *
 * @param {string} root
 * @param {{ dir: string, base: string, port: number }} options
 */
async function serve(root, { dir, base, port }) {
  const child = spawn(process.execPath, [join(root, 'e2e', 'serve-dist.mjs')], {
    env: { ...process.env, DOCS_DIST: dir, DOCS_BASE: base, PORT: String(port) },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const url = `http://127.0.0.1:${port}${base}`;
  const deadline = Date.now() + 15_000;
  for (;;) {
    if (child.exitCode !== null) throw new Error(`Static server for ${dir} exited.`);
    const ok = await fetch(url).then(
      (res) => res.status < 500,
      () => false,
    );
    if (ok) return { url, stop: () => child.kill() };
    if (Date.now() > deadline) {
      child.kill();
      throw new Error(`Static server for ${dir} did not start on port ${port}.`);
    }
    await sleep(200);
  }
}

/**
 * Runs `tasks` with at most `limit` at a time.
 *
 * @param {(() => Promise<void>)[]} tasks
 * @param {number} limit
 */
async function pool(tasks, limit) {
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) await tasks[next++]();
  };
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
}

/** @param {unknown} error */
const message = (error) => (error instanceof Error ? error.message : String(error)).split('\n')[0];

/**
 * Runs the comparison. Returns the exit code: 0 when the report was written (whatever it
 * shows), 1 when the run could not start, 2 for invalid arguments.
 *
 * @param {object} options
 * @param {string[]} options.argv
 * @param {string} options.root Repo root.
 * @param {Record<string, string | undefined>} [options.env] Environment (server ports).
 * @param {(text: string) => void} [options.stdout]
 * @param {(text: string) => void} [options.stderr]
 * @returns {Promise<number>}
 */
export async function main({
  argv,
  root,
  env = process.env,
  stdout = (text) => process.stdout.write(text),
  stderr = (text) => process.stderr.write(text),
}) {
  let args;
  try {
    args = parseArgs({
      args: argv,
      options: {
        storybook: { type: 'string' },
        version: { type: 'string' },
        component: { type: 'string', multiple: true },
        theme: { type: 'string', multiple: true },
        out: { type: 'string', default: 'reference-report' },
        help: { type: 'boolean', short: 'h', default: false },
      },
    }).values;
  } catch (error) {
    stderr(`${message(error)}\n\n${HELP}`);
    return 2;
  }
  if (args.help) {
    stdout(HELP);
    return 0;
  }
  let ports;
  try {
    ports = serverPorts(env);
  } catch (error) {
    stderr(`${message(error)}
`);
    return 2;
  }
  const themes = args.theme ?? THEMES;
  const unknownThemes = themes.filter((theme) => !THEMES.includes(theme));
  if (unknownThemes.length > 0) {
    stderr(
      `Unknown theme(s): ${unknownThemes.join(', ')}. The docs app supports ${THEMES.join(', ')}.\n`,
    );
    return 2;
  }

  /** @type {(() => void)[]} */
  const cleanup = [];
  /** @type {Browser | undefined} */
  let browser;
  try {
    const dist = join(root, 'dist', 'docs', 'browser');
    let examples = listExamples(dist);
    if (args.component) {
      const unknown = args.component.filter((c) => !examples.some((e) => e.component === c));
      if (unknown.length > 0) throw new Error(`No docs examples for: ${unknown.join(', ')}`);
      examples = examples.filter((e) => args.component?.includes(e.component));
    }
    const baselines = baselinesBySlug(root);

    // The Reference Implementation side.
    /** @type {ReferenceSource} */
    let reference;
    let storybookUrl;
    const option = args.storybook;
    if (option && /^https?:\/\//.test(option)) {
      storybookUrl = option.endsWith('/') ? option : `${option}/`;
      reference = { url: storybookUrl, version: undefined, pinned: false };
    } else {
      let dir;
      if (option) {
        dir = isAbsolute(option) ? option : resolve(root, option);
        if (!existsSync(join(dir, 'iframe.html'))) {
          throw new Error(`${dir} is not a static Storybook build (no iframe.html).`);
        }
      } else {
        dir = ensureStorybook({
          root,
          version: args.version ?? defaultBaseline(root),
          log: (text) => stderr(`${text}\n`),
        });
      }
      const marker = readMarker(dir);
      const server = await serve(root, { dir, base: '/', port: ports.storybook });
      cleanup.push(server.stop);
      storybookUrl = server.url;
      reference = { url: dir, version: marker?.version, pinned: marker !== undefined };
    }
    if (args.version && reference.pinned && reference.version !== args.version) {
      throw new Error(
        `The Storybook in ${reference.url} was built from ${reference.version}, not ${args.version}.`,
      );
    }

    const index = await fetch(new URL('index.json', storybookUrl)).then((res) => {
      if (!res.ok) throw new Error(`${storybookUrl}index.json: HTTP ${res.status}`);
      return /** @type {Promise<{ entries: Record<string, unknown> }>} */ (res.json());
    });
    const stories = new Set(Object.keys(index.entries));

    const docs = await serve(root, { dir: dist, base: DOCS_BASE, port: ports.docs });
    cleanup.push(docs.stop);

    const out = isAbsolute(args.out) ? args.out : resolve(root, args.out);
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });

    /** @type {Report} */
    const report = {
      generatedAt: new Date().toISOString(),
      reference,
      viewport: VIEWPORT,
      themes,
      threshold: THRESHOLD,
      comparisons: [],
      missing: [],
      unknownStories: [],
      skipped: [],
    };

    browser = await chromium.launch();
    const launched = browser;
    stdout(`Comparing ${examples.length} example(s) in ${themes.join(', ')} ...\n`);

    // Which examples have a Reference Story, read from the built docs.
    /** @type {{ example: ExampleRef, story: string }[]} */
    const paired = [];
    for (const example of examples) {
      const portBaseline = baselines.get(example.component);
      if (reference.pinned && portBaseline && portBaseline !== reference.version) {
        report.skipped.push({ ...example, portBaseline });
        continue;
      }
      const { referenceStory } = await captureExample(launched, {
        docsUrl: docs.url,
        ...example,
        theme: themes[0],
      });
      if (!referenceStory) report.missing.push(example);
      else if (!stories.has(referenceStory)) {
        report.unknownStories.push({ ...example, story: referenceStory });
      } else paired.push({ example, story: referenceStory });
    }

    /** @type {(() => Promise<void>)[]} */
    const tasks = [];
    for (const { example, story } of paired) {
      for (const theme of themes) {
        /** @type {Comparison} */
        const comparison = { ...example, story, theme };
        report.comparisons.push(comparison);
        tasks.push(async () => {
          try {
            const [ours, theirs] = await Promise.all([
              captureExample(launched, { docsUrl: docs.url, ...example, theme, screenshot: true }),
              captureStory(launched, { storybookUrl, story, theme }),
            ]);
            if (!ours.shot) throw new Error('No screenshot of the example.');
            const diff = diffPngs(ours.shot.png, theirs.png);
            const base = `${example.component}/${example.id}.${theme}`;
            mkdirSync(join(out, example.component), { recursive: true });
            writeFileSync(join(out, `${base}.ours.png`), ours.shot.png);
            writeFileSync(join(out, `${base}.reference.png`), theirs.png);
            writeFileSync(join(out, `${base}.diff.png`), diff.diffPng);
            Object.assign(comparison, {
              ours: `${base}.ours.png`,
              reference: `${base}.reference.png`,
              diff: `${base}.diff.png`,
              ratio: diff.ratio,
              mismatched: diff.mismatched,
              oursSize: diff.ours,
              referenceSize: diff.reference,
            });
            stdout(`  ${example.component}/${example.id} › ${theme}: ${formatRatio(diff.ratio)}\n`);
          } catch (error) {
            comparison.error = message(error);
            stdout(
              `  ${example.component}/${example.id} › ${theme}: failed (${comparison.error})\n`,
            );
          }
        });
      }
    }
    await pool(tasks, PARALLEL);

    const page = writeReport(out, report);
    stdout(
      `\n${report.comparisons.length} comparison(s), ${report.missing.length} example(s) without a Reference Story` +
        `${report.unknownStories.length ? `, ${report.unknownStories.length} unknown Reference Story id(s)` : ''}` +
        `${report.skipped.length ? `, ${report.skipped.length} skipped (other Port Baseline)` : ''}.\n` +
        `Report: ${page}\n`,
    );
    return 0;
  } catch (error) {
    stderr(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  } finally {
    await browser?.close();
    for (const stop of cleanup) stop();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main({
    argv: process.argv.slice(2),
    root: resolve(import.meta.dirname, '../..'),
  });
}
