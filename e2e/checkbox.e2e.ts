// Seam 2 for Checkbox: `<input type="checkbox" prCheckbox>` is a Directive whose styles (the box
// shared with Radio, then the Checkbox's own) come from the internal style loader: in the server
// HTML exactly once, in that order, and not added again by the browser. Plus what Seam 1 cannot
// see: the native `indeterminate` property after hydration, the computed look of the states,
// and keyboard focus.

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
const OWN_RULE = '.pr-Checkbox{';
const light = THEMES[0];
const checkboxExamples = listExamples().filter((example) => example.component === 'checkbox');

function serverHtml(id: string): string {
  return readFileSync(join(DOCS_DIST, 'examples', 'checkbox', id, 'index.html'), 'utf8');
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

function indeterminate(locator: Locator) {
  return locator.evaluate((element) => (element as HTMLInputElement).indeterminate);
}

test('every Checkbox example has both style sheets in its server HTML once, box first', () => {
  expect(checkboxExamples.length).toBeGreaterThan(0);
  for (const example of checkboxExamples) {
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
  await openExample(page, { component: 'checkbox', id: 'default' }, light);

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

test('the box is 16px with a thin border and turns accent when checked', async ({ page }) => {
  const frame = await openExample(page, { component: 'checkbox', id: 'default' }, light);
  const checkbox = frame.getByRole('checkbox', { name: 'Default label' });

  expect(await css(checkbox, 'width')).toBe('16px');
  expect(await css(checkbox, 'height')).toBe('16px');
  expect(await css(checkbox, 'border-top-width')).toBe('1px');
  expect(await css(checkbox, 'appearance')).toBe('none');
  expect(await css(checkbox, 'background-color')).toBe(
    await variable(page, 'background-color', '--bgColor-default'),
  );

  await checkbox.check();
  expect(await css(checkbox, 'background-color')).toBe(
    await variable(page, 'background-color', '--control-checked-bgColor-rest'),
  );
});

test('keyboard focus shows the 2px focus ring, and Space toggles', async ({ page }) => {
  const frame = await openExample(page, { component: 'checkbox', id: 'default' }, light);
  const checkbox = frame.getByRole('checkbox', { name: 'Default label' });

  await page.keyboard.press('Tab');
  await expect(checkbox).toBeFocused();
  expect(await css(checkbox, 'outline-style')).toBe('solid');
  expect(await css(checkbox, 'outline-width')).toBe('2px');
  expect(await css(checkbox, 'outline-offset')).toBe('2px');

  await page.keyboard.press('Space');
  await expect(checkbox).toBeChecked();
  await page.keyboard.press('Space');
  await expect(checkbox).not.toBeChecked();
});

test('indeterminate: aria-checked in the server HTML, the native state after hydration', async ({
  page,
}) => {
  expect(serverHtml('indeterminate')).toMatch(/<input[^>]*aria-checked="mixed"/);

  const frame = await openExample(page, { component: 'checkbox', id: 'indeterminate' }, light);
  const checkbox = frame.getByRole('checkbox', { name: 'Default label' });

  expect(await indeterminate(checkbox)).toBe(true);
  await expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
  await expect(checkbox).toBeChecked({ indeterminate: true });
  expect(await css(checkbox, 'background-color')).toBe(
    await variable(page, 'background-color', '--control-checked-bgColor-rest'),
  );

  await checkbox.click();
  expect(await indeterminate(checkbox)).toBe(false);
  await expect(checkbox).not.toHaveAttribute('aria-checked');
  await expect(checkbox).toBeChecked();
});

test('select all: the parent is mixed while only some items are selected', async ({ page }) => {
  const frame = await openExample(page, { component: 'checkbox', id: 'select-all' }, light);
  const all = frame.getByRole('checkbox', { name: 'All repositories' });
  const items = ['primer/react', 'primer/css', 'primer/primitives'].map((name) =>
    frame.getByRole('checkbox', { name }),
  );
  expect(await indeterminate(all)).toBe(true);

  await all.click();
  expect(await indeterminate(all)).toBe(false);
  await expect(all).toBeChecked();
  for (const item of items) await expect(item).toBeChecked();

  await items[1].click();
  expect(await indeterminate(all)).toBe(true);
  await expect(all).toHaveAttribute('aria-checked', 'mixed');

  await all.click();
  for (const item of items) await expect(item).toBeChecked();
  await all.click();
  for (const item of items) await expect(item).not.toBeChecked();
  await expect(all).not.toBeChecked();
});

test('a disabled Checkbox shows the disabled look', async ({ page }) => {
  const frame = await openExample(page, { component: 'checkbox', id: 'disabled' }, light);
  const checkbox = frame.getByRole('checkbox', { name: 'Default label' });

  await expect(checkbox).toBeDisabled();
  expect(await css(checkbox, 'cursor')).toBe('not-allowed');
  expect(await css(checkbox, 'background-color')).toBe(
    await variable(page, 'background-color', '--control-bgColor-disabled'),
  );
});

for (const example of [{ component: 'checkbox', id: 'default' }] satisfies DocsExampleRef[]) {
  for (const theme of THEMES) {
    test(`${example.component}/${example.id} › focus › ${theme.name}`, async ({ page }) => {
      const frame = await openExample(page, example, theme);
      await page.keyboard.press('Tab');
      await expect(frame.getByRole('checkbox')).toBeFocused();

      await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'focus'));
    });

    test(`${example.component}/${example.id} › checked › ${theme.name}`, async ({ page }) => {
      const frame = await openExample(page, example, theme);
      await frame.getByRole('checkbox').check();
      await frame.getByRole('checkbox').blur();

      await expect(frame).toHaveScreenshot(snapshotName(example, theme, 'checked'));
    });
  }
}
