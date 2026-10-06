// Seam 2: the docs' Theme switcher and `?theme=` load every Theme of @primer/primitives on
// demand and apply it through the Theme service of `ngx-primer/theme`.

import { expect, test, type Page } from '@playwright/test';
import { ALL_THEMES, rootBackground, themeBackground } from './docs-examples';

async function waitForDocs(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('data-docs-ready', '');
}

test.describe('Theme switcher', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  });

  for (const { name, colorScheme } of ALL_THEMES) {
    test(`?theme=${name} loads and applies the Theme`, async ({ page }) => {
      await page.goto(`examples/button/default/?theme=${name}`);
      await waitForDocs(page);

      const html = page.locator('html');
      await expect(html).toHaveAttribute('data-color-mode', colorScheme);
      await expect(html).toHaveAttribute(`data-${colorScheme}-theme`, name);
      expect(await rootBackground(page)).toBe(themeBackground(name));
    });
  }

  test('switches the Color Mode and Themes and remembers the choice', async ({ page }) => {
    await page.goto('theming/');
    await waitForDocs(page);
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-color-mode', 'auto');
    expect(await rootBackground(page)).toBe(themeBackground('light'));

    await page.getByLabel('Dark Theme').selectOption({ label: 'Dark dimmed' });
    await page.getByLabel('Color Mode').selectOption({ label: 'Dark' });

    await expect(html).toHaveAttribute('data-color-mode', 'dark');
    await expect(html).toHaveAttribute('data-dark-theme', 'dark_dimmed');
    await expect.poll(() => rootBackground(page)).toBe(themeBackground('dark_dimmed'));

    await page.getByLabel('Light Theme').selectOption({ label: 'Light tritanopia' });
    await page.getByLabel('Color Mode').selectOption({ label: 'Light' });
    await expect(html).toHaveAttribute('data-light-theme', 'light_tritanopia');
    await expect.poll(() => rootBackground(page)).toBe(themeBackground('light_tritanopia'));

    await page.reload();
    await waitForDocs(page);
    await expect(html).toHaveAttribute('data-color-mode', 'light');
    await expect(html).toHaveAttribute('data-light-theme', 'light_tritanopia');
    await expect(html).toHaveAttribute('data-dark-theme', 'dark_dimmed');
    await expect(page.getByLabel('Dark Theme')).toHaveValue('dark_dimmed');
  });
});
