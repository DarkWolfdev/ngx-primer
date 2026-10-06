// @ts-check
// Loads the Port Manifest: one `port.json` per Component, next to its sources
// (e.g. `projects/ngx-primer/button/port.json`). Each file records the Component's Status,
// its page in the Reference Implementation, its Port Baseline, Primer's own status at that
// Port Baseline, the CSS Modules it ports, and its entries in Primer React's Component
// metadata file (`@primer/react/generated/components.json`):
//
//   {
//     "component": "Button",
//     "status": "experimental",
//     "reference": "https://primer.style/product/components/button/",
//     "portBaseline": "38.40.0",
//     "primerStatus": "alpha",
//     "cssModules": [{ "source": "Button/ButtonBase.module.css", "port": "button.css" }],
//     "metadata": ["button"]
//   }
//
// `source` is relative to `packages/react/src/` in Primer React, `port` is relative to
// the `port.json` file. `primerStatus` is the `status` of the first `metadata` id at the
// Port Baseline (Port Drift reports a mismatch); it is required exactly when `metadata` is
// not empty. `reference` is optional here, but the docs app requires it for every
// Component with a docs page.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

/** File name of a Port Manifest entry. */
export const MANIFEST_FILE = 'port.json';

/** Folders (relative to the repo root) searched for Port Manifest entries and ported CSS. */
export const SEARCH_ROOTS = ['projects'];

/**
 * @typedef {object} CssModuleEntry
 * @property {string} source CSS Module path below `packages/react/src/`.
 * @property {string} port Ported file, relative to the repo root (forward slashes).
 */

/** @typedef {'experimental' | 'stable'} Status */

/**
 * @typedef {object} ManifestEntry
 * @property {string} file The `port.json`, relative to the repo root (forward slashes).
 * @property {string} component
 * @property {Status} status Our API stability promise.
 * @property {string | undefined} reference URL of the Component's page on primer.style.
 * @property {string} portBaseline
 * @property {string | undefined} primerStatus Primer's own status of `metadata[0]` at the Port Baseline.
 * @property {CssModuleEntry[]} cssModules
 * @property {string[]} metadata Component ids in `generated/components.json`.
 */

export class ManifestError extends Error {
  /** @param {string[]} problems */
  constructor(problems) {
    super(`Invalid Port Manifest:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    this.name = 'ManifestError';
    this.problems = problems;
  }
}

const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const COMPONENT = /^[A-Z][A-Za-z0-9]*$/;
const METADATA_ID = /^[a-z][a-z0-9_]*$/;
const SOURCE = /^(?!\/)(?!.*\.\.)[A-Za-z0-9_./-]+\.module\.css$/;
const PRIMER_STATUS = /^[a-z]+$/;
const REFERENCE = /^https:\/\/primer\.style\/\S*$/;
/** Our Statuses (see CONTEXT.md). */
export const STATUSES = /** @type {const} */ (['experimental', 'stable']);
const KEYS = [
  'component',
  'status',
  'reference',
  'portBaseline',
  'primerStatus',
  'cssModules',
  'metadata',
];

/** @param {string} path */
const toPosix = (path) => path.split(sep).join('/');

/**
 * Lists files below `dir` (recursively, skipping `node_modules` and dot folders) whose
 * name satisfies `accept`. Paths are relative to `root`, with forward slashes, sorted.
 *
 * @param {string} root
 * @param {(name: string) => boolean} accept
 */
export function findFiles(root, accept) {
  /** @type {string[]} */
  const found = [];
  /** @param {string} dir */
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (accept(entry.name)) found.push(toPosix(relative(root, path)));
    }
  };
  for (const searchRoot of SEARCH_ROOTS) {
    if (existsSync(join(root, searchRoot))) walk(join(root, searchRoot));
  }
  return found.sort();
}

/**
 * Validates one parsed `port.json`. Returns the entry and the problems found.
 *
 * @param {string} file `port.json` path relative to the repo root.
 * @param {unknown} json
 * @returns {{ entry: ManifestEntry | undefined, problems: string[] }}
 */
export function validateManifest(file, json) {
  /** @type {string[]} */
  const problems = [];
  const fail = (/** @type {string} */ message) => problems.push(`${file}: ${message}`);

  if (typeof json !== 'object' || json === null || Array.isArray(json)) {
    fail('must be a JSON object');
    return { entry: undefined, problems };
  }
  const data = /** @type {Record<string, unknown>} */ (json);
  for (const key of Object.keys(data)) {
    if (!KEYS.includes(key)) fail(`unknown key "${key}" (allowed: ${KEYS.join(', ')})`);
  }

  const { component, status, reference, portBaseline, primerStatus, cssModules, metadata } = data;
  if (typeof component !== 'string' || !COMPONENT.test(component)) {
    fail('"component" must be the Component name in PascalCase, e.g. "Button"');
  }
  if (
    typeof status !== 'string' ||
    !(/** @type {readonly string[]} */ (STATUSES).includes(status))
  ) {
    fail(`"status" must be the Component's Status: ${STATUSES.map((s) => `"${s}"`).join(' or ')}`);
  }
  if (reference !== undefined && (typeof reference !== 'string' || !REFERENCE.test(reference))) {
    fail(
      '"reference" must be a primer.style URL, e.g. "https://primer.style/product/components/button/"',
    );
  }
  if (typeof portBaseline !== 'string' || !VERSION.test(portBaseline)) {
    fail('"portBaseline" must be a @primer/react version, e.g. "38.40.0"');
  }
  const hasMetadata = Array.isArray(metadata) && metadata.length > 0;
  if (hasMetadata && (typeof primerStatus !== 'string' || !PRIMER_STATUS.test(primerStatus))) {
    fail(
      '"primerStatus" must be the "status" of the first "metadata" id in generated/components.json at the Port Baseline, e.g. "alpha"',
    );
  } else if (!hasMetadata && primerStatus !== undefined) {
    fail('"primerStatus" needs a "metadata" id to come from; remove it or add the id');
  }

  /** @type {CssModuleEntry[]} */
  const modules = [];
  if (!Array.isArray(cssModules)) {
    fail('"cssModules" must be an array (empty if the Component has no CSS Module)');
  } else {
    cssModules.forEach((item, i) => {
      const at = `"cssModules[${i}]"`;
      if (typeof item !== 'object' || item === null) return fail(`${at} must be an object`);
      const { source, port, ...rest } = /** @type {Record<string, unknown>} */ (item);
      for (const key of Object.keys(rest)) fail(`${at} has unknown key "${key}"`);
      if (typeof source !== 'string' || !SOURCE.test(source)) {
        return fail(
          `${at}.source must be a CSS Module path below packages/react/src/, e.g. "Button/ButtonBase.module.css"`,
        );
      }
      if (typeof port !== 'string' || port.length === 0) {
        return fail(`${at}.port must be the ported file, relative to ${MANIFEST_FILE}`);
      }
      const portPath = toPosix(join(dirname(file), port));
      if (modules.some((m) => m.source === source && m.port === portPath)) {
        return fail(`${at} is listed twice`);
      }
      modules.push({ source, port: portPath });
    });
  }

  /** @type {string[]} */
  const ids = [];
  if (!Array.isArray(metadata)) {
    fail('"metadata" must be an array of ids in @primer/react/generated/components.json');
  } else {
    metadata.forEach((id, i) => {
      if (typeof id !== 'string' || !METADATA_ID.test(id)) {
        return fail(`"metadata[${i}]" must be a snake_case id, e.g. "button"`);
      }
      if (ids.includes(id)) return fail(`"metadata[${i}]" ("${id}") is listed twice`);
      ids.push(id);
    });
  }

  if (problems.length > 0) return { entry: undefined, problems };
  return {
    entry: {
      file,
      component: /** @type {string} */ (component),
      status: /** @type {Status} */ (status),
      reference: /** @type {string | undefined} */ (reference),
      portBaseline: /** @type {string} */ (portBaseline),
      primerStatus: /** @type {string | undefined} */ (primerStatus),
      cssModules: modules,
      metadata: ids,
    },
    problems,
  };
}

/**
 * Reads and validates every `port.json` below the repo root.
 *
 * @param {string} root Repo root.
 * @returns {{ entries: ManifestEntry[], problems: string[] }}
 */
export function readManifests(root) {
  /** @type {ManifestEntry[]} */
  const entries = [];
  /** @type {string[]} */
  const problems = [];
  for (const file of findFiles(root, (name) => name === MANIFEST_FILE)) {
    let json;
    try {
      json = JSON.parse(readFileSync(join(root, file), 'utf8'));
    } catch (error) {
      problems.push(`${file}: not valid JSON (${/** @type {Error} */ (error).message})`);
      continue;
    }
    const result = validateManifest(file, json);
    problems.push(...result.problems);
    if (!result.entry) continue;
    const duplicate = entries.find((e) => e.component === result.entry?.component);
    if (duplicate) {
      problems.push(
        `${file}: Component "${result.entry.component}" is also listed in ${duplicate.file}`,
      );
      continue;
    }
    entries.push(result.entry);
  }
  return { entries, problems };
}

/**
 * Like `readManifests`, but throws a `ManifestError` if any entry is invalid.
 *
 * @param {string} root Repo root.
 */
export function loadManifests(root) {
  const { entries, problems } = readManifests(root);
  if (problems.length > 0) throw new ManifestError(problems);
  return entries;
}
