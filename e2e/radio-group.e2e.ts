// Seam 2 for RadioGroup: what Seam 1 cannot see. The group's styles come from the internal style
// loader once (server HTML and browser); the server HTML already carries the Radios' shared name
// and checked state; Chrome's own accessibility tree names the `role="radiogroup"` fieldset after
// its legend and describes it with the Caption and Validation Message; the browser's radio
// keyboard behavior drives the group's form value; and the ported spacing.

import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_DIST, listExamples, openExample, THEMES } from './docs-examples';

const GROUP_RULE = '.pr-CheckboxOrRadioGroup-GroupFieldset{';
const light = THEMES[0];
const groupExamples = listExamples().filter((example) => example.component === 'radio-group');

function serverHtml(id: string): string {
  return readFileSync(join(DOCS_DIST, 'examples', 'radio-group', id, 'index.html'), 'utf8');
}

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

interface ChromeAxNode {
  name: string;
  description: string;
  invalid: string | undefined;
}

/** The nodes with `role` in Chrome's own accessibility tree (not Playwright's computation). */
async function chromeAxNodes(page: Page, role: string): Promise<ChromeAxNode[]> {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as {
    nodes: {
      role?: { value: string };
      name?: { value: string };
      description?: { value: string };
      properties?: { name: string; value: { value: unknown } }[];
    }[];
  };
  await cdp.detach();
  return nodes
    .filter((node) => node.role?.value === role)
    .map((node) => ({
      name: node.name?.value ?? '',
      description: node.description?.value ?? '',
      invalid: node.properties?.find((property) => property.name === 'invalid')?.value.value as
        string | undefined,
    }));
}

test('every RadioGroup example has the group styles in its server HTML once', () => {
  expect(groupExamples.length).toBeGreaterThan(0);
  for (const example of groupExamples) {
    const styles =
      serverHtml(example.id).match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? ([] as string[]);
    expect(
      styles.filter((style) => style.includes(GROUP_RULE)),
      example.id,
    ).toHaveLength(1);
  }
});

test('the browser keeps the server styles instead of adding them again', async ({ page }) => {
  await openExample(page, { component: 'radio-group', id: 'default' }, light);

  const count = await page.evaluate(
    (rule) =>
      Array.from(document.querySelectorAll('style')).filter((style) =>
        style.textContent?.includes(rule),
      ).length,
    GROUP_RULE,
  );
  expect(count).toBe(1);
});

test('the server HTML gives the Radios one name and checks the bound value', () => {
  const html = serverHtml('default');
  const radios = [...html.matchAll(/<input[^>]*type="radio"[^>]*>/g)].map((match) => match[0]);
  expect(radios).toHaveLength(3);
  const names = radios.map((radio) => /\bname="([^"]+)"/.exec(radio)?.[1]);
  expect(names[0]).toBeTruthy();
  expect(new Set(names).size).toBe(1);
  expect(radios.map((radio) => /\bchecked=""/.test(radio))).toEqual([false, true, false]);
});

test('Chrome names the radio group after its legend and describes it', async ({ page }) => {
  await openExample(page, { component: 'radio-group', id: 'caption' }, light);
  expect(await chromeAxNodes(page, 'radiogroup')).toEqual([
    { name: 'Choices', description: 'Caption', invalid: 'false' },
  ]);

  await openExample(page, { component: 'radio-group', id: 'error' }, light);
  expect(await chromeAxNodes(page, 'radiogroup')).toEqual([
    { name: 'Choices', description: 'Something went wrong', invalid: 'true' },
  ]);

  await openExample(page, { component: 'radio-group', id: 'external-label' }, light);
  expect(await chromeAxNodes(page, 'radiogroup')).toEqual([
    { name: 'External label', description: '', invalid: 'false' },
  ]);

  await openExample(page, { component: 'radio-group', id: 'required' }, light);
  const [required] = await chromeAxNodes(page, 'radiogroup');
  expect(required.name).toMatch(/^Choices\s*\*\s*, required$/);
});

test('reactive-forms: one tab stop, arrow keys select, leaving it unselected shows the error', async ({
  page,
}) => {
  const frame = await openExample(page, { component: 'radio-group', id: 'reactive-forms' }, light);
  const group = frame.getByRole('radiogroup', { name: 'Visibility' });

  // Nothing is selected: the first Radio is the tab stop. Leaving the group marks it touched.
  await page.keyboard.press('Tab');
  await expect(frame.getByRole('radio', { name: 'Public' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(frame.getByText('Choose a visibility')).toBeVisible();
  await expect(group).toHaveAttribute('aria-invalid', 'true');
  await expect(group).toHaveAccessibleDescription('Choose a visibility');

  // Back in, the arrow keys select a Radio, which sets the value and clears the error.
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('ArrowDown');
  await expect(frame.getByRole('radio', { name: 'Private' })).toBeChecked();
  await expect(frame.getByRole('radio', { name: 'Private' })).toBeFocused();
  await expect(frame.getByText('Choose a visibility')).toHaveCount(0);
  await expect(group).not.toHaveAttribute('aria-invalid');
});

for (const [id, initial, key, next] of [
  ['ng-model', 'Squash and merge', 'ArrowDown', 'Rebase and merge'],
  ['signal-forms', 'Dark', 'ArrowUp', 'Light'],
] as const) {
  test(`${id}: the bound value is the tab stop, the arrow keys move it`, async ({ page }) => {
    const frame = await openExample(page, { component: 'radio-group', id }, light);

    await page.keyboard.press('Tab');
    await expect(frame.getByRole('radio', { name: initial })).toBeFocused();
    await expect(frame.getByRole('radio', { name: initial })).toBeChecked();

    await page.keyboard.press(key);
    await expect(frame.getByRole('radio', { name: next })).toBeFocused();
    await expect(frame.getByRole('radio', { name: next })).toBeChecked();
    await expect(frame.getByRole('radio', { checked: true })).toHaveCount(1);
  });
}

test('the Form Controls are 8px apart and the label is 8px above them', async ({ page }) => {
  const frame = await openExample(page, { component: 'radio-group', id: 'default' }, light);
  const controls = frame.locator('pr-form-control');

  expect(await css(controls.nth(1), 'margin-top')).toBe('8px');
  expect(await css(frame.locator('legend'), 'margin-bottom')).toBe('8px');
  expect(await css(frame.locator('pr-radio-group-label'), 'font-weight')).toBe('600');
  expect(await css(frame.locator('fieldset'), 'border-top-style')).toBe('none');
});

test('the Caption sits right below the label, 8px above the Radios', async ({ page }) => {
  const frame = await openExample(page, { component: 'radio-group', id: 'caption' }, light);
  const container = frame.locator('.pr-CheckboxOrRadioGroup-CaptionContainer');

  // Its container takes over the legend's margin, as when the Caption sat in the legend.
  expect(await css(frame.locator('legend'), 'margin-bottom')).toBe('0px');
  expect(await css(container, 'margin-bottom')).toBe('8px');
  const label = await frame.locator('pr-radio-group-label').boundingBox();
  const box = await container.boundingBox();
  expect(Math.round(box!.y)).toBe(Math.round(label!.y + label!.height));
});

test('a disabled group disables every Radio and mutes its label', async ({ page }) => {
  const frame = await openExample(page, { component: 'radio-group', id: 'disabled' }, light);

  for (const radio of await frame.getByRole('radio').all()) await expect(radio).toBeDisabled();
  const muted = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--fgColor-muted)';
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  });
  expect(await css(frame.locator('pr-radio-group-label'), 'color')).toBe(muted);
});
