// Smoke test of the packed package in a freshly generated Angular app (`npm run smoke`).
//
// 1. Builds the library (unless --skip-build) and packs `dist/ngx-primer` with `npm pack`.
// 2. Generates a new Angular 22 app with server rendering (`ng new --ssr`) OUTSIDE the repo,
//    so nothing resolves to the workspace's sources or node_modules.
// 3. Sets it up exactly as the Getting started guide says: `all.css` in angular.json,
//    `providePrimerTheme` in app.config.ts, and the guide's form component (read from
//    projects/docs/src/app/guides/getting-started-code.ts). The README's form is added too.
// 4. Installs the tarball, runs `ng build` (which prerenders `/`), starts the generated
//    Node.js server, and checks the prerendered page and a server-rendered route (`/ssr`).
// 5. With --browser: opens the server-rendered page in Chromium (Playwright), checks that it
//    hydrates without console errors, and submits the form.
//
// Options: --skip-build, --browser, --keep (keep the app), --dir <path> (default: a new
// folder in the OS temp dir), --port <n> (default 4390), --cli <version> (default: the
// major of the workspace's @angular/cli).
// It needs network access (npm registry). Exit code 0 = passed, 1 = failed.

import { spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(join(root, 'package.json'));

const { values: args } = parseArgs({
  options: {
    'skip-build': { type: 'boolean', default: false },
    browser: { type: 'boolean', default: false },
    keep: { type: 'boolean', default: false },
    dir: { type: 'string' },
    port: { type: 'string', default: '4390' },
    cli: { type: 'string' },
  },
});

const APP = 'smoke-app';
const port = Number(args.port);
const cliVersion = args.cli ?? String(require('@angular/cli/package.json').version.split('.')[0]);
const workDir = args.dir ? resolve(args.dir) : mkdtempSync(join(tmpdir(), 'ngx-primer-smoke-'));
const appDir = join(workDir, APP);
const env = { ...process.env, NG_CLI_ANALYTICS: 'false', NG_FORCE_TTY: 'false', CI: 'true' };

function step(message) {
  console.log(`\n▶ ${message}`);
}

/** Runs npm (the npm that runs this script, if any) and resolves with its output. */
function npm(argv, cwd, { quiet = false } = {}) {
  const npmCli = process.env.npm_execpath;
  const [command, prefix, shell] =
    npmCli && /npm-cli\.[cm]?js$/.test(npmCli)
      ? [process.execPath, [npmCli], false]
      : ['npm', [], process.platform === 'win32'];
  return run(command, [...prefix, ...argv], cwd, { quiet, shell });
}

function run(command, argv, cwd, { quiet = false, shell = false } = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, argv, { cwd, env, shell, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    const collect = (chunk) => {
      output += chunk;
      if (!quiet) process.stdout.write(chunk);
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolvePromise(output);
      else {
        if (quiet) process.stdout.write(output);
        reject(new Error(`\`${[command, ...argv].join(' ')}\` exited with ${code} in ${cwd}`));
      }
    });
  });
}

/** Loads the Getting started guide's code (a TypeScript file of plain string constants). */
async function guideCode() {
  const ts = require('typescript');
  const file = join(root, 'projects/docs/src/app/guides/getting-started-code.ts');
  const js = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}

/** The README's form: the first `ts` code block after "## A first form". */
function readmeForm() {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  const section = readme.slice(readme.indexOf('## A first form'));
  const block = /```ts\n([\s\S]*?)\n```/.exec(section);
  if (!block) throw new Error('README.md: no ts code block after "## A first form"');
  return block[1];
}

function edit(file, change) {
  const path = join(appDir, file);
  const before = readFileSync(path, 'utf8');
  const after = change(before);
  if (after === before) throw new Error(`${file}: the generated file has an unexpected shape`);
  writeFileSync(path, after);
}

function expectIncludes(label, html, needles) {
  const missing = needles.filter((needle) =>
    typeof needle === 'string' ? !html.includes(needle) : !needle.test(html),
  );
  if (missing.length > 0) {
    throw new Error(`${label} lacks: ${missing.map(String).join(', ')}`);
  }
  console.log(`  ok: ${label}`);
}

/** What the server HTML of the app must contain. */
const SERVER_HTML = [
  'data-color-mode="auto"',
  'data-light-theme="light"',
  'data-dark-theme="dark"',
  /<pr-form-control\b/,
  // The Form Control wires its label to the input.
  /<label\b[^>]*\bfor="pr-form-control-1"/,
  /<input\b[^>]*\bid="pr-form-control-1"/,
  '>Name<',
  /<input\b[^>]*class="[^"]*pr-TextInputBaseWrapper/,
  /<button\b[^>]*class="[^"]*pr-Button\b[^>]*data-variant="primary"/,
  /aria-describedby="[^"]*caption/,
  'Shown on your profile',
  /<app-name-form\b/,
  // The style loader puts the Directives' styles into the server HTML.
  /<style\b[^>]*>[^<]*\.pr-TextInputBaseWrapper/,
  // Hydration annotations.
  /ngh="?\d/,
];

async function serverStarted(url) {
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error(`The server did not start at ${url}`);
}

async function checkInBrowser(base) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') {
        errors.push(`${message.type()}: ${message.text()}`);
      }
    });
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

    await page.goto(`${base}/ssr`);
    await page.waitForFunction(() => document.body.dataset['smokeReady'] === 'true');
    const form = page.locator('app-profile-form');
    await form.getByRole('button', { name: 'Save' }).click();
    await form.getByText('Enter your name', { exact: true }).waitFor();
    await form.getByRole('textbox', { name: 'Name' }).fill('Mona');
    await form.getByRole('button', { name: 'Save' }).click();
    await form.getByText('Saved Mona').waitFor();

    const colorMode = await page.locator('html').getAttribute('data-color-mode');
    if (colorMode !== 'auto') throw new Error(`data-color-mode is ${colorMode}, not auto`);
    if (errors.length > 0) throw new Error(`Console errors:\n${errors.join('\n')}`);
    console.log('  ok: hydrates without console errors, the form validates and submits');
  } finally {
    await browser.close();
  }
}

async function main() {
  console.log(`Smoke test in ${workDir}`);
  mkdirSync(workDir, { recursive: true });
  if (existsSync(appDir)) rmSync(appDir, { recursive: true, force: true });

  if (!args['skip-build']) {
    step('Building the library');
    await npm(['run', 'build:lib'], root, { quiet: true });
  }
  const dist = join(root, 'dist/ngx-primer');
  if (!existsSync(join(dist, 'package.json'))) {
    throw new Error('dist/ngx-primer does not exist. Run `npm run build:lib` first.');
  }

  step('Packing dist/ngx-primer');
  for (const file of readdirSync(workDir).filter((f) => f.endsWith('.tgz'))) {
    rmSync(join(workDir, file));
  }
  await npm(['pack', dist, '--pack-destination', workDir], root, { quiet: true });
  const tarball = readdirSync(workDir).find((f) => /^ngx-primer-.*\.tgz$/.test(f));
  if (!tarball) throw new Error('npm pack wrote no tarball');
  console.log(`  ${tarball}`);

  step(`Generating a new app with @angular/cli@${cliVersion} (ng new --ssr)`);
  await npm(
    [
      'exec',
      '--yes',
      '--package',
      `@angular/cli@${cliVersion}`,
      '--',
      'ng',
      'new',
      APP,
      '--ssr',
      '--routing',
      '--style=css',
      '--skip-git',
      '--skip-install',
      '--skip-tests',
      '--ai-config=none',
      '--package-manager=npm',
      '--defaults',
      '--interactive=false',
    ],
    workDir,
    { quiet: true },
  );

  step('Setting the app up as the Getting started guide says');
  const code = await guideCode();
  const angularJson = JSON.parse(readFileSync(join(appDir, 'angular.json'), 'utf8'));
  const build = angularJson.projects[APP].architect.build.options;
  build.styles = ['ngx-primer/styles/all.css', ...build.styles];
  writeFileSync(join(appDir, 'angular.json'), `${JSON.stringify(angularJson, null, 2)}\n`);

  edit('src/app/app.config.ts', (source) =>
    source
      .replace(/^/, "import { providePrimerTheme } from 'ngx-primer/theme';\n")
      .replace(
        /providers:\s*\[/,
        "providers: [\n    providePrimerTheme({ colorMode: 'auto', lightTheme: 'light', darkTheme: 'dark' }),",
      ),
  );
  writeFileSync(join(appDir, 'src/app/profile-form.ts'), `${code.PROFILE_FORM_CODE}\n`);
  writeFileSync(join(appDir, 'src/app/name-form.ts'), `${readmeForm()}\n`);
  writeFileSync(
    join(appDir, 'src/app/app.ts'),
    `import { afterNextRender, ApplicationRef, Component, inject } from '@angular/core';
import { NameForm } from './name-form';
import { ProfileForm } from './profile-form';

@Component({
  selector: 'app-root',
  imports: [NameForm, ProfileForm],
  template: \`
    <main>
      <h1>ngx-primer smoke test</h1>
      <app-profile-form />
      <app-name-form />
    </main>
  \`,
})
export class App {
  constructor() {
    const appRef = inject(ApplicationRef);
    afterNextRender(() => {
      void appRef.whenStable().then(() => (document.body.dataset['smokeReady'] = 'true'));
    });
  }
}
`,
  );
  rmSync(join(appDir, 'src/app/app.html'));
  rmSync(join(appDir, 'src/app/app.css'));
  // `/` is prerendered at build time, `/ssr` is rendered by the server on every request.
  edit('src/app/app.routes.ts', (source) =>
    source.replace(
      /routes:\s*Routes\s*=\s*\[\s*\]/,
      "routes: Routes = [\n  { path: '', children: [] },\n  { path: 'ssr', children: [] },\n]",
    ),
  );
  edit('src/app/app.routes.server.ts', (source) =>
    source.replace(
      /serverRoutes:\s*ServerRoute\[\]\s*=\s*\[/,
      "serverRoutes: ServerRoute[] = [\n  { path: 'ssr', renderMode: RenderMode.Server },",
    ),
  );
  const pkg = JSON.parse(readFileSync(join(appDir, 'package.json'), 'utf8'));
  pkg.dependencies['ngx-primer'] = `file:../${tarball}`;
  writeFileSync(join(appDir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);

  step('Installing the app with the packed ngx-primer');
  await npm(['install', '--no-audit', '--no-fund'], appDir, { quiet: true });
  const installed = JSON.parse(
    readFileSync(join(appDir, 'node_modules/ngx-primer/package.json'), 'utf8'),
  );
  console.log(`  ngx-primer@${installed.version} from ${tarball}`);

  step('Building and prerendering (ng build)');
  const buildOutput = await npm(['run', 'build'], appDir, { quiet: true });
  const warnings = buildOutput.split('\n').filter((line) => /WARNING/.test(line));
  console.log(warnings.length > 0 ? warnings.join('\n') : '  no build warnings');

  step('Checking the prerendered page');
  const prerendered = readFileSync(join(appDir, `dist/${APP}/browser/index.html`), 'utf8');
  expectIncludes('prerendered /', prerendered, SERVER_HTML);
  const css = readdirSync(join(appDir, `dist/${APP}/browser`)).find((f) =>
    /^styles.*\.css$/.test(f),
  );
  if (!css) throw new Error('The build has no global stylesheet');
  expectIncludes(
    `global stylesheet ${css}`,
    readFileSync(join(appDir, `dist/${APP}/browser`, css), 'utf8'),
    ['[data-color-mode', '--fgColor-default', '--base-size-16'],
  );

  step('Rendering on the server (node dist/.../server.mjs)');
  const server = spawn(process.execPath, [join(appDir, `dist/${APP}/server/server.mjs`)], {
    cwd: appDir,
    // Angular's SSR rejects requests for hosts it does not know (SSRF protection).
    env: { ...env, PORT: String(port), NG_ALLOWED_HOSTS: 'localhost' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  server.stdout.on('data', (chunk) => (serverLog += chunk));
  server.stderr.on('data', (chunk) => (serverLog += chunk));
  const base = `http://localhost:${port}`;
  try {
    await serverStarted(base);
    for (const path of ['/', '/ssr']) {
      const response = await fetch(base + path);
      if (response.status !== 200) throw new Error(`GET ${path}: ${response.status}`);
      expectIncludes(`GET ${path}`, await response.text(), SERVER_HTML);
    }
    if (args.browser) {
      step('Hydrating in Chromium');
      await checkInBrowser(base);
    }
    if (/error/i.test(serverLog)) throw new Error(`The server logged an error:\n${serverLog}`);
  } finally {
    server.kill();
  }

  console.log(`\n✔ Smoke test passed (ngx-primer@${installed.version}, ${tarball})`);
}

try {
  await main();
  if (!args.keep && !args.dir) rmSync(workDir, { recursive: true, force: true });
} catch (error) {
  console.error(`\n✖ Smoke test failed: ${error instanceof Error ? error.message : error}`);
  console.error(`  The app is kept in ${appDir}`);
  process.exitCode = 1;
}
