import { defineConfig, devices } from '@playwright/test';

// Seam 2: Playwright against the prerendered docs app (see CONTRIBUTING.md, "Docs examples").

/** Override with E2E_PORT when several checkouts run Seam 2 at once. */
const PORT = Number(process.env['E2E_PORT'] ?? 4310);
/** GitHub Pages base href, as in the production build of the docs app (angular.json). */
const BASE = '/ngx-primer/';
const inCI = !!process.env['CI'];
/**
 * WebSocket endpoint of a Linux browser in Docker (`npm run e2e:docker`, `npm run e2e:update`).
 * Tests and the static server then still run on the host.
 */
const dockerBrowser = process.env['PW_DOCKER_BROWSER'];
/**
 * Screenshots are committed for Linux only (fonts and anti-aliasing differ per OS), so pixels
 * are compared only when the browser runs on Linux: in CI or in Docker. Elsewhere, Seam 2 still
 * runs axe in full and skips the screenshot assertions.
 */
const compareScreenshots = process.platform === 'linux' || !!dockerBrowser;

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: inCI,
  retries: inCI ? 1 : 0,
  reporter: inCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  // One Linux screenshot per example and Theme, grouped per Component: e2e/snapshots/button/primary.dark.png
  snapshotPathTemplate: '{testDir}/snapshots/{arg}{ext}',
  ignoreSnapshots: !compareScreenshots,
  // CI never writes screenshots; a missing one fails the run.
  updateSnapshots: inCI ? 'none' : 'missing',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css' },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}${BASE}`,
    trace: 'retain-on-failure',
    contextOptions: { reducedMotion: 'reduce' },
    connectOptions: dockerBrowser
      ? { wsEndpoint: dockerBrowser, exposeNetwork: '<loopback>' }
      : undefined,
  },
  projects: [
    {
      name: 'chromium',
      // Primer React's own visual tests use the same viewport (its Large breakpoint).
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1012, height: 768 },
        deviceScaleFactor: 1,
      },
    },
  ],
  webServer: {
    command: 'node e2e/serve-dist.mjs',
    url: `http://127.0.0.1:${PORT}${BASE}`,
    env: { PORT: String(PORT), DOCS_BASE: BASE, DOCS_DIST: 'dist/docs/browser' },
    reuseExistingServer: !inCI,
    stdout: 'pipe',
  },
});
