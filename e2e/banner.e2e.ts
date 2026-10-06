// Seam 2 for Banner: its styles load once and after Button's (so its dismiss IconButton rules win
// as in Primer React), the single projected actions container shows the actions in the same
// order as Primer React's two containers in every layout, keyboard focus follows that visual
// order, and the docs patterns for dismissing, focusing, and announcing work.

import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_DIST, listExamples, openExample, snapshotName, THEMES } from './docs-examples';

const BANNER_RULE = /\.pr-Banner\s*\{/;
const BUTTON_RULE = /\.pr-Button\s*\{/;
const light = THEMES[0];
const bannerExamples = listExamples().filter((example) => example.component === 'banner');

/** Indexes of the `<style>` elements that contain `rule`. */
function styleIndexes(styles: readonly string[], rule: RegExp): number[] {
  return styles.flatMap((style, i) => (rule.test(style) ? [i] : []));
}

async function box(locator: Locator) {
  const result = await locator.boundingBox();
  if (!result) throw new Error('element has no box');
  return result;
}

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

/** The primary and secondary action of `banner`. */
function actions(banner: Locator) {
  return {
    primary: banner.locator('[prbannerprimaryaction]'),
    secondary: banner.locator('[prbannersecondaryaction]'),
  };
}

/** Which action is shown first (left, or above): `primary` or `secondary`. */
async function firstAction(banner: Locator): Promise<'primary' | 'secondary'> {
  const { primary, secondary } = actions(banner);
  const [p, s] = [await box(primary), await box(secondary)];
  if (Math.abs(p.y - s.y) > 1) throw new Error('the actions are not in one row');
  return p.x < s.x ? 'primary' : 'secondary';
}

/** Tabs from `start` and returns which action gets focus first. */
async function firstFocusedAction(page: Page, banner: Locator, start: Locator) {
  await start.focus();
  await page.keyboard.press('Tab');
  const { primary } = actions(banner);
  return (await primary.evaluate((element) => element === document.activeElement))
    ? 'primary'
    : 'secondary';
}

test('every Banner example has its styles in the server HTML once, after the Button styles', () => {
  expect(bannerExamples.length).toBeGreaterThan(0);
  for (const example of bannerExamples) {
    const html = readFileSync(
      join(DOCS_DIST, 'examples', example.component, example.id, 'index.html'),
      'utf8',
    );
    // Examples that show their Banner only after a click (focus, announce) load its styles then.
    if (!html.includes('<pr-banner')) continue;
    const styles = html.match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? [];
    const name = `${example.component}/${example.id}`;
    const banner = styleIndexes(styles, BANNER_RULE);
    const button = styleIndexes(styles, BUTTON_RULE);
    expect(banner, name).toHaveLength(1);
    expect(button, name).toHaveLength(1);
    expect(button[0], name).toBeLessThan(banner[0]);
  }
});

test('hydration keeps the Banner and Button styles once each', async ({ page }) => {
  const frame = await openExample(page, { component: 'banner', id: 'default' }, light);
  await expect(frame.getByRole('region', { name: 'Info' })).toBeVisible();

  const counts = await page.evaluate(() => {
    const styles = Array.from(document.querySelectorAll('style')).map((s) => s.textContent ?? '');
    return {
      banner: styles.filter((s) => /\.pr-Banner\s*\{/.test(s)).length,
      button: styles.filter((s) => /\.pr-Button\s*\{/.test(s)).length,
    };
  });
  expect(counts).toEqual({ banner: 1, button: 1 });
});

test('the dismiss IconButton has the Banner padding and icon color, and a 32px target', async ({
  page,
}) => {
  const frame = await openExample(page, { component: 'banner', id: 'warning' }, light);
  const region = frame.getByRole('region', { name: 'Warning' });
  const dismiss = region.getByRole('button', { name: 'Dismiss banner' });

  expect(await css(dismiss, 'padding-top')).toBe('8px');
  expect(await css(dismiss, 'display')).toBe('grid');
  const { width, height } = await box(dismiss);
  expect([width, height]).toEqual([32, 32]);
  const iconColor = await css(region.locator('[data-component="Banner.Icon"] svg'), 'color');
  expect(await css(dismiss.locator('svg'), 'color')).toBe(iconColor);
});

test.describe('actions order (one projected container instead of two)', () => {
  test('a wide Banner shows the secondary action first, and focus follows', async ({ page }) => {
    const frame = await openExample(page, { component: 'banner', id: 'with-actions' }, light);
    const banner = frame.getByRole('region', { name: 'Warning' });

    expect(await firstAction(banner)).toBe('secondary');
    const link = banner.getByRole('link', { name: 'now required' });
    expect(await firstFocusedAction(page, banner, link)).toBe('secondary');
    // Primer React's trailing container: actions next to the text, at least 32px high.
    const { primary } = actions(banner);
    const text = banner.locator('[data-component="Banner.Content"]');
    expect((await box(primary)).x).toBeGreaterThan((await box(text)).x + 300);
  });

  test('a Banner narrower than 500px shows the primary action first, below the text', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 400, height: 768 });
    const frame = await openExample(page, { component: 'banner', id: 'with-actions' }, light);
    const banner = frame.getByRole('region', { name: 'Warning' });

    expect(await firstAction(banner)).toBe('primary');
    const text = banner.locator('[data-component="Banner.Content"]');
    const textBox = await box(text);
    expect((await box(actions(banner).primary)).y).toBeGreaterThanOrEqual(
      textBox.y + textBox.height,
    );
    const link = banner.getByRole('link', { name: 'now required' });
    expect(await firstFocusedAction(page, banner, link)).toBe('primary');
  });

  test('a wide dismissible Banner shows the primary action first, below the text', async ({
    page,
  }) => {
    const frame = await openExample(
      page,
      { component: 'banner', id: 'dismiss-with-actions' },
      light,
    );
    const banner = frame.getByRole('region', { name: 'Notice' });

    expect(await firstAction(banner)).toBe('primary');
    expect(await css(banner.locator('.pr-Banner-BannerActionsContainer'), 'min-height')).toMatch(
      /^(auto|0px)$/,
    );
  });

  test('stacked always shows the primary action first', async ({ page }) => {
    const frame = await openExample(
      page,
      { component: 'banner', id: 'actions-layout-stacked' },
      light,
    );

    for (const name of [
      'Actions Layout Stacked Mobile',
      'Actions Layout Stacked Desktop',
      'Actions Layout Stacked Desktop Dismissible',
    ]) {
      expect(await firstAction(frame.getByRole('region', { name, exact: true })), name).toBe(
        'primary',
      );
    }
  });

  test('inline shows the secondary action first, except on narrow viewports', async ({ page }) => {
    const example = { component: 'banner', id: 'actions-layout-inline' };
    let frame = await openExample(page, example, light);
    for (const name of [
      'Actions Layout Inline Desktop',
      'Actions Layout Inline Desktop Dismissible',
    ]) {
      expect(await firstAction(frame.getByRole('region', { name, exact: true })), name).toBe(
        'secondary',
      );
    }

    await page.setViewportSize({ width: 700, height: 768 });
    frame = await openExample(page, example, light);
    for (const name of [
      'Actions Layout Inline Desktop',
      'Actions Layout Inline Desktop Dismissible',
    ]) {
      expect(await firstAction(frame.getByRole('region', { name, exact: true })), name).toBe(
        'primary',
      );
    }
  });
});

test('dismissing removes the Banner and moves focus to the page title', async ({ page }) => {
  const frame = await openExample(page, { component: 'banner', id: 'dismiss' }, light);
  const banner = frame.getByRole('region', { name: 'Info' });
  const dismiss = banner.getByRole('button', { name: 'Dismiss banner' });

  await dismiss.focus();
  await page.keyboard.press('Enter');

  await expect(banner).toHaveCount(0);
  await expect(frame.getByRole('heading', { name: 'Example page title' })).toBeFocused();
});

test('an essential Banner can take focus when it appears', async ({ page }) => {
  const frame = await openExample(page, { component: 'banner', id: 'focus' }, light);

  await frame.getByRole('button', { name: 'Update profile' }).click();

  await expect(frame.getByRole('region', { name: 'Error' })).toBeFocused();
});

test('an announcing Banner is read in the live region when it appears', async ({ page }) => {
  const frame = await openExample(page, { component: 'banner', id: 'announce' }, light);

  await frame.getByRole('button', { name: 'Save profile' }).click();

  await expect(frame.getByRole('region', { name: 'Profile saved' })).toBeVisible();
  await expect(page.locator('[data-component="LiveRegion"]')).toHaveText(
    'Profile saved. Your changes are visible to everyone.',
  );
});

test('a hidden title is visually hidden and still names the region', async ({ page }) => {
  const frame = await openExample(page, { component: 'banner', id: 'hidden-title' }, light);
  const heading = frame.getByRole('heading', { name: 'Warning' });

  await expect(frame.getByRole('region', { name: 'Warning' })).toBeVisible();
  expect(await box(heading)).toMatchObject({ width: 1, height: 1 });
});

for (const theme of THEMES) {
  test(`a narrow Banner with actions › ${theme.name}`, async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 768 });
    const example = { component: 'banner', id: 'with-actions' };
    const frame = await openExample(page, example, theme);

    await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'narrow'));
  });
}
