// Seam 2: every prerendered Component page follows the page template (facts, examples, API,
// accessibility) and has zero axe violations in every tested Theme. The Button page also
// proves that facts and API come from port.json and the library's code.

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_DIST, formatViolations, THEMES, WCAG_TAGS, type Theme } from './docs-examples';

/** Every Component page the docs build prerendered (`components/<slug>/index.html`). */
function listComponentPages(): string[] {
  const root = join(DOCS_DIST, 'components');
  if (!existsSync(root)) {
    throw new Error(`No prerendered Component pages in ${root}. Run \`npm run build:docs\` first.`);
  }
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, 'index.html')))
    .map((entry) => entry.name)
    .sort();
}

async function openComponentPage(page: Page, slug: string, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme.colorScheme, reducedMotion: 'reduce' });
  await page.goto(`components/${slug}/?theme=${theme.name}`);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-docs-ready', '');
  await expect(html).toHaveAttribute(`data-${theme.colorScheme}-theme`, theme.name);
}

for (const slug of listComponentPages()) {
  test.describe(`components/${slug}`, () => {
    for (const theme of THEMES) {
      test(theme.name, async ({ page }, testInfo) => {
        await openComponentPage(page, slug, theme);
        const main = page.getByRole('main');
        await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
        for (const section of ['Examples', 'API', 'Accessibility']) {
          await expect(main.getByRole('heading', { level: 2, name: section })).toBeVisible();
        }
        await expect(main.getByRole('term').filter({ hasText: 'Status' }).first()).toBeVisible();

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        await testInfo.attach('axe-results.json', {
          body: JSON.stringify(results, null, 2),
          contentType: 'application/json',
        });
        expect(
          results.violations.map((violation) => violation.id),
          `axe violations on components/${slug}:\n${formatViolations(results.violations)}`,
        ).toEqual([]);
      });
    }
  });
}

test('the Button page shows its port.json facts and the API from the code', async ({ page }) => {
  await openComponentPage(page, 'button', THEMES[0]);
  const main = page.getByRole('main');

  await expect(main.getByRole('definition').filter({ hasText: 'experimental' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Button in Primer' })).toHaveAttribute(
    'href',
    'https://primer.style/product/components/button/',
  );
  await expect(
    main.getByRole('definition').filter({ hasText: '@primer/react@38.40.0' }),
  ).toBeVisible();

  await expect(main.getByRole('heading', { level: 3, name: 'PrButton' })).toBeVisible();
  const inputs = main.getByRole('region', { name: 'Inputs' });
  const variant = inputs.getByRole('row', { name: /^variant\b/ });
  await expect(variant.getByRole('cell').nth(0)).toHaveText('PrButtonVariant');
  await expect(variant.getByRole('cell').nth(1)).toHaveText("'default'");
  await expect(
    inputs
      .getByRole('row', { name: /^size\b/ })
      .getByRole('cell')
      .nth(1),
  ).toHaveText("'medium'");
  await expect(
    main.getByRole('region', { name: 'Slots' }).getByRole('rowheader', { name: 'Default' }),
  ).toBeVisible();
  await expect(main.getByRole('heading', { level: 4, name: 'PrButtonVariant' })).toBeVisible();
});

test('an example shows its preview, its code, a Copy button, and a link to its own page', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openComponentPage(page, 'button', THEMES[0]);
  const example = page.getByRole('region', { name: 'Default', exact: true });

  await expect(example.locator('[data-example="button/default"]')).toBeVisible();
  await expect(example.locator('pre code')).toHaveText('<button prButton>Default</button>');
  await expect(
    example.getByRole('link', { name: 'Open Default example on its own' }),
  ).toHaveAttribute('href', /\/examples\/button\/default$/);

  await example.getByRole('button', { name: 'Copy Default example code' }).click();
  await expect(example.getByRole('status')).toHaveText('Copied Default example code');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    '<button prButton>Default</button>',
  );
});

test('long example code starts collapsed and expands', async ({ page }) => {
  await openComponentPage(page, 'banner', THEMES[0]);
  const example = page.getByRole('region', { name: 'Dismiss', exact: true });
  const code = example.locator('pre');
  const collapsedHeight = (await code.boundingBox())!.height;

  const toggle = example.getByRole('button', { name: 'Show full code' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveAttribute('aria-controls', (await code.getAttribute('id'))!);
  await toggle.click();

  await expect(example.getByRole('button', { name: 'Show less code' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  expect((await code.boundingBox())!.height).toBeGreaterThan(collapsedHeight);
});

test("the docs text uses Mona Sans, examples keep the Components' font stack", async ({ page }) => {
  const monaSansFiles = () =>
    page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((entry) => entry.name)
        .filter((name) => /mona-sans/.test(name)),
    );
  const fontOf = (locator: Locator) =>
    locator.evaluate((element) => getComputedStyle(element).fontFamily);

  await openComponentPage(page, 'button', THEMES[0]);
  await page.evaluate(() => document.fonts.ready);
  const main = page.getByRole('main');
  expect(await fontOf(main.getByRole('heading', { level: 1 }))).toMatch(/^"Mona Sans Variable"/);
  expect(await monaSansFiles()).not.toEqual([]);
  const inPreview = await fontOf(page.locator('[data-example="button/default"] button'));
  expect(inPreview).not.toContain('Mona Sans Variable');

  // The example's own page (Seam 2's screenshots) neither uses nor downloads the font.
  await page.goto('examples/button/default/?theme=light');
  await expect(page.locator('html')).toHaveAttribute('data-docs-ready', '');
  await page.evaluate(() => document.fonts.ready);
  expect(await fontOf(page.locator('[data-example="button/default"] button'))).toBe(inPreview);
  expect(await monaSansFiles()).toEqual([]);
});
