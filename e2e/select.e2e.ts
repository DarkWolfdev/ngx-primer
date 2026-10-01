// Seam 2 for Select: `<select prSelect>` is a Component without styles of its own; the shared
// text field styles and its own come from the internal style loader. They must be in the server
// HTML exactly once and must not be added a second time by the browser. The bare select is its
// own frame and draws the arrow in its background, in the text color of every Theme. The
// placeholder option is part of the server HTML and survives hydration.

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

const SELECT_RULE = '.pr-Select-TextInputWrapper:where(select){';
const WRAPPER_RULE = '.pr-TextInputBaseWrapper{';
const light = THEMES[0];
const selectExamples = listExamples().filter((example) => example.component === 'select');

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

function serverHtml(example: DocsExampleRef): string {
  return readFileSync(
    join(DOCS_DIST, 'examples', example.component, example.id, 'index.html'),
    'utf8',
  );
}

/** Collects console errors, e.g. hydration mismatches (NG05xx). */
function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

/** Text of the option the select shows. */
function shownOption(select: Locator) {
  return select.evaluate((element: HTMLSelectElement) => element.selectedOptions[0]?.text ?? null);
}

test('every Select example has the Select styles in its server HTML exactly once', () => {
  expect(selectExamples.length).toBeGreaterThan(0);
  for (const example of selectExamples) {
    const styles = serverHtml(example).match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? [];
    const name = `${example.component}/${example.id}`;
    expect(
      styles.filter((style) => style.includes(SELECT_RULE)),
      name,
    ).toHaveLength(1);
    expect(
      styles.filter((style) => style.includes(WRAPPER_RULE)),
      name,
    ).toHaveLength(1);
  }
});

test('the browser keeps the server styles instead of adding them again', async ({ page }) => {
  await openExample(page, { component: 'select', id: 'default' }, light);

  const counts = await page.evaluate(
    (rules) =>
      rules.map(
        (rule) =>
          Array.from(document.querySelectorAll('style')).filter((style) =>
            style.textContent?.includes(rule),
          ).length,
      ),
    [SELECT_RULE, WRAPPER_RULE],
  );
  expect(counts).toEqual([1, 1]);
});

test('the bare select is styled as its own frame, with room for the arrow', async ({ page }) => {
  const frame = await openExample(page, { component: 'select', id: 'default' }, light);
  const select = frame.getByRole('combobox', { name: 'Default label' });

  expect(await css(select, 'appearance')).toBe('none');
  expect(await css(select, 'min-height')).toBe('32px');
  // 12px plus the inner select's margins in Primer React (1px left, 8px right).
  expect(await css(select, 'padding-left')).toBe('13px');
  expect(await css(select, 'padding-right')).toBe('20px');
  expect(await css(select, 'cursor')).toBe('pointer');
  expect(await css(select, 'outline-style')).toBe('none');

  await select.focus();
  expect(await css(select, 'outline-style')).toBe('solid');
  expect(await css(select, 'outline-width')).toBe('2px');
});

for (const theme of THEMES) {
  test(`the arrow is drawn in the text color › ${theme.name}`, async ({ page }) => {
    for (const id of ['default', 'disabled']) {
      const frame = await openExample(page, { component: 'select', id }, theme);
      const select = frame.getByRole('combobox');
      const color = await css(select, 'color');
      const image = await css(select, 'background-image');

      expect(image.match(/linear-gradient/g), id).toHaveLength(4);
      // Each gradient goes from transparent to the select's own (computed) text color.
      expect(image.split(color).length - 1, `${id}: ${image}`).toBe(4);
    }
  });
}

test('in forced colors mode, the arrow is an image in a system color', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });

  let frame = await openExample(page, { component: 'select', id: 'default' }, light);
  expect(await css(frame.getByRole('combobox'), 'background-image')).toContain("fill='FieldText'");

  frame = await openExample(page, { component: 'select', id: 'disabled' }, light);
  expect(await css(frame.getByRole('combobox'), 'background-image')).toContain("fill='GrayText'");
});

test('a disabled select keeps the frame unfaded and the not-allowed cursor', async ({ page }) => {
  const frame = await openExample(page, { component: 'select', id: 'disabled' }, light);
  const select = frame.getByRole('combobox', { name: 'Default label' });

  await expect(select).toBeDisabled();
  expect(await css(select, 'opacity')).toBe('1');
  expect(await css(select, 'cursor')).toBe('not-allowed');
  expect(await css(select, 'box-shadow')).toBe('none');
});

test.describe('placeholder', () => {
  test('is the selected first option in the server HTML, locked while required', () => {
    const required = serverHtml({ component: 'select', id: 'required' });
    expect(required).toMatch(
      /<select\b[^>]*>\s*<option value="" data-component="Select.Option" selected="" disabled="" hidden="">Choose a visibility<\/option>/,
    );
    // `placeholder` is an input, not an attribute of the select.
    expect(required).not.toMatch(/<select\b[^>]*\splaceholder=/);

    const optional = serverHtml({ component: 'select', id: 'placeholder' });
    expect(optional).toMatch(
      /<option value="" data-component="Select.Option" selected="">No choice selected<\/option>/,
    );
  });

  test('stays shown after hydration while a required value is missing', async ({ page }) => {
    const errors = consoleErrors(page);
    const frame = await openExample(page, { component: 'select', id: 'required' }, light);
    const select = frame.getByRole('combobox', { name: /^Visibility/ });

    expect(await shownOption(select)).toBe('Choose a visibility');
    await expect(select).toHaveAttribute('aria-required', 'true');

    await select.selectOption('private');
    expect(await shownOption(select)).toBe('Private');
    await expect(select.locator('option[value=""]')).toBeDisabled();
    expect(errors).toEqual([]);
  });

  test('stays selectable in an optional select', async ({ page }) => {
    const frame = await openExample(page, { component: 'select', id: 'placeholder' }, light);
    const select = frame.getByRole('combobox', { name: 'Default label' });

    expect(await shownOption(select)).toBe('No choice selected');
    await select.selectOption('two');
    await select.selectOption('');
    expect(await shownOption(select)).toBe('No choice selected');
  });
});

test('Signal Forms: a required select shows the error once touched without a choice', async ({
  page,
}) => {
  const frame = await openExample(page, { component: 'select', id: 'signal-forms' }, light);
  const select = frame.getByRole('combobox', { name: /^License/ });

  await select.focus();
  await expect(select).toHaveAttribute('aria-invalid', 'false');
  await select.blur();

  await expect(select).toHaveAttribute('data-validation', 'error');
  await expect(select).toHaveAttribute('aria-invalid', 'true');

  await select.selectOption('mit');
  await expect(select).not.toHaveAttribute('data-validation');
});

for (const example of [
  { component: 'select', id: 'default' },
  { component: 'select', id: 'error' },
] satisfies DocsExampleRef[]) {
  for (const theme of THEMES) {
    test(`${example.component}/${example.id} › focus › ${theme.name}`, async ({ page }) => {
      const frame = await openExample(page, example, theme);
      await frame.getByRole('combobox').focus();

      await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'focus'));
    });
  }
}
