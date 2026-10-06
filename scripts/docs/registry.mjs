// @ts-check
// Generates the docs app's list of Component pages, `component-docs/registry.generated.ts`
// (every page's content, loaded lazily) and `component-docs/registry-index.generated.ts` (slug
// and title of every page, for the navigation), both git-ignored, from three per-Component
// sources, so adding a Component page never touches a shared file and parallel branches merge
// without conflicts:
//
// - `projects/docs/src/app/component-docs/<slug>/<slug>.docs.ts` exports `docs`: examples
//   and accessibility notes, written by hand.
// - `projects/ngx-primer/<slug>/port.json` (the Port Manifest entry): Component name, Status,
//   Reference Implementation link, Port Baseline, Primer's status.
// - `projects/ngx-primer/<slug>/index.ts`: the API table, extracted from the code (`api.mjs`).
//
// `<slug>` is the entry point name (`button` for `ngx-primer/button`).
//
// Runs before `npm start`, `npm run build:docs`, and `npm run typecheck`
// (`npm run docs:registry`).

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { sourceUrl } from '../port-drift/headers.mjs';
import { MANIFEST_FILE, validateManifest } from '../port-drift/manifest.mjs';
import { extractApi } from './api.mjs';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Every Component page's content: docs, Port Manifest entry, and API. Imported lazily. */
export const GENERATED_FILE = 'registry.generated.ts';
/** Slug and title of every Component page, for the navigation. In the initial bundle. */
export const GENERATED_INDEX_FILE = 'registry-index.generated.ts';

/**
 * @typedef {object} RegistryOptions
 * @property {string} root Repo root; paths in messages are relative to it.
 * @property {string} docsDir The `component-docs` folder of the docs app.
 * @property {string} libraryDir The library root with one folder per entry point.
 * @property {string} importPrefix Package name, e.g. `ngx-primer`.
 */

/**
 * Builds the sources of `registry.generated.ts` (`source`) and `registry-index.generated.ts`
 * (`indexSource`). Throws with every problem found.
 *
 * @param {RegistryOptions} options
 * @returns {{ source: string, indexSource: string, slugs: string[] }}
 */
export function buildRegistry({ root, docsDir, libraryDir, importPrefix }) {
  const rel = (/** @type {string} */ path) => relative(root, path).split(sep).join('/');
  /** @type {string[]} */
  const problems = [];

  const slugs = readdirSync(docsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  /** @type {Map<string, object>} */
  const ports = new Map();
  for (const slug of slugs) {
    const docsFile = join(docsDir, slug, `${slug}.docs.ts`);
    if (!SLUG.test(slug)) {
      problems.push(
        `${rel(join(docsDir, slug))}: folder names are entry point names (lowercase, dashes).`,
      );
      continue;
    }
    if (!existsSync(docsFile)) {
      problems.push(`${rel(docsFile)}: missing. It must \`export const docs: ComponentDocs\`.`);
    } else if (!/export const docs\b/.test(readFileSync(docsFile, 'utf8'))) {
      problems.push(`${rel(docsFile)}: must \`export const docs: ComponentDocs\`.`);
    }

    const entryDir = join(libraryDir, slug);
    const portFile = join(entryDir, MANIFEST_FILE);
    if (!existsSync(join(entryDir, 'index.ts'))) {
      problems.push(
        `${rel(join(docsDir, slug))}: no entry point ${importPrefix}/${slug} (${rel(join(entryDir, 'index.ts'))}).`,
      );
      continue;
    }
    if (!existsSync(portFile)) {
      problems.push(
        `${rel(portFile)}: missing. A Component page takes its Status and Reference Implementation link from the Component's ${MANIFEST_FILE}.`,
      );
      continue;
    }
    let json;
    try {
      json = JSON.parse(readFileSync(portFile, 'utf8'));
    } catch (error) {
      problems.push(`${rel(portFile)}: not valid JSON (${/** @type {Error} */ (error).message})`);
      continue;
    }
    const { entry, problems: invalid } = validateManifest(rel(portFile), json);
    problems.push(...invalid);
    if (!entry) continue;
    if (!entry.reference) {
      problems.push(
        `${rel(portFile)}: "reference" (the Component's primer.style URL) is required for a Component with a docs page.`,
      );
      continue;
    }
    ports.set(slug, {
      component: entry.component,
      status: entry.status,
      reference: entry.reference,
      portBaseline: entry.portBaseline,
      ...(entry.primerStatus !== undefined && { primerStatus: entry.primerStatus }),
      cssModules: entry.cssModules.map(({ source }) => ({
        source,
        url: sourceUrl(entry.portBaseline, source),
      })),
    });
  }
  if (problems.length > 0) {
    throw new Error(`Docs registry:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  }

  const api = extractApi({ libraryDir, importPrefix, entryPoints: slugs });

  const identifier = (/** @type {string} */ slug) =>
    slug.replace(/-([a-z0-9])/g, (_, /** @type {string} */ c) => c.toUpperCase());
  const data = (/** @type {unknown} */ value) =>
    JSON.stringify(value, null, 2).replace(/\n/g, '\n    ');
  const source = [
    '// Generated by scripts/docs/registry.mjs from the folders next to this file, the',
    "// library's port.json files, and its entry points. Do not edit.",
    "import { ComponentPageSource } from '../examples/docs-model';",
    ...slugs.map((slug) => `import { docs as ${identifier(slug)} } from './${slug}/${slug}.docs';`),
    '',
    'export const COMPONENT_PAGES: readonly ComponentPageSource[] = [',
    ...slugs.map((slug) =>
      [
        '  {',
        `    slug: '${slug}',`,
        `    docs: ${identifier(slug)},`,
        `    port: ${data(ports.get(slug))},`,
        `    api: ${data(api[slug])},`,
        '  },',
      ].join('\n'),
    ),
    '];',
    '',
  ].join('\n');
  const links = slugs
    .map((slug) => ({
      slug,
      title: /** @type {{ component: string }} */ (ports.get(slug)).component,
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
  const indexSource = [
    '// Generated by scripts/docs/registry.mjs from the folders next to this file and the',
    "// library's port.json files. Do not edit. The pages' content is in registry.generated.ts.",
    "import { ComponentPageLink } from '../examples/docs-model';",
    '',
    '/** Every Component page, sorted by title. */',
    'export const COMPONENT_PAGE_INDEX: readonly ComponentPageLink[] = [',
    ...links.map(({ slug, title }) => `  { slug: '${slug}', title: ${JSON.stringify(title)} },`),
    '];',
    '',
  ].join('\n');
  return { source, indexSource, slugs };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), '../../..');
  const docsDir = join(root, 'projects/docs/src/app/component-docs');
  try {
    const { source, indexSource, slugs } = buildRegistry({
      root,
      docsDir,
      libraryDir: join(root, 'projects/ngx-primer'),
      importPrefix: 'ngx-primer',
    });
    for (const [file, content] of [
      [GENERATED_FILE, source],
      [GENERATED_INDEX_FILE, indexSource],
    ]) {
      const out = join(docsDir, file);
      if (!existsSync(out) || readFileSync(out, 'utf8') !== content) writeFileSync(out, content);
    }
    console.log(`docs registry: ${slugs.length} Component page(s): ${slugs.join(', ')}`);
  } catch (error) {
    console.error(/** @type {Error} */ (error).message);
    process.exitCode = 1;
  }
}
