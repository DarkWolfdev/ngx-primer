// @ts-check
// Adds `404.html` to the prerendered docs (runs after `ng build docs` as `postbuild:docs`).
//
// GitHub Pages answers every unknown path with the site's `404.html`. The static build writes
// none, so this copies the client-side shell (`index.csr.html`): it loads the app, whose
// router shows the "Page not found" page for the unknown path.

import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const browser = resolve(dirname(fileURLToPath(import.meta.url)), '../../dist/docs/browser');
const shell = join(browser, 'index.csr.html');

if (!existsSync(shell)) {
  throw new Error(`${shell} does not exist. Run \`ng build docs\` first.`);
}
copyFileSync(shell, join(browser, '404.html'));
console.log('404.html written to dist/docs/browser');
