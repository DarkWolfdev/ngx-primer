// Seam 2 for Textarea: `<textarea prTextarea>` is a Directive whose styles come from the internal
// style loader. They must be in the server HTML exactly once and must not be added a second time
// by the browser. The bare textarea is its own frame, so focus ring, padding, and the disabled
// look apply to the textarea itself, and it still scrolls and resizes.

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

const TEXTAREA_RULE = '.pr-TextInputBaseWrapper:where(textarea){overflow:auto';
const WRAPPER_RULE = '.pr-TextInputBaseWrapper{';
const light = THEMES[0];
const textareaExamples = listExamples().filter((example) => example.component === 'textarea');

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

test('every Textarea example has the Textarea styles in its server HTML exactly once', () => {
  expect(textareaExamples.length).toBeGreaterThan(0);
  for (const example of textareaExamples) {
    const html = readFileSync(
      join(DOCS_DIST, 'examples', example.component, example.id, 'index.html'),
      'utf8',
    );
    const styles = html.match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? [];
    const name = `${example.component}/${example.id}`;
    expect(
      styles.filter((style) => style.includes(TEXTAREA_RULE)),
      name,
    ).toHaveLength(1);
    expect(
      styles.filter((style) => style.includes(WRAPPER_RULE)),
      name,
    ).toHaveLength(1);
  }
});

test('the browser keeps the server styles instead of adding them again', async ({ page }) => {
  await openExample(page, { component: 'textarea', id: 'default' }, light);

  const counts = await page.evaluate(
    (rules) =>
      rules.map(
        (rule) =>
          Array.from(document.querySelectorAll('style')).filter((style) =>
            style.textContent?.includes(rule),
          ).length,
      ),
    [TEXTAREA_RULE, WRAPPER_RULE],
  );
  expect(counts).toEqual([1, 1]);
});

test('the bare textarea is styled as its own frame', async ({ page }) => {
  const frame = await openExample(page, { component: 'textarea', id: 'default' }, light);
  const textarea = frame.getByRole('textbox', { name: 'Default label' });

  expect(await css(textarea, 'padding')).toBe('12px');
  expect(await css(textarea, 'font-family')).toBe(await css(page.locator('body'), 'font-family'));
  expect(await css(textarea, 'line-height')).toBe('normal');
  expect(await css(textarea, 'overflow')).toBe('auto');
  expect(await css(textarea, 'resize')).toBe('both');
  expect(await css(textarea, 'outline-style')).toBe('none');

  await textarea.focus();
  expect(await css(textarea, 'outline-style')).toBe('solid');
  expect(await css(textarea, 'outline-width')).toBe('2px');
});

test('rows sets the height', async ({ page }) => {
  const frame = await openExample(page, { component: 'textarea', id: 'rows' }, light);
  const three = await frame.getByRole('textbox').boundingBox();
  const defaultFrame = await openExample(page, { component: 'textarea', id: 'default' }, light);
  const seven = await defaultFrame.getByRole('textbox').boundingBox();

  expect(three!.height).toBeLessThan(seven!.height);
});

test('resize follows the input', async ({ page }) => {
  const frame = await openExample(page, { component: 'textarea', id: 'resize' }, light);

  for (const [name, resize] of [
    ['Resize in either direction (default)', 'both'],
    ['No resize', 'none'],
    ['Horizontal resize', 'horizontal'],
    ['Vertical resize', 'vertical'],
  ]) {
    expect(await css(frame.getByRole('textbox', { name }), 'resize'), name).toBe(resize);
  }
});

test('a disabled textarea shows the disabled look and cannot be resized', async ({ page }) => {
  const frame = await openExample(page, { component: 'textarea', id: 'disabled' }, light);
  const textarea = frame.getByRole('textbox', { name: 'Default label' });

  await expect(textarea).toBeDisabled();
  expect(await css(textarea, 'cursor')).toBe('not-allowed');
  expect(await css(textarea, 'box-shadow')).toBe('none');
  expect(await css(textarea, 'resize')).toBe('none');
});

test('Signal Forms: an emptied required textarea shows the error state once touched', async ({
  page,
}) => {
  const frame = await openExample(page, { component: 'textarea', id: 'signal-forms' }, light);
  const textarea = frame.getByRole('textbox', { name: /^Description/ });

  await textarea.fill('');
  await expect(textarea).toHaveAttribute('aria-invalid', 'false');
  await textarea.blur();

  await expect(textarea).toHaveAttribute('data-validation', 'error');
  await expect(textarea).toHaveAttribute('aria-invalid', 'true');
});

for (const example of [
  { component: 'textarea', id: 'default' },
  { component: 'textarea', id: 'error' },
] satisfies DocsExampleRef[]) {
  for (const theme of THEMES) {
    test(`${example.component}/${example.id} › focus › ${theme.name}`, async ({ page }) => {
      const frame = await openExample(page, example, theme);
      await frame.getByRole('textbox').focus();

      await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'focus'));
    });
  }
}
