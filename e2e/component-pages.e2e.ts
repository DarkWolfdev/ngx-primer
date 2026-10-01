// Seam 2: every prerendered Component page follows the page template (facts, examples, API,
// accessibility) and has zero axe violations in every tested Theme. The Button page also
// proves that facts and API come from port.json and the library's code.

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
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
