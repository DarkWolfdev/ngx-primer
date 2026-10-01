// Seam 2 for IconButton: it shares Button's styles (loaded once through the internal style
// loader), is a square of the control size in every Size (at least the 24×24 target size), looks
// the same on `<a>`, and keeps focus and its name while loading.

import { expect, test, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_DIST, listExamples, openExample, THEMES } from './docs-examples';

const BUTTON_RULE = /\.pr-Button\s*\{/;
const light = THEMES[0];
const iconButtonExamples = listExamples().filter((example) => example.component === 'icon-button');

function box(locator: Locator) {
  return locator.evaluate((element) => {
    const { width, height } = element.getBoundingClientRect();
    return { width, height };
  });
}

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

test('every IconButton example has the Button styles in its server HTML exactly once', () => {
  expect(iconButtonExamples.length).toBeGreaterThan(0);
  for (const example of iconButtonExamples) {
    const html = readFileSync(
      join(DOCS_DIST, 'examples', example.component, example.id, 'index.html'),
      'utf8',
    );
    const styles = html.match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? [];
    expect(
      styles.filter((style) => BUTTON_RULE.test(style)),
      `${example.component}/${example.id}`,
    ).toHaveLength(1);
  }
});

for (const [size, pixels] of [
  ['small', 28],
  ['medium', 32],
  ['large', 40],
] as const) {
  test(`a ${size} IconButton is a ${pixels}px square with the Octicon centered`, async ({
    page,
  }) => {
    const frame = await openExample(page, { component: 'icon-button', id: size }, light);
    const button = frame.getByRole('button', { name: 'Favorite' });

    expect(await box(button)).toEqual({ width: pixels, height: pixels });
    const buttonBox = (await button.boundingBox())!;
    const iconBox = (await button.locator('svg').boundingBox())!;
    expect(iconBox.width).toBe(16);
    expect(iconBox.x - buttonBox.x).toBe((pixels - 16) / 2);
    expect(iconBox.y - buttonBox.y).toBe((pixels - 16) / 2);
  });
}

test('a[prIconButton] looks like button[prIconButton] and is not underlined', async ({ page }) => {
  const buttonFrame = await openExample(page, { component: 'icon-button', id: 'default' }, light);
  const properties = ['width', 'height', 'color', 'background-color', 'border-top-color'];
  const button = buttonFrame.getByRole('button', { name: 'Favorite' });
  const expected = await Promise.all(properties.map((p) => css(button, p)));

  const frame = await openExample(page, { component: 'icon-button', id: 'link' }, light);
  const link = frame.getByRole('link', { name: 'Search' });

  expect(await Promise.all(properties.map((p) => css(link, p)))).toEqual(expected);
  expect(await css(link, 'text-decoration-line')).toBe('none');
});

test('a loading IconButton keeps focus, size, and name, ignores clicks, and is announced', async ({
  page,
}) => {
  const frame = await openExample(page, { component: 'icon-button', id: 'loading-trigger' }, light);
  const button = frame.getByRole('button', { name: 'Download' });
  const region = page.getByRole('status');
  const idle = await box(button);

  await button.click();

  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(button).toBeFocused();
  await expect(button).toHaveAccessibleName('Download');
  await expect(button).toHaveAccessibleDescription('Loading');
  await expect(region).toHaveText('Loading');
  expect(await box(button)).toEqual(idle);
  await expect(button.locator('.pr-Spinner svg')).toBeVisible();

  // The example finishes after three seconds; a click while loading must not restart it.
  await button.click();
  await expect(button).not.toHaveAttribute('aria-disabled', { timeout: 5000 });
  await expect(button).toBeFocused();
  await expect(region).toBeEmpty();
  await expect(button.locator('svg.octicon-download')).toBeVisible();
});
