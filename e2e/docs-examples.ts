// Seam 2 helpers: find the prerendered docs examples, open one in a Theme, run axe on it.

import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import type { Result } from 'axe-core';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

/** The prerendered docs app, as deployed (built by `npm run build:docs`). */
export const DOCS_DIST = join(__dirname, '..', 'dist', 'docs', 'browser');

/** A Theme as Seam 2 opens it. `colorScheme` is emulated so Color Mode `auto` never decides. */
export interface Theme {
  /** The Theme's name, e.g. `dark_dimmed` (the `?theme=` value). */
  readonly name: string;
  readonly colorScheme: 'light' | 'dark';
}

/**
 * Every Theme of @primer/primitives 11 (light ones first), as `PR_LIGHT_THEMES` and
 * `PR_DARK_THEMES` of `ngx-primer/theme`. Every example is checked with axe in each of them.
 */
export const ALL_THEMES: readonly Theme[] = [
  'light',
  'light_high_contrast',
  'light_colorblind',
  'light_colorblind_high_contrast',
  'light_tritanopia',
  'light_tritanopia_high_contrast',
  'dark',
  'dark_high_contrast',
  'dark_dimmed',
  'dark_dimmed_high_contrast',
  'dark_colorblind',
  'dark_colorblind_high_contrast',
  'dark_tritanopia',
  'dark_tritanopia_high_contrast',
].map((name) => ({ name, colorScheme: name.startsWith('dark') ? 'dark' : 'light' }));

/**
 * The Themes with screenshots (one light, one dark, one high contrast), and the Themes the
 * Component pages and the Component-specific specs are checked in. `THEMES[0]` is `light`.
 */
export const THEMES: readonly Theme[] = ['light', 'dark', 'light_high_contrast'].map(
  (name) => ALL_THEMES.find((theme) => theme.name === name) as Theme,
);

/** WCAG 2.2 AA. `best-practice` and page-level rules stay off; the check is scoped to the example. */
export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const require = createRequire(__filename);

/** `--bgColor-default` of a Theme, read from its file in @primer/primitives. */
export function themeBackground(theme: string): string {
  const file = require.resolve(
    `@primer/primitives/dist/css/functional/themes/${theme.replaceAll('_', '-')}.css`,
  );
  const match = /--bgColor-default:\s*([^;]+);/.exec(readFileSync(file, 'utf8'));
  if (!match?.[1]) {
    throw new Error(`No --bgColor-default in ${file}`);
  }
  return match[1].trim();
}

/** The `--bgColor-default` in effect on the page's root element. */
export async function rootBackground(page: Page): Promise<string> {
  return page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--bgColor-default').trim(),
  );
}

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
  // More than the default 5 s: with every example in 14 Themes, a fully parallel run on a busy
  // machine occasionally needs longer to load the page, its lazy docs chunk, and hydrate.
  await expect(html).toHaveAttribute('data-docs-ready', '', { timeout: 15_000 });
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
  theme?: Theme,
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
  const violations = theme
    ? withoutExceptions(results.violations, theme, testInfo)
    : results.violations;
  expect(
    violations.map((violation) => violation.id),
    `axe violations in ${example.component}/${example.id}:\n${formatViolations(violations)}`,
  ).toEqual([]);
}

/**
 * A documented axe exception: findings of one rule in one Theme that come from Primer's own
 * Primitives, not from our CSS. It covers only nodes whose foreground is one of the listed
 * tokens (read from the Theme's file in @primer/primitives), so any other finding of the rule in
 * that Theme still fails. Recorded in CONTRIBUTING.md ("Accessibility").
 */
interface AxeException {
  readonly rule: string;
  readonly theme: string;
  /** Primitives whose value as the foreground color is excepted, e.g. `--fgColor-accent`. */
  readonly foregroundTokens: readonly string[];
  readonly reason: string;
}

export const AXE_EXCEPTIONS: readonly AxeException[] = [
  {
    rule: 'color-contrast',
    theme: 'dark_dimmed',
    foregroundTokens: [
      '--fgColor-accent',
      '--fgColor-danger',
      '--fgColor-done',
      '--fgColor-severe',
      '--fgColor-sponsors',
      '--button-danger-fgColor-rest',
    ],
    reason:
      "dark_dimmed's accent, danger, done, severe, and sponsors foregrounds reach only 3.5–4.3:1 " +
      'on its own backgrounds (e.g. #478be6 on #212830: 4.32:1). Primer defines them so; every ' +
      'other Theme passes with the same CSS.',
  },
];

/** A Primitive's value in a Theme, read from the Theme's file in @primer/primitives. */
function themeToken(theme: string, token: string): string | undefined {
  const file = require.resolve(
    `@primer/primitives/dist/css/functional/themes/${theme.replaceAll('_', '-')}.css`,
  );
  const css = readFileSync(file, 'utf8');
  const valueOf = (name: string) =>
    new RegExp(`(?:^|[\\s;{])${name}:\\s*([^;]+);`).exec(css)?.[1]?.trim();
  let value = valueOf(token);
  // Follow `var(--other)` references within the file.
  for (let depth = 0; value?.startsWith('var(') && depth < 5; depth++) {
    const ref = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
    value = ref ? valueOf(ref) : undefined;
  }
  return value?.toLowerCase();
}

/** Drops the nodes an `AXE_EXCEPTIONS` entry covers, and annotates the test with them. */
function withoutExceptions(violations: Result[], theme: Theme, testInfo: TestInfo): Result[] {
  const exceptions = AXE_EXCEPTIONS.filter((exception) => exception.theme === theme.name);
  if (exceptions.length === 0) return violations;
  return violations.flatMap((violation) => {
    const exception = exceptions.find((candidate) => candidate.rule === violation.id);
    if (!exception) return [violation];
    const colors = new Set(
      exception.foregroundTokens.map((token) => themeToken(theme.name, token)),
    );
    const nodes = violation.nodes.filter((node) => {
      const data = node.any[0]?.data as { fgColor?: string } | undefined;
      return !colors.has(data?.fgColor?.toLowerCase());
    });
    const excepted = violation.nodes.length - nodes.length;
    if (excepted > 0) {
      testInfo.annotations.push({
        type: `axe exception: ${violation.id} in ${theme.name}`,
        description: `${excepted} node(s): ${exception.reason}`,
      });
    }
    return nodes.length > 0 ? [{ ...violation, nodes }] : [];
  });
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
