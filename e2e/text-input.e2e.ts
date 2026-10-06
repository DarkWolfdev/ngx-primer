// Seam 2 for TextInput: `<input prTextInput>` is a Directive whose styles come from the internal
// style loader. They must be in the server HTML exactly once (no unstyled flash before
// hydration) and must not be added a second time by the browser. The bare input is its own
// frame, so focus ring, padding, and the disabled look apply to the input itself.

import { expect, test, type Locator, type Page } from '@playwright/test';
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

test('a bare monospace input shows its value in the monospace font', async ({ page }) => {
  const frame = await openExample(page, { component: 'text-input', id: 'monospace' }, light);
  const input = frame.getByRole('textbox');

  const fontFamily = await css(input, 'font-family');
  expect(fontFamily).not.toBe(await css(page.locator('body'), 'font-family'));
  expect(fontFamily).toMatch(/ui-monospace.*monospace$/);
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

// The `<pr-text-input>` frame: the frame takes the look, the input inside it is unstyled.

const UNSTYLED_RULE = '.pr-UnstyledTextInput{';

test('every framed example has the frame styles in its server HTML exactly once', () => {
  const pages = textInputExamples.map((example) => ({
    example,
    html: readFileSync(
      join(DOCS_DIST, 'examples', example.component, example.id, 'index.html'),
      'utf8',
    ),
  }));
  const framed = pages.filter(({ html }) => html.includes('<pr-text-input'));
  expect(framed.length).toBeGreaterThan(0);
  for (const { example, html } of framed) {
    const styles = html.match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? [];
    expect(
      styles.filter((style) => style.includes(UNSTYLED_RULE)),
      `${example.component}/${example.id}`,
    ).toHaveLength(1);
  }
});

test('the server HTML has the framed field: frame attributes, unstyled input, Trailing Action', () => {
  // Without the <style> elements: the CSS comments mention the elements too.
  const html = readFileSync(
    join(DOCS_DIST, 'examples', 'text-input', 'trailing-action', 'index.html'),
    'utf8',
  ).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
  const frame = /<pr-text-input\b[^>]*>/.exec(html)?.[0] ?? '';
  expect(frame).toContain('pr-TextInputBaseWrapper');
  expect(frame).toContain('data-leading-visual="true"');
  expect(frame).toContain('data-trailing-action="true"');
  const input = /<input\b[^>]*>/.exec(html)?.[0] ?? '';
  expect(input).toContain('pr-UnstyledTextInput');
  expect(input).not.toContain('pr-TextInputBaseWrapper');
  expect(input).toContain('data-component="input"');
  expect(html).toMatch(
    /data-component="TextInput.Action"[^>]*>\s*<button\b[^>]*aria-label="Clear search"/,
  );
});

/** Collects console errors, e.g. hydration mismatches (NG05xx). */
function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

test('the frame carries the look, and the input inside it is unstyled', async ({ page }) => {
  const frame = await openExample(page, { component: 'text-input', id: 'leading-visual' }, light);
  const field = frame.locator('pr-text-input');
  const input = frame.getByRole('textbox', { name: 'Search' });

  expect(await css(field, 'border-top-width')).toBe('1px');
  expect(await css(field, 'min-height')).toBe('32px');
  expect(await css(field, 'padding-left')).toBe('8px');
  expect(await css(input, 'border-top-width')).toBe('0px');
  expect(await css(input, 'background-color')).toBe('rgba(0, 0, 0, 0)');
  expect(await css(input, 'padding-left')).toBe('0px');
  expect(await css(input, 'padding-right')).toBe('8px');
  expect(await css(input, 'font-family')).toBe(await css(page.locator('body'), 'font-family'));

  // A click on the Leading Visual focuses the input; the frame shows the focus ring.
  await field.locator('[data-component="TextInput.LeadingVisual"]').click();
  await expect(input).toBeFocused();
  expect(await css(field, 'outline-style')).toBe('solid');
  expect(await css(field, 'outline-width')).toBe('2px');
  expect(await css(input, 'outline-style')).toBe('none');
});

test('the Trailing Action is a small invisible IconButton that keeps the focus ring off the frame', async ({
  page,
}) => {
  const errors = consoleErrors(page);
  const frame = await openExample(page, { component: 'text-input', id: 'trailing-action' }, light);
  const field = frame.locator('pr-text-input');
  const input = frame.getByRole('textbox', { name: 'Search' });
  const action = frame.getByRole('button', { name: 'Clear search' });

  // Primer React's `.Invisible` Trailing Action: `--inner-action-size` and 2px/4px padding.
  expect(await css(action, 'width')).toBe('24px');
  expect(await css(action, 'height')).toBe('24px');
  expect(await css(action, 'padding-top')).toBe('2px');
  expect(await css(action, 'padding-left')).toBe('4px');
  const leadingVisual = field.locator('[data-component="TextInput.LeadingVisual"]');
  expect(await css(action, 'color')).toBe(await css(leadingVisual, 'color'));

  await input.focus();
  expect(await css(field, 'outline-style')).toBe('solid');
  await page.keyboard.press('Tab');
  await expect(action).toBeFocused();
  expect(await css(field, 'outline-style')).toBe('none');

  // Enter clears the field, the Trailing Action goes away, and focus is back on the input.
  await page.keyboard.press('Enter');
  await expect(input).toHaveValue('');
  await expect(action).toHaveCount(0);
  await expect(input).toBeFocused();
  expect(errors).toEqual([]);
});

for (const example of [
  { component: 'text-input', id: 'trailing-action' },
  { component: 'text-input', id: 'visuals-error' },
] satisfies DocsExampleRef[]) {
  for (const theme of THEMES) {
    test(`${example.component}/${example.id} › focus › ${theme.name}`, async ({ page }) => {
      const frame = await openExample(page, example, theme);
      await frame.getByRole('textbox').focus();

      await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'focus'));
    });
  }
}

for (const theme of THEMES) {
  const example = { component: 'text-input', id: 'trailing-action' } satisfies DocsExampleRef;
  test(`${example.component}/${example.id} › action-focus › ${theme.name}`, async ({ page }) => {
    const frame = await openExample(page, example, theme);
    await frame.getByRole('button', { name: 'Clear search' }).focus();

    await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'action-focus'));
  });
}
