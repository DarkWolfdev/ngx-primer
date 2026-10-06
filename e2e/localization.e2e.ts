// Seam 2: the Localization guide lists the built-in strings of `ngx-primer/i18n`, and its live
// example switches a Spinner's screen reader text through a nested `providePrimerI18n`.

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { formatViolations, WCAG_TAGS } from './docs-examples';

async function openGuide(page: Page) {
  await page.goto('localization/');
  await expect(page.locator('html')).toHaveAttribute('data-docs-ready', '');
}

test.describe('Localization guide', () => {
  test('lists every built-in string with its English default', async ({ page }) => {
    await openGuide(page);
    const table = page.getByRole('table', { name: /Built-in strings/ });

    for (const [key, english] of [
      ['banner.dismissLabel', 'Dismiss banner'],
      ['button.loadingAnnouncement', 'Loading'],
      ['spinner.srText', 'Loading'],
    ]) {
      const row = table.getByRole('row').filter({ hasText: key });
      await expect(row.getByRole('cell').nth(1)).toHaveText(english);
    }
  });

  test('switches the Spinner text of the live example', async ({ page }) => {
    await openGuide(page);
    const demo = page.locator('[data-localization-demo]');
    const language = demo.getByLabel('Language of this example');
    await expect(language).toHaveValue('de');
    await expect(demo.getByLabel('Wird geladen')).toBeAttached();

    await language.selectOption({ label: 'Français' });
    await expect(demo.getByLabel('Chargement')).toBeAttached();
    await expect(demo.locator('code')).toHaveText('Chargement');

    await language.selectOption({ label: 'English (default)' });
    await expect(demo.getByLabel('Loading')).toBeAttached();
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`has no axe violations in the ${colorScheme} Color Mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await openGuide(page);

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

      expect(
        results.violations.map((violation) => violation.id),
        formatViolations(results.violations),
      ).toEqual([]);
    });
  }
});
