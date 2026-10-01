// @ts-check
// Lint check: the Port Manifest and the header comments of the ported CSS files agree.
//
// - Every `port.json` is valid.
// - Every CSS Module a `port.json` lists has a header in its ported file, and the header
//   names the same Port Baseline and source (and a GitHub URL for exactly that).
// - Every header in a CSS file below `projects/` is listed in some `port.json`.
//
// Usage: node scripts/port-drift/check.mjs (part of `npm run lint`)

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parsePortHeaders, sourceUrl } from './headers.mjs';
import { findFiles, readManifests } from './manifest.mjs';

/**
 * Returns every inconsistency between the Port Manifest and the ported CSS headers.
 *
 * @param {string} root Repo root.
 * @returns {string[]}
 */
export function checkPortManifest(root) {
  const { entries, problems } = readManifests(root);

  /** @type {Map<string, import('./headers.mjs').PortHeader[]>} */
  const headersByFile = new Map();
  for (const file of findFiles(root, (name) => name.endsWith('.css'))) {
    const headers = parsePortHeaders(readFileSync(join(root, file), 'utf8'));
    if (headers.length > 0) headersByFile.set(file, headers);
  }

  // Every header is complete and self-consistent.
  for (const [file, headers] of headersByFile) {
    for (const header of headers) {
      const at = `${file}:${header.line}`;
      if (!header.portBaseline) {
        problems.push(`${at}: header has no "Port Baseline: @primer/react@<version>" line`);
        continue;
      }
      if (!header.source) {
        problems.push(`${at}: header has no "Source: packages/react/src/<path>.module.css" line`);
        continue;
      }
      const expected = sourceUrl(header.portBaseline, header.source);
      if (header.url !== expected) {
        problems.push(`${at}: header URL must be ${expected}`);
      }
    }
  }

  // Every manifest CSS Module has a matching header.
  for (const entry of entries) {
    for (const { source, port } of entry.cssModules) {
      if (!existsSync(join(root, port))) {
        problems.push(`${entry.file}: ported file ${port} for ${source} does not exist`);
        continue;
      }
      const header = headersByFile.get(port)?.find((h) => h.source === source);
      if (!header) {
        problems.push(
          `${entry.file}: ${port} has no header for Source: packages/react/src/${source}`,
        );
      } else if (header.portBaseline !== entry.portBaseline) {
        problems.push(
          `${port}:${header.line}: header says Port Baseline ${header.portBaseline}, ` +
            `but ${entry.file} (${entry.component}) says ${entry.portBaseline}`,
        );
      }
    }
  }

  // Every header is listed in the manifest.
  for (const [file, headers] of headersByFile) {
    for (const header of headers) {
      if (!header.source) continue;
      const listed = entries.some((entry) =>
        entry.cssModules.some((m) => m.port === file && m.source === header.source),
      );
      if (!listed) {
        problems.push(
          `${file}:${header.line}: ${header.source} is not listed in any port.json ` +
            `(add it to the Component's port.json "cssModules")`,
        );
      }
    }
  }

  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), '../../..');
  const problems = checkPortManifest(root);
  if (problems.length > 0) {
    console.error(`Port Manifest check failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log('Port Manifest and ported CSS headers agree.');
  }
}
