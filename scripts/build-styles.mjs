// Builds the global stylesheets of the ngx-primer package.
//
// The sources in `projects/ngx-primer/styles/` are small CSS files that `@import`
// the Primitives from `@primer/primitives` and each other. Angular apps inside this
// workspace (the docs app) consume them as they are. For the published package this
// script inlines every `@import`, so each file in `dist/ngx-primer/styles/` is
// self-contained and works with any bundler or a plain `<link>`. The Primitives'
// content is copied byte for byte; nothing is rewritten.
//
// It also completes the package: it copies README.md (the repo's README is the package's
// README too), LICENSE, and THIRD_PARTY_LICENSES into it, and removes
// `publishConfig.directory` from its package.json. That field tells Changesets to publish
// `dist/ngx-primer` instead of the sources; it means nothing inside the published package.
//
// Usage: node scripts/build-styles.mjs (runs after `ng build ngx-primer`)

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'projects/ngx-primer/styles');
const distPackage = join(root, 'dist/ngx-primer');
const distDir = join(distPackage, 'styles');
const require = createRequire(join(root, 'package.json'));

const IMPORT = /^@import\s+(['"])([^'"]+)\1\s*;[ \t]*$/gm;

function resolveImport(specifier, fromFile) {
  if (specifier.startsWith('./') || specifier.startsWith('../')) {
    return resolve(dirname(fromFile), specifier);
  }
  return require.resolve(specifier);
}

function inline(file, stack = []) {
  if (stack.includes(file)) {
    throw new Error(
      `Circular @import: ${[...stack, file].map((f) => relative(root, f)).join(' -> ')}`,
    );
  }
  const css = readFileSync(file, 'utf8');
  if (/@import\b/.test(css.replace(IMPORT, ''))) {
    throw new Error(
      `${relative(root, file)}: only plain \`@import '<path>';\` lines are supported`,
    );
  }
  return css.replace(IMPORT, (_line, _quote, specifier) => {
    const target = resolveImport(specifier, file);
    return inline(target, [...stack, file]).trimEnd();
  });
}

function cssFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(path);
    return entry.name.endsWith('.css') ? [path] : [];
  });
}

// Every Theme in @primer/primitives must ship as `ngx-primer/styles/themes/<name>.css`.
const primitivesThemes = dirname(
  require.resolve('@primer/primitives/dist/css/functional/themes/light.css'),
);
const missing = readdirSync(primitivesThemes)
  .filter((name) => name.endsWith('.css'))
  .filter((name) => !existsSync(join(srcDir, 'themes', name)));
if (missing.length > 0) {
  throw new Error(`Themes missing in projects/ngx-primer/styles/themes/: ${missing.join(', ')}`);
}

if (!existsSync(distPackage)) {
  throw new Error('dist/ngx-primer does not exist. Run `ng build ngx-primer` first.');
}

for (const file of cssFiles(srcDir)) {
  const out = join(distDir, relative(srcDir, file));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, inline(file));
}

for (const name of ['README.md', 'LICENSE', 'THIRD_PARTY_LICENSES']) {
  copyFileSync(join(root, name), join(distPackage, name));
}

const manifestPath = join(distPackage, 'package.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (manifest.publishConfig) {
  delete manifest.publishConfig.directory;
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

console.log(`Styles written to ${relative(root, distDir)}`);
