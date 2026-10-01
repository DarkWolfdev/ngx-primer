// @ts-check
// Bundle check for the Octicon constants: an app that imports two Octicons from the built
// package must contain exactly those two. Bundles a tiny app with esbuild (the bundler behind
// Angular's application builder) against `dist/ngx-primer`, minified and tree-shaken, and
// counts the Octicons in the output. A second bundle that imports every Octicon proves the
// count works.
//
// Usage: node scripts/octicons/bundle-check.mjs (after `npm run build:lib`)

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

/**
 * Bundles `source` (an app's entry module) against the built package and returns the names of
 * the Octicons in the output.
 *
 * @param {string} packageDir `dist/ngx-primer`
 * @param {string} source
 * @returns {Promise<{ names: string[], bytes: number }>}
 */
export async function bundledOcticons(packageDir, source) {
  const manifest = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'));
  const result = await build({
    stdin: { contents: source, resolveDir: packageDir, loader: 'js' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    minify: true,
    treeShaking: true,
    external: ['@angular/*', 'rxjs', 'tslib'],
    logLevel: 'silent',
    plugins: [
      {
        name: 'ngx-primer-dist',
        setup(pluginBuild) {
          // Resolve `ngx-primer/<entry>` through the built package's `exports`, as an app does.
          pluginBuild.onResolve({ filter: /^ngx-primer(\/|$)/ }, ({ path }) => {
            const subpath = `.${path.slice('ngx-primer'.length)}`;
            const target = manifest.exports?.[subpath]?.default;
            if (!target) return { errors: [{ text: `${path} is not exported by ${packageDir}` }] };
            return { path: join(packageDir, target) };
          });
        },
      },
    ],
  });
  const code = result.outputFiles[0].text;
  // Every constant is `{name:"<octicon>",heights:{…}}`.
  const names = [...code.matchAll(/name:"([a-z0-9-]+)",heights:/g)].map((match) => match[1]);
  return { names: names.sort(), bytes: Buffer.byteLength(code) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), '../../..');
  const packageDir = join(root, 'dist/ngx-primer');
  if (!existsSync(join(packageDir, 'package.json'))) {
    console.error('Octicon bundle check: build the package first (npm run build:lib).');
    process.exit(1);
  }

  const app = await bundledOcticons(
    packageDir,
    `import { PrOcticon, CheckIcon, XIcon } from 'ngx-primer/octicons';
     console.log(PrOcticon, CheckIcon, XIcon);`,
  );
  const all = await bundledOcticons(
    packageDir,
    `import * as octicons from 'ngx-primer/octicons'; console.log(octicons);`,
  );

  const problems = [];
  if (JSON.stringify(app.names) !== JSON.stringify(['check', 'x'])) {
    problems.push(`an app importing CheckIcon and XIcon contains: ${app.names.join(', ')}`);
  }
  if (all.names.length < 300) {
    problems.push(`a bundle of all Octicons shows only ${all.names.length}; the count is broken`);
  }
  if (problems.length > 0) {
    console.error(`Octicon bundle check failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log(
    `Octicon bundle check: an app importing CheckIcon and XIcon contains only those ` +
      `(${(app.bytes / 1024).toFixed(1)} kB without Angular); all ${all.names.length} ` +
      `Octicons would be ${(all.bytes / 1024).toFixed(1)} kB.`,
  );
}
