// Seam 2: the docs' Theme switcher and `?theme=` load every Theme of @primer/primitives on
// demand and apply it through the Theme service of `ngx-primer/theme`.

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

/** Every Theme of @primer/primitives 11 (light ones first), as in `PR_LIGHT_THEMES`/`PR_DARK_THEMES`. */
const ALL_THEMES = [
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
];

const require = createRequire(__filename);

/** `--bgColor-default` of a Theme, read from its file in @primer/primitives. */
function backgroundOf(theme: string): string {
  const file = require.resolve(
    `@primer/primitives/dist/css/functional/themes/${theme.replaceAll('_', '-')}.css`,
  );
  const match = /--bgColor-default:\s*([^;]+);/.exec(readFileSync(file, 'utf8'));
  if (!match?.[1]) {
    throw new Error(`No --bgColor-default in ${file}`);
  }
  return match[1].trim();
}

async function rootBackground(page: Page): Promise<string> {
  return page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--bgColor-default').trim(),
  );
}

async function waitForDocs(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('data-docs-ready', '');
}

test.describe('Theme switcher', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  });

  for (const theme of ALL_THEMES) {
    test(`?theme=${theme} loads and applies the Theme`, async ({ page }) => {
      const colorMode = theme.startsWith('dark') ? 'dark' : 'light';

      await page.goto(`examples/button/default/?theme=${theme}`);
      await waitForDocs(page);

      const html = page.locator('html');
      await expect(html).toHaveAttribute('data-color-mode', colorMode);
      await expect(html).toHaveAttribute(`data-${colorMode}-theme`, theme);
      expect(await rootBackground(page)).toBe(backgroundOf(theme));
    });
  }

  test('switches the Color Mode and Themes and remembers the choice', async ({ page }) => {
    await page.goto('theming/');
    await waitForDocs(page);
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-color-mode', 'auto');
    expect(await rootBackground(page)).toBe(backgroundOf('light'));

    await page.getByLabel('Dark Theme').selectOption({ label: 'Dark dimmed' });
    await page.getByLabel('Color Mode').selectOption({ label: 'Dark' });

    await expect(html).toHaveAttribute('data-color-mode', 'dark');
    await expect(html).toHaveAttribute('data-dark-theme', 'dark_dimmed');
    await expect.poll(() => rootBackground(page)).toBe(backgroundOf('dark_dimmed'));

    await page.getByLabel('Light Theme').selectOption({ label: 'Light tritanopia' });
    await page.getByLabel('Color Mode').selectOption({ label: 'Light' });
    await expect(html).toHaveAttribute('data-light-theme', 'light_tritanopia');
    await expect.poll(() => rootBackground(page)).toBe(backgroundOf('light_tritanopia'));

    await page.reload();
    await waitForDocs(page);
    await expect(html).toHaveAttribute('data-color-mode', 'light');
    await expect(html).toHaveAttribute('data-light-theme', 'light_tritanopia');
    await expect(html).toHaveAttribute('data-dark-theme', 'dark_dimmed');
    await expect(page.getByLabel('Dark Theme')).toHaveValue('dark_dimmed');
  });

  test('follows the system setting in Color Mode auto', async ({ page }) => {
    await page.goto('theming/');
    await waitForDocs(page);
    expect(await rootBackground(page)).toBe(backgroundOf('light'));

    await page.emulateMedia({ colorScheme: 'dark' });

    await expect.poll(() => rootBackground(page)).toBe(backgroundOf('dark'));
    await expect(page.getByText(/which resolves to\s+dark/)).toBeVisible();
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`has no axe violations in the ${colorScheme} Color Mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto('theming/');
      await waitForDocs(page);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      expect(results.violations.map((violation) => violation.id)).toEqual([]);
    });
  }
});
