// Seam 2: the "All Octicons" overview on the Octicon page. It is a lazily loaded `@defer` block,
// so the prerendered page only has a placeholder; here it loads, filters, and passes axe.

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { formatViolations, THEMES, WCAG_TAGS, type Theme } from './docs-examples';

async function openOverview(page: Page, theme: Theme) {
  await page.emulateMedia({ colorScheme: theme.colorScheme, reducedMotion: 'reduce' });
  await page.goto(`components/octicons/?theme=${theme.name}`);
  await expect(page.locator('html')).toHaveAttribute('data-docs-ready', '');
  const section = page.getByRole('region', { name: 'All Octicons' });
  await section.scrollIntoViewIfNeeded();
  const list = section.getByRole('list', { name: 'Octicons' });
  await expect(list.getByRole('listitem').first()).toBeVisible();
  return { section, list };
}

test('the overview lists every Octicon with the constant to import', async ({ page }) => {
  const { section, list } = await openOverview(page, THEMES[0]);

  await expect(section.getByRole('status')).toHaveText(/Showing all \d{3} Octicons\./);
  const count = Number(/(\d+)/.exec((await section.getByRole('status').textContent()) ?? '')![1]);
  await expect(list.getByRole('listitem')).toHaveCount(count);
  const check = list.getByRole('listitem').filter({ hasText: 'CheckIcon' }).first();
  await expect(check).toContainText('check');
  await expect(check.locator('svg.octicon-check')).toHaveAttribute('aria-hidden', 'true');
});

test('the overview filters by name and keyword', async ({ page }) => {
  const { section, list } = await openOverview(page, THEMES[0]);
  const search = section.getByRole('searchbox', { name: 'Search Octicons' });

  await search.fill('x-circle');
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await expect(list).toContainText('XCircleIcon');
  await expect(list).toContainText('XCircleFillIcon');
  await expect(section.getByRole('status')).toHaveText(/2 of \d+ Octicons match “x-circle”\./);

  // `check` has the keyword "confirm".
  await search.fill('confirm');
  await expect(list.getByRole('listitem').filter({ hasText: 'CheckIcon' })).toHaveCount(1);

  await search.fill('no octicon has this name');
  await expect(list.getByRole('listitem')).toHaveCount(0);
  await expect(section.getByRole('status')).toContainText('0 of');
});

for (const theme of THEMES) {
  test(`the loaded overview has no axe violations › ${theme.name}`, async ({ page }) => {
    const { section } = await openOverview(page, theme);
    await section.getByRole('searchbox', { name: 'Search Octicons' }).fill('alert');

    const results = await new AxeBuilder({ page })
      .include('#all-octicons')
      .include('app-octicon-overview')
      .withTags(WCAG_TAGS)
      .analyze();
    expect(
      results.violations.map((violation) => violation.id),
      `axe violations in the Octicon overview:\n${formatViolations(results.violations)}`,
    ).toEqual([]);
  });
}
