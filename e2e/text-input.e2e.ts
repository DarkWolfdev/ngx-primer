// Seam 2 for TextInput: `<input prTextInput>` is a Directive whose styles come from the internal
// style loader. They must be in the server HTML exactly once (no unstyled flash before
// hydration) and must not be added a second time by the browser. The bare input is its own
// frame, so focus ring, padding, and the disabled look apply to the input itself.

import { expect, test, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  DOCS_DIST,
  listExamples,
  openExample,
  snapshotName,
  THEMES,
  type DocsExampleRef,
} from './docs-examples';

const WRAPPER_RULE = '.pr-TextInputBaseWrapper{';
const light = THEMES[0];
const textInputExamples = listExamples().filter((example) => example.component === 'text-input');

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

test('every TextInput example has the TextInput styles in its server HTML exactly once', () => {
  expect(textInputExamples.length).toBeGreaterThan(0);
  for (const example of textInputExamples) {
    const html = readFileSync(
      join(DOCS_DIST, 'examples', example.component, example.id, 'index.html'),
      'utf8',
    );
    const styles = html.match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? [];
    expect(
      styles.filter((style) => style.includes(WRAPPER_RULE)),
      `${example.component}/${example.id}`,
    ).toHaveLength(1);
  }
});

test('the browser keeps the server styles instead of adding them again', async ({ page }) => {
  await openExample(page, { component: 'text-input', id: 'default' }, light);

  const count = await page.evaluate(
    (rule) =>
      Array.from(document.querySelectorAll('style')).filter((style) =>
        style.textContent?.includes(rule),
      ).length,
    WRAPPER_RULE,
  );
  expect(count).toBe(1);
});

test('the bare input is styled as its own frame', async ({ page }) => {
  const frame = await openExample(page, { component: 'text-input', id: 'default' }, light);
  const input = frame.getByRole('textbox', { name: 'Name' });

  expect(await css(input, 'padding-left')).toBe('12px');
  expect(await css(input, 'padding-right')).toBe('12px');
  expect(await css(input, 'min-height')).toBe('32px');
  expect(await css(input, 'font-family')).toBe(await css(page.locator('body'), 'font-family'));
  expect(await css(input, 'outline-style')).toBe('none');

  await input.focus();
  expect(await css(input, 'outline-style')).toBe('solid');
  expect(await css(input, 'outline-width')).toBe('2px');
});

test('a disabled input shows the disabled look', async ({ page }) => {
  const frame = await openExample(page, { component: 'text-input', id: 'disabled' }, light);
  const input = frame.getByRole('textbox', { name: 'Name' });

  expect(await css(input, 'cursor')).toBe('not-allowed');
  expect(await css(input, 'box-shadow')).toBe('none');
});

test('Signal Forms: an emptied required field shows the error state once touched', async ({
  page,
}) => {
  const frame = await openExample(page, { component: 'text-input', id: 'signal-forms' }, light);
  const input = frame.getByRole('textbox', { name: 'Repository name' });

  await input.fill('');
  await expect(input).not.toHaveAttribute('data-validation');
  await input.blur();

  await expect(input).toHaveAttribute('data-validation', 'error');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
});

for (const example of [
  { component: 'text-input', id: 'default' },
  { component: 'text-input', id: 'error' },
] satisfies DocsExampleRef[]) {
  for (const theme of THEMES) {
    test(`${example.component}/${example.id} › focus › ${theme.name}`, async ({ page }) => {
      const frame = await openExample(page, example, theme);
      await frame.getByRole('textbox').focus();

      await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'focus'));
    });
  }
}
