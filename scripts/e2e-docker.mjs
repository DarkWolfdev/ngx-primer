// Runs Seam 2 with a Linux browser in Docker, so screenshots match the ones CI renders.
//
//   node scripts/e2e-docker.mjs [playwright test args...]
//
// Starts the official Playwright image (same version as @playwright/test, same image as CI)
// as a browser server, runs `playwright test` on the host against it, and stops the container.
// The host's static docs server is reachable from the container through Playwright's
// `exposeNetwork` (see playwright.config.ts). Requires a running Docker engine.

import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const root = resolve(import.meta.dirname, '..');
const version = JSON.parse(
  readFileSync(resolve(root, 'node_modules/@playwright/test/package.json'), 'utf8'),
).version;
const image = `mcr.microsoft.com/playwright:v${version}-noble`;
const port = Number(process.env.PW_DOCKER_PORT ?? 4320);
const name = `ngx-primer-playwright-${process.pid}`;

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();

try {
  docker('version', '--format', '{{.Server.Version}}');
} catch {
  console.error(
    'Docker engine is not reachable. Start Docker Desktop (or the Docker daemon) first.',
  );
  process.exit(1);
}

console.log(`Starting ${image} as browser server on port ${port} ...`);
docker(
  'run',
  '--detach',
  '--rm',
  '--init',
  '--ipc=host',
  '--name',
  name,
  '--publish',
  `127.0.0.1:${port}:${port}`,
  '--user',
  'pwuser',
  '--workdir',
  '/home/pwuser',
  image,
  '/bin/sh',
  '-c',
  `npx -y playwright@${version} run-server --port ${port} --host 0.0.0.0`,
);

let exitCode = 1;
try {
  const deadline = Date.now() + 180_000;
  while (!docker('logs', name).includes('Listening on')) {
    if (Date.now() > deadline) throw new Error('Browser server did not start within 3 minutes.');
    await sleep(500);
  }
  exitCode = await new Promise((done) => {
    const child = spawn('npx', ['playwright', 'test', ...process.argv.slice(2)], {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env: { ...process.env, PW_DOCKER_BROWSER: `ws://127.0.0.1:${port}/` },
    });
    child.on('exit', (code) => done(code ?? 1));
  });
} finally {
  try {
    docker('stop', name);
  } catch {
    // Already gone (`--rm`).
  }
}
process.exit(exitCode);
