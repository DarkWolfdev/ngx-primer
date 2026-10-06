// Seam 2: the Getting started guide (its live form and axe on the whole page) and the docs'
// `404.html` for unknown paths, as GitHub Pages serves it.

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { formatViolations, WCAG_TAGS } from './docs-examples';

async function openGuide(page: Page) {
  await page.goto('getting-started/');
  await expect(page.locator('html')).toHaveAttribute('data-docs-ready', '');
}

test.describe('Getting started guide', () => {
  test('is prerendered and linked from the Guides navigation', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('html')).toHaveAttribute('data-docs-ready', '');
    await page
      .getByRole('navigation', { name: 'Docs' })
      .getByRole('link', { name: 'Getting started' })
      .click();

    await expect(page).toHaveURL(/\/ngx-primer\/getting-started$/);
    await expect(page).toHaveTitle('Getting started – ngx-primer');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Getting started');

    const response = await page.request.get('getting-started/');
    expect(response.status()).toBe(200);
    expect(await response.text()).toMatch(/<h1\b[^>]*>Getting started<\/h1>/);
  });

  test('shows the install command, the styles, the provider, and the form code', async ({
    page,
  }) => {
    await openGuide(page);
    const code = page.locator('pre code');

    await expect(code.filter({ hasText: 'npm install ngx-primer' })).toHaveCount(1);
    await expect(code.filter({ hasText: '"ngx-primer/styles/all.css"' })).toHaveCount(1);
    await expect(code.filter({ hasText: 'providePrimerTheme(' })).toHaveCount(1);
    await expect(code.filter({ hasText: 'export class ProfileForm' })).toHaveCount(1);
  });

  test('runs the first form: Validation Message on an empty submit, saved with a name', async ({
    page,
  }) => {
    await openGuide(page);
    const demo = page.locator('[data-getting-started-demo]');
    const name = demo.getByRole('textbox', { name: 'Name' });

    await expect(name).toHaveAccessibleDescription('Shown on your profile');
    await demo.getByRole('button', { name: 'Save' }).click();

    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveAccessibleDescription('Enter your name Shown on your profile');
    await expect(demo.getByRole('status')).toHaveText('');

    await name.fill('Mona');
    await expect(name).not.toHaveAttribute('aria-invalid', 'true');
    await name.press('Enter');
    await expect(demo.getByRole('status')).toHaveText('Saved Mona');
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`has no axe violations in the ${colorScheme} Color Mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await openGuide(page);
      // Check the page with the Validation Message shown, too.
      await page
        .locator('[data-getting-started-demo]')
        .getByRole('button', { name: 'Save' })
        .click();
      await expect(page.getByText('Enter your name', { exact: true })).toBeVisible();

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

      expect(
        results.violations.map((violation) => violation.id),
        formatViolations(results.violations),
      ).toEqual([]);
    });
  }
});

test('an unknown path gets the 404 page, which shows "Page not found"', async ({ page }) => {
  const response = await page.goto('does-not-exist/');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});
