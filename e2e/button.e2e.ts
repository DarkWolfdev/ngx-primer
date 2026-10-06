// Seam 2 for Button: its styles (shared with IconButton) and the shared VisuallyHidden styles come
// from the internal style loader, so they must be in the server HTML exactly once. In a real
// browser: the loading state keeps focus and is announced in the polite live region, `a[prButton]`
// looks like `button[prButton]`, and the CSS port changes for the always-rendered label work.

import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_DIST, listExamples, openExample, THEMES } from './docs-examples';

const BUTTON_RULE = /\.pr-Button\s*\{/;
const VISUALLY_HIDDEN_RULE = /\.pr-VisuallyHidden\s*(\{|:not)/;
const light = THEMES[0];
const buttonExamples = listExamples().filter((example) => example.component === 'button');

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

function styleCount(page: Page, rule: RegExp) {
  return page.evaluate(
    (source) =>
      Array.from(document.querySelectorAll('style')).filter((style) =>
        new RegExp(source).test(style.textContent ?? ''),
      ).length,
    rule.source,
  );
}

test('every Button example has the Button and VisuallyHidden styles in its server HTML exactly once', () => {
  expect(buttonExamples.length).toBeGreaterThan(0);
  for (const example of buttonExamples) {
    const html = readFileSync(
      join(DOCS_DIST, 'examples', example.component, example.id, 'index.html'),
      'utf8',
    );
    const styles = html.match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? [];
    const name = `${example.component}/${example.id}`;
    expect(
      styles.filter((style) => BUTTON_RULE.test(style)),
      name,
    ).toHaveLength(1);
    expect(
      styles.filter((style) => VISUALLY_HIDDEN_RULE.test(style)),
      name,
    ).toHaveLength(1);
  }
});

test('the browser keeps the server styles instead of adding them again', async ({ page }) => {
  await openExample(page, { component: 'button', id: 'counter-variants' }, light);

  expect(await styleCount(page, BUTTON_RULE)).toBe(1);
  expect(await styleCount(page, VISUALLY_HIDDEN_RULE)).toBe(1);
});

test('a loading Button keeps focus, ignores clicks, and is announced in the live region', async ({
  page,
}) => {
  const frame = await openExample(page, { component: 'button', id: 'loading-trigger' }, light);
  const button = frame.getByRole('button', { name: 'Export' });
  // The polite live region exists before anything is announced.
  const region = page.getByRole('status');
  await expect(region).toHaveCount(1);
  await expect(region).toHaveAttribute('aria-live', 'polite');
  await expect(region).toBeEmpty();

  await button.click();

  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(button).toBeFocused();
  await expect(button).toHaveAccessibleName('Export');
  await expect(button).toHaveAccessibleDescription('Loading');
  await expect(region).toHaveText('Loading');
  expect(await css(button.locator('[data-component="leadingVisual"] svg'), 'width')).toBe('16px');

  // The example finishes after three seconds; a click while loading must not restart it.
  await button.click();
  await expect(button).not.toHaveAttribute('aria-disabled', { timeout: 5000 });
  await expect(button).toBeFocused();
  await expect(region).toBeEmpty();
});

test('a loading Button without visuals keeps its width and hides the label behind the Spinner', async ({
  page,
}) => {
  const idle = await openExample(page, { component: 'button', id: 'default' }, light);
  const idleWidth = await idle.getByRole('button').evaluate((b) => b.getBoundingClientRect().width);

  const frame = await openExample(page, { component: 'button', id: 'loading' }, light);
  const button = frame.getByRole('button', { name: 'Default' });

  expect(await button.evaluate((b) => b.getBoundingClientRect().width)).toBe(idleWidth);
  expect(await css(button.locator('.pr-Button-Label'), 'visibility')).toBe('hidden');
  expect(await css(button, 'cursor')).toBe('pointer');
});

test('a[prButton] looks like button[prButton] and is not underlined', async ({ page }) => {
  const buttonFrame = await openExample(page, { component: 'button', id: 'default' }, light);
  const properties = [
    'height',
    'padding-left',
    'font-size',
    'font-weight',
    'color',
    'background-color',
    'border-top-color',
    'border-radius',
  ];
  const button = buttonFrame.getByRole('button', { name: 'Default' });
  const expected = await Promise.all(properties.map((p) => css(button, p)));

  const frame = await openExample(page, { component: 'button', id: 'link-button' }, light);
  const link = frame.getByRole('link', { name: 'Default' });

  expect(await Promise.all(properties.map((p) => css(link, p)))).toEqual(expected);
  expect(await css(link, 'text-decoration-line')).toBe('none');
  await link.hover();
  expect(await css(link, 'text-decoration-line')).toBe('none');
});

test('a Button with a Counter and a Leading Visual but no label uses the condensed padding', async ({
  page,
}) => {
  const frame = await openExample(
    page,
    { component: 'button', id: 'counter-without-label' },
    light,
  );
  const button = frame.getByRole('button', { name: 'Comments' });

  // --control-medium-paddingInline-condensed instead of …-normal (12px).
  expect(await css(button, 'padding-left')).toBe('8px');
  expect(await css(button, 'padding-right')).toBe('8px');
  expect(await css(button.locator('.pr-Button-Label'), 'display')).toBe('none');
});
