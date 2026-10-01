// Seam 2 helpers: find the prerendered docs examples, open one in a Theme, run axe on it.

import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import type { Result } from 'axe-core';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** The prerendered docs app, as deployed (built by `npm run build:docs`). */
export const DOCS_DIST = join(__dirname, '..', 'dist', 'docs', 'browser');

/** Themes every example is checked in. `colorScheme` is emulated so Color Mode `auto` never decides. */
export const THEMES = [
  { name: 'light', colorScheme: 'light' },
  { name: 'dark', colorScheme: 'dark' },
  { name: 'light_high_contrast', colorScheme: 'light' },
] as const;
export type Theme = (typeof THEMES)[number];

/** WCAG 2.2 AA. `best-practice` and page-level rules stay off; the check is scoped to the example. */
export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export interface DocsExampleRef {
  /** Component slug = entry point name, e.g. `button`. */
  readonly component: string;
  /** Example id, unique per Component, e.g. `primary`. */
  readonly id: string;
}

/**
 * Every example the docs build prerendered (`examples/<component>/<id>/index.html`). Reading the
 * build output instead of a hand-written list means a new example is covered automatically.
 */
export function listExamples(): DocsExampleRef[] {
  const root = join(DOCS_DIST, 'examples');
  if (!existsSync(root)) {
    throw new Error(`No prerendered examples in ${root}. Run \`npm run build:docs\` first.`);
  }
  const dirs = (path: string) =>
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

/** Opens an example page in a Theme and waits until Angular has hydrated and applied the Theme. */
export async function openExample(page: Page, example: DocsExampleRef, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme.colorScheme, reducedMotion: 'reduce' });
  // Relative to `baseURL`; the trailing slash avoids GitHub Pages' redirect.
  await page.goto(`examples/${example.component}/${example.id}/?theme=${theme.name}`);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-docs-ready', '');
  await expect(html).toHaveAttribute('data-color-mode', theme.colorScheme);
  await expect(html).toHaveAttribute(`data-${theme.colorScheme}-theme`, theme.name);
  await page.evaluate(() => document.fonts.ready);
  return exampleFrame(page, example);
}

/** The padded frame around an example: what axe checks and what screenshots capture. */
export function exampleFrame(page: Page, example: DocsExampleRef): Locator {
  return page.locator(`[data-example="${example.component}/${example.id}"]`);
}

/**
 * Fails with a readable list when axe finds WCAG 2.2 AA violations inside the example frame.
 * The full axe result is attached to the test report.
 */
export async function expectNoAxeViolations(
  page: Page,
  example: DocsExampleRef,
  testInfo: TestInfo,
) {
  const results = await new AxeBuilder({ page })
    .include(`[data-example="${example.component}/${example.id}"]`)
    .withTags(WCAG_TAGS)
    .analyze();
  await testInfo.attach('axe-results.json', {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });
  if (results.incomplete.length > 0) {
    testInfo.annotations.push({
      type: 'axe: needs review',
      description: results.incomplete.map((result) => result.id).join(', '),
    });
  }
  expect(
    results.violations.map((violation) => violation.id),
    `axe violations in ${example.component}/${example.id}:\n${formatViolations(results.violations)}`,
  ).toEqual([]);
}

/**
 * Screenshot file name, stored as `e2e/snapshots/<component>/<id>[.<state>].<theme>.png`.
 * Pass a `state` (`focus`, `hover`, ...) for additional screenshots of the same example.
 */
export function snapshotName(example: DocsExampleRef, theme: Theme, state?: string): string[] {
  const parts = [example.id, state, theme.name].filter(Boolean);
  return [example.component, `${parts.join('.')}.png`];
}

export function formatViolations(violations: Result[]): string {
  return violations
    .map(
      (violation, i) =>
        `(${i + 1}) [${violation.impact}] ${violation.id}: ${violation.help}\n    ${violation.helpUrl}\n` +
        violation.nodes
          .map(
            (node) =>
              `    - ${node.target.join(' >>> ')}\n      ${node.failureSummary?.replace(/\n/g, '\n      ')}`,
          )
          .join('\n'),
    )
    .join('\n\n');
}
