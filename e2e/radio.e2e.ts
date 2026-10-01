// Seam 2 for Radio: `<input type="radio" prRadio>` is a Directive whose styles (the box shared
// with Checkbox, then the Radio's own) come from the internal style loader: in the server HTML
// exactly once, in that order, and not added again by the browser. Plus what Seam 1 cannot see:
// the computed look of the states, keyboard focus, and the browser's own radio group keyboard
// behavior with each kind of form binding.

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

const SHARED_RULE = '.pr-Checkbox-Input{';
const OWN_RULE = '.pr-Radio{';
const light = THEMES[0];
const radioExamples = listExamples().filter((example) => example.component === 'radio');

function serverHtml(id: string): string {
  return readFileSync(join(DOCS_DIST, 'examples', 'radio', id, 'index.html'), 'utf8');
}

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

/** The resolved value of a Primer variable on the page, e.g. `rgb(…)` for a color. */
function variable(page: Page, property: string, name: string) {
  return page.evaluate(
    ([prop, variableName]) => {
      const probe = document.createElement('span');
      probe.style.setProperty(prop, `var(${variableName})`);
      document.body.append(probe);
      const value = getComputedStyle(probe).getPropertyValue(prop);
      probe.remove();
      return value;
    },
    [property, name],
  );
}

test('every Radio example has both style sheets in its server HTML once, box first', () => {
  expect(radioExamples.length).toBeGreaterThan(0);
  for (const example of radioExamples) {
    const styles =
      serverHtml(example.id).match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? ([] as string[]);
    const shared = styles.filter((style) => style.includes(SHARED_RULE));
    const own = styles.filter((style) => style.includes(OWN_RULE));
    expect(shared, example.id).toHaveLength(1);
    expect(own, example.id).toHaveLength(1);
    expect(styles.indexOf(own[0]), example.id).toBeGreaterThan(styles.indexOf(shared[0]));
  }
});

test('the browser keeps the server styles instead of adding them again', async ({ page }) => {
  await openExample(page, { component: 'radio', id: 'default' }, light);

  const counts = await page.evaluate(
    (rules) =>
      rules.map(
        (rule) =>
          Array.from(document.querySelectorAll('style')).filter((style) =>
            style.textContent?.includes(rule),
          ).length,
      ),
    [SHARED_RULE, OWN_RULE],
  );
  expect(counts).toEqual([1, 1]);
});

test('the circle is 16px and gets the thick accent ring when checked', async ({ page }) => {
  const frame = await openExample(page, { component: 'radio', id: 'default' }, light);
  const radio = frame.getByRole('radio', { name: 'Label' });

  expect(await css(radio, 'width')).toBe('16px');
  expect(await css(radio, 'height')).toBe('16px');
  expect(await css(radio, 'border-top-width')).toBe('1px');
  expect(await css(radio, 'border-top-left-radius')).not.toBe('0px');

  await radio.check();
  expect(await css(radio, 'border-top-width')).toBe('4px');
  // The border color has an 80ms transition.
  const accent = await variable(page, 'border-top-color', '--control-checked-bgColor-rest');
  await expect.poll(() => css(radio, 'border-top-color')).toBe(accent);
  await expect(radio).not.toHaveAttribute('aria-checked');
});

test('keyboard focus shows the 2px focus ring', async ({ page }) => {
  const frame = await openExample(page, { component: 'radio', id: 'default' }, light);
  const radio = frame.getByRole('radio', { name: 'Label' });

  await page.keyboard.press('Tab');
  await expect(radio).toBeFocused();
  expect(await css(radio, 'outline-style')).toBe('solid');
  expect(await css(radio, 'outline-width')).toBe('2px');
  expect(await css(radio, 'outline-offset')).toBe('2px');
});

for (const [id, initial, key, next] of [
  ['reactive-forms', 'Private', 'ArrowUp', 'Public'],
  ['ng-model', 'Squash and merge', 'ArrowDown', 'Rebase and merge'],
  ['signal-forms', 'Dark', 'ArrowUp', 'Light'],
] as const) {
  test(`${id}: one tab stop, the arrow keys move the selection`, async ({ page }) => {
    const frame = await openExample(page, { component: 'radio', id }, light);

    // The selected radio is the group's only tab stop.
    await page.keyboard.press('Tab');
    await expect(frame.getByRole('radio', { name: initial })).toBeFocused();
    await expect(frame.getByRole('radio', { name: initial })).toBeChecked();

    await page.keyboard.press(key);
    await expect(frame.getByRole('radio', { name: next })).toBeFocused();
    await expect(frame.getByRole('radio', { name: next })).toBeChecked();
    await expect(frame.getByRole('radio', { checked: true })).toHaveCount(1);

    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.getAttribute('type'))).not.toBe(
      'radio',
    );
  });
}

test('Signal Forms give the radios of a field one name, also in the server HTML', async ({
  page,
}) => {
  const names = [...serverHtml('signal-forms').matchAll(/<input[^>]*\bname="([^"]+)"/g)].map(
    (match) => match[1],
  );
  expect(names).toHaveLength(2);
  expect(names[1]).toBe(names[0]);

  const frame = await openExample(page, { component: 'radio', id: 'signal-forms' }, light);
  const lightRadio = frame.getByRole('radio', { name: 'Light' });
  const dark = frame.getByRole('radio', { name: 'Dark' });
  expect(await lightRadio.getAttribute('name')).toBe(await dark.getAttribute('name'));
});

test('a disabled Radio shows the disabled look', async ({ page }) => {
  const frame = await openExample(page, { component: 'radio', id: 'disabled' }, light);
  const radio = frame.getByRole('radio', { name: 'Default label' });

  await expect(radio).toBeDisabled();
  expect(await css(radio, 'background-color')).toBe(
    await variable(page, 'background-color', '--control-bgColor-disabled'),
  );
});

for (const example of [{ component: 'radio', id: 'default' }] satisfies DocsExampleRef[]) {
  for (const theme of THEMES) {
    test(`${example.component}/${example.id} › focus › ${theme.name}`, async ({ page }) => {
      const frame = await openExample(page, example, theme);
      await page.keyboard.press('Tab');
      await expect(frame.getByRole('radio')).toBeFocused();

      await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'focus'));
    });

    test(`${example.component}/${example.id} › checked › ${theme.name}`, async ({ page }) => {
      const frame = await openExample(page, example, theme);
      await frame.getByRole('radio').check();
      await frame.getByRole('radio').blur();

      await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'checked'));
    });
  }
}
