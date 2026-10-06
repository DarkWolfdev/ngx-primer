// Seam 2: the Theming guide shows the Theme service's live state, lists every Theme with its
// stylesheet, and has zero axe violations in both Color Modes. The Theme switcher in the Docs
// Shell has its own spec (theme-switcher.e2e.ts).

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  ALL_THEMES,
  formatViolations,
  rootBackground,
  themeBackground,
  WCAG_TAGS,
} from './docs-examples';

async function openGuide(page: Page) {
  await page.goto('theming/');
  await expect(page.locator('html')).toHaveAttribute('data-docs-ready', '');
}

test.describe('Theming guide', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  });

  test('lists every Theme with its stylesheet', async ({ page }) => {
    await openGuide(page);
    const table = page.getByRole('table', { name: 'Themes and their stylesheets' });

    for (const { name } of ALL_THEMES) {
      const row = table.getByRole('row').filter({ has: page.getByText(name, { exact: true }) });
      await expect(row).toContainText(`ngx-primer/styles/themes/${name.replaceAll('_', '-')}.css`);
    }
  });

  test('follows the system setting in Color Mode auto', async ({ page }) => {
    await openGuide(page);
    expect(await rootBackground(page)).toBe(themeBackground('light'));
    await expect(page.getByText(/which resolves to\s+light/)).toBeVisible();

    await page.emulateMedia({ colorScheme: 'dark' });

    await expect.poll(() => rootBackground(page)).toBe(themeBackground('dark'));
    await expect(page.getByText(/which resolves to\s+dark/)).toBeVisible();
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`has no axe violations in the ${colorScheme} Color Mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await openGuide(page);

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

      expect(
        results.violations.map((violation) => violation.id),
        `axe violations on theming/:\n${formatViolations(results.violations)}`,
      ).toEqual([]);
    });
  }
});
